// A cópia que vai até o PR (Fases 109 a 111), de ponta a ponta, com um repositório de verdade: o
// projeto diz o .env e o preparo; a cópia nasce com o .env (fora do Git) e a conversa nela sabe o
// comando; as mudanças não contam o .env; o clique no número de uma linha do diff (o mouse de
// verdade, pelo DevTools) deixa uma nota, que vai para a caixa; Commit e PR põe o pedido na
// caixa; Juntar não leva o .env de volta.
// Uso: node e2e/copia-pr.mjs (veja e2e/run.sh).
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  checks,
  configDir,
  connect,
  dataDir,
  startApp,
  stopApp,
  testHome,
  waitFor,
  wisp
} from './lib.mjs'

const { check, failed } = checks()
const home = testHome({ projectRoots: ['~/projetos'] })
const original = join(home.home, 'projetos', 'loja')
// O projeto (Fase 77) com os arquivos para a cópia e o preparo (Fase 109).
const configFile = join(configDir(home.home), 'config.json')
writeFileSync(
  configFile,
  JSON.stringify({
    ...JSON.parse(readFileSync(configFile, 'utf8')),
    projects: [
      {
        folder: original,
        name: 'loja',
        color: 'cyan',
        mode: null,
        copyFiles: ['.env'],
        setup: 'npm ci'
      }
    ]
  })
)
mkdirSync(original, { recursive: true })
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' })
git(original, 'init', '-q', '-b', 'main')
git(original, 'config', 'user.email', 'teste@exemplo.com')
git(original, 'config', 'user.name', 'Teste')
git(original, 'config', 'core.autocrlf', 'false')
const before = 'const a = 1\nconst b = 2\nconst d = 5\n'
writeFileSync(join(original, 'app.ts'), before)
writeFileSync(join(original, '.gitignore'), '.env\n')
git(original, 'add', '.')
git(original, 'commit', '-q', '-m', 'início')
writeFileSync(join(original, '.env'), 'SEGREDO=original\n')

const mascot = await startApp(home)
wisp(home, '--show')
const chat = await connect('/chat/')
const ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)
const idle = () =>
  waitFor(() => ev(`!document.querySelector('.status')?.classList.contains('busy')`), 15000)
const composer = () => ev(`document.querySelector('.pane .composer textarea')?.value ?? ''`)

console.log('== A cópia preparada (Fase 109)')
await ev(`document.querySelector('.tabs-folder').click()`)
await waitFor(() => ev(`!!document.querySelector('.folder-copy input')`), 5000)
await ev(`document.querySelector('.folder-copy input').click()`)
await ev(
  `[...document.querySelectorAll('.folder-list .model-option')].find((b) => b.querySelector('strong')?.textContent === 'loja').click()`
)
await waitFor(() => ev(`!!document.querySelector('.pane .worktree-bar')`), 10000)
const registry = JSON.parse(readFileSync(join(dataDir(home.home), 'copias.json'), 'utf8'))
const copy = registry[0]
check(
  'R1 a cópia nasce com o .env do projeto',
  !!copy && readFileSync(join(copy.dir, '.env'), 'utf8') === 'SEGREDO=original\n',
  JSON.stringify(registry)
)
check(
  'R2 o registro guarda o que veio e o preparo',
  JSON.stringify(copy?.copied) === '[".env"]' && copy?.setup === 'npm ci' && copy?.from === 'main',
  JSON.stringify(copy)
)
wisp(home, '--ask', '[sabe npm ci]')
const knows = await waitFor(
  () => ev(`/Sei: npm ci/.test(document.querySelector('.pane .messages')?.innerText ?? '')`),
  10000
)
check('R3 a conversa na cópia sabe o comando de preparo', !!knows)
await idle()

console.log('== As mudanças sem o .env')
writeFileSync(join(copy.dir, '.env'), 'SEGREDO=mudado-na-copia\n')
wisp(home, '--ask', `[edit ${join(copy.dir, 'app.ts')}]`)
await idle()
const bar = await waitFor(
  () =>
    ev(
      `(() => { const b = document.querySelector('.pane .worktree-bar'); return b && /mudou/.test(b.innerText) ? b.innerText : null })()`
    ),
  10000
)
check('R4 só o app.ts conta como mudança', /1 arquivo mudou/.test(bar ?? ''), bar)

