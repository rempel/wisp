// O Jev além do batimento (Fases 117, 119 e 120): o menor modelo de uma tarefa agendada (só desce, e
// só com confiança), os avisos do GitHub que interrompem ou ficam quietos, e a prioridade das
// issues do quadro. Em todos, sem o Jev (falha, fora do formato, exceção), tudo segue como antes.
import { HOME } from './helpers/home'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { test } from 'node:test'
import {
  byPriority,
  ISSUES_PER_CALL,
  issuesQuestions,
  issuesState,
  rankIssues,
  withPriorities
} from '../src/main/board-issues-jev'
import { parseIssues } from '../src/main/board-issues'
import { checkSettings, CONFIG_PATH, loadConfig } from '../src/main/config'
import type { GithubAlert, PullRequest } from '../src/main/github'
import {
  alertsQuestions,
  alertsState,
  gateAlerts,
  MAX_ASKED,
  verdictsOf
} from '../src/main/github-jev'
import {
  gateTaskModel,
  MIN_CONFIDENCE,
  modelOf,
  modelRank,
  routesTask,
  taskModelQuestions,
  taskModelState
} from '../src/main/task-model-jev'
import { DEFAULT_DECISIONS } from '../src/shared/decide'
import type { DecisionAnswer, DecisionRequest, DecisionResult } from '../src/shared/decide'
import type { BoardIssue } from '../src/shared/ipc'
import type { ScheduledTask } from '../src/shared/prompts'

void HOME
const NOW = new Date(2026, 11, 11, 15, 0).getTime()
const ON = { ...DEFAULT_DECISIONS, provider: 'openrouter' as const }

const answered = (answers: Record<string, DecisionAnswer>): DecisionResult => ({
  ok: true,
  answers,
  model: 'typesafe/jev-1.14',
  cost: null,
  ms: 300
})
const failed: DecisionResult = { ok: false, message: 'sem rede' }
const choice = (picked: string, p: number): DecisionAnswer => ({
  type: 'choice',
  choice: picked,
  probabilities: { [picked]: p },
  confidence: null
})
const noul = (p: number): DecisionAnswer => ({ type: 'noul', noul: p })
const score = (value: number): DecisionAnswer => ({
  type: 'score',
  score: value,
  probabilities: {},
  confidence: null
})

// ---- Fase 119: o modelo das tarefas ----

const task: ScheduledTask = {
  id: 'nvda',
  name: 'Monitor NVDA na bolsa',
  prompt: 'Consulte a cotação atual da ação NVDA e responda em até 3 linhas.',
  time: '12:00',
  days: [1, 2, 3, 4, 5],
  folder: null,
  enabled: true
}
const routing = {
  decisions: { ...ON, models: true },
  provider: 'subscription',
  model: null,
  inCopy: false
}

test('o modelo: só as tarefas que se repetem, numa aba, pela assinatura e com o uso ligado', () => {
  assert.equal(routesTask(task, routing), true)
  assert.equal(routesTask(task, { ...routing, decisions: ON }), false)
  assert.equal(
    routesTask(task, { ...routing, decisions: { ...DEFAULT_DECISIONS, models: true } }),
    false
  )
  assert.equal(routesTask(task, { ...routing, provider: 'openrouter' }), false)
  assert.equal(routesTask(task, { ...routing, inCopy: true }), false)
  assert.equal(routesTask({ ...task, repeat: 'once', date: '2026-12-12' }, routing), false)
  // Já no Haiku, não há para onde descer; no Sonnet, ainda dá.
  assert.equal(routesTask(task, { ...routing, model: 'haiku' }), false)
  assert.equal(routesTask(task, { ...routing, model: 'claude-haiku-5-5' }), false)
  assert.equal(routesTask(task, { ...routing, model: 'sonnet' }), true)
})

