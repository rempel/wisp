// O repetidor HTTP da bancada (Fase 104), de ponta a ponta: uma página local aberta no navegador
// da bancada faz um fetch POST; a aba Requisições mostra o pedido (o método, o endereço e o
// status); escolhido, o editor vem com os cabeçalhos e o corpo; editado e mandado, o servidor
// recebe o novo e a resposta aparece; um endereço de fora, sem engajamento, é recusado com o
// motivo (e o servidor de fora nada recebe).
// Uso: node e2e/repetidor.mjs (veja e2e/run.sh).
import { createServer } from 'node:http'
import { checks, connect, startApp, stopApp, testHome, waitFor, wisp } from './lib.mjs'

const { check, failed } = checks()
const home = testHome()
const received = []
const server = createServer((req, res) => {
  let body = ''
  req.on('data', (chunk) => (body += chunk))
  req.on('end', () => {
    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(`<!doctype html><title>Loja</title><p>Loja</p><script>
        fetch('/api/pedido', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Teste': 'original' }, body: JSON.stringify({ item: 'café', qtd: 1 }) })
      </script>`)
      return
    }
    received.push({ method: req.method, url: req.url, headers: req.headers, body })
    res.writeHead(201, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ recebido: body ? JSON.parse(body) : null }))
  })
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const port = server.address().port
const page = `http://localhost:${port}/`

const mascot = await startApp(home)
wisp(home, '--show')
const chat = await connect('/chat/')
const ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)

console.log('== A página pede')
const opened = await ev(`window.wisp.preview.open(${JSON.stringify(page)}, null)`)
check(
  'Q1 a página local abre no navegador da bancada',
  opened?.ok !== false,
  JSON.stringify(opened)
)
await waitFor(() => received.length > 0, 10000)
await ev(`window.wisp.workbench.set({ tab: 'requests' })`)
const listed = await waitFor(async () => {
  const rows = await ev(
    `[...document.querySelectorAll('.requests-item')].map(b => b.innerText.replace(/\\s+/g, ' ').trim())`
  )
  return rows?.some((row) => /^POST .*\/api\/pedido 201$/.test(row)) ? rows : null
}, 8000)
check('Q2 a aba Requisições mostra o POST, com o status', !!listed, JSON.stringify(listed))
check(
  'Q3 sem engajamento, a aba diz que só manda para esta máquina',
  /só para esta máquina/.test(
    await ev(`document.querySelector('.requests-scope')?.innerText ?? ''`)
  )
)

console.log('== Editar e mandar')
await ev(
  `[...document.querySelectorAll('.requests-item')].find(b => /api\\/pedido/.test(b.innerText)).click()`
)
await waitFor(() => ev(`!!document.querySelector('.requests-url-input')?.value`), 3000)
const draft = await ev(`({
  method: document.querySelector('.requests-method-input').value,
  url: document.querySelector('.requests-url-input').value,
  headers: document.querySelector('.requests-headers').value,
  body: document.querySelector('.requests-body').value
})`)
check(
  'Q4 o editor vem com o método, o endereço, os cabeçalhos e o corpo',
  draft.method === 'POST' &&
    draft.url === `${page}api/pedido` &&
    /X-Teste: original/i.test(draft.headers) &&
    draft.body === '{"item":"café","qtd":1}',
  JSON.stringify(draft)
)
// Edita como alguém digitando: o React só vê o que passa pelo evento de input.
const setValue = (selector, value) =>
  ev(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)})
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(value)})
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })()`)
await setValue('.requests-headers', draft.headers.replace(/X-Teste: original/i, 'X-Teste: editado'))
await setValue('.requests-body', '{"item":"chá","qtd":3}')
const before = received.length
await ev(`document.querySelector('.requests-editor').requestSubmit()`)
const answered = await waitFor(
  () => ev(`document.querySelector('.requests-result')?.innerText ?? null`),
  8000
)
const resent = received[before]
check(
  'Q5 o servidor recebe o pedido editado',
  resent?.method === 'POST' &&
    resent.headers['x-teste'] === 'editado' &&
    resent.body === '{"item":"chá","qtd":3}',
  JSON.stringify(resent)
)
check(
  'Q6 a resposta aparece, com o status e o corpo',
  /201/.test(answered ?? '') && /"chá"/.test(answered ?? ''),
  answered
)

console.log('== Fora do escopo')
await setValue('.requests-url-input', 'https://exemplo.com/api')
const count = received.length
await ev(`document.querySelector('.requests-editor').requestSubmit()`)
const refused = await waitFor(async () => {
  const text = await ev(
    `document.querySelector('.requests-result .settings-error')?.innerText ?? ''`
  )
  return /engajamento ativo/.test(text) ? text : null
}, 5000)
check('Q7 um endereço de fora, sem engajamento, é recusado com o motivo', !!refused, refused)
check('Q8 e nada sai', received.length === count)

check(
  'Q9 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)
await stopApp()
server.close()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
