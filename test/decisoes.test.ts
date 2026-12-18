// As decisões rápidas (Fase 115): o decisor manda o estado e as perguntas ao Jev pela OpenRouter
// ou pela TypeSafe, com a chave do chaveiro, confere a resposta inteira e anota cada decisão (sem
// o estado). Desligado, nada sai; qualquer falha volta como "sem decisão".
import { HOME } from './helpers/home'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { checkSettings, getConfig } from '../src/main/config'
import { decideEndpoint, Decider, MAX_STATE, TYPESAFE_SECRET } from '../src/main/decide'
import { looksLikeTypesafeKey, testRequest } from '../src/main/decide-ipc'
import { OPENROUTER_SECRET } from '../src/main/openrouter'
import {
  DEFAULT_DECISIONS,
  describeAnswer,
  describeTest,
  parseDecision
} from '../src/shared/decide'
import type { DecisionQuestion, DecisionsConfig } from '../src/shared/decide'

const questions: Record<string, DecisionQuestion> = {
  urgente: { type: 'noul', instructions: 'Precisa de atenção agora?' },
  area: {
    type: 'choice',
    instructions: 'Qual área?',
    criteria: { pagamentos: 'Pagamentos', outra: 'Outra' }
  },
  gravidade: { type: 'score', instructions: 'Quão grave?', criteria: ['baixa', 'média', 'alta'] }
}

const good = {
  id: 'dec_1',
  model: 'typesafe/jev-1.14',
  provider: 'TypeSafe',
  answers: {
    urgente: { type: 'noul', noul: 0.82 },
    area: {
      type: 'choice',
      choice: 'pagamentos',
      probabilities: { pagamentos: 0.9, outra: 0.1 },
      confidence: 0.8
    },
    gravidade: {
      type: 'score',
      score: 1.7,
      legend: ['baixa', 'média', 'alta'],
      probabilities: { '0': 0.05, '1': 0.2, '2': 0.75 },
      confidence: 0.7
    }
  },
  usage: { input_tokens: 120, output_tokens: 3, cost: 0.000005 }
}

test('a resposta certa vira as respostas, o modelo e o custo', () => {
  const parsed = parseDecision(good, questions)
  assert.ok(!('error' in parsed))
  assert.equal(parsed.model, 'typesafe/jev-1.14')
  assert.equal(parsed.cost, 0.000005)
  assert.deepEqual(parsed.answers.urgente, { type: 'noul', noul: 0.82 })
  assert.deepEqual(parsed.answers.area, {
    type: 'choice',
    choice: 'pagamentos',
    probabilities: { pagamentos: 0.9, outra: 0.1 },
    confidence: 0.8
  })
  assert.equal(parsed.answers.gravidade.type, 'score')
  // As probabilidades e a confiança são opcionais na documentação.
  const bare = parseDecision(
    {
      answers: {
        urgente: { type: 'noul', noul: 0 },
        area: { type: 'choice', choice: 'outra' },
        gravidade: { type: 'score', score: 0, confidence: null }
      }
    },
    questions
  )
  assert.ok(!('error' in bare))
  assert.equal(bare.model, '')
  assert.equal(bare.cost, null)
  assert.deepEqual(bare.answers.area, {
    type: 'choice',
    choice: 'outra',
    probabilities: {},
    confidence: null
  })
})

