// As tarefas agendadas numa cópia (Fase 114), com o git de verdade: a tarefa vira um cartão do
// quadro, que começa numa cópia no modo Pedir e avisa quando cai em Revisar; a rodada seguinte
// não empilha outra cópia enquanto a de antes espera; a schedule_task ganha o numa_copia (só com a
// pasta), e o config guarda a marca.
import { HOME } from './helpers/home'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { Board } from '../src/main/board'
import type { BoardHost } from '../src/main/board'
import { checkSettings } from '../src/main/config'
import type { Conversation } from '../src/main/conversation'
import { describeTask } from '../src/main/mcp-schedule'
import { runsInCopy, runTaskInCopy, watchTaskCards } from '../src/main/tasks-copy'
import { gitRunner, Worktrees } from '../src/main/worktrees'
import type { BoardCard, PermissionMode } from '../src/shared/ipc'
import type { ScheduledTask } from '../src/shared/prompts'
import { taskFromInput } from '../src/shared/schedule-input'

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8' })

const original = join(HOME, 'projeto-tarefa')
mkdirSync(original, { recursive: true })
git(original, 'init', '-q', '-b', 'main')
git(original, 'config', 'user.email', 'teste@exemplo.com')
git(original, 'config', 'user.name', 'Teste')
git(original, 'config', 'core.autocrlf', 'false')
writeFileSync(join(original, 'package.json'), '{}\n')
git(original, 'add', '.')
git(original, 'commit', '-q', '-m', 'início')

const TASK: ScheduledTask = {
  id: 'deps',
  name: 'Atualizar as dependências',
  prompt: 'Atualize as dependências e rode os testes.',
  time: '08:00',
  days: [1],
  folder: '~/projeto-tarefa',
  inCopy: true,
  enabled: true
}

interface Opened {
  folder: string
  mode: PermissionMode | undefined
  background: boolean | undefined
  sent: string[]
  busy: boolean
}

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
        join(HOME, 'copias-tarefa'),
        join(HOME, 'copias-tarefa.json')
      ),
      open: (folder, mode, background) => {
        const record: Opened = { folder, mode, background, sent: [], busy: false }
        const id = `t${opened.length + 1}`
        opened.push(record)
        const api = {
          id,
          get busy() {
            return record.busy
          },
          history: { events: () => [] },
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

/** Espera o cartão sair de A fazer (a cópia é feita depois de a tarefa voltar). */
async function started(board: Board, id: string): Promise<BoardCard> {
  for (let i = 0; i < 100; i++) {
    const card = board.list().find((item) => item.task === id && item.column !== 'todo')
    if (card) return card
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  throw new Error('o cartão não começou')
}

test('tarefa numa cópia: vira cartão, roda no modo Pedir e avisa em Revisar', async () => {
  const { host, opened } = fakeHost()
  const board = new Board(host, () => undefined, join(HOME, 'quadro-tarefa.json'))
  const reviewed: BoardCard[] = []
  watchTaskCards(board, (card) => reviewed.push(card))
  watchTaskCards(board, (card) => reviewed.push(card))
  const failures: string[] = []

  assert.deepEqual(
    runTaskInCopy(TASK, 'Atualize.', board, (m) => failures.push(m)),
    { ok: true }
  )
  const card = await started(board, TASK.id)
  assert.equal(card.column, 'running')
  assert.equal(card.by, 'task')
  assert.equal(card.title, 'Atualizar as dependências')
  assert.equal(card.folder, original)
  assert.ok(card.copy && card.copy !== original)
  assert.equal(opened[0].folder, card.copy)
  assert.equal(opened[0].mode, 'default', 'a tarefa roda no modo Pedir')
  assert.equal(opened[0].background, true)
  assert.deepEqual(opened[0].sent, ['Atualize.'])

  // A rodada seguinte não empilha outra cópia enquanto esta roda.
  const again = runTaskInCopy(TASK, 'Atualize.', board, (m) => failures.push(m))
  assert.equal(again.ok, false)
  assert.match((again as { message: string }).message, /ainda está rodando/)

  // A resposta acabou: Revisar, com um aviso só (o segundo watch não conta).
  opened[0].busy = true
  board.tick()
  opened[0].busy = false
  board.tick()
  assert.equal(board.list()[0].column, 'review')
  assert.equal(reviewed.length, 1)
  assert.equal(reviewed[0].task, 'deps')
  const waiting = runTaskInCopy(TASK, 'Atualize.', board, (m) => failures.push(m))
  assert.match((waiting as { message: string }).message, /espera em Revisar/)

  // Descartada, a próxima rodada faz um cartão novo.
  assert.equal((await board.discard(card.id)).ok, true)
  assert.equal(runTaskInCopy(TASK, 'De novo.', board, (m) => failures.push(m)).ok, true)
  const second = await started(board, TASK.id)
  assert.notEqual(second.id, card.id)
  assert.deepEqual(failures, [])
  await new Promise((resolve) => setTimeout(resolve, 100))
  opened[opened.length - 1].busy = false
  board.tick(Date.now() + 120_000)
  await board.discard(second.id)

  // Os cartões que não são de tarefa não avisam.
  board.add('Meu', 'faça', original)
  const mine = board.list().find((item) => item.title === 'Meu') as BoardCard
  await board.start(mine.id)
  assert.equal(opened[opened.length - 1].mode, undefined)
  assert.equal(opened[opened.length - 1].background, undefined, 'o seu clique mostra a aba')
  board.tick(Date.now() + 120_000)
  assert.equal(reviewed.length, 2, 'só os dois cartões da tarefa avisaram')
  await board.discard(mine.id)
})

test('tarefa numa cópia: sem quadro, sem pasta ou com a pasta sumida não roda', () => {
  const nothing = (): void => undefined
  assert.match(
    (runTaskInCopy(TASK, 'x', null, nothing) as { message: string }).message,
    /ainda está abrindo/
  )
  const { host } = fakeHost()
  const board = new Board(host, () => undefined, join(HOME, 'quadro-tarefa-2.json'))
  const gone = runTaskInCopy({ ...TASK, folder: '~/nao-existe' }, 'x', board, nothing)
  assert.match((gone as { message: string }).message, /não existe/)
  assert.equal(board.list().length, 0)
  assert.equal(runsInCopy(TASK), true)
  assert.equal(runsInCopy({ ...TASK, folder: null }), false)
  assert.equal(runsInCopy({ ...TASK, inCopy: undefined }), false)
})

test('tarefa numa cópia: o numa_copia da schedule_task e o config', () => {
  const now = new Date(2026, 11, 10, 9, 0)
  const base = { nome: 'Deps', prompt: 'Atualize.', repetir: 'semanal', hora: '08:00', dias: [1] }
  const noFolder = taskFromInput({ ...base, numa_copia: true }, now)
  assert.ok('error' in noFolder)
  assert.match(noFolder.error, /precisa da pasta/)
  const draft = taskFromInput({ ...base, numa_copia: true, pasta: '~/projeto-tarefa' }, now)
  assert.ok(!('error' in draft))
  assert.equal(draft.inCopy, true)
  const plain = taskFromInput({ ...base, pasta: '~/projeto-tarefa' }, now)
  assert.ok(!('error' in plain) && plain.inCopy === undefined)
  assert.match(describeTask({ id: 'c-1', ...draft }, now), /— numa cópia/)

  assert.ok(checkSettings({ scheduledTasks: [TASK] }).ok)
  assert.ok(!checkSettings({ scheduledTasks: [{ ...TASK, inCopy: 'sim' }] }).ok)
})
