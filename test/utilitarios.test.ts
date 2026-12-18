// Os utilitários (Fase 105): ler um JWT (com as datas), base64 (o comum e o de URL), URL e hex,
// codificar de volta, os quatro hashes contra os valores conhecidos e o que a paleta entende como
// pedido ("jwt …", "b64enc …", "sha256 …", um JWT colado sozinho).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  base64Bytes,
  base64Encode,
  decodeAll,
  decodeJwt,
  encodeAs,
  hashes,
  hexBytes,
  md5,
  parseToolCommand,
  urlDecode
} from '../src/shared/decoders'

const b64url = (value: unknown): string => Buffer.from(JSON.stringify(value)).toString('base64url')

const JWT = `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({
  sub: '42',
  iat: 1_700_000_000,
  exp: 1_700_003_600
})}.c2lnbmF0dXJh`

test('o JWT: o cabeçalho, o conteúdo e as datas; vencido ou não', () => {
  const read = decodeJwt(JWT, 1_700_000_100_000, 'en-US')
  assert.ok(read)
  assert.deepEqual(read.header, { alg: 'HS256', typ: 'JWT' })
  assert.deepEqual(read.payload, { sub: '42', iat: 1_700_000_000, exp: 1_700_003_600 })
  assert.match(read.note, /emitido/)
  assert.match(read.note, /vence /)
  assert.match(read.note, /assinatura não conferida/)
  assert.match(decodeJwt(JWT, 1_800_000_000_000, 'en-US')!.note, /venceu/)
  // Sem a assinatura ("alg: none").
  const unsigned = JWT.slice(0, JWT.lastIndexOf('.') + 1)
  assert.match(decodeJwt(unsigned)!.note, /sem assinatura/)
  // Não é um JWT: duas partes, um cabeçalho que não é JSON.
  assert.equal(decodeJwt('eyJhbGciOiJIUzI1NiJ9.abc'), null)
  assert.equal(decodeJwt('eyJub3Rqc29u.eyJ4IjoxfQ.x'), null)
  // O decodeAll acha o JWT e não insiste nos outros.
  const all = decodeAll(JWT)
  assert.equal(all.length, 1)
  assert.equal(all[0].kind, 'jwt')
  assert.match(all[0].output, /"sub": "42"/)
})

test('base64: o comum e o de URL, sem o "=", texto ou binário', () => {
  assert.equal(new TextDecoder().decode(base64Bytes('b2zDoSBtdW5kbw==')!), 'olá mundo')
  assert.equal(new TextDecoder().decode(base64Bytes('b2zDoSBtdW5kbw')!), 'olá mundo')
  // O de URL usa - e _ no lugar de + e /.
  assert.deepEqual([...base64Bytes('-_8')!], [0xfb, 0xff])
  assert.equal(base64Bytes('não é'), null)
  assert.equal(base64Bytes('abcde'), null)
  assert.equal(base64Encode('olá mundo'), 'b2zDoSBtdW5kbw==')
  const text = decodeAll('b2zDoSBtdW5kbw==').find((entry) => entry.kind === 'base64')
  assert.equal(text?.output, 'olá mundo')
  // Bytes que não são texto aparecem em hex, com o aviso.
  const binary = decodeAll('AAECAwQF').find((entry) => entry.kind === 'base64')
  assert.equal(binary?.output, '000102030405')
  assert.match(binary?.note ?? '', /binário, 6 bytes/)
})

test('hex e URL, de ida e de volta', () => {
  assert.deepEqual([...hexBytes('0x6f 6c:61')!], [0x6f, 0x6c, 0x61])
  assert.equal(hexBytes('abc'), null)
  assert.equal(hexBytes('zz'), null)
  assert.equal(encodeAs('hex', 'olá'), '6f6cc3a1')
  // O hex legível vem sozinho (o mesmo texto lido como base64 daria lixo).
  assert.deepEqual(decodeAll('6f6cc3a1'), [{ kind: 'hex', output: 'olá' }])
  assert.equal(urlDecode('a%20b+c%C3%A1'), 'a b cá')
  assert.equal(urlDecode('%E0%A4%A'), null)
  assert.equal(encodeAs('url', 'a b&c'), 'a%20b%26c')
  assert.equal(encodeAs('base64', 'x'), 'eA==')
  const url = decodeAll('https%3A%2F%2Fexemplo.com%2F%3Fq%3D1')
  assert.equal(url[0].kind, 'url')
  assert.equal(url[0].output, 'https://exemplo.com/?q=1')
  // Texto comum não é nada disso.
  assert.deepEqual(decodeAll('só um texto qualquer'), [])
  assert.deepEqual(decodeAll('   '), [])
})

test('os hashes batem com os valores conhecidos', async () => {
  assert.equal(md5(''), 'd41d8cd98f00b204e9800998ecf8427e')
  assert.equal(md5('abc'), '900150983cd24fb0d6963f7d28e17f72')
  assert.equal(
    md5('The quick brown fox jumps over the lazy dog'),
    '9e107d9d372bb6826bd81d3542a419d6'
  )
  // Mais de um bloco de 64 bytes, e UTF-8.
  const long = 'olá '.repeat(40)
  const { createHash } = await import('node:crypto')
  assert.equal(md5(long), createHash('md5').update(long).digest('hex'))
  const all = await hashes('abc')
  assert.equal(all.md5, '900150983cd24fb0d6963f7d28e17f72')
  assert.equal(all.sha1, 'a9993e364706816aba3e25717850c26c9cd0d89d')
  assert.equal(all.sha256, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  assert.equal(all.sha512, createHash('sha512').update('abc').digest('hex'))
})

test('o que a paleta entende como pedido', () => {
  assert.deepEqual(parseToolCommand('jwt  abc.def'), { tool: 'decode', text: 'abc.def' })
  assert.deepEqual(parseToolCommand('B64 b2zDoQ=='), { tool: 'decode', text: 'b2zDoQ==' })
  assert.deepEqual(parseToolCommand('b64enc olá'), { tool: 'encode', kind: 'base64', text: 'olá' })
  assert.deepEqual(parseToolCommand('url-encode a b'), { tool: 'encode', kind: 'url', text: 'a b' })
  assert.deepEqual(parseToolCommand('hexenc x'), { tool: 'encode', kind: 'hex', text: 'x' })
  assert.deepEqual(parseToolCommand('hash senha'), { tool: 'hash', text: 'senha' })
  assert.deepEqual(parseToolCommand('sha256 senha'), {
    tool: 'hash',
    text: 'senha',
    only: 'sha256'
  })
  assert.deepEqual(parseToolCommand(JWT), { tool: 'decode', text: JWT })
  // Sem o texto, ou uma busca comum: não é um pedido.
  assert.equal(parseToolCommand('jwt'), null)
  assert.equal(parseToolCommand('jwt   '), null)
  assert.equal(parseToolCommand('nova conversa'), null)
  assert.equal(parseToolCommand('urlencoded'), null)
})