test('qualquer coisa fora do formato é um erro, nunca um padrão', () => {
  const broken = (answers: Record<string, unknown>): string => {
    const parsed = parseDecision({ ...good, answers: { ...good.answers, ...answers } }, questions)
    assert.ok('error' in parsed, JSON.stringify(answers))
    return parsed.error
  }
  assert.ok('error' in parseDecision(null, questions))
  assert.ok('error' in parseDecision('texto', questions))
  assert.ok('error' in parseDecision({ answers: [] }, questions))
  assert.match(broken({ urgente: undefined }), /faltou a resposta de urgente/)
  assert.match(broken({ urgente: { type: 'score', score: 1 } }), /outro tipo/)
  assert.match(broken({ urgente: { type: 'noul', noul: 1.2 } }), /probabilidade/)
  assert.match(broken({ urgente: { type: 'noul', noul: '0.5' } }), /probabilidade/)
  assert.match(broken({ area: { type: 'choice', choice: 'rh' } }), /não é uma das opções/)
  assert.match(
    broken({ area: { type: 'choice', choice: 'outra', probabilities: { rh: 1 } } }),
    /probabilidades/
  )
  assert.match(
    broken({ area: { type: 'choice', choice: 'outra', confidence: 2 } }),
    /probabilidades/
  )
  assert.match(broken({ gravidade: { type: 'score', score: 2.5 } }), /fora da escala/)
  assert.match(broken({ gravidade: { type: 'score', score: -0.1 } }), /fora da escala/)
  assert.match(
    broken({ gravidade: { type: 'score', score: 1, probabilities: { '3': 1 } } }),
    /probabilidades/
  )
  // Um custo estranho não derruba a decisão: só some.
  const parsed = parseDecision({ ...good, usage: { cost: -1 } }, questions)
  assert.ok(!('error' in parsed))
  assert.equal(parsed.cost, null)
})

test('cada resposta em poucas palavras', () => {
  assert.equal(describeAnswer({ type: 'noul', noul: 0.123 }), 'sim 12%')
  assert.equal(
    describeAnswer({
      type: 'choice',
      choice: 'pagamentos',
      probabilities: { pagamentos: 0.78 },
      confidence: null
    }),
    'pagamentos 78%'
  )
  assert.equal(
    describeAnswer({ type: 'choice', choice: 'outra', probabilities: {}, confidence: null }),
    'outra'
  )
  assert.equal(
    describeAnswer({ type: 'score', score: 1.234, probabilities: {}, confidence: 0.5 }),
    'nota 1.23'
  )
})

test('o endereço de cada provedor, trocável para os testes', () => {
  assert.equal(decideEndpoint('openrouter', {}), 'https://openrouter.ai/api/alpha/decisions')
  assert.equal(decideEndpoint('typesafe', {}), 'https://api.typesafe.ai/v1/systemone')
  assert.equal(
    decideEndpoint('openrouter', { WISP_OPENROUTER_URL: 'http://127.0.0.1:9/api/' }),
    'http://127.0.0.1:9/api/alpha/decisions'
  )
  assert.equal(
    decideEndpoint('typesafe', { WISP_TYPESAFE_URL: 'http://127.0.0.1:9' }),
    'http://127.0.0.1:9/v1/systemone'
  )
})

interface Sent {
  url: string
  headers: Record<string, string>
  body: Record<string, unknown>
}

let files = 0
function make(
  config: Partial<DecisionsConfig>,
  answer: (sent: Sent) => Response | Promise<Response>,
  keys: Record<string, string | null> = {
    [OPENROUTER_SECRET]: 'sk-or-v1-teste',
    [TYPESAFE_SECRET]: 'ts-chave-de-teste-1234'
  }
): { decider: Decider; sent: Sent[]; file: string; asked: string[] } {
  const sent: Sent[] = []
  const asked: string[] = []
  const file = join(HOME, 'decisoes', `decisoes-${++files}.json`)
  const decider = new Decider({
    config: () => ({ ...DEFAULT_DECISIONS, ...config }),
    readKey: async (name) => {
      asked.push(name)
      return keys[name] ?? null
    },
    fetch: (async (url: string, init: RequestInit) => {
      const one: Sent = {
        url,
        headers: init.headers as Record<string, string>,
        body: JSON.parse(init.body as string) as Record<string, unknown>
      }
      sent.push(one)
      return answer(one)
    }) as unknown as typeof fetch,
    file,
    env: {}
  })
  return { decider, sent, file, asked }
}

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const request = { state: { segredo: 'o estado do usuário' }, questions }

test('desligado: nada sai, nada se anota', async () => {
  const { decider, sent, file, asked } = make({ provider: null }, () => json(good))
  assert.equal(decider.enabled, false)
  const result = await decider.decide('teste', request)
  assert.deepEqual(result, { ok: false, message: 'As decisões rápidas estão desligadas.' })
  assert.equal(sent.length, 0)
  assert.equal(asked.length, 0)
  assert.throws(() => statSync(file))
  assert.deepEqual(decider.recent(), [])
})