console.log('== A nota no diff (Fase 110)')
await ev(`window.wisp.workbench.set({ open: true, tab: 'changes' })`)
await waitFor(() => ev(`!!document.querySelector('.workbench-change-name')`), 8000)
await ev(`document.querySelector('.workbench-change-name').click()`)
await waitFor(() => ev(`!!document.querySelector('.workbench-change .code-diff.notable')`), 8000)
check(
  'R5 o diff diz que dá para deixar uma nota',
  !!(await waitFor(() => ev(`!!document.querySelector('.diff-note-hint')`), 5000))
)
// O número de uma linha do lado novo, onde o mouse de verdade clica.
const spot = await waitFor(
  () =>
    ev(`(() => {
      const numbers = [...document.querySelectorAll('.workbench-change .code-diff .editor.modified .margin .line-numbers')]
        .filter((el) => /^\\d+$/.test(el.textContent.trim()))
      const el = numbers[0]
      if (!el) return null
      const r = el.getBoundingClientRect()
      return r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2, line: el.textContent.trim() } : null
    })()`),
  8000
)
check('R6 o diff mostra os números das linhas novas', !!spot, JSON.stringify(spot))
if (spot) {
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
    await chat.send('Input.dispatchMouseEvent', {
      type,
      x: spot.x,
      y: spot.y,
      button: type === 'mouseMoved' ? 'none' : 'left',
      clickCount: type === 'mouseMoved' ? 0 : 1
    })
  }
}
const form = await waitFor(
  () => ev(`document.querySelector('.diff-note-form')?.innerText ?? null`),
  5000
)
check(
  'R7 o clique abre a caixa da nota, com a linha',
  !!form && form.includes(`Nota na linha ${spot?.line}`),
  form
)
await ev(`(() => {
  const field = document.querySelector('.diff-note-form textarea')
  const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set
  set.call(field, 'Troque o nome dessa constante.')
  field.dispatchEvent(new Event('input', { bubbles: true }))
})()`)
await waitFor(
  () => ev(`!document.querySelector('.diff-note-form button[type=submit]')?.disabled`),
  3000
)
await ev(`document.querySelector('.diff-note-form button[type=submit]').click()`)
const strip = await waitFor(
  () => ev(`document.querySelector('.diff-notes')?.innerText ?? null`),
  5000
)
check('R8 a nota entra na faixa', /Troque o nome dessa constante/.test(strip ?? ''), strip)
await ev(
  `[...document.querySelectorAll('.diff-notes button')].find((b) => b.textContent === 'Mandar para a conversa').click()`
)
const noted = await waitFor(async () => {
  const value = await composer()
  return /Troque o nome dessa constante/.test(value) ? value : null
}, 5000)
check(
  'R9 a mensagem na caixa tem arquivo:linha, o trecho e a nota',
  !!noted && noted.includes(`\`app.ts:${spot?.line}\``) && /deixei uma nota/.test(noted),
  noted
)
check(
  'R10 e a faixa fica vazia',
  !!(await waitFor(() => ev(`!document.querySelector('.diff-notes')`), 5000))
)

console.log('== Commit e PR (Fase 111)')
await ev(`(() => {
  const field = document.querySelector('.pane .composer textarea')
  const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set
  set.call(field, '')
  field.dispatchEvent(new Event('input', { bubbles: true }))
})()`)
await waitFor(
  () =>
    ev(
      `[...document.querySelectorAll('.pane .worktree-bar button')].some((b) => b.textContent === 'Commit e PR' && !b.disabled)`
    ),
  10000
)
await ev(
  `[...document.querySelectorAll('.pane .worktree-bar button')].find((b) => b.textContent === 'Commit e PR').click()`
)
const asked = await waitFor(async () => {
  const value = await composer()
  return /gh pr create/.test(value) ? value : null
}, 5000)
check(
  'R11 o pedido de commit e PR vai para a caixa, com o ramo e a base',
  !!asked &&
    asked.includes(`git push -u origin ${copy.branch}`) &&
    asked.includes('gh pr create --base main') &&
    /Não inclua o que veio de fora do Git: \.env/.test(asked),
  asked
)

console.log('== Juntar sem o .env')
await ev(
  `[...document.querySelectorAll('.pane .worktree-bar button')].find((b) => b.textContent === 'Juntar na pasta original').click()`
)
const joined = await waitFor(
  () => readFileSync(join(original, 'app.ts'), 'utf8').includes('const c = 4'),
  5000
)
check('R12 a mudança entra na pasta original', !!joined)
check(
  'R13 o .env da pasta original fica como estava',
  readFileSync(join(original, '.env'), 'utf8') === 'SEGREDO=original\n',
  readFileSync(join(original, '.env'), 'utf8')
)
check('R14 o .env da cópia continua lá', existsSync(join(copy.dir, '.env')))
check(
  'R15 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)

await stopApp()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
