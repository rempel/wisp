// Classificar em lote, para o Claude (Fase 118): classify no servidor `desktop`. O Claude manda
// uma lista (títulos de issues, linhas de um log, assuntos de e-mails) e uma pergunta tipada (sim
// ou não, uma das opções, ou uma nota numa escala), e o Jev responde item a item, com as
// probabilidades: "quais destas 300 issues são bugs?" custa centavos e segundos, em vez de o Claude
// ler uma por uma. A ferramenta só aparece com as decisões rápidas ligadas, e sempre pede o card
// (a regra "ask" vale até no modo Automático): os itens saem da máquina, para o provedor do Jev.

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { fold } from '../shared/fold'
import type {
  DecisionAnswer,
  DecisionQuestion,
  DecisionRequest,
  DecisionResult
} from '../shared/decide'

export type ClassifyDecide = (purpose: string, request: DecisionRequest) => Promise<DecisionResult>

export interface ClassifyToolsOptions {
  /** O decisor, com as decisões rápidas ligadas; null: desligadas (a ferramenta nem aparece). */
  decide(): ClassifyDecide | null
}

/** Quantos itens uma chamada aceita, e o pedaço de cada um que vai para o Jev. */
export const MAX_ITEMS = 500
export const MAX_ITEM = 1000
/** Quantos itens vão em cada pergunta ao Jev (e quanto texto, no máximo). */
export const PER_CALL = 25
/** O texto de um lote, como vai no JSON (as aspas e as quebras pesam o dobro): cabe no estado. */
const MAX_BATCH_TEXT = 40_000
/** Quantas perguntas ao Jev ao mesmo tempo. */
const PARALLEL = 4
/** Quanto de cada item a resposta mostra ao Claude. */
const SHOWN = 90

export const KINDS = ['sim-ou-nao', 'escolha', 'nota'] as const
export type ClassifyKind = (typeof KINDS)[number]

/** A resposta de um item, já em palavras: a opção (ou "sim"/"não", ou o nível) e a chance. */
export interface ItemAnswer {
  label: string
  /** A chance da resposta (do sim, na sim-ou-não), quando o provedor manda. */
  p: number | null
}

type Result = { content: { type: 'text'; text: string }[]; isError?: boolean }
const text = (content: string): Result => ({ content: [{ type: 'text', text: content }] })
const failed = (content: string): Result => ({ ...text(content), isError: true })

/** As chaves das opções: o rótulo sem acentos, em minúsculas, únicas (para o Jev ler o sentido). */
export function optionKeys(options: string[]): string[] {
  const used = new Set<string>()
  return options.map((option, index) => {
    let key =
      fold(option)
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || `opcao-${index + 1}`
    while (used.has(key)) key = `${key}-${index + 1}`
    used.add(key)
    return key
  })
}

/** A pergunta de um item, no tipo pedido. */
export function itemQuestion(
  kind: ClassifyKind,
  question: string,
  options: string[],
  id: string
): DecisionQuestion {
  const instructions = `${question}\n\nResponda sobre o item ${id} do estado.`
  if (kind === 'sim-ou-nao') return { type: 'noul', instructions }
  if (kind === 'nota') return { type: 'score', instructions, criteria: options }
  const keys = optionKeys(options)
  return {
    type: 'choice',
    instructions,
    criteria: Object.fromEntries(keys.map((key, index) => [key, options[index]]))
  }
}

/** Os lotes: até PER_CALL itens (e MAX_BATCH_TEXT caracteres) por pergunta ao Jev. */
export function classifyBatches(
  items: string[],
  kind: ClassifyKind,
  question: string,
  options: string[]
): { start: number; request: DecisionRequest }[] {
  const batches: { start: number; request: DecisionRequest }[] = []
  let start = 0
  while (start < items.length) {
    const state: Record<string, string> = {}
    const questions: Record<string, DecisionQuestion> = {}
    let size = 0
    let count = 0
    while (start + count < items.length && count < PER_CALL) {
      const item = items[start + count].slice(0, MAX_ITEM)
      const weight = JSON.stringify(item).length
      if (count && size + weight > MAX_BATCH_TEXT) break
      const id = `i${count}`
      state[id] = item
      questions[id] = itemQuestion(kind, question, options, id)
      size += weight
      count++
    }
    batches.push({ start, request: { state: { pergunta: question, itens: state }, questions } })
    start += count
  }
  return batches
}

/** A resposta de um item em palavras; null fora do formato. */
export function readAnswer(
  answer: DecisionAnswer | undefined,
  kind: ClassifyKind,
  options: string[]
): ItemAnswer | null {
  if (!answer) return null
  if (kind === 'sim-ou-nao' && answer.type === 'noul') {
    return { label: answer.noul >= 0.5 ? 'sim' : 'não', p: answer.noul }
  }
  if (kind === 'escolha' && answer.type === 'choice') {
    const index = optionKeys(options).indexOf(answer.choice)
    if (index < 0) return null
    return { label: options[index], p: answer.probabilities[answer.choice] ?? null }
  }
  if (kind === 'nota' && answer.type === 'score') {
    const index = Math.max(0, Math.min(options.length - 1, Math.round(answer.score)))
    return { label: options[index], p: answer.probabilities[String(index)] ?? null }
  }
  return null
}

