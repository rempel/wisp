// As decisões rápidas e o batimento com o Jev (Fases 115 e 116), de ponta a ponta, com um Jev de
// mentira (a System One da TypeSafe, num servidor local) e um chaveiro de mentira: desligado, o
// batimento abre o Claude como antes e nada sai; a TypeSafe escolhida, a chave vai para o
// chaveiro (nunca para o config.json) e o Testar responde; com o batimento perguntando antes, um
// estado sem nada não abre o Claude e o diário diz que o Jev conferiu; com algo, o Claude abre e
// o aviso chega como antes; sem o Jev (um erro), o Claude abre como antes.
// Uso: node e2e/decisoes.mjs (veja e2e/run.sh).
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import {
  checks,
  connect,
  dataDir,
  fakeLog,
  ROOT,
  settingsCategory,
  sleep,
  startApp,
  stopApp,
  testHome,
  waitFor,
  wisp
} from './lib.mjs'

const { check, failed } = checks()
const KEY = 'ts-e2e-0123456789abcdef'
const home = testHome({
  heartbeat: true,
  heartbeatTimes: ['03:00'],
  heartbeatDays: [0, 1, 2, 3, 4, 5, 6]
})
const memoryDir = join(dataDir(home.home), 'memoria')
mkdirSync(memoryDir, { recursive: true })
const writeChecklist = (text) => writeFileSync(join(memoryDir, 'CHECKLIST.md'), text)
const diary = () => {
  try {
    return readdirSync(join(memoryDir, 'diario'))
      .map((name) => readFileSync(join(memoryDir, 'diario', name), 'utf8'))
      .join('\n')
  } catch {
    return ''
  }
}
const configText = () => readFileSync(join(home.home, '.config/wisp/config.json'), 'utf8')
const config = () => JSON.parse(configText())
const spawns = () => fakeLog(home, 'spawns').length
writeChecklist('# Checklist\n\n- A agenda de hoje. [quieto]\n')

