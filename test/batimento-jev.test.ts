// O batimento pergunta ao Jev antes (Fase 116): o estado junta o checklist e as fontes (cortadas,
// sem esperar para sempre), e o veredito decide se o Claude abre. Desligado, sem chave ou com
// qualquer falha, o Claude abre como antes; abaixo do limite, só o diário anota.
import './helpers/home'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  gateHeartbeat,
  heartbeatQuestions,
  heartbeatState,
  verdictOf
} from '../src/main/heartbeat-jev'
import type { HeartbeatGateDeps } from '../src/main/heartbeat-jev'
import { DEFAULT_DECISIONS, HEARTBEAT_THRESHOLDS } from '../src/shared/decide'
import type { DecisionRequest, DecisionResult, DecisionsConfig } from '../src/shared/decide'
import type { Todo } from '../src/shared/ipc'
import type { ScheduledTask } from '../src/shared/prompts'

const NOW = new Date(2026, 11, 11, 13, 0).getTime()
const HOUR = 60 * 60_000

const task: ScheduledTask = {
  id: 'batimento-13:00',
  name: 'Batimento das 13:00',
  prompt: '',
  time: '13:00',
  days: [1, 2, 3, 4, 5],
  folder: null,
  enabled: true
}

const todo = (text: string, extra: Partial<Todo> = {}): Todo => ({
  id: text,
  text,
  due: null,
  star: false,
  doneAt: null,
  createdAt: NOW - HOUR,
  by: 'voce',
  ...extra
})