/** Classifica todos os itens, PARALLEL lotes de cada vez; um lote que falha fica sem resposta. */
export async function classifyItems(
  items: string[],
  kind: ClassifyKind,
  question: string,
  options: string[],
  decide: ClassifyDecide
): Promise<{ answers: (ItemAnswer | null)[]; failed: number; errors: string[]; cost: number }> {
  const batches = classifyBatches(items, kind, question, options)
  const answers: (ItemAnswer | null)[] = items.map(() => null)
  const errors: string[] = []
  let failedBatches = 0
  let cost = 0
  let next = 0
  const worker = async (): Promise<void> => {
    while (next < batches.length) {
      const index = next++
      const { start, request } = batches[index]
      let result: DecisionResult
      try {
        result = await decide(`classify (${index + 1}/${batches.length})`, request)
      } catch (err) {
        result = { ok: false, message: (err as Error).message }
      }
      if (!result.ok) {
        failedBatches++
        if (!errors.includes(result.message)) errors.push(result.message)
        continue
      }
      cost += result.cost ?? 0
      Object.keys(request.questions).forEach((id, offset) => {
        answers[start + offset] = readAnswer(result.answers[id], kind, options)
      })
    }
  }
  await Promise.all(Array.from({ length: Math.min(PARALLEL, batches.length) }, worker))
  return { answers, failed: failedBatches, errors, cost }
}

const percent = (p: number): string => `${Math.round(p * 100)}%`
const shortItem = (item: string): string => {
  const line = item.replace(/\s+/g, ' ').trim()
  return line.length > SHOWN ? `${line.slice(0, SHOWN - 1)}…` : line
}

/** A resposta para o Claude: a contagem de cada resposta e uma linha por item, na ordem. */
export function describeClassification(
  items: string[],
  answers: (ItemAnswer | null)[],
  kind: ClassifyKind
): string {
  const counts = new Map<string, number>()
  for (const answer of answers) {
    const label = answer?.label ?? 'sem resposta'
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  const summary = [...counts].map(([label, count]) => `${label}: ${count}`).join(', ')
  const lines = items.map((item, index) => {
    const answer = answers[index]
    if (!answer) return `${index + 1}. sem resposta — ${shortItem(item)}`
    const chance =
      answer.p === null
        ? ''
        : kind === 'sim-ou-nao'
          ? ` (sim ${percent(answer.p)})`
          : ` (${percent(answer.p)})`
    return `${index + 1}. ${answer.label}${chance} — ${shortItem(item)}`
  })
  return `${items.length} itens classificados pelo Jev. ${summary}.\n\n${lines.join('\n')}`
}

export function registerClassifyTools(server: McpServer, options: ClassifyToolsOptions): void {
  // Sem as decisões rápidas, a ferramenta nem aparece (o Claude não perde uma ida tentando).
  if (!options.decide()) return
  server.registerTool(
    'classify',
    {
      title: 'Classificar em lote (Jev)',
      description:
        'Classifica uma lista de itens curtos (títulos de issues, linhas de um log, assuntos de ' +
        'e-mails, nomes de arquivos) com o Jev, um modelo de decisão rápido e barato: uma ' +
        'pergunta, respondida item a item, com a chance de cada resposta. Use para listas longas ' +
        '("quais destas 300 issues são bugs?"), em vez de ler item por item. `tipo`: "sim-ou-nao", ' +
        '"escolha" (com `opcoes`, 2 a 10, uma por item) ou "nota" (com `opcoes`, 2 a 10 níveis, ' +
        'do mais baixo para o mais alto). `origem`: de onde vêm os itens, em poucas palavras (o ' +
        'usuário vê num card antes, porque os itens saem da máquina). Até 500 itens, cada um ' +
        'cortado em 1.000 caracteres. A resposta traz a contagem e uma linha por item, na ordem.',
      inputSchema: {
        itens: z.array(z.string()).min(1).max(MAX_ITEMS),
        pergunta: z.string().trim().min(3).max(1000),
        tipo: z.enum(KINDS),
        opcoes: z.array(z.string().trim().min(1).max(200)).max(10).optional(),
        origem: z.string().trim().min(1).max(200)
      },
      annotations: { readOnlyHint: true, openWorldHint: true }
    },
    async ({ itens, pergunta, tipo, opcoes }) => {
      const decide = options.decide()
      if (!decide) {
        return failed('As decisões rápidas (Jev) foram desligadas nas configurações do Wisp.')
      }
      const choices = opcoes ?? []
      if (tipo !== 'sim-ou-nao' && choices.length < 2) {
        return failed('Com o tipo "escolha" ou "nota", mande de 2 a 10 `opcoes`.')
      }
      const items = itens.map((item) => item.trim()).filter(Boolean)
      if (!items.length) return failed('Os itens estão vazios.')
      const {
        answers,
        failed: lost,
        errors
      } = await classifyItems(items, tipo, pergunta, tipo === 'sim-ou-nao' ? [] : choices, decide)
      if (answers.every((answer) => answer === null)) {
        return failed(`O Jev não respondeu: ${errors.join('; ') || 'sem resposta'}.`)
      }
      const note = lost
        ? `\n\n(${lost} ${lost === 1 ? 'lote ficou' : 'lotes ficaram'} sem resposta: ${errors.join('; ')}.)`
        : ''
      return text(describeClassification(items, answers, tipo) + note)
    }
  )
}
