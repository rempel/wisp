// O quadro nas mãos do Claude (Fase 113): board_list, board_add, board_start e board_status no
// servidor `desktop`. Com elas, uma conversa quebra uma tarefa grande em cartões, começa cada um
// numa cópia do projeto e acompanha o que mudou. Listar, pôr em A fazer e ver não pedem card (só
// mexem no quadro do Wisp, à vista); começar sempre pede (a regra "ask" vale até no modo
// Automático): é outro Claude rodando, com a sua cota. Juntar e descartar continuam só do usuário.

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { isAbsolute } from 'path'
import { z } from 'zod'
import type { CardStatus } from './board'
import { tilde } from './folders'
import { expandHome } from './paths'
import type { BoardCard, BoardColumn, BoardResult } from '../shared/ipc'

/** O que as ferramentas usam do quadro (os testes trocam por um de mentira). */
export interface BoardTools {
  list(): BoardCard[]
  add(
    title: string,
    prompt: string,
    folder: string,
    extra?: Pick<BoardCard, 'issue' | 'by' | 'task'>
  ): BoardResult & { id?: string }
  start(id: string, options?: { background?: boolean }): Promise<BoardResult>
  status(id: string): Promise<CardStatus | null>
}

export interface BoardToolsOptions {
  /** O quadro do painel; null antes de o painel abrir. */
  board: () => BoardTools | null
}

/** Quantos cartões do Claude podem esperar em A fazer ao mesmo tempo (contra um laço sem fim). */
export const MAX_CLAUDE_TODO = 20
/** Quanto da última resposta o board_status mostra. */
const MAX_REPLY = 1500
/** Quantos arquivos mudados o board_status lista. */
const MAX_FILES = 30

const ALWAYS_LOAD = { 'anthropic/alwaysLoad': true }
type Result = { content: { type: 'text'; text: string }[]; isError?: boolean }
const text = (content: string): Result => ({ content: [{ type: 'text', text: content }] })
const failed = (content: string): Result => ({ ...text(content), isError: true })
const CLOSED = 'O painel do Wisp ainda não abriu: o quadro não está disponível agora.'

const COLUMN: Record<BoardColumn, string> = {
  todo: 'A fazer',
  running: 'Rodando',
  review: 'Revisar',
  done: 'Feito'
}

/** Um cartão numa linha, para o Claude. */
export function describeCard(card: BoardCard): string {
  return (
    `- ${card.id}: "${card.title}" — ${COLUMN[card.column]} — ${tilde(card.folder)}` +
    (card.copy ? ` — numa cópia (${tilde(card.copy)})` : '') +
    (card.issue ? ` — da issue ${card.issue}` : '') +
    (card.by === 'claude'
      ? ' — posto por você'
      : card.by === 'task'
        ? ' — de uma tarefa'
        : card.by === 'deps'
          ? ' — do vigia das dependências'
          : card.by === 'ci'
            ? ' — de um CI vermelho'
            : '')
  )
}

/** O estado de um cartão em texto: a coluna, os arquivos mudados e o fim da última resposta. */
export function describeStatus({ card, changes, reply, busy }: CardStatus): string {
  const lines = [describeCard(card).slice(2)]
  if (card.note) lines.push(card.note)
  if (busy) lines.push('A conversa do cartão está respondendo agora.')
  if (changes === null) {
    if (card.copy) lines.push('Não deu para ler o que mudou na cópia.')
  } else if (!changes.length) {
    lines.push('Nada mudou na cópia ainda.')
  } else {
    lines.push(`O que mudou na cópia (${changes.length} arquivos):`)
    for (const change of changes.slice(0, MAX_FILES)) {
      lines.push(`- ${change.path} (+${change.added} −${change.removed})`)
    }
    if (changes.length > MAX_FILES) lines.push(`- … e mais ${changes.length - MAX_FILES}`)
  }
  if (reply) {
    const end = reply.length > MAX_REPLY ? `…${reply.slice(-MAX_REPLY)}` : reply
    lines.push('', 'O fim da última resposta:', end)
  } else if (card.column !== 'todo') {
    lines.push('Sem resposta à vista (a aba fechou, ou ainda não respondeu).')
  }
  return lines.join('\n')
}

