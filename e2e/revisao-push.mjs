// A revisão antes do push (Fase 107), de ponta a ponta: com a opção ligada, numa conversa num
// projeto com um commit ainda não mandado (com uma chave da AWS), o Claude pede `git push`; a
// conversa diz que está revisando, e o card chega com o aviso (o segredo achado aqui e o que o
// Claude da revisão leu, pelo FAKE_JSON_REPLY) e sem o "Permitir sempre". Com nada a subir, o card
// vem sem aviso, e a conversa diz que não há o que subir.
// Uso: node e2e/revisao-push.mjs (veja e2e/run.sh).
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { checks, connect, sleep, startApp, stopApp, testHome, waitFor, wisp } from './lib.mjs'

const { check, failed } = checks()
const home = testHome({ projectRoots: ['~/projetos'], pushReview: true })
const base = join(home.home, 'projetos')
const project = join(base, 'loja')
const remote = join(home.home, 'remoto.git')
mkdirSync(project, { recursive: true })
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' })
git(home.home, 'init', '-q', '--bare', remote)
git(project, 'init', '-q', '-b', 'main')
git(project, 'config', 'user.email', 'teste@exemplo.com')
git(project, 'config', 'user.name', 'Teste')
writeFileSync(join(project, 'app.ts'), 'export const a = 1\n')
git(project, 'add', '.')
git(project, 'commit', '-q', '-m', 'início')
git(project, 'remote', 'add', 'origin', remote)
git(project, 'push', '-q', '-u', 'origin', 'main')

const review = {
  achados: [
    { arquivo: 'app.ts', linha: 2, tipo: 'segredo', gravidade: 'alta', resumo: 'chave no código' }
  ]
}
const mascot = await startApp(home, { FAKE_JSON_REPLY: JSON.stringify(review) })
wisp(home, '--show')
const chat = await connect('/chat/')
const ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)

const say = async (text) => {
  await ev(`document.querySelector('.pane.focused .composer textarea').focus()`)
  await chat.send('Input.insertText', { text })
  for (const type of ['keyDown', 'keyUp'])
    await chat.send('Input.dispatchKeyEvent', {
      type,
      key: 'Enter',
      code: 'Enter',
      windowsVirtualKeyCode: 13
    })
}
const card = () =>
  ev(`(() => {
    const card = document.querySelector('.pane.focused .permission.permission-pending')
    if (!card) return null
    return {
      warning: card.querySelector('.permission-warning')?.innerText ?? '',
      buttons: [...card.querySelectorAll('button')].map((b) => b.textContent.trim())
    }
  })()`)
const deny = async () => {
  await sleep(1200)
  await ev(
    `[...document.querySelectorAll('.pane.focused .permission-pending button')].find(b => b.textContent.trim() === 'Negar')?.click()`
  )
  await waitFor(
    () => ev(`!document.querySelector('.pane.focused .permission.permission-pending')`),
    5000
  )
}

console.log('== Nada a subir')
const opened = await ev(`window.wisp.tabs.openFolder(${JSON.stringify(project)}, false)`)
check('R1 o projeto abre numa conversa', opened?.ok === true, JSON.stringify(opened))
await waitFor(() => ev(`!!document.querySelector('.pane.focused .composer textarea')`), 8000)
await sleep(500)
await say('[pede git push]')
const clean = await waitFor(card, 15000)
const cleanNotice = await ev(
  `[...document.querySelectorAll('.pane.focused .notice')].map(e => e.innerText).join(' | ')`
)
check(
  'R2 sem commits novos: o card vem sem aviso, e a conversa diz que não há o que subir',
  clean?.warning === '' && /nenhum commit novo para subir/.test(cleanNotice),
  JSON.stringify({ clean, cleanNotice })
)
await deny()

console.log('== Um commit com uma chave')
writeFileSync(join(project, 'app.ts'), 'export const a = 1\nconst key = "AKIAIOSFODNN7EXAMPLE"\n')
git(project, 'commit', '-q', '-am', 'chave')
await say('[pede git push origin main]')
const held = await waitFor(async () => {
  const value = await card()
  return value?.warning ? value : null
}, 20000)
check(
  'R3 o card leva o segredo achado aqui e o que o Claude da revisão leu',
  /Revisão antes do push:/.test(held?.warning ?? '') &&
    /chave da AWS \(app\.ts:2\)/.test(held?.warning ?? '') &&
    /alta: chave no código \(app\.ts:2\)/.test(held?.warning ?? ''),
  JSON.stringify(held)
)
check(
  'R4 sem o "Permitir sempre" nesse push',
  !!held && held.buttons.includes('Permitir') && !held.buttons.some((b) => /sempre/i.test(b)),
  JSON.stringify(held?.buttons)
)
const reviewing = await ev(
  `[...document.querySelectorAll('.pane.focused .notice')].some(e => /Revisando o que vai no push/.test(e.innerText))`
)
check('R5 a conversa disse que estava revisando', reviewing === true)
const once = readFileSync(join(home.home, '.fake-claude', 'once.log'), 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line))
check(
  'R6 a revisão foi ao Haiku, só com o commit que não subiu',
  once.length === 1 &&
    once[0].model === 'haiku' &&
    /AKIAIOSFODNN7EXAMPLE/.test(once[0].input) &&
    !/início/.test(once[0].input),
  JSON.stringify(once)
)
await deny()

check(
  'R7 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)
await stopApp()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