test('o modelo: a posição de cada nome', () => {
  assert.equal(modelRank('haiku'), 0)
  assert.equal(modelRank('claude-sonnet-5-5'), 1)
  assert.equal(modelRank('opus'), 2)
  assert.equal(modelRank(null), 2)
})

test('o modelo: o estado leva o pedido (cortado) e não o caminho da pasta', () => {
  const long = { ...task, prompt: 'x'.repeat(5000), folder: '/home/eu/segredo' }
  const state = taskModelState(long, NOW)
  assert.equal(state.tarefa, task.name)
  assert.ok(String(state.pedido).length < 4100)
  assert.ok(!JSON.stringify(state).includes('segredo'))
  const { modelo } = taskModelQuestions()
  assert.equal(modelo.type, 'choice')
  assert.deepEqual(Object.keys(modelo.type === 'choice' ? modelo.criteria : {}), [
    'haiku',
    'sonnet',
    'padrao'
  ])
})

test('o modelo: a escolha só desce, e só com confiança', () => {
  assert.equal(modelOf(answered({ modelo: choice('haiku', 0.9) }), null), 'haiku')
  assert.equal(modelOf(answered({ modelo: choice('sonnet', 0.8) }), 'opus'), 'sonnet')
  // Nunca sobe nem fica igual: o de sempre.
  assert.equal(modelOf(answered({ modelo: choice('sonnet', 0.9) }), 'sonnet'), null)
  assert.equal(modelOf(answered({ modelo: choice('sonnet', 0.9) }), 'haiku'), null)
  assert.equal(modelOf(answered({ modelo: choice('padrao', 0.9) }), null), null)
  // Sem confiança, fora do formato ou com falha: o de sempre.
  assert.equal(modelOf(answered({ modelo: choice('haiku', MIN_CONFIDENCE - 0.01) }), null), null)
  assert.equal(modelOf(answered({ modelo: noul(0.9) }), null), null)
  assert.equal(modelOf(answered({}), null), null)
  assert.equal(modelOf(failed, null), null)
})

test('o modelo: a tarefa começa na hora e abre a aba com o modelo do Jev', async () => {
  const runs: (string | null)[] = []
  const asked: DecisionRequest[] = []
  const gate = gateTaskModel(task, {
    decide: async (_, request) => {
      asked.push(request)
      return answered({ modelo: choice('haiku', 0.95) })
    },
    current: () => null,
    run: (model) => {
      runs.push(model)
      return { ok: true }
    },
    now: () => NOW
  })
  assert.deepEqual(gate.result, { ok: true })
  assert.deepEqual(await gate.done, { model: 'haiku', result: { ok: true } })
  assert.deepEqual(runs, ['haiku'])
  assert.equal(asked.length, 1)
})

test('o modelo: com o Jev falhando ou quebrando, a tarefa roda no modelo de sempre', async () => {
  for (const decide of [
    async () => failed,
    async (): Promise<DecisionResult> => {
      throw new Error('quebrou')
    }
  ]) {
    const runs: (string | null)[] = []
    const gate = gateTaskModel(task, {
      decide,
      current: () => null,
      run: (model) => {
        runs.push(model)
        return { ok: false, message: 'abas demais' }
      }
    })
    const done = await gate.done
    assert.deepEqual(runs, [null])
    assert.deepEqual(done.result, { ok: false, message: 'abas demais' })
  }
})

// ---- Fase 117: os avisos do GitHub ----

const pr = (number: number, extra: Partial<PullRequest> = {}): PullRequest => ({
  repo: 'rempel/wisp',
  number,
  title: `PR ${number}`,
  url: `https://github.com/rempel/wisp/pull/${number}`,
  draft: false,
  head: 'abc',
  ci: 'failure',
  decision: null,
  reviews: [],
  ...extra
})
const alerts: GithubAlert[] = [
  { kind: 'ci-failed', pr: pr(1) },
  { kind: 'ci-passed', pr: pr(2, { draft: true }) },
  {
    kind: 'review-requested',
    request: {
      repo: 'outra/coisa',
      number: 3,
      title: 'Revisa?',
      url: 'https://github.com/outra/coisa/pull/3',
      author: 'ana'
    }
  }
]

