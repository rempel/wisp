// Classificar em lote, para o Claude (Fase 118): a ferramenta classify no servidor `desktop`, com
// um Jev de mentira. Os lotes (até 25 itens por pergunta), as respostas item a item nos três tipos,
// um lote que falha fica sem resposta, a ferramenta só aparece com o Jev ligado e sempre pede o
// card (os itens saem da máquina), que diz quantos itens, de onde e a pergunta.
import { HOME } from './helpers/home'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ALWAYS_ASK, SAFE_TOOLS } from '../src/main/claude-settings'
import {
  classifyBatches,
  classifyItems,
  describeClassification,
  itemQuestion,
  MAX_ITEM,
  optionKeys,
  PER_CALL,
  readAnswer
} from '../src/main/mcp-classify'
import type { ClassifyDecide } from '../src/main/mcp-classify'
import { startDesktopServer } from '../src/main/mcp-server'
import { summarize } from '../src/main/phone'
import { classifyLine, describeKind, readClassify } from '../src/shared/classify'
import type { DecisionAnswer, DecisionRequest, DecisionResult } from '../src/shared/decide'

void HOME

const answered = (answers: Record<string, DecisionAnswer>): DecisionResult => ({
  ok: true,
  answers,
  model: 'typesafe/jev-1.14',
  cost: 0.00001,
  ms: 120
})

/** Um Jev de mentira: é bug quando o título fala em quebrar ou erro. */
const jev =
  (asked: DecisionRequest[] = [], fail = new Set<number>()): ClassifyDecide =>
  async (_, request) => {
    const index = asked.push(request) - 1
    if (fail.has(index)) return { ok: false, message: 'O Jev respondeu 503' }
    const items = (request.state as { itens: Record<string, string> }).itens
    return answered(
      Object.fromEntries(
        Object.entries(items).map(([id, item]) => [
          id,
          { type: 'noul', noul: /quebr|erro/i.test(item) ? 0.94 : 0.06 }
        ])
      )
    )
  }

test('as opções: chaves sem acentos, únicas, e o rótulo como critério', () => {
  assert.deepEqual(optionKeys(['Bug', 'Melhoria de código', 'Pergunta?', 'bug', '!!!']), [
    'bug',
    'melhoria-de-codigo',
    'pergunta',
    'bug-4',
    'opcao-5'
  ])
  const question = itemQuestion('escolha', 'Que tipo?', ['Bug', 'Melhoria'], 'i3')
  assert.equal(question.type, 'choice')
  assert.match(question.instructions, /item i3 do estado/)
  assert.deepEqual(question.type === 'choice' ? question.criteria : null, {
    bug: 'Bug',
    melhoria: 'Melhoria'
  })
  assert.equal(itemQuestion('sim-ou-nao', 'É bug?', [], 'i0').type, 'noul')
  const score = itemQuestion('nota', 'Quão urgente?', ['baixa', 'média', 'alta'], 'i0')
  assert.deepEqual(score.type === 'score' ? score.criteria : null, ['baixa', 'média', 'alta'])
})

test('os lotes: até 25 itens por pergunta, cada item cortado', () => {
  const items = Array.from({ length: 60 }, (_, i) => `Issue ${i}`)
  items[3] = 'x'.repeat(5000)
  const batches = classifyBatches(items, 'sim-ou-nao', 'É bug?', [])
  assert.deepEqual(
    batches.map((batch) => batch.start),
    [0, PER_CALL, PER_CALL * 2]
  )
  assert.equal(Object.keys(batches[2].request.questions).length, 10)
  const state = batches[0].request.state as { pergunta: string; itens: Record<string, string> }
  assert.equal(state.pergunta, 'É bug?')
  assert.equal(state.itens.i3.length, MAX_ITEM)
  // Itens que pesam no JSON (as aspas viram \"): o lote fecha antes de passar do que cabe.
  const heavy = classifyBatches(
    Array.from({ length: 40 }, () => '"'.repeat(MAX_ITEM)),
    'sim-ou-nao',
    'x',
    []
  )
  assert.equal(heavy.length, 3)
  assert.ok(heavy.every((batch) => JSON.stringify(batch.request.state).length < 60_000))
})

test('as respostas: sim ou não, uma das opções, ou o nível da nota', () => {
  assert.deepEqual(readAnswer({ type: 'noul', noul: 0.8 }, 'sim-ou-nao', []), {
    label: 'sim',
    p: 0.8
  })
  assert.deepEqual(readAnswer({ type: 'noul', noul: 0.2 }, 'sim-ou-nao', [])?.label, 'não')
  const options = ['Bug', 'Melhoria']
  assert.deepEqual(
    readAnswer(
      { type: 'choice', choice: 'melhoria', probabilities: { melhoria: 0.7 }, confidence: null },
      'escolha',
      options
    ),
    { label: 'Melhoria', p: 0.7 }
  )
  assert.equal(
    readAnswer(
      { type: 'choice', choice: 'outra', probabilities: {}, confidence: null },
      'escolha',
      options
    ),
    null
  )
  assert.deepEqual(
    readAnswer(
      { type: 'score', score: 1.6, probabilities: { '2': 0.55 }, confidence: null },
      'nota',
      ['baixa', 'média', 'alta']
    ),
    { label: 'alta', p: 0.55 }
  )
  // O tipo trocado: sem resposta.
  assert.equal(readAnswer({ type: 'noul', noul: 0.9 }, 'escolha', options), null)
  assert.equal(readAnswer(undefined, 'sim-ou-nao', []), null)
})