test('o estado: a hora, o checklist sem comentários e cada fonte que houver', async () => {
  const state = await heartbeatState(
    {
      agenda: async () => 'Hoje: 14:00 Reunião com o time',
      github: async () => 'CI falhou no PR #12',
      reminders: () => [{ id: 'r1', text: 'Ligar para a escola', at: NOW + HOUR, createdAt: NOW }],
      todos: () => [
        todo('Mandar o relatório', { due: NOW - HOUR, star: true }),
        todo('Feita', { doneAt: NOW - HOUR }),
        todo('Sem prazo')
      ],
      diary: () => '## O diário de ontem\n- 18:00 ficou faltando revisar o PR #12'
    },
    '# Checklist\n<!-- só um comentário -->\n- A agenda',
    NOW
  )
  assert.equal(typeof state.agora, 'string')
  assert.equal(state.checklist, '# Checklist\n\n- A agenda')
  assert.equal(state.agenda, 'Hoje: 14:00 Reunião com o time')
  assert.equal(state.github, 'CI falhou no PR #12')
  const reminders = state.lembretes as { texto: string; quando: string }[]
  assert.equal(reminders.length, 1)
  assert.equal(reminders[0].texto, 'Ligar para a escola')
  assert.match(reminders[0].quando, /14:00/)
  const todos = state.tarefas as { texto: string; prazo?: string; importante?: boolean }[]
  assert.deepEqual(
    todos.map((item) => item.texto),
    ['Mandar o relatório', 'Sem prazo']
  )
  assert.match(todos[0].prazo ?? '', /vencida/)
  assert.equal(todos[0].importante, true)
  assert.equal(todos[1].prazo, undefined)
  assert.match(String(state.diario), /revisar o PR #12/)
})

test('o estado: fonte desligada some, lenta ou com erro vai sem ela, e o grande é cortado', async () => {
  const state = await heartbeatState(
    {
      agenda: () => null,
      github: () => new Promise<string>(() => {}),
      todos: () => [],
      diary: () => 'x'.repeat(10_000)
    },
    '- o checklist',
    NOW,
    20
  )
  assert.equal('agenda' in state, false)
  assert.equal('github' in state, false)
  assert.equal('lembretes' in state, false)
  assert.deepEqual(state.tarefas, [])
  assert.ok(String(state.diario).length < 6100)
  assert.match(String(state.diario), /\(cortado\)$/)
  const failed = await heartbeatState(
    { github: () => Promise.reject(new Error('sem gh')) },
    '',
    NOW
  )
  assert.equal('github' in failed, false)
})

test('as perguntas: a atenção (sim ou não) e a urgência (de nada a agora)', () => {
  const questions = heartbeatQuestions()
  assert.equal(questions.atencao.type, 'noul')
  assert.equal(questions.urgencia.type, 'score')
  assert.equal(questions.urgencia.type === 'score' && questions.urgencia.criteria.length, 4)
})

const answered = (attention: number, urgency = 0): DecisionResult => ({
  ok: true,
  answers: {
    atencao: { type: 'noul', noul: attention },
    urgencia: { type: 'score', score: urgency, probabilities: {}, confidence: null }
  },
  model: 'typesafe/jev-1.14',
  cost: null,
  ms: 120
})

test('o veredito: abaixo do limite não abre; acima, para agora ou sem decisão, abre', () => {
  const quiet = verdictOf(answered(0.12), 0.3, 'Batimento das 13:00')
  assert.deepEqual(quiet, {
    run: false,
    chance: 0.12,
    line: 'Batimento das 13:00: o Jev conferiu (12% de haver algo), e o Claude não abriu.'
  })
  assert.deepEqual(verdictOf(answered(0.3), 0.3, 'x'), { run: true, chance: 0.3 })
  assert.deepEqual(verdictOf(answered(0.8), 0.5, 'x'), { run: true, chance: 0.8 })
  // Pouca chance, mas o que há é para agora: abre.
  assert.deepEqual(verdictOf(answered(0.1, 2.7), 0.3, 'x'), { run: true, chance: 0.1 })
  assert.equal(verdictOf(answered(0.1, 2.2), 0.3, 'x').run, false)
  // O mesmo estado, com cada limite.
  assert.equal(verdictOf(answered(0.2), HEARTBEAT_THRESHOLDS.cauteloso, 'x').run, true)
  assert.equal(verdictOf(answered(0.2), HEARTBEAT_THRESHOLDS.equilibrado, 'x').run, false)
  assert.equal(verdictOf(answered(0.4), HEARTBEAT_THRESHOLDS.economico, 'x').run, false)
  assert.deepEqual(verdictOf({ ok: false, message: 'sem rede' }, 0.3, 'x'), {
    run: true,
    chance: null
  })
  assert.deepEqual(verdictOf({ ok: true, answers: {}, model: 'm', cost: null, ms: 1 }, 0.3, 'x'), {
    run: true,
    chance: null
  })
})

function gate(
  config: Partial<DecisionsConfig>,
  decide: (purpose: string, request: DecisionRequest) => Promise<DecisionResult>
): { deps: HeartbeatGateDeps; claude: number[]; diary: string[]; asked: string[] } {
  const claude: number[] = []
  const diary: string[] = []
  const asked: string[] = []
  return {
    claude,
    diary,
    asked,
    deps: {
      config: () => ({ ...DEFAULT_DECISIONS, ...config }),
      decide: async (purpose, request) => {
        asked.push(purpose)
        return decide(purpose, request)
      },
      sources: { github: async () => 'tudo verde' },
      checklist: () => '- o GitHub',
      runClaude: () => {
        claude.push(1)
        return { ok: true }
      },
      diary: (line) => diary.push(line),
      now: () => NOW,
      waitMs: 20
    }
  }
}

test('desligado (sem provedor ou sem o batimento): o Claude abre na hora, sem perguntar', async () => {
  for (const config of [
    { provider: null, heartbeat: true },
    { provider: 'openrouter' as const, heartbeat: false }
  ]) {
    const { deps, claude, asked } = gate(config, async () => answered(0))
    const { result, done } = gateHeartbeat(task, deps)
    assert.deepEqual(result, { ok: true })
    assert.equal(claude.length, 1)
    assert.equal(await done, null)
    assert.equal(asked.length, 0)
  }
  // E o que o Claude responder volta para quem pediu (o "Rodar agora").
  const { deps } = gate({ provider: null }, async () => answered(0))
  deps.runClaude = () => ({ ok: false, message: 'O Wisp ainda está abrindo.' })
  assert.deepEqual(gateHeartbeat(task, deps).result, {
    ok: false,
    message: 'O Wisp ainda está abrindo.'
  })
})

test('ligado e sem nada: o Claude não abre, e o diário diz que o Jev conferiu', async () => {
  let sent: DecisionRequest | null = null
  const { deps, claude, diary, asked } = gate(
    { provider: 'openrouter', heartbeat: true, heartbeatThreshold: 0.3 },
    async (_purpose, request) => {
      sent = request
      return answered(0.07)
    }
  )
  const { result, done } = gateHeartbeat(task, deps)
  assert.deepEqual(result, { ok: true })
  const verdict = await done
  assert.equal(verdict?.run, false)
  assert.equal(claude.length, 0)
  assert.deepEqual(diary, [
    'Batimento das 13:00: o Jev conferiu (7% de haver algo), e o Claude não abriu.'
  ])
  assert.deepEqual(asked, ['batimento das 13:00'])
  const request = sent as DecisionRequest | null
  assert.equal((request?.state as Record<string, unknown>).github, 'tudo verde')
  assert.deepEqual(Object.keys(request?.questions ?? {}), ['atencao', 'urgencia'])
})

test('ligado e com algo: o Claude abre como antes, e o diário fica com ele', async () => {
  const { deps, claude, diary } = gate({ provider: 'typesafe', heartbeat: true }, async () =>
    answered(0.91, 2)
  )
  const verdict = await gateHeartbeat(task, deps).done
  assert.deepEqual(verdict, { run: true, chance: 0.91 })
  assert.equal(claude.length, 1)
  assert.deepEqual(diary, [])
})

test('ligado, mas o Jev falhou (sem rede, sem chave, erro): o Claude abre como antes', async () => {
  const failing = gate({ provider: 'openrouter', heartbeat: true }, async () => ({
    ok: false,
    message: 'Não consegui falar com o Jev (getaddrinfo ENOTFOUND).'
  }))
  assert.deepEqual(await gateHeartbeat(task, failing.deps).done, { run: true, chance: null })
  assert.equal(failing.claude.length, 1)
  assert.deepEqual(failing.diary, [])
  const throwing = gate({ provider: 'openrouter', heartbeat: true }, async () => {
    throw new Error('inesperado')
  })
  assert.deepEqual(await gateHeartbeat(task, throwing.deps).done, { run: true, chance: null })
  assert.equal(throwing.claude.length, 1)
  // Uma fonte que quebra também não segura o batimento.
  const broken = gate({ provider: 'openrouter', heartbeat: true }, async () => answered(0.9))
  broken.deps.checklist = () => {
    throw new Error('sem disco')
  }
  assert.deepEqual(await gateHeartbeat(task, broken.deps).done, { run: true, chance: null })
  assert.equal(broken.claude.length, 1)
})