test('pela OpenRouter: a chave das conversas, o modelo padrão e o corpo da API', async () => {
  const { decider, sent, asked } = make({ provider: 'openrouter' }, () => json(good))
  assert.equal(decider.enabled, true)
  const result = await decider.decide('batimento', request)
  assert.ok(result.ok)
  assert.equal(result.model, 'typesafe/jev-1.14')
  assert.equal(result.cost, 0.000005)
  assert.equal(result.answers.area.type, 'choice')
  assert.deepEqual(asked, [OPENROUTER_SECRET])
  assert.equal(sent.length, 1)
  assert.equal(sent[0].url, 'https://openrouter.ai/api/alpha/decisions')
  assert.equal(sent[0].headers.authorization, 'Bearer sk-or-v1-teste')
  assert.deepEqual(sent[0].body, { model: 'typesafe/jev-1.14', ...request })
})

test('pela TypeSafe: a chave própria, e o modelo das configurações', async () => {
  const { decider, sent, asked } = make({ provider: 'typesafe', model: 'jev-latest' }, () =>
    json({ ...good, model: undefined })
  )
  const result = await decider.decide('batimento', request)
  assert.ok(result.ok)
  // Sem o modelo na resposta, vale o que foi pedido.
  assert.equal(result.model, 'jev-latest')
  assert.deepEqual(asked, [TYPESAFE_SECRET])
  assert.equal(sent[0].url, 'https://api.typesafe.ai/v1/systemone')
  assert.equal(sent[0].headers.authorization, 'Bearer ts-chave-de-teste-1234')
  assert.equal(sent[0].body.model, 'jev-latest')
})

test('sem chave: nem tenta, e diz onde guardar', async () => {
  const openrouter = make({ provider: 'openrouter' }, () => json(good), {})
  const one = await openrouter.decider.decide('batimento', request)
  assert.equal(one.ok, false)
  assert.match(!one.ok ? one.message : '', /Falta a chave da OpenRouter/)
  assert.equal(openrouter.sent.length, 0)
  const typesafe = make({ provider: 'typesafe' }, () => json(good), {
    [TYPESAFE_SECRET]: '   '
  })
  const two = await typesafe.decider.decide('batimento', request)
  assert.match(!two.ok ? two.message : '', /Falta a chave da TypeSafe/)
  // Um chaveiro que falha vale como sem chave.
  const locked = new Decider({
    config: () => ({ ...DEFAULT_DECISIONS, provider: 'typesafe' }),
    readKey: async () => {
      throw new Error('trancado')
    },
    fetch: (async () => json(good)) as unknown as typeof fetch,
    file: join(HOME, 'decisoes', 'trancado.json'),
    env: {}
  })
  const three = await locked.decide('batimento', request)
  assert.match(!three.ok ? three.message : '', /Falta a chave da TypeSafe/)
})

