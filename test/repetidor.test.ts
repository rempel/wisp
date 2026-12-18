// O repetidor HTTP da bancada (Fase 104): o texto dos cabeçalhos de ida e de volta; o que a
// anotação guarda (as 200 mais novas, sem as imagens e as fontes); para onde dá para mandar
// (esta máquina, ou o escopo de um engajamento ativo e dentro da validade); e mandar de verdade a
// um servidor local, com os cabeçalhos editados, o corpo, o redirecionamento sem seguir e o corpo
// binário.
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import { bodyText, MAX_CAPTURED, repeat, repeatBlock, RequestLog } from '../src/main/http-repeater'
import { formatHeaders, parseHeaders } from '../src/shared/ipc-requests'
import type { Engagement } from '../src/shared/ipc-pentest'

const ENGAGEMENT = {
  id: 'e1',
  name: 'Loja',
  client: 'ACME',
  scope: ['loja.exemplo.com', '*.api.exemplo.com'],
  profile: 'dev',
  until: null
} as unknown as Engagement

test('os cabeçalhos em texto, de ida e de volta', () => {
  const headers: [string, string][] = [
    ['Content-Type', 'application/json'],
    ['Authorization', 'Bearer abc: def']
  ]
  assert.equal(
    formatHeaders(headers),
    'Content-Type: application/json\nAuthorization: Bearer abc: def'
  )
  assert.deepEqual(parseHeaders(formatHeaders(headers)), headers)
  assert.deepEqual(parseHeaders('sem dois pontos\n: sem nome\nX Bad: 1\nX-Ok:  2  \r\n'), [
    ['X-Ok', '2']
  ])
})

test('a anotação: as mais novas primeiro, sem imagens, até 200', () => {
  let changes = 0
  const log = new RequestLog(() => changes++)
  const start = (id: number, type = 'xhr', url = `https://a.com/${id}`): void =>
    log.start({ id, at: id, method: 'GET', url, type, body: null })
  start(1)
  start(2, 'image')
  start(3, 'mainFrame', 'data:text/html,oi')
  log.headers(1, [['Cookie', 'sessao=1']])
  log.done(1, 200, [['Content-Type', 'text/plain']])
  const [first] = log.list()
  assert.equal(log.list().length, 1)
  assert.deepEqual(first.headers, [['Cookie', 'sessao=1']])
  assert.equal(first.status, 200)
  for (let id = 10; id < 10 + MAX_CAPTURED + 5; id++) start(id)
  assert.equal(log.list().length, MAX_CAPTURED)
  assert.equal(log.list()[0].id, 10 + MAX_CAPTURED + 4)
  assert.ok(changes > 0)
  log.clear()
  assert.equal(log.list().length, 0)
})

test('para onde dá para mandar', () => {
  assert.equal(repeatBlock('http://localhost:3000/api', null), null)
  assert.equal(repeatBlock('http://127.0.0.1/x', null), null)
  assert.match(repeatBlock('https://loja.exemplo.com/', null) ?? '', /engajamento ativo/)
  assert.equal(repeatBlock('https://loja.exemplo.com/login', ENGAGEMENT), null)
  assert.equal(repeatBlock('https://v1.api.exemplo.com/x', ENGAGEMENT), null)
  assert.match(repeatBlock('https://outro.com/', ENGAGEMENT) ?? '', /fora do escopo/)
  assert.match(
    repeatBlock('https://loja.exemplo.com/', { ...ENGAGEMENT, until: 1 }) ?? '',
    /venceu/
  )
  assert.match(repeatBlock('ftp://localhost/x', null) ?? '', /http e https/)
  assert.match(repeatBlock('não é endereço', null) ?? '', /não é válido/)
})

test('o corpo em texto, cortado, ou a nota de binário', () => {
  assert.equal(bodyText(new TextEncoder().encode('olá')), 'olá')
  assert.match(bodyText(new TextEncoder().encode('abcdef'), 3), /^abc\n… \(cortado: 6 bytes\)$/)
  assert.equal(bodyText(new Uint8Array([0xff, 0xfe, 0x00])), '(binário, 3 bytes)')
})

test('mandar de verdade a um servidor local', async () => {
  const seen: { method?: string; url?: string; headers: Record<string, unknown>; body: string }[] =
    []
  const server = createServer((req, res) => {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => {
      seen.push({ method: req.method, url: req.url, headers: req.headers, body })
      if (req.url === '/volta') {
        res.writeHead(302, { Location: '/outro' })
        res.end()
      } else if (req.url === '/binario') {
        res.writeHead(200, { 'Content-Type': 'application/octet-stream' })
        res.end(Buffer.from([0xff, 0x00, 0xfe]))
      } else {
        res.writeHead(201, { 'Content-Type': 'application/json', 'X-Wisp': 'sim' })
        res.end(JSON.stringify({ ok: true }))
      }
    })
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  try {
    const result = await repeat(
      {
        method: 'post',
        url: `${base}/api?x=1`,
        headers: [
          ['Content-Type', 'application/json'],
          ['Authorization', 'Bearer editado'],
          ['Host', 'evil.com'],
          ['Content-Length', '999']
        ],
        body: '{"nome":"ana"}'
      },
      null
    )
    assert.equal(result.ok, true)
    if (!result.ok) return
    assert.equal(result.status, 201)
    assert.equal(result.body, '{"ok":true}')
    assert.ok(result.headers.some(([name, value]) => name === 'x-wisp' && value === 'sim'))
    assert.equal(seen[0].method, 'POST')
    assert.equal(seen[0].url, '/api?x=1')
    assert.equal(seen[0].body, '{"nome":"ana"}')
    assert.equal(seen[0].headers.authorization, 'Bearer editado')
    // O Host e o tamanho são os de verdade, não os do texto.
    assert.match(String(seen[0].headers.host), /^127\.0\.0\.1:/)
    assert.equal(seen[0].headers['content-length'], '14')
    // O redirecionamento aparece, sem seguir.
    const moved = await repeat(
      { method: 'GET', url: `${base}/volta`, headers: [], body: 'x' },
      null
    )
    assert.equal(moved.ok && moved.status, 302)
    assert.equal(seen[1].body, '', 'o GET não leva corpo')
    const binary = await repeat(
      { method: 'GET', url: `${base}/binario`, headers: [], body: '' },
      null
    )
    assert.equal(binary.ok && binary.body, '(binário, 3 bytes)')
    // O que não pode: um método estranho, fora do escopo, um cabeçalho inválido.
    assert.equal(
      (await repeat({ method: 'G T', url: base, headers: [], body: '' }, null)).ok,
      false
    )
    const outside = await repeat(
      { method: 'GET', url: 'https://exemplo.com', headers: [], body: '' },
      null
    )
    assert.equal(outside.ok, false)
    assert.equal(seen.length, 3)
    const bad = await repeat(
      { method: 'GET', url: base, headers: [['X-A', 'linha\nquebrada']], body: '' },
      null
    )
    assert.equal(bad.ok, false)
  } finally {
    server.close()
  }
})