// O Jev de mentira: a resposta do Testar e a do batimento (com a chance que o roteiro pedir).
const requests = []
let attention = 0.05
let failWith = 0
const server = createServer((req, res) => {
  let raw = ''
  req.on('data', (chunk) => (raw += chunk))
  req.on('end', () => {
    res.setHeader('content-type', 'application/json')
    const body = JSON.parse(raw || '{}')
    requests.push({ url: req.url, auth: req.headers.authorization, body })
    if (req.url !== '/v1/systemone' || req.headers.authorization !== `Bearer ${KEY}`) {
      res.statusCode = req.url === '/v1/systemone' ? 401 : 404
      return res.end('{"error":{"message":"não"}}')
    }
    if (failWith) {
      res.statusCode = failWith
      return res.end('{"error":{"message":"fora do ar"}}')
    }
    const answers = body.questions.atencao
      ? {
          atencao: { type: 'noul', noul: attention },
          urgencia: { type: 'score', score: attention * 3, confidence: 0.6 }
        }
      : {
          urgente: { type: 'noul', noul: 0.91 },
          area: {
            type: 'choice',
            choice: 'pagamentos',
            probabilities: { pagamentos: 0.88, infraestrutura: 0.1, outra: 0.02 },
            confidence: 0.8
          },
          gravidade: { type: 'score', score: 1.8, confidence: 0.7 }
        }
    res.end(
      JSON.stringify({
        id: 'dec_e2e',
        model: body.model,
        provider: 'TypeSafe',
        answers,
        usage: { input_tokens: 90, output_tokens: 3, cost: 0.000004 }
      })
    )
  })
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const url = `http://127.0.0.1:${server.address().port}`

// Um D-Bus só deste teste, com o chaveiro de mentira.
const secretsFile = join(home.home, 'secrets.json')
const [address, busPid] = execFileSync(
  'dbus-daemon',
  ['--session', '--fork', '--print-address=1', '--print-pid=1'],
  { env: { ...process.env, HOME: home.home } }
)
  .toString()
  .trim()
  .split('\n')
const bundle = join(home.home, 'fake-secret-service.mjs')
execFileSync(join(ROOT, 'node_modules/.bin/esbuild'), [
  join(ROOT, 'test/fixtures/fake-secret-service.ts'),
  '--bundle',
  '--platform=node',
  '--format=esm',
  `--outfile=${bundle}`,
  '--log-level=warning'
])
const keyring = spawn(process.execPath, [bundle], {
  env: { ...process.env, DBUS_SESSION_BUS_ADDRESS: address, FAKE_SECRETS_FILE: secretsFile },
  stdio: ['ignore', 'pipe', 'inherit']
})
await new Promise((resolve) => keyring.stdout.once('data', resolve))
const secrets = () => {
  try {
    return JSON.parse(readFileSync(secretsFile, 'utf8'))
  } catch {
    return []
  }
}

const mascot = await startApp(home, { DBUS_SESSION_BUS_ADDRESS: address, WISP_TYPESAFE_URL: url })
wisp(home, '--show')
const chat = await connect('/chat/')
const ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)
const tabs = () => ev(`document.querySelectorAll('.tab').length`)
const section = `[...document.querySelectorAll('.settings-section')].find(s => s.querySelector('h2')?.textContent === 'Decisões rápidas (Jev)')`

console.log('== Desligado: o batimento como antes')
const before = spawns()
const off = await ev(`window.wisp.settings.runTask('batimento-03:00')`)
check('D1 o batimento roda', off?.ok === true, JSON.stringify(off))
const offNoted = await waitFor(
  () => (/Batimento das 03:00: conferiu, nada de novo/.test(diary()) ? true : null),
  15000
)
check('D2 o Claude abriu e conferiu, como antes', !!offNoted && spawns() > before, diary())
check('D3 e nada foi para o Jev', requests.length === 0, JSON.stringify(requests))
await waitFor(async () => ((await tabs()) === 1 ? true : null), 8000)

console.log('== A seção, a chave e o Testar')
await ev(`document.querySelector('.header .icon-button[aria-label="Configurações"]').click()`)
await waitFor(() => ev(`!!document.querySelector('.settings-category')`), 5000)
await settingsCategory(ev, 'Assistente')
const shown = await waitFor(() => ev(`!!(${section})`), 5000)
check(
  'D4 a seção aparece no Assistente, desligada',
  !!shown && (await ev(`(${section}).querySelector('select').value`)) === '',
  await ev(`(${section})?.innerText ?? null`)
)
await ev(
  `(() => { const select = (${section}).querySelector('select'); const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(select, 'typesafe'); select.dispatchEvent(new Event('change', { bubbles: true })) })()`
)
const chosen = await waitFor(
  () => (config().decisions?.provider === 'typesafe' ? true : null),
  5000
)
check('D5 a TypeSafe escolhida vai para o config.json', !!chosen, configText())
await waitFor(() => ev(`!!(${section}).querySelector('.openrouter-key input')`), 5000)
await ev(
  `(() => { const input = (${section}).querySelector('.openrouter-key input'); input.focus(); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(input, ${JSON.stringify(KEY)}); input.dispatchEvent(new Event('input', { bubbles: true })) })()`
)
await ev(
  `[...(${section}).querySelectorAll('.openrouter-key button')].find(b => b.textContent === 'Guardar').click()`
)
const keyMessage = await waitFor(
  () =>
    ev(
      `[...(${section}).querySelectorAll('[role="status"]')].map(e => e.textContent).find(t => /chaveiro/.test(t)) ?? null`
    ),
  8000
)
const stored = secrets()
check(
  'D6 a chave vai para o chaveiro, nunca para o config.json',
  /A chave está no chaveiro/.test(keyMessage ?? '') &&
    stored.some((item) => item.value === KEY && item.label === 'Wisp: chave da TypeSafe') &&
    !configText().includes(KEY),
  `${keyMessage} ${JSON.stringify(stored.map((item) => item.label))}`
)
await ev(
  `[...(${section}).querySelectorAll('button')].find(b => b.textContent === 'Testar').click()`
)
const tested = await waitFor(
  () =>
    ev(
      `[...(${section}).querySelectorAll('[role="status"]')].map(e => e.textContent).find(t => /Respondeu em/.test(t)) ?? null`
    ),
  8000
)
check(
  'D7 o Testar responde com as três formas de pergunta',
  /\(jev-1\.14\): urgente: sim 91%; area: pagamentos 88%; gravidade: nota 1\.80\./.test(
    tested ?? ''
  ),
  tested
)
const testRequest = requests.at(-1)
check(
  'D8 pela System One, com a chave e o modelo padrão',
  testRequest?.url === '/v1/systemone' &&
    testRequest.auth === `Bearer ${KEY}` &&
    testRequest.body.model === 'jev-1.14',
  JSON.stringify(testRequest)
)
const listed = await waitFor(
  () =>
    ev(
      `(${section}).querySelector('.decisions-recent')?.innerText.includes('teste das configurações') || null`
    ),
  5000
)
check('D9 a decisão aparece nas últimas', !!listed)

console.log('== O batimento pergunta antes')
await ev(`(${section}).querySelector('button[role="switch"]').click()`)
const gated = await waitFor(() => (config().decisions?.heartbeat === true ? true : null), 5000)
check(
  'D10 ligado, com o limite equilibrado',
  !!gated && config().decisions.heartbeatThreshold === 0.3
)
await ev(
  `document.querySelector('.header .icon-button[aria-label="Voltar para a conversa"]').click()`
)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 5000)
writeChecklist('# Checklist\n\n- A agenda de hoje.\n- O GitHub.\n')
attention = 0.05
const quietSpawns = spawns()
const asked = requests.length
const quiet = await ev(`window.wisp.settings.runTask('batimento-03:00')`)
check('D11 o batimento começa', quiet?.ok === true, JSON.stringify(quiet))
const jevNoted = await waitFor(
  () =>
    /Batimento das 03:00: o Jev conferiu \(5% de haver algo\), e o Claude não abriu\./.test(diary())
      ? true
      : null,
  15000
)
await sleep(500)
check('D12 sem nada: o diário diz que o Jev conferiu', !!jevNoted, diary())
check('D13 e o Claude não abriu', spawns() === quietSpawns && (await tabs()) === 1)
const heartbeatRequest = requests[asked]
check(
  'D14 o estado leva o checklist, sem os comentários, e as duas perguntas',
  /A agenda de hoje/.test(heartbeatRequest?.body.state?.checklist ?? '') &&
    Object.keys(heartbeatRequest?.body.questions ?? {}).join() === 'atencao,urgencia',
  JSON.stringify(heartbeatRequest?.body)
)
const log = readFileSync(join(dataDir(home.home), 'decisoes.json'), 'utf8')
check(
  'D15 o registro anota a decisão, sem o estado',
  /batimento das 03:00/.test(log) && /atencao: sim 5%/.test(log) && !/A agenda de hoje/.test(log),
  log
)

