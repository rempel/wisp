// O navegador da bancada numa janela à parte (Fase 123), de ponta a ponta: o botão da barra
// destaca a página (ela vai para uma janela só dela, maior que a bancada, e o lugar da página na
// bancada diz onde ela está); a barra da bancada continua valendo (abrir outro endereço, o print
// para o Claude); a janela fica aberta com a bancada fechada; e trazer de volta devolve a página,
// como estava, ao lugar dela. Uso: node e2e/navegador-janela.mjs (veja e2e/run.sh).
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { checks, connect, sleep, startApp, stopApp, testHome, waitFor, wisp } from './lib.mjs'

const { check, failed } = checks()
const home = testHome()
const site = join(home.home, 'site')
mkdirSync(site, { recursive: true })
const first = join(site, 'um.html')
const second = join(site, 'dois.html')
writeFileSync(first, '<!doctype html><title>Página um</title><h1>Um</h1>')
writeFileSync(second, '<!doctype html><title>Página dois</title><h1>Dois</h1>')

const mascot = await startApp(home)
wisp(home, '--show')
const chat = await connect('/chat/')
const ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)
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
const state = () => ev(`window.wisp.preview.get()`)
const widthOf = (page) => page.evaluate(`window.innerWidth`)

console.log('== Na bancada')
await ev(`window.wisp.preview.open(${JSON.stringify(first)}, null)`)
const one = await connect('site/um.html', 10000).catch(() => null)
check('D1 a página abre na bancada', !!one)
const inside = one ? await waitFor(() => widthOf(one).then((w) => (w > 50 ? w : null)), 5000) : 0
const bench = await ev(`document.querySelector('.workbench-page')?.getBoundingClientRect().width`)
check('D2 com a largura do lugar dela', Math.abs(inside - bench) < 4, `${inside} x ${bench}`)

console.log('== Numa janela à parte')
await ev(`document.querySelector('.workbench-detach').click()`)
const placeholder = await waitFor(
  () =>
    ev(
      `!!document.querySelector('.workbench-detached') && !document.querySelector('.workbench-page')`
    ),
  5000
)
check('D3 o botão destaca: o lugar da página diz que ela está numa janela', !!placeholder)
check('D4 o estado diz que está destacada', (await state()).detached === true)
const outside = one
  ? await waitFor(() => widthOf(one).then((w) => (w >= 1000 ? w : null)), 5000)
  : null
check('D5 a página vai para uma janela maior que a bancada', !!outside, `${inside} -> ${outside}`)
check(
  'D6 o botão fica marcado',
  (await ev(`document.querySelector('.workbench-detach').getAttribute('aria-pressed')`)) === 'true'
)
await ev(`window.wisp.preview.open(${JSON.stringify(second)}, null)`)
const two = await connect('site/dois.html', 10000).catch(() => null)
const twoWidth = two
  ? await waitFor(() => widthOf(two).then((w) => (w >= 1000 ? w : null)), 5000)
  : null
check('D7 a barra da bancada continua valendo: outro endereço abre na janela', !!twoWidth, twoWidth)
check(
  'D8 o endereço da barra acompanha a página da janela',
  /dois\.html/.test(await ev(`document.querySelector('.workbench-address').value`))
)
// A página acabou de carregar: o print sai assim que ela pintar.
const shot = await waitFor(() => ev(`window.wisp.preview.capture()`).then((ok) => ok || null), 5000)
check('D9 o print para o Claude sai da janela', shot === true)

console.log('== Com a bancada fechada')
await key('B', 'KeyB', 2 | 8)
await waitFor(() => ev(`!document.querySelector('.workbench')`), 5000)
await sleep(400)
check(
  'D10 a janela continua com a página',
  (await state()).detached === true && two && (await widthOf(two)) >= 1000
)
await key('B', 'KeyB', 2 | 8)
await waitFor(() => ev(`!!document.querySelector('.workbench-detached')`), 5000)

console.log('== De volta')
await ev(
  `[...document.querySelectorAll('.workbench-detached button')].find((b) => b.textContent === 'Trazer para a bancada').click()`
)
const back = await waitFor(
  () =>
    ev(
      `!!document.querySelector('.workbench-page') && !document.querySelector('.workbench-detached')`
    ),
  5000
)
check('D11 trazer para a bancada devolve o lugar da página', !!back)
const backWidth = two
  ? await waitFor(() => widthOf(two).then((w) => (w < 900 ? w : null)), 5000)
  : null
const place = await ev(`document.querySelector('.workbench-page')?.getBoundingClientRect().width`)
check(
  'D12 a página volta como estava, com a largura da bancada',
  backWidth && Math.abs(backWidth - place) < 4,
  `${backWidth} x ${place}`
)
const after = await state()
check('D13 o estado não diz mais destacada', after.detached === false, JSON.stringify(after))
check(
  'D14 com a página que estava na janela',
  /dois\.html/.test(after.display) && after.tabs?.length === 1,
  JSON.stringify(after)
)
check(
  'D15 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)

await stopApp()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