export function registerBoardTools(server: McpServer, options: BoardToolsOptions): void {
  server.registerTool(
    'board_list',
    {
      title: 'Ver o quadro de tarefas',
      description:
        'Os cartões do quadro do Wisp (A fazer, Rodando, Revisar e Feito), com o id, a pasta, ' +
        'a cópia do Git em que rodam e quem os pôs.',
      annotations: { readOnlyHint: true },
      _meta: ALWAYS_LOAD
    },
    async () => {
      const board = options.board()
      if (!board) return failed(CLOSED)
      const cards = board.list()
      return text(cards.length ? cards.map(describeCard).join('\n') : 'O quadro está vazio.')
    }
  )

  server.registerTool(
    'board_add',
    {
      title: 'Pôr um cartão no quadro',
      description:
        'Põe um cartão em A fazer no quadro do Wisp, para rodar depois numa cópia do Git do ' +
        'projeto (um ramo à parte, sem mexer na pasta do usuário). Use para quebrar uma tarefa ' +
        'grande em partes independentes, quando o usuário pedir. `titulo`: curto. `pedido`: o ' +
        'pedido completo, que se entenda sozinho numa conversa nova (o cartão não vê esta ' +
        'conversa). `pasta`: o caminho inteiro da pasta do projeto (veja list_projects). Não ' +
        'começa: para isso, board_start (que pede o OK do usuário).',
      inputSchema: { titulo: z.string(), pedido: z.string(), pasta: z.string() },
      _meta: ALWAYS_LOAD
    },
    async ({ titulo, pedido, pasta }) => {
      const board = options.board()
      if (!board) return failed(CLOSED)
      if (!isAbsolute(expandHome(pasta))) {
        return failed('A pasta precisa ser um caminho inteiro (ou com ~). Veja list_projects.')
      }
      const waiting = board
        .list()
        .filter((card) => card.by === 'claude' && card.column === 'todo').length
      if (waiting >= MAX_CLAUDE_TODO) {
        return failed(
          `Já há ${MAX_CLAUDE_TODO} cartões seus em A fazer: comece ou peça para tirar alguns antes.`
        )
      }
      const result = board.add(titulo, pedido, pasta, { by: 'claude' })
      if (!result.ok || !result.id) return failed(result.message)
      return text(`Cartão em A fazer, com o id ${result.id}. Para começar, board_start.`)
    }
  )

  server.registerTool(
    'board_start',
    {
      title: 'Começar um cartão do quadro',
      description:
        'Começa um cartão em A fazer (pelo id, veja board_list): uma cópia do Git do projeto, ' +
        'uma aba nova e o pedido do cartão, rodando sozinho. O usuário vê um card com o título, ' +
        'o pedido e o projeto, e decide. Depois, acompanhe com board_status; quando a resposta ' +
        'acaba, o cartão vai para Revisar, e juntar ou descartar é com o usuário.',
      inputSchema: { id: z.string() },
      _meta: ALWAYS_LOAD
    },
    async ({ id }) => {
      const board = options.board()
      if (!board) return failed(CLOSED)
      const card = board.list().find((item) => item.id === id)
      if (!card) return failed(`Não achei o cartão "${id}". Use board_list.`)
      if (card.column !== 'todo') {
        return failed(`O cartão está em ${COLUMN[card.column]}: só um em A fazer pode começar.`)
      }
      // A aba do cartão entra sem tirar a conversa que coordena da frente.
      const result = await board.start(id, { background: true })
      if (!result.ok) return failed(result.message)
      const started = board.list().find((item) => item.id === id)
      return text(
        `Começou: ${started ? describeCard(started).slice(2) : id}. Acompanhe com board_status.`
      )
    }
  )

  server.registerTool(
    'board_status',
    {
      title: 'Ver como está um cartão',
      description:
        'Como um cartão está (pelo id): a coluna, os arquivos que mudaram na cópia (com as ' +
        'linhas a mais e a menos) e o fim da última resposta da conversa dele.',
      inputSchema: { id: z.string() },
      annotations: { readOnlyHint: true },
      _meta: ALWAYS_LOAD
    },
    async ({ id }) => {
      const board = options.board()
      if (!board) return failed(CLOSED)
      const status = await board.status(id)
      if (!status) return failed(`Não achei o cartão "${id}". Use board_list.`)
      return text(describeStatus(status))
    }
  )
}