test('os avisos: uma pergunta por aviso, e o estado com o que cada um é', () => {
  const state = alertsState(alerts, NOW) as { avisos: Record<string, Record<string, unknown>> }
  assert.deepEqual(Object.keys(state.avisos), ['a0', 'a1', 'a2'])
  assert.equal(state.avisos.a1.rascunho, true)
  assert.equal(state.avisos.a2.de, 'ana')
  const questions = alertsQuestions(alerts)
  assert.deepEqual(Object.keys(questions), ['a0', 'a1', 'a2'])
  assert.ok(Object.values(questions).every((question) => question.type === 'choice'))
})

const actions = (result: DecisionResult, list: GithubAlert[]): string[] =>
  verdictsOf(result, list, 0.3).map((verdict) => verdict.action)

test('os avisos: abaixo do limite ficam quietos; sem resposta, interrompem', () => {
  assert.deepEqual(
    actions(answered({ a0: choice('notificar', 0.9), a1: choice('nada', 0.95) }), alerts),
    ['notify', 'nothing', 'notify']
  )
  assert.deepEqual(actions(failed, alerts), ['notify', 'notify', 'notify'])
  // No limite exato, interrompe.
  assert.deepEqual(actions(answered({ a0: choice('notificar', 0.3) }), [alerts[0]]), ['notify'])
})

test('os avisos: além dos que vão para o Jev, interrompem como antes', () => {
  const many: GithubAlert[] = Array.from({ length: MAX_ASKED + 2 }, (_, index) => ({
    kind: 'ci-passed' as const,
    pr: pr(index + 10)
  }))
  assert.equal(Object.keys(alertsQuestions(many)).length, MAX_ASKED)
  const answers = Object.fromEntries(many.map((_, index) => [`a${index}`, choice('diario', 0.9)]))
  const verdicts = actions(answered(answers), many)
  assert.deepEqual(verdicts.slice(0, MAX_ASKED), Array(MAX_ASKED).fill('diary'))
  assert.deepEqual(verdicts.slice(MAX_ASKED), ['notify', 'notify'])
})

test('os avisos: o Jev quebrando deixa todos interromperem', async () => {
  const broke = await gateAlerts(alerts, {
    threshold: 0.3,
    decide: async () => {
      throw new Error('quebrou')
    }
  })
  assert.deepEqual(
    broke.map((verdict) => verdict.action),
    ['notify', 'notify', 'notify']
  )
  const asked: string[] = []
  const ok = await gateAlerts(alerts, {
    threshold: 0.3,
    decide: async (purpose) => {
      asked.push(purpose)
      return answered({
        a0: choice('notificar', 0.8),
        a1: choice('diario', 0.9),
        a2: choice('notificar', 0.7)
      })
    }
  })
  assert.deepEqual(
    ok.map((verdict) => verdict.action),
    ['notify', 'diary', 'notify']
  )
  assert.deepEqual(asked, ['avisos do GitHub'])
})

// ---- Fase 120: a prioridade das issues ----

const issue = (number: number, labels?: string[]): BoardIssue => ({
  repo: 'rempel/wisp',
  number,
  title: `Issue ${number}`,
  url: `https://github.com/rempel/wisp/issues/${number}`,
  folder: null,
  ...(labels ? { labels } : {})
})

