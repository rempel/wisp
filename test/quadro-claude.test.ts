// O quadro nas mãos do Claude (Fase 113), com o servidor MCP e o git de verdade: board_list,
// board_add (só um caminho inteiro, com um limite de cartões dele esperando), board_start (só de
// A fazer, numa cópia) e board_status (a coluna, o que mudou na cópia e o fim da resposta). Ver e
// pôr não pedem card; começar sempre pede.
import { HOME } from './helpers/home'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { Board } from '../src/main/board'
import type { BoardHost } from '../src/main/board'
import { ALWAYS_ASK, SAFE_TOOLS } from '../src/main/claude-settings'
import type { Conversation } from '../src/main/conversation'
import { describeStatus, MAX_CLAUDE_TODO } from '../src/main/mcp-board'
import type { BoardToolsOptions } from '../src/main/mcp-board'
import { startDesktopServer } from '../src/main/mcp-server'
import { gitRunner, Worktrees } from '../src/main/worktrees'
import type { ChatEvent, PermissionMode } from '../src/shared/ipc'

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8' })

const original = join(HOME, 'projeto-claude')
mkdirSync(original, { recursive: true })
git(original, 'init', '-q', '-b', 'main')
git(original, 'config', 'user.email', 'teste@exemplo.com')
git(original, 'config', 'user.name', 'Teste')
git(original, 'config', 'core.autocrlf', 'false')
writeFileSync(join(original, 'app.ts'), 'const a = 1\n')
git(original, 'add', '.')
git(original, 'commit', '-q', '-m', 'início')

interface Opened {
  folder: string
  mode: PermissionMode | undefined
  background: boolean | undefined
  sent: string[]
  events: ChatEvent[]
}

/** O painel de mentira: as abas que o quadro abre, com o histórico que o teste escreve. */
function fakeHost(): { host: BoardHost; opened: Opened[] } {
  const opened: Opened[] = []
  const apis = new Map<string, Conversation>()
  return {
    opened,
    host: {
      tabs: {
        full: false,
        conversationById: (id: string) => apis.get(id),
        show: () => undefined,
        close: () => undefined
      } as unknown as BoardHost['tabs'],
      worktrees: new Worktrees(
        gitRunner('git'),
        join(HOME, 'copias-claude'),
        join(HOME, 'copias-claude.json')
      ),
      open: (folder, mode, background) => {
        const record: Opened = { folder, mode, background, sent: [], events: [] }
        const id = `c${opened.length + 1}`
        opened.push(record)
        const api = {
          id,
          busy: false,
          history: { events: () => record.events },
          showUser: () => undefined,
          send: (text: string) => record.sent.push(text)
        }
        apis.set(id, api as unknown as Conversation)
        return api as unknown as Conversation
      },
      show: () => undefined
    }
  }
}

async function withServer(
  board: BoardToolsOptions['board'],
  run: (call: (name: string, args: unknown) => Promise<{ error: boolean; text: string }>) => unknown
): Promise<void> {
  const server = await startDesktopServer({
    requestApproval: async () => ({ allow: false, message: 'não' }),
    notify: () => undefined,
    projectRoots: () => [],
    editorCommand: () => 'code',
    board: { board }
  })
  try {
    const desktop = JSON.parse(readFileSync(server.configFor('c0'), 'utf8')).mcpServers.desktop
    await run(async (name, args) => {
      const res = await fetch(desktop.url, {
        method: 'POST',
        headers: {
          ...desktop.headers,
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream'
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'tools/call',
          params: { name, arguments: args }
        })
      })
      const body = await res.text()
      const line = body.split('\n').find((l) => l.startsWith('data:'))
      const result = JSON.parse(line ? line.slice(5) : body).result as {
        isError?: boolean
        content: { text: string }[]
      }
      return { error: result.isError === true, text: result.content[0].text }
    })
  } finally {
    server.close()
  }
}

