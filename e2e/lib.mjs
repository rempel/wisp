// Apoio aos testes de ponta a ponta: abre o Wisp montado (out/) num HOME temporário, com o Claude
// Code de mentira (test/fixtures/fake-claude), e fala com as páginas pelo DevTools.
// No Linux, precisa de um servidor X (DISPLAY) e de um barramento D-Bus de sessão; no CI, o
// e2e/run.sh sobe os dois. No Windows (Fase 33), roda direto (o e2e/windows.mjs).
import { spawn, execFileSync } from 'node:child_process'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const IS_WINDOWS = process.platform === 'win32'
export const ROOT = fileURLToPath(new URL('..', import.meta.url))
export const ELECTRON = join(
  ROOT,
  'node_modules/electron/dist',
  IS_WINDOWS ? 'electron.exe' : 'electron'
)
export const FAKE_CLAUDE = join(ROOT, 'test/fixtures/fake-claude')
export const PORT = 9333

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function waitFor(fn, ms = 10000, every = 100) {
  const start = Date.now()
  while (Date.now() - start < ms) {
    const value = await fn()
    if (value) return value
    await sleep(every)
  }
  return null
}

/**
 * Responde pelo botão o primeiro card que espera em `scope` (um seletor de JavaScript, como
 * `document.querySelector('.pane.focused')`). O card ignora os cliques nos primeiros 600 ms (contra
 * um clique sem querer), então clica até ele deixar de esperar; o card é marcado antes, para um
 * card novo que chegue logo depois não levar o clique. true se respondeu.
 */
export async function answerCard(ev, label, scope = 'document', ms = 5000) {
  const mark = `e2e-${Date.now()}-${Math.random().toString(36).slice(2)}`
  const found = await ev(
    `(() => { const c = ${scope}?.querySelector('.permission-pending'); if (!c) return false; c.dataset.e2e = ${JSON.stringify(mark)}; return true })()`
  )
  if (!found) return false
  const card = `document.querySelector('[data-e2e=${JSON.stringify(mark)}]')`
  const answered = await waitFor(
    async () => {
      if (!(await ev(`${card}?.classList.contains('permission-pending') ?? false`))) return true
      await ev(
        `[...(${card}?.querySelectorAll('button') ?? [])].find(b => b.textContent.trim() === ${JSON.stringify(label)})?.click()`
      )
      return false
    },
    ms,
    150
  )
  return !!answered
}

/**
 * Lê até a leitura servir (ou o tempo acabar) e devolve a última leitura: no lugar de um sleep
 * fixo antes de conferir, e a verificação ainda mostra o que veio quando falha.
 */
export async function until(read, ok, ms = 5000, every = 100) {
  const start = Date.now()
  let value = await read()
  while (!ok(value) && Date.now() - start < ms) {
    await sleep(every)
    value = await read()
  }
  return value
}

/**
 * Abre uma categoria das configurações (Fase 90), pelo nome: as seções das outras ficam escondidas,
 * e o innerText delas não traz as quebras de linha.
 */
export async function settingsCategory(ev, label) {
  await ev(
    `[...document.querySelectorAll('.settings-category')].find(b => b.textContent === ${JSON.stringify(label)})?.click()`
  )
  await sleep(300)
}

/** As verificações de um roteiro: todas rodam, e a saída diz quais falharam. */
export function checks() {
  let failed = 0
  const check = (name, ok, extra = '') => {
    if (!ok) failed++
    console.log(ok ? 'ok  ' : 'FAIL', name, ok ? '' : extra)
  }
  return { check, failed: () => failed }
}

/** Uma página do app (pelo trecho da URL), pelo protocolo do DevTools. */
export async function connect(match, ms = 15000) {
  let target
  const start = Date.now()
  while (!target && Date.now() - start < ms) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
      target = list.find((item) => item.type === 'page' && item.url.includes(match))
    } catch {
      // O app ainda está abrindo.
    }
    if (!target) await sleep(200)
  }
  if (!target) throw new Error(`a página ${match} não apareceu`)
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve) => ws.addEventListener('open', resolve))
  let id = 0
  const pending = new Map()
  const logs = []
  let closed = false
  // O app fechou (ou caiu): quem esperava uma resposta recebe uma vazia, em vez de esperar para
  // sempre (o roteiro segue e as conferências dizem o que faltou).
  ws.addEventListener('close', () => {
    closed = true
    for (const resolve of pending.values()) resolve({})
    pending.clear()
  })
  ws.addEventListener('message', (message) => {
    const data = JSON.parse(message.data)
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data.result ?? data.error)
      pending.delete(data.id)
    }
    if (data.method === 'Runtime.exceptionThrown') {
      logs.push(`exceção: ${data.params.exceptionDetails.exception?.description}`)
    }
    if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error') {
      logs.push(`erro: ${data.params.args.map((arg) => arg.value ?? arg.description).join(' ')}`)
    }
  })
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      if (closed) return resolve({})
      pending.set(++id, resolve)
      ws.send(JSON.stringify({ id, method, params }))
    })
  await send('Runtime.enable')
  const evaluate = async (expression) =>
    (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result
      ?.value
  return { send, evaluate, logs, close: () => ws.close() }
}