test('as issues: as etiquetas vêm do gh, limpas e no máximo 10', () => {
  const parsed = parseIssues({
    data: {
      search: {
        nodes: [
          {
            number: 7,
            title: 'Quebrou o login',
            url: 'https://github.com/rempel/wisp/issues/7',
            repository: { nameWithOwner: 'rempel/wisp' },
            labels: {
              nodes: [
                { name: 'bug' },
                { name: '  muito   urgente ' },
                { name: 3 },
                ...Array.from({ length: 12 }, (_, index) => ({ name: `e${index}` }))
              ]
            }
          },
          {
            number: 8,
            title: 'Sem etiqueta',
            url: 'https://github.com/rempel/wisp/issues/8',
            repository: { nameWithOwner: 'rempel/wisp' }
          }
        ]
      }
    }
  })
  assert.equal(parsed[0].labels?.length, 10)
  assert.deepEqual(parsed[0].labels?.slice(0, 2), ['bug', 'muito urgente'])
  assert.equal('labels' in parsed[1], false)
})

test('as issues: duas perguntas por issue, e o estado sem o texto delas', () => {
  const batch = [issue(1, ['bug']), issue(2)]
  const state = issuesState(batch, NOW) as { issues: Record<string, Record<string, unknown>> }
  assert.deepEqual(Object.keys(state.issues), ['i0', 'i1'])
  assert.deepEqual(state.issues.i0.etiquetas, ['bug'])
  assert.deepEqual(state.issues.i1.etiquetas, [])
  const questions = issuesQuestions(batch)
  assert.deepEqual(Object.keys(questions), ['p0', 's0', 'p1', 's1'])
  assert.equal(questions.p0.type, 'score')
  assert.equal(questions.s0.type, 'noul')
})

test('as issues: a prioridade de cada uma, e as mais urgentes primeiro', () => {
  const batch = [issue(1), issue(2), issue(3)]
  const ranked = withPriorities(
    answered({ p0: score(0.4), s0: noul(0.9), p1: score(2.8), s1: noul(0.2), p2: score(1) }),
    batch
  )
  assert.deepEqual(ranked[0].priority, { score: 0.4, small: 0.9 })
  // Sem as duas respostas, sem prioridade.
  assert.equal(ranked[2].priority, null)
  assert.deepEqual(
    byPriority(ranked).map((item) => item.number),
    [2, 1, 3]
  )
  assert.ok(withPriorities(failed, batch).every((item) => item.priority === null))
})

test('as issues: em lotes, e um lote que falha fica sem prioridade, no fim', async () => {
  const list = Array.from({ length: ISSUES_PER_CALL * 2 + 1 }, (_, index) => issue(index + 1))
  let calls = 0
  const ranked = await rankIssues(list, {
    decide: async (_, request) => {
      calls++
      const ids = Object.keys(request.questions)
      if (ids.length === 2) throw new Error('quebrou')
      return answered(
        Object.fromEntries(ids.map((id) => [id, id.startsWith('p') ? score(1) : noul(0.5)]))
      )
    },
    now: () => NOW
  })
  assert.equal(calls, 3)
  assert.equal(ranked.length, list.length)
  assert.equal(ranked.at(-1)?.number, list.length)
  assert.equal(ranked.at(-1)?.priority, null)
  assert.ok(ranked.slice(0, -1).every((item) => item.priority?.score === 1))
})

// ---- As configurações ----

test('as configurações: um config.json de antes mantém o Jev ligado, com os usos novos desligados', () => {
  mkdirSync(dirname(CONFIG_PATH), { recursive: true })
  writeFileSync(
    CONFIG_PATH,
    JSON.stringify({
      decisions: { provider: 'openrouter', model: null, heartbeat: true, heartbeatThreshold: 0.3 }
    })
  )
  const config = loadConfig()
  assert.deepEqual(config.decisions, {
    provider: 'openrouter',
    model: null,
    heartbeat: true,
    heartbeatThreshold: 0.3,
    models: false,
    github: false,
    issues: false,
    results: false,
    outside: false
  })
  const on = {
    ...config.decisions,
    models: true,
    github: true,
    issues: true,
    results: true,
    outside: true
  }
  assert.deepEqual(checkSettings({ decisions: on }), { ok: true, patch: { decisions: on } })
  const wrong = checkSettings({ decisions: { ...on, github: 'sim' } })
  assert.equal(wrong.ok, false)
})