test('quadro do Claude: pôr, começar numa cópia e ver o que mudou', async () => {
  const { host, opened } = fakeHost()
  const board = new Board(host, () => undefined, join(HOME, 'quadro-claude.json'))
  await withServer(
    () => board,
    async (call) => {
      assert.equal((await call('board_list', {})).text, 'O quadro está vazio.')
      const relative = await call('board_add', { titulo: 'X', pedido: 'faça', pasta: 'projeto' })
      assert.equal(relative.error, true)
      assert.match(relative.text, /caminho inteiro/)
      const missing = await call('board_add', {
        titulo: 'X',
        pedido: 'faça',
        pasta: join(HOME, 'nao-existe')
      })
      assert.equal(missing.error, true)

      const added = await call('board_add', {
        titulo: 'Modo escuro',
        pedido: 'Adicione um modo escuro.',
        pasta: '~/projeto-claude'
      })
      assert.equal(added.error, false)
      const [card] = board.list()
      assert.equal(card.by, 'claude')
      assert.equal(card.folder, original)
      assert.ok(added.text.includes(card.id))
      const listed = await call('board_list', {})
      assert.match(listed.text, /"Modo escuro" — A fazer — ~\/projeto-claude — posto por você/)

      assert.match((await call('board_start', { id: 'nenhum' })).text, /Não achei o cartão/)
      const started = await call('board_start', { id: card.id })
      assert.equal(started.error, false, started.text)
      assert.match(started.text, /Rodando — ~\/projeto-claude — numa cópia/)
      assert.equal(opened.length, 1)
      // O modo de sempre das conversas novas, como o clique em Começar.
      assert.equal(opened[0].mode, undefined)
      assert.equal(opened[0].background, true, 'a aba entra sem tirar a conversa da frente')
      assert.deepEqual(opened[0].sent, ['Adicione um modo escuro.'])
      const again = await call('board_start', { id: card.id })
      assert.equal(again.error, true)
      assert.match(again.text, /está em Rodando: só um em A fazer pode começar/)

      // Antes de mudar: nada na cópia, sem resposta.
      const quiet = await call('board_status', { id: card.id })
      assert.match(quiet.text, /Nada mudou na cópia ainda/)
      assert.match(quiet.text, /Sem resposta à vista/)

      // Depois: o arquivo mudado e o fim da resposta.
      const copy = board.list()[0].copy as string
      writeFileSync(join(copy, 'app.ts'), 'const a = 2\nconst b = 3\n')
      opened[0].events.push({ type: 'user', text: 'Adicione um modo escuro.' } as ChatEvent, {
        type: 'text',
        blockId: 'b1',
        delta: 'Pronto: o modo escuro entrou no app.ts.'
      })
      const status = await call('board_status', { id: card.id })
      assert.match(status.text, /O que mudou na cópia \(1 arquivos\):\n- app\.ts \(\+2 −1\)/)
      assert.match(status.text, /O fim da última resposta:\nPronto: o modo escuro entrou/)
    }
  )
  await board.discard(board.list()[0].id)
})

test('quadro do Claude: o limite de cartões dele em A fazer e o quadro fechado', async () => {
  const { host } = fakeHost()
  const board = new Board(host, () => undefined, join(HOME, 'quadro-limite.json'))
  for (let i = 0; i < MAX_CLAUDE_TODO; i++) {
    assert.equal(board.add(`Cartão ${i}`, 'faça', original, { by: 'claude' }).ok, true)
  }
  // Os do usuário não contam.
  assert.equal(board.add('Meu', 'faça', original).ok, true)
  await withServer(
    () => board,
    async (call) => {
      const full = await call('board_add', { titulo: 'Mais um', pedido: 'faça', pasta: original })
      assert.equal(full.error, true)
      assert.match(full.text, new RegExp(`Já há ${MAX_CLAUDE_TODO} cartões seus`))
    }
  )
  await withServer(
    () => null,
    async (call) => {
      const closed = await call('board_list', {})
      assert.equal(closed.error, true)
      assert.match(closed.text, /ainda não abriu/)
    }
  )
})

test('quadro do Claude: ver e pôr sem card; começar sempre pede', () => {
  for (const tool of ['board_list', 'board_add', 'board_status']) {
    assert.ok(SAFE_TOOLS.includes(`mcp__desktop__${tool}`), tool)
  }
  assert.ok(!SAFE_TOOLS.includes('mcp__desktop__board_start'))
  assert.ok(ALWAYS_ASK.includes('mcp__desktop__board_start'))
})

test('quadro do Claude: o estado de um cartão sem cópia e com muitos arquivos', () => {
  const card = {
    id: 'k1',
    title: 'Sem Git',
    prompt: 'faça',
    folder: original,
    column: 'review' as const,
    note: 'Sem cópia (não é Git): a conversa roda na própria pasta.',
    createdAt: 1
  }
  const plain = describeStatus({ card, changes: null, reply: '', busy: false })
  assert.match(plain, /Revisar/)
  assert.match(plain, /Sem cópia \(não é Git\)/)
  assert.doesNotMatch(plain, /Não deu para ler/)
  const many = describeStatus({
    card: { ...card, copy: join(HOME, 'copia') },
    changes: Array.from({ length: 35 }, (_, i) => ({ path: `f${i}.ts`, added: 1, removed: 0 })),
    reply: 'x'.repeat(2000) + 'FIM',
    busy: true
  })
  assert.match(many, /respondendo agora/)
  assert.match(many, /\(35 arquivos\)/)
  assert.match(many, /- … e mais 5/)
  assert.match(many, /\n…x+FIM$/)
  assert.ok(many.length < 3000)
})