/**
 * Um HOME de teste, com o config.json apontando para o Claude Code de mentira, e uma pasta de
 * runtime só do usuário (o socket dos hooks e os arquivos do MCP ficam nela).
 */
export function testHome(config = {}) {
  const home = mkdtempSync(join(tmpdir(), 'wisp-e2e-'))
  const runtime = join(home, 'run')
  mkdirSync(runtime, { mode: 0o700 })
  chmodSync(runtime, 0o700)
  mkdirSync(configDir(home), { recursive: true })
  writeFileSync(
    join(configDir(home), 'config.json'),
    JSON.stringify({
      claudePath: FAKE_CLAUDE,
      sleepAfterMinutes: 10,
      // O batimento (Fase 84) não roda no meio de um roteiro por cair num dos horários dele.
      heartbeat: false,
      accessory: 'none',
      sound: false,
      ...config
    })
  )
  // Os primeiros passos (Fase 20) já vistos: cada roteiro abre direto na conversa. O
  // e2e/primeiros-passos.mjs apaga o arquivo para ver a primeira vez.
  mkdirSync(dataDir(home), { recursive: true })
  writeFileSync(join(dataDir(home), 'boas-vindas.json'), '{"done":"e2e"}')
  return { home, runtime, remove: () => rmSync(home, { recursive: true, force: true }) }
}

/** Onde o app do HOME de teste guarda o config.json (no Windows, o %APPDATA%\Wisp). */
export const configDir = (home) =>
  IS_WINDOWS ? join(home, 'AppData/Roaming/Wisp') : join(home, '.config/wisp')

/** Onde o app do HOME de teste guarda os dados (no Windows, o %LOCALAPPDATA%\Wisp). */
export const dataDir = (home) =>
  IS_WINDOWS ? join(home, 'AppData/Local/Wisp') : join(home, '.local/share/wisp')

/**
 * As variáveis que o Windows dá a todo login (as pastas do sistema, o processador, o usuário, as
 * dos módulos do PowerShell) e as pastas do HOME de teste; nada do terminal de quem testa.
 */
function windowsEnv(home) {
  const keep = [
    'SystemRoot',
    'SystemDrive',
    'windir',
    'COMSPEC',
    'PATHEXT',
    'TEMP',
    'TMP',
    'ProgramFiles',
    'ProgramFiles(x86)',
    'ProgramW6432',
    'CommonProgramFiles',
    'CommonProgramFiles(x86)',
    'CommonProgramW6432',
    'ProgramData',
    'ALLUSERSPROFILE',
    'PUBLIC',
    'PSModulePath',
    'OS',
    'PROCESSOR_ARCHITECTURE',
    'PROCESSOR_IDENTIFIER',
    'PROCESSOR_LEVEL',
    'PROCESSOR_REVISION',
    'NUMBER_OF_PROCESSORS',
    'USERNAME',
    'USERDOMAIN',
    'COMPUTERNAME',
    'DriverData'
  ]
  const env = {}
  for (const key of keep) if (process.env[key]) env[key] = process.env[key]
  return {
    ...env,
    Path: process.env.Path ?? process.env.PATH,
    USERPROFILE: home,
    APPDATA: join(home, 'AppData/Roaming'),
    LOCALAPPDATA: join(home, 'AppData/Local')
  }
}