test('300 títulos em lotes paralelos; um lote que falha fica sem resposta', async () => {
  const items = Array.from({ length: 300 }, (_, i) =>
    i % 3 === 0 ? `Login quebra no Safari (${i})` : `Melhorar o README (${i})`
  )
  const asked: DecisionRequest[] = []
  const started = Date.now()
  const result = await classifyItems(items, 'sim-ou-nao', 'É bug?', [], jev(asked, new Set([2])))
  assert.ok(Date.now() - started < 5000)
  assert.equal(asked.length, 12)
  assert.equal(result.failed, 1)
  assert.deepEqual(result.errors, ['O Jev respondeu 503'])
  assert.equal(result.answers.filter((answer) => answer === null).length, PER_CALL)
  const text = describeClassification(items, result.answers, 'sim-ou-nao')
  assert.match(text, /^300 itens classificados pelo Jev\. /)
  assert.match(text, /sim: \d+/)
  assert.match(text, /sem resposta: 25/)
  assert.match(text, /\n1\. sim \(sim 94%\) — Login quebra no Safari \(0\)/)
  assert.match(text, /\n2\. não \(sim 6%\) — Melhorar o README \(1\)/)
})

test('o card: quantos itens, de onde, a pergunta e o tipo; no celular também', () => {
  const input = {
    itens: ['a', 'b', 'c'],
    pergunta: 'Que tipo de issue?',
    tipo: 'escolha',
    opcoes: ['Bug', 'Melhoria'],
    origem: 'as issues abertas do rempel/wisp'
  }
  const request = readClassify(input)
  assert.ok(request)
  assert.equal(
    classifyLine(request),
    '3 itens de as issues abertas do rempel/wisp: Que tipo de issue?'
  )
  assert.equal(describeKind(request), 'uma de: Bug, Melhoria')
  assert.equal(readClassify({ ...input, tipo: 'outro' }), null)
  assert.deepEqual(summarize('mcp__desktop__classify', input), {
    denyOnly: false,
    plan: false,
    title: 'O Claude quer classificar itens pelo Jev',
    text: '3 itens de as issues abertas do rempel/wisp: Que tipo de issue?'
  })
  // Sempre o card, em qualquer modo.
  assert.ok(ALWAYS_ASK.includes('mcp__desktop__classify'))
  assert.ok(!SAFE_TOOLS.includes('mcp__desktop__classify'))
})

/** Chama o servidor `desktop` de verdade, pelo HTTP. */
async function withServer(
  decide: () => ClassifyDecide | null,
  run: (rpc: (method: string, params: unknown) => Promise<Record<string, unknown>>) => unknown
): Promise<void> {
  const server = await startDesktopServer({
    requestApproval: async () => ({ allow: false, message: 'não' }),
    notify: () => undefined,
    projectRoots: () => [],
    editorCommand: () => 'code',
    classify: { decide }
  })
  try {
    const desktop = JSON.parse(readFileSync(server.configFor('c0'), 'utf8')).mcpServers.desktop
    await run(async (method, params) => {
      const res = await fetch(desktop.url, {
        method: 'POST',
        headers: {
          ...desktop.headers,
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream'
        },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
      })
      const body = await res.text()
      const line = body.split('\n').find((l) => l.startsWith('data:'))
      return JSON.parse(line ? line.slice(5) : body).result as Record<string, unknown>
    })
  } finally {
    server.close()
  }
}

const names = (result: Record<string, unknown>): string[] =>
  (result.tools as { name: string }[]).map((tool) => tool.name)

test('a ferramenta: só aparece com o Jev ligado, e classifica pelo servidor', async () => {
  await withServer(
    () => null,
    async (rpc) => {
      assert.ok(!names(await rpc('tools/list', {})).includes('classify'))
    }
  )
  let on: ClassifyDecide | null = jev()
  await withServer(
    () => on,
    async (rpc) => {
      assert.ok(names(await rpc('tools/list', {})).includes('classify'))
      const call = (args: unknown) => rpc('tools/call', { name: 'classify', arguments: args })
      const ok = (await call({
        itens: ['O app quebra ao abrir', 'Trocar a cor do botão'],
        pergunta: 'É um bug?',
        tipo: 'sim-ou-nao',
        origem: 'duas issues'
      })) as { isError?: boolean; content: { text: string }[] }
      assert.equal(ok.isError, undefined)
      assert.match(ok.content[0].text, /1\. sim \(sim 94%\) — O app quebra ao abrir/)
      const missing = (await call({
        itens: ['a'],
        pergunta: 'Que tipo?',
        tipo: 'escolha',
        origem: 'x'
      })) as { isError?: boolean; content: { text: string }[] }
      assert.equal(missing.isError, true)
      assert.match(missing.content[0].text, /de 2 a 10 `opcoes`/)
      // Desligado depois: a próxima lista já vem sem ela (o servidor monta as ferramentas a cada
      // pedido).
      on = null
      assert.ok(!names(await rpc('tools/list', {})).includes('classify'))
    }
  )
})
