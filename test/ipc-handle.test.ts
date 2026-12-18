// O IPC conferido num lugar só: os argumentos passam pelo esquema de cada posição (o que falta
// chega como undefined, o que sobra é ignorado), e um que não bate barra o pedido inteiro.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { z } from 'zod'
import { arg, parseArgs } from '../src/main/ipc-handle'

test('os argumentos conferidos, na ordem', () => {
  assert.deepEqual(parseArgs([arg.id, arg.text], ['c1', 'oi']), ['c1', 'oi'])
  assert.deepEqual(parseArgs([arg.id, arg.int, arg.int], ['t', 80.7, 24]), ['t', 80, 24])
  assert.deepEqual(parseArgs([arg.folder], [null]), [null])
  assert.deepEqual(parseArgs([], ['sobra']), [])
})

test('um argumento fora do esquema barra o pedido', () => {
  assert.equal(parseArgs([arg.id, arg.text], ['c1', 42]), null)
  assert.equal(parseArgs([arg.id], ['']), null)
  assert.equal(parseArgs([arg.int], [Number.NaN]), null)
  assert.equal(parseArgs([arg.flag], ['true']), null)
  assert.equal(parseArgs([arg.path], ['x'.repeat(4097)]), null)
})

test('o que falta chega como undefined, se o esquema aceita', () => {
  assert.deepEqual(parseArgs([arg.id, z.string().optional()], ['c1']), ['c1', undefined])
  assert.equal(parseArgs([arg.id, arg.text], ['c1']), null)
})

test('um objeto passa pelo esquema dele (as chaves a mais saem)', () => {
  const change = z.object({ open: z.boolean().optional(), width: z.number().optional() })
  assert.deepEqual(parseArgs([change], [{ open: true, extra: 'x' }]), [{ open: true }])
  assert.equal(parseArgs([change], [{ open: 'sim' }]), null)
})