attention = 0.9
const loudSpawns = spawns()
await ev(`window.wisp.settings.runTask('batimento-03:00')`)
const posted = await waitFor(
  () =>
    ev(
      `[...document.querySelectorAll('.pane.focused .notice')].map(e => e.innerText).find(t => /Batimento das 03:00/.test(t)) ?? null`
    ),
  15000
)
check(
  'D16 com algo: o Claude abre e o aviso chega como antes',
  /Reunião às 9h/.test(posted ?? '') && spawns() > loudSpawns,
  posted
)
await waitFor(async () => ((await tabs()) === 1 ? true : null), 8000)

failWith = 503
writeChecklist('# Checklist\n\n- A agenda de hoje. [quieto]\n')
const downSpawns = spawns()
await ev(`window.wisp.settings.runTask('batimento-03:00')`)
// O diário não repete uma linha igual no mesmo dia: o que mostra o Claude abrindo é o spawn.
const fallback = await waitFor(() => (spawns() > downSpawns ? true : null), 15000)
const failedLog = readFileSync(join(dataDir(home.home), 'decisoes.json'), 'utf8')
check(
  'D17 o Jev fora do ar: o Claude abre como antes, e o registro diz por quê',
  !!fallback && /O Jev respondeu 503: fora do ar/.test(failedLog),
  failedLog
)
await waitFor(async () => ((await tabs()) === 1 ? true : null), 8000)

check(
  'D18 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)
await sleep(200)
await stopApp()
keyring.kill()
try {
  process.kill(Number(busPid))
} catch {
  // Já tinha saído.
}
server.close()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