/** O ambiente do app: o de um login novo (nada do terminal de quem testa). */
export function appEnv({ home, runtime }, extra = {}) {
  if (IS_WINDOWS) {
    return { HOME: home, ...windowsEnv(home), LANG: 'pt_BR.UTF-8', ...extra }
  }
  return {
    HOME: home,
    PATH: process.env.PATH,
    DISPLAY: process.env.DISPLAY ?? ':99',
    ...(process.env.XAUTHORITY ? { XAUTHORITY: process.env.XAUTHORITY } : {}),
    DBUS_SESSION_BUS_ADDRESS: process.env.DBUS_SESSION_BUS_ADDRESS ?? '',
    XDG_RUNTIME_DIR: runtime,
    LANG: 'pt_BR.UTF-8',
    TZ: 'America/Sao_Paulo',
    ...extra
  }
}

let app = null

/** O pid do processo principal do Wisp aberto pelo startApp (null: fechado). */
export const appPid = () => app?.pid ?? null

/** Abre o Wisp e espera o mascote aparecer (`args`: opções a mais do Chromium). */
export async function startApp(home, extra = {}, args = []) {
  await stopApp()
  // A saída do app fica num arquivo do HOME de teste, para ver o que houve se algo falhar.
  const log = openSync(join(home.home, 'wisp.log'), 'a')
  app = spawn(
    ELECTRON,
    [ROOT, '--no-sandbox', '--ozone-platform=x11', `--remote-debugging-port=${PORT}`, ...args],
    { env: appEnv(home, extra), stdio: ['ignore', log, log], detached: !IS_WINDOWS }
  )
  let mascot
  try {
    mascot = await connect('/mascot/', 30000)
  } catch (err) {
    console.error(
      readFileSync(join(home.home, 'wisp.log'), 'utf8').split('\n').slice(-30).join('\n')
    )
    throw err
  }
  await waitFor(() => mascot.evaluate(`!!document.querySelector('.stage')`), 15000)
  return mascot
}

/** Fecha o Wisp (o grupo de processos inteiro) e espera ele sair. */
export async function stopApp() {
  if (!app) return
  const child = app
  app = null
  if (child.exitCode === null) {
    const exited = new Promise((resolve) => child.once('exit', resolve))
    try {
      // No Windows não há grupo de processos: o taskkill /T leva a árvore toda.
      if (IS_WINDOWS) execFileSync('taskkill', ['/pid', String(child.pid), '/t', '/f'])
      else process.kill(-child.pid, 'SIGTERM')
    } catch {
      // Já saiu.
    }
    const done = await Promise.race([exited.then(() => true), sleep(8000)])
    if (!done) {
      try {
        process.kill(-child.pid, 'SIGKILL')
      } catch {
        // Já saiu.
      }
    }
  }
  // A porta do DevTools é liberada um pouco depois.
  await sleep(500)
}

/** Roda o comando `wisp` que o app escreveu no HOME (--show, --ask, --toggle…). */
export function wisp(home, ...args) {
  if (IS_WINDOWS) {
    // No Windows não há o comando `wisp` (Fase 35): o próprio app, como segunda instância.
    try {
      execFileSync(ELECTRON, [ROOT, ...args], {
        env: appEnv(home),
        stdio: 'ignore',
        timeout: 20000
      })
    } catch {
      // A segunda instância sai com erro depois de entregar o pedido.
    }
    return
  }
  const launcher = join(home.home, '.local/share/wisp/bin/wisp')
  if (!existsSync(launcher)) throw new Error('o comando wisp ainda não foi escrito')
  try {
    execFileSync(launcher, ['--no-sandbox', ...args], {
      env: appEnv(home),
      stdio: 'ignore',
      timeout: 20000
    })
  } catch {
    // O comando sai com erro quando entrega o pedido ao Wisp já aberto; o que vale é o efeito.
  }
}

/** Roda o relay dos hooks como o Claude Code roda (um evento, o JSON no stdin). */
export function relay(home, event, input, stdio = ['pipe', 'ignore', 'ignore']) {
  const child = spawn(ELECTRON, [join(ROOT, 'out/main/wisp-hook.js'), event], {
    env: { ...appEnv(home), ELECTRON_RUN_AS_NODE: '1' },
    stdio
  })
  child.stdin.end(JSON.stringify({ hook_event_name: event, ...input }))
  return child
}

/** As linhas de um log do Claude Code de mentira (spawns, controls, approvals). */
export function fakeLog(home, name) {
  const file = join(home.home, '.fake-claude', `${name}.log`)
  if (!existsSync(file)) return []
  return readFileSync(file, 'utf8').trim().split('\n').filter(Boolean)
}
