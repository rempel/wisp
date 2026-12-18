// A busca e os links do terminal, de ponta a ponta, num terminal da bancada: Ctrl+Shift+F abre a
// barra por cima do xterm, conta os achados em todo o histórico, Enter e Shift+Enter andam entre
// eles, Esc fecha e devolve o foco ao terminal; um endereço local na saída vira link, o clique
// sozinho não abre nada (continua selecionando) e o Ctrl+clique abre no navegador da bancada.
// Uso: node e2e/terminal-busca.mjs (veja e2e/run.sh).
import { createServer } from 'node:http'
import { checks, connect, sleep, startApp, stopApp, testHome, waitFor, wisp } from './lib.mjs'

const { check, failed } = checks()
const home = testHome()
const site = createServer((_req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8')
  res.end('<!doctype html><title>Link</title><h1>Veio do terminal</h1>')
})
await new Promise((resolve) => site.listen(0, '127.0.0.1', resolve))
const url = `http://127.0.0.1:${site.address().port}/do-terminal`

const mascot = await startApp(home)
wisp(home, '--show')
const chat = await connect('/chat/')
const ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)
const button = (scope, text) =>
  ev(
    `[...document.querySelectorAll(${JSON.stringify(scope + ' button')})].find((b) => b.textContent.trim() === ${JSON.stringify(text)})?.click()`
  )
const key = async (k, code, modifiers = 0) => {
  for (const type of ['rawKeyDown', 'keyUp']) {
    await chat.send('Input.dispatchKeyEvent', {
      type,
      key: k,
      code,
      modifiers,
      windowsVirtualKeyCode: k.length === 1 ? k.toUpperCase().charCodeAt(0) : undefined
    })
  }
}
const screen = () =>
  ev(
    `[...document.querySelectorAll('.workbench .xterm-rows > div')].map(d => d.textContent).join('\\n')`
  )
const shows = (re, ms = 10000) =>
  waitFor(async () => {
    const text = await screen()
    return re.test(text) ? text : null
  }, ms)
const type = async (text) => {
  await ev(`document.querySelector('.workbench .xterm-helper-textarea').focus()`)
  for (const char of text + '\r')
    await chat.send('Input.dispatchKeyEvent', { type: 'char', text: char })
}
const count = () => ev(`document.querySelector('.terminal-search .find-count')?.textContent ?? ''`)

console.log('== A busca')
await ev(`document.querySelector('.workbench-toggle').click()`)
await waitFor(() => ev(`!!document.querySelector('.workbench')`), 5000)
await button('.workbench-head', 'Terminal')
await waitFor(() => ev(`!!document.querySelector('.workbench .xterm-rows')`), 8000)
// O prompt do shell na tela: ele já lê o que se digita.
await waitFor(async () => (await screen()).trim().length > 0, 8000)
await type('for i in 1 2 3; do echo agulha-$i; done')
check('T1 o shell escreve as linhas', !!(await shows(/agulha-3/)), await screen())
await ev(`document.querySelector('.workbench .xterm-helper-textarea').focus()`)
await key('F', 'KeyF', 2 | 8)
const bar = await waitFor(() => ev(`!!document.querySelector('.workbench .terminal-search')`), 3000)
check('T2 Ctrl+Shift+F abre a barra por cima do terminal', !!bar)
check(
  'T3 com o foco no campo da busca',
  await ev(`document.activeElement?.closest('.terminal-search') != null`)
)
check(
  'T4 o atalho não chega ao shell (nada foi digitado nele)',
  !/\^F/.test(await screen()),
  await screen()
)
await chat.send('Input.insertText', { text: 'AGULHA' })
// A linha do comando também tem a palavra: quatro achados, sem diferenciar maiúsculas.
const total = await waitFor(() => count().then((text) => (/de 4$/.test(text) ? text : null)), 3000)
check('T5 conta os achados em todo o terminal, sem diferenciar maiúsculas', !!total, await count())
await key('Enter', 'Enter')
const next = await count()
await key('Enter', 'Enter', 8)
const back = await count()
check('T6 Enter anda para o próximo; Shift+Enter volta', next !== total && back === total, [
  total,
  next,
  back
])
check(
  'T7 o achado atual fica selecionado no terminal',
  await ev(
    `!!document.querySelector('.workbench .xterm-decoration-top, .workbench .xterm-selection div')`
  )
)
await chat.send('Input.insertText', { text: 'zzz' })
await waitFor(() => count().then((text) => text === 'nada'), 3000)
check('T8 um termo que não está lá diz "nada"', (await count()) === 'nada', await count())
await key('Escape', 'Escape')
const closed = await waitFor(
  () => ev(`!document.querySelector('.workbench .terminal-search')`),
  3000
)
check('T9 Esc fecha a barra', !!closed)
check(
  'T10 e o foco volta ao terminal',
  await ev(`document.activeElement?.classList.contains('xterm-helper-textarea')`)
)

console.log('== Os links')
await type(`echo ${url}`)
await shows(/do-terminal\n/)
// O meio do endereço na última linha que o mostra (a saída do echo, não o comando).
const point = await ev(`(() => {
  const rows = [...document.querySelectorAll('.workbench .xterm-rows > div')]
  const row = rows.filter((d) => d.textContent.trim().startsWith(${JSON.stringify(url)})).pop()
  if (!row) return null
  const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const at = node.nodeValue.indexOf('do-terminal')
    if (at < 0) continue
    const range = document.createRange()
    range.setStart(node, at + 2)
    range.setEnd(node, at + 3)
    const box = range.getBoundingClientRect()
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  }
  return null
})()`)
check('T11 o endereço aparece na saída', !!point, await screen())
const mouse = async (type, modifiers = 0) =>
  chat.send('Input.dispatchMouseEvent', {
    type,
    x: point.x,
    y: point.y,
    modifiers,
    button: type === 'mouseMoved' ? 'none' : 'left',
    clickCount: type === 'mouseMoved' ? 0 : 1
  })
if (point) {
  await mouse('mouseMoved')
  await sleep(50)
  await mouse('mouseMoved')
  const title = await waitFor(
    () => ev(`document.querySelector('.workbench .terminal-view')?.title || null`),
    3000
  )
  check(
    'T12 sobre o link, a dica diz que o Ctrl+clique abre na bancada',
    /Ctrl\+clique abre .*do-terminal no navegador da bancada/.test(title ?? ''),
    title
  )
  await mouse('mousePressed')
  await mouse('mouseReleased')
  await sleep(1200)
  check(
    'T13 o clique sozinho não abre nada',
    await ev(`!document.querySelector('.workbench-address')`)
  )
  await mouse('mousePressed', 2)
  await mouse('mouseReleased', 2)
  const page = await connect('/do-terminal', 10000).catch(() => null)
  const heading = page
    ? await waitFor(() => page.evaluate(`document.querySelector('h1')?.textContent ?? null`), 5000)
    : null
  check(
    'T14 o Ctrl+clique abre o endereço no navegador da bancada',
    heading === 'Veio do terminal',
    heading
  )
}
check(
  'T15 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)

site.close()
await stopApp()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
