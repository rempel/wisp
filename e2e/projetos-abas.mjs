// O modelo por projeto e as abas agrupadas (Fase 124), de ponta a ponta: um projeto com o modelo
// Opus abre conversas que mandam o --model dele ao Claude Code (o das configurações continua para
// o resto); uma aba nova do projeto entra ao lado das outras dele, e o nome do projeto aparece em
// cima delas; a pílula do modelo numa conversa do projeto muda o modelo dele, e não o das
// configurações; num projeto sem modelo próprio, muda o das configurações, como antes.
// Uso: node e2e/projetos-abas.mjs (veja e2e/run.sh).
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  checks,
  configDir,
  connect,
  startApp,
  stopApp,
  testHome,
  until,
  waitFor,
  wisp
} from './lib.mjs'

const { check, failed } = checks()
const home = testHome()
const loja = join(home.home, 'loja')
const blog = join(home.home, 'blog')
const solto = join(home.home, 'solto')
// Três repositórios nas pastas de projetos; o "solto" não é um projeto do Wisp.
for (const dir of [loja, blog, solto]) mkdirSync(join(dir, '.git'), { recursive: true })

const mascot = await startApp(home)
wisp(home, '--show')
const chat = await connect('/chat/')
const ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)
const config = () => JSON.parse(readFileSync(join(configDir(home.home), 'config.json'), 'utf8'))
const spawns = () => {
  try {
    return readFileSync(join(home.home, '.fake-claude/spawns.log'), 'utf8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line))
  } catch {
    return []
  }
}
// Cada aba pela pasta dela (o título muda com a primeira mensagem); o nome de um grupo, entre [].
const tabs = () =>
  ev(
    `[...document.querySelectorAll('.tabs-list > .tab, .tabs-list > .tab-group')].map((e) => e.classList.contains('tab-group') ? '[' + e.textContent + ']' : (e.querySelector('.tab-main').title.split(' · ')[1] ?? '').split('/').pop().replace(/ .*/, ''))`
  )
const open = async (folder) => {
  const was = await focused()
  const result = await ev(`window.wisp.tabs.openFolder(${JSON.stringify(folder)}, false)`)
  await waitFor(async () => (await focused()) !== was, 3000)
  return result
}
const pill = () =>
  ev(
    `[...document.querySelectorAll('.pane.focused .composer .model-pill')].map((p) => p.textContent).join(' | ')`
  )
const focused = () => ev(`document.querySelector('.pane.focused')?.dataset.conversation ?? null`)
const say = async (text) => {
  await ev(`document.querySelector('.pane.focused .composer textarea').focus()`)
  await chat.send('Input.insertText', { text })
  await waitFor(
    () =>
      ev(
        `document.querySelector('.pane.focused .composer textarea')?.value.includes(${JSON.stringify(text)})`
      ),
    3000
  )
  await ev(`document.querySelector('.pane.focused .composer').requestSubmit()`)
}

console.log('== O projeto com modelo')
const saved = await ev(`window.wisp.settings.set({
  projectRoots: [${JSON.stringify(home.home)}],
  projects: [
    { folder: ${JSON.stringify(loja)}, name: 'Loja', color: 'green', mode: null, model: 'opus' },
    { folder: ${JSON.stringify(blog)}, name: 'Blog', color: 'violet', mode: null }
  ]
})`)
check('A1 o projeto com modelo fica guardado', saved?.ok === true, JSON.stringify(saved))
check('A2 a pasta do projeto abre numa conversa', (await open(loja))?.ok === true)
const opus = await waitFor(() => pill().then((text) => (/Opus/.test(text) ? text : null)), 5000)
check('A3 a pílula mostra o modelo do projeto', !!opus, await pill())
const before = spawns().length
await say('oi da loja')
const spawn = await waitFor(() => spawns().slice(before).at(-1) ?? null, 10000)
check(
  'A4 o Claude Code recebe o --model do projeto',
  spawn?.args.includes('--model=opus'),
  JSON.stringify(spawn?.args.filter((a) => a.startsWith('--model')))
)

console.log('== As abas juntas')
await open(solto)
await open(blog)
await open(loja)
const order = await waitFor(
  () => tabs().then((list) => (list.filter((t) => t === 'loja').length === 2 ? list : null)),
  5000
)
const lojas = (order ?? []).flatMap((t, i) => (t === 'loja' ? [i] : []))
check(
  'A5 a aba nova da loja entra ao lado da outra, antes das que vieram depois',
  lojas.length === 2 && lojas[1] === lojas[0] + 1 && order.indexOf('solto') > lojas[1],
  JSON.stringify(order)
)
check(
  'A6 o nome do projeto aparece em cima das abas dele',
  order && order[lojas[0] - 1] === '[Loja]',
  JSON.stringify(order)
)
check(
  'A7 um projeto com uma aba só não ganha o nome em cima',
  order && !order.includes('[Blog]'),
  JSON.stringify(order)
)

console.log('== A pílula')
const lojaTab = await focused()
await ev(`window.wisp.chat.setModel(${JSON.stringify(lojaTab)}, 'sonnet')`)
const afterLoja = await until(config, (c) => c.projects[0].model === 'sonnet')
check(
  'A8 numa conversa da loja, a pílula muda o modelo do projeto',
  afterLoja.projects[0].model === 'sonnet' && (afterLoja.model ?? null) === null,
  JSON.stringify({ projects: afterLoja.projects, model: afterLoja.model })
)
await ev(`[...document.querySelectorAll('.tab-main')].find((t) => /blog/.test(t.title)).click()`)
const blogTab = await until(focused, (id) => id !== lojaTab)
await ev(`window.wisp.chat.setModel(${JSON.stringify(blogTab)}, 'haiku')`)
const afterBlog = await until(config, (c) => c.model === 'haiku')
check(
  'A9 num projeto sem modelo próprio, ela muda o das configurações',
  afterBlog.model === 'haiku' && afterBlog.projects[1].model === undefined,
  JSON.stringify({ projects: afterBlog.projects, model: afterBlog.model })
)
check(
  'A10 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)

await stopApp()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
