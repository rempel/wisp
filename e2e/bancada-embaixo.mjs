// A bancada embaixo (Fase 122), de ponta a ponta: à direita ela alarga a janela; o botão do
// cabeçalho dela a passa para baixo das conversas (a janela volta à largura de antes, e a página
// do navegador ocupa a largura toda); a divisória de cima ajusta a altura, que fica guardada;
// fechar e abrir (e fechar e abrir o Wisp) a trazem embaixo; e o botão (ou a paleta) a devolve à
// direita. Uso: node e2e/bancada-embaixo.mjs (veja e2e/run.sh).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { checks, connect, dataDir, startApp, stopApp, testHome, waitFor, wisp } from './lib.mjs'

const { check, failed } = checks()
const home = testHome()
const site = join(home.home, 'site')
mkdirSync(site, { recursive: true })
const page = join(site, 'index.html')
writeFileSync(page, '<!doctype html><title>Embaixo</title><h1>Bancada embaixo</h1>')

await startApp(home)
wisp(home, '--show')
let chat = await connect('/chat/')
let ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)
const click = (selector) => ev(`document.querySelector(${JSON.stringify(selector)})?.click()`)
const key = async (k, code, modifiers) => {
  for (const type of ['rawKeyDown', 'keyUp']) {
    await chat.send('Input.dispatchKeyEvent', {
      type,
      key: k,
      code,
      modifiers,
      windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0)
    })
  }
}
const rect = (selector) =>
  ev(`(() => {
    const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect()
    return r ? { x: r.x, y: r.y, width: r.width, height: r.height, bottom: r.bottom } : null
  })()`)
const saved = () => JSON.parse(readFileSync(join(dataDir(home.home), 'bancada.json'), 'utf8'))

console.log('== À direita, como antes')
const before = await ev(`window.innerWidth`)
await click('.workbench-toggle')
await waitFor(() => ev(`!!document.querySelector('.workbench')`), 5000)
const wide = await waitFor(
  () => ev(`window.innerWidth`).then((width) => (width > before + 200 ? width : null)),
  5000
)
check('E1 à direita, a janela alarga para ela caber', !!wide, `${before} -> ${wide}`)

console.log('== Para baixo')
await click('.workbench-dock')
const docked = await waitFor(
  () => ev(`!!document.querySelector('.workspace.dock-bottom > .workbench.dock-bottom')`),
  5000
)
check('E2 o botão passa a bancada para baixo das conversas', !!docked)
const narrow = await waitFor(
  () => ev(`window.innerWidth`).then((width) => (Math.abs(width - before) < 4 ? width : null)),
  5000
)
check('E3 a janela volta à largura de antes', !!narrow, `${before} x ${narrow}`)
const panes = await rect('.workspace > .panes')
const bench = await rect('.workbench')
check(
  'E4 as conversas em cima, a bancada no pé, com a largura toda',
  panes &&
    bench &&
    Math.abs(panes.bottom - bench.y) < 3 &&
    Math.abs(panes.width - bench.width) < 3 &&
    Math.abs(bench.height - 320) < 3,
  JSON.stringify({ panes, bench })
)
check(
  'E5 a divisória fica em cima, na horizontal',
  (await ev(`document.querySelector('.workbench-divider')?.getAttribute('aria-orientation')`)) ===
    'horizontal'
)
const result = await ev(`window.wisp.preview.open(${JSON.stringify(page)}, null)`)
const view = result?.ok ? await connect('site/index.html', 10000).catch(() => null) : null
const viewWidth = view
  ? await waitFor(
      () => view.evaluate(`window.innerWidth`).then((w) => (w > bench.width - 40 ? w : null)),
      5000
    )
  : null
check(
  'E6 a página do navegador ocupa a largura toda embaixo',
  !!viewWidth,
  `${viewWidth} x ${bench?.width}`
)

console.log('== A divisória')
const divider = await rect('.workbench-divider')
const x = divider.x + divider.width / 2
const y = divider.y + divider.height / 2
const mouse = (type, at) =>
  chat.send('Input.dispatchMouseEvent', {
    type,
    x,
    y: at,
    button: 'left',
    buttons: type === 'mouseReleased' ? 0 : 1,
    clickCount: 1
  })
// A janela dos testes é baixa: para cima, as conversas logo chegam ao mínimo delas (200 px).
await mouse('mousePressed', y)
await mouse('mouseMoved', y + 40)
await mouse('mouseMoved', y + 80)
await mouse('mouseReleased', y + 80)
const shorter = await waitFor(
  () => rect('.workbench').then((r) => (r && r.height < bench.height - 60 ? r.height : null)),
  3000
)
check('E7 arrastar a divisória para baixo deixa a bancada mais baixa', !!shorter, shorter)
// A bancada vai para o disco logo depois da última mudança.
await waitFor(() => {
  try {
    return saved().dock === 'bottom' && Math.abs(saved().height - shorter) < 3
  } catch {
    return false
  }
}, 3000)
check(
  'E8 a altura e o lado ficam guardados',
  saved().dock === 'bottom' && Math.abs(saved().height - shorter) < 3,
  JSON.stringify(saved())
)

console.log('== Fechar e abrir')
await key('B', 'KeyB', 2 | 8)
await waitFor(() => ev(`!document.querySelector('.workbench')`), 5000)
check(
  'E9 fechada embaixo, a janela não muda de largura',
  Math.abs((await ev(`window.innerWidth`)) - before) < 4
)
await key('B', 'KeyB', 2 | 8)
const again = await waitFor(() => ev(`!!document.querySelector('.workbench.dock-bottom')`), 5000)
check('E10 e volta embaixo', !!again)
await waitFor(() => {
  try {
    return saved().dock === 'bottom' && saved().open === true
  } catch {
    return false
  }
}, 3000)
await stopApp()
const mascot = await startApp(home)
wisp(home, '--show')
chat = await connect('/chat/')
ev = (expression) => chat.evaluate(expression)
const restored = await waitFor(
  () => ev(`!!document.querySelector('.workspace.dock-bottom > .workbench.dock-bottom')`),
  15000
)
check('E11 fechando e abrindo o Wisp, ela volta embaixo', !!restored)
const after = await rect('.workbench')
check('E12 com a altura guardada', after && Math.abs(after.height - shorter) < 3, after?.height)

console.log('== De volta à direita')
await click('.workbench-dock')
const right = await waitFor(
  () =>
    ev(
      `!document.querySelector('.workspace.dock-bottom') && !!document.querySelector('.workbench')`
    ),
  5000
)
check('E13 o botão devolve a bancada à direita', !!right)
const wideAgain = await waitFor(
  () => ev(`window.innerWidth`).then((width) => (width > before + 200 ? width : null)),
  5000
)
check('E14 e a janela alarga de novo', !!wideAgain, wideAgain)
await key('P', 'KeyP', 2 | 8)
await waitFor(() => ev(`!!document.querySelector('.palette input')`), 5000)
await chat.send('Input.insertText', { text: 'bancada embaixo' })
const item = await waitFor(
  () =>
    ev(
      `[...document.querySelectorAll('.palette [role=option]')].map((o) => o.textContent).find((t) => /Bancada: embaixo/.test(t)) ?? null`
    ),
  3000
)
check('E15 a paleta tem "Bancada: embaixo"', !!item, item)
check(
  'E16 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)

await stopApp()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