test('as falhas do provedor voltam como "sem decisão", com o motivo', async () => {
  const refused = make({ provider: 'openrouter' }, () => json({ error: { message: 'x' } }, 401))
  const one = await refused.decider.decide('batimento', request)
  assert.deepEqual(one, { ok: false, message: 'O provedor recusou a chave (401).' })
  const busy = make({ provider: 'openrouter' }, () =>
    json({ error: { message: 'Rate limit exceeded' } }, 429)
  )
  assert.deepEqual(await busy.decider.decide('batimento', request), {
    ok: false,
    message: 'O Jev respondeu 429: Rate limit exceeded'
  })
  const empty = make({ provider: 'openrouter' }, () => new Response('', { status: 502 }))
  assert.deepEqual(await empty.decider.decide('batimento', request), {
    ok: false,
    message: 'O Jev respondeu 502.'
  })
  const down = make({ provider: 'openrouter' }, () => {
    throw new Error('getaddrinfo ENOTFOUND openrouter.ai')
  })
  const four = await down.decider.decide('batimento', request)
  assert.match(!four.ok ? four.message : '', /Não consegui falar com o Jev \(getaddrinfo/)
  const odd = make({ provider: 'openrouter' }, () =>
    json({ answers: { urgente: { type: 'noul', noul: 0.5 } } })
  )
  const five = await odd.decider.decide('batimento', request)
  assert.match(!five.ok ? five.message : '', /fora do formato: faltou a resposta de area/)
})

test('um estado grande demais não sai', async () => {
  const { decider, sent } = make({ provider: 'openrouter' }, () => json(good))
  const result = await decider.decide('batimento', {
    state: 'x'.repeat(MAX_STATE + 10),
    questions
  })
  assert.equal(result.ok, false)
  assert.match(!result.ok ? result.message : '', /passou de/)
  assert.equal(sent.length, 0)
})

test('cada decisão fica anotada sem o estado, e o arquivo é só seu', async () => {
  const { decider, file } = make({ provider: 'openrouter' }, (one) =>
    one.body.state === 'falha' ? json({}, 500) : json(good)
  )
  await decider.decide('batimento', request)
  await decider.decide('teste das configurações', { state: 'falha', questions })
  const raw = readFileSync(file, 'utf8')
  assert.ok(!raw.includes('o estado do usuário'))
  assert.ok(!raw.includes('segredo'))
  if (process.platform !== 'win32') assert.equal(statSync(file).mode & 0o777, 0o600)
  const recent = decider.recent()
  assert.equal(recent.length, 2)
  assert.equal(recent[0].purpose, 'teste das configurações')
  assert.equal(recent[0].ok, false)
  assert.equal(recent[0].summary, 'O Jev respondeu 500.')
  assert.equal(recent[0].model, null)
  assert.equal(recent[1].purpose, 'batimento')
  assert.equal(recent[1].ok, true)
  assert.equal(recent[1].summary, 'urgente: sim 82%; area: pagamentos 90%; gravidade: nota 1.70')
  assert.equal(recent[1].model, 'typesafe/jev-1.14')
  assert.equal(recent[1].cost, 0.000005)
})

test('o registro guarda só as últimas 200', async () => {
  const { decider } = make({ provider: 'openrouter' }, () => json(good))
  for (let index = 0; index < 205; index++) await decider.decide(`n${index}`, request)
  const recent = decider.recent()
  assert.equal(recent.length, 200)
  assert.equal(recent[0].purpose, 'n204')
  assert.equal(recent.at(-1)?.purpose, 'n5')
})

test('as configurações: desligado por padrão, e cada campo conferido', () => {
  assert.deepEqual(getConfig().decisions, DEFAULT_DECISIONS)
  assert.equal(DEFAULT_DECISIONS.provider, null)
  assert.equal(DEFAULT_DECISIONS.heartbeat, false)
  const ok = {
    provider: 'typesafe',
    model: 'jev-1.14',
    heartbeat: true,
    heartbeatThreshold: 0.15
  }
  // Os usos das Fases 117, 119 e 120 que faltam vêm desligados.
  assert.deepEqual(checkSettings({ decisions: ok }), {
    ok: true,
    patch: {
      decisions: {
        ...ok,
        models: false,
        github: false,
        issues: false,
        results: false,
        outside: false
      }
    }
  })
  for (const wrong of [
    { ...ok, provider: 'openai' },
    { ...ok, model: 'jev 1.14; rm -rf' },
    { ...ok, heartbeatThreshold: 1 },
    { ...ok, heartbeatThreshold: 0 },
    { ...ok, heartbeat: 'sim' }
  ]) {
    const checked = checkSettings({ decisions: wrong })
    assert.equal(checked.ok, false, JSON.stringify(wrong))
    assert.equal(!checked.ok && checked.field, 'decisions')
  }
})

test('o Testar: as três formas de pergunta, e o resultado numa linha', () => {
  const sample = testRequest()
  assert.deepEqual(
    Object.values(sample.questions).map((question) => question.type),
    ['noul', 'choice', 'score']
  )
  assert.equal(
    describeTest({
      ok: true,
      answers: { urgente: { type: 'noul', noul: 0.9 } },
      model: 'typesafe/jev-1.14',
      cost: null,
      ms: 180
    }),
    'Respondeu em 180 ms (typesafe/jev-1.14): urgente: sim 90%.'
  )
  assert.equal(describeTest({ ok: false, message: 'Falta a chave.' }), 'Falta a chave.')
  assert.equal(looksLikeTypesafeKey('ts-chave-de-teste-1234'), true)
  assert.equal(looksLikeTypesafeKey('curta'), false)
  assert.equal(looksLikeTypesafeKey('tem espaço no meio da chave'), false)
})
