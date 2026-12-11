// As notas no diff (Fase 110): as notas viram uma mensagem só para a caixa da conversa, na ordem
// do arquivo e da linha, com o arquivo:linha, o trecho (sem quebrar o Markdown) e o texto; uma
// nota vazia não entra, e sem notas não há mensagem.
import './helpers/home'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { notesMessage } from '../src/shared/diff-notes'
import type { DiffNote } from '../src/shared/diff-notes'

const note = (path: string, line: number, code: string, text: string): DiffNote => ({
  id: `${path}:${line}`,
  path,
  line,
  code,
  text
})

test('as notas viram uma mensagem, na ordem do arquivo e da linha', () => {
  const message = notesMessage([
    note('/p/src/b.ts', 3, '  return x', 'Devolva o total, e não x.'),
    note('/p/src/a.ts', 40, 'const limite = 10', 'Leia do config.'),
    note('/p/src/a.ts', 12, 'let n = 0', 'Use const.\nE um nome melhor.')
  ])
  const lines = message.split('\n')
  assert.match(lines[0], /3 notas/)
  assert.equal(lines[1], '')
  assert.equal(lines[2], '1. `/p/src/a.ts:12` — `let n = 0`')
  assert.equal(lines[3], '   Use const.')
  assert.equal(lines[4], '   E um nome melhor.')
  assert.equal(lines[5], '2. `/p/src/a.ts:40` — `const limite = 10`')
  assert.equal(lines[7], '3. `/p/src/b.ts:3` — `return x`')
  assert.equal(lines[8], '   Devolva o total, e não x.')
})

test('uma nota só, um trecho com crases, uma linha vazia e nenhuma nota', () => {
  const one = notesMessage([note('a.md', 5, 'use `npm ci` aqui', 'Troque por pnpm.')])
  assert.match(one, /uma nota/)
  assert.ok(one.includes('1. `a.md:5` — ``use `npm ci` aqui``'), one)
  // Um trecho que começa com crase ganha um espaço, como pede o Markdown.
  assert.ok(notesMessage([note('a.md', 1, '`x`', 'y')]).includes('— `` `x` ``'))
  // Uma linha em branco: só o arquivo e a linha.
  assert.ok(notesMessage([note('a.md', 2, '   ', 'Falta algo aqui.')]).includes('1. `a.md:2`\n'))
  // Um trecho longo é cortado.
  assert.ok(notesMessage([note('a.md', 3, 'x'.repeat(500), 'Longo.')]).includes('x…`'))
  assert.equal(notesMessage([note('a.md', 1, 'x', '   ')]), '')
  assert.equal(notesMessage([]), '')
})

test('os caminhos a partir da pasta da conversa, e os de fora inteiros', () => {
  const notes = [
    note('/p/src/b.ts', 3, 'x', 'Dentro.'),
    note('/outra/c.ts', 1, 'y', 'Fora.'),
    note('/pasta/a.ts', 2, 'z', 'Nome parecido, de outra pasta.')
  ]
  const message = notesMessage(notes, '/p/')
  assert.ok(message.includes('`src/b.ts:3`'), message)
  assert.ok(message.includes('`/outra/c.ts:1`'), message)
  assert.ok(message.includes('`/pasta/a.ts:2`'), message)
  // A pasta como o painel a mostra, com o ~.
  const home = notesMessage([note('/home/eu/loja/src/b.ts', 3, 'x', 'Dentro.')], '~/loja')
  assert.ok(home.includes('`src/b.ts:3`'), home)
  const other = notesMessage([note('/home/eu/lojas/b.ts', 3, 'x', 'Fora.')], '~/loja')
  assert.ok(other.includes('`/home/eu/lojas/b.ts:3`'), other)
  // No Windows, a barra invertida.
  const windows = notesMessage([note('C:\\p\\src\\b.ts', 3, 'x', 'Dentro.')], 'C:\\p')
  assert.ok(windows.includes('`src\\b.ts:3`'), windows)
})
