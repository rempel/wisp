// Os links do terminal: um endereço local (o servidor que o projeto subiu) vai para o navegador
// da bancada, o resto para o do sistema, e só http e https viram link; o clique sozinho não abre.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { linkTarget, opensLink } from '../src/renderer/chat/terminal-links'

test('um endereço local abre na bancada', () => {
  for (const uri of [
    'http://localhost:5173/',
    'http://127.0.0.1:8080/api',
    'https://0.0.0.0:3000',
    'http://[::1]:4000/x'
  ])
    assert.equal(linkTarget(uri), 'bancada', uri)
})

test('o resto abre no navegador do sistema', () => {
  assert.equal(linkTarget('https://github.com/rempel/wisp'), 'sistema')
  assert.equal(linkTarget('http://192.168.0.10:3000/'), 'sistema')
  assert.equal(linkTarget('http://localhost.example.com/'), 'sistema')
})

test('só http e https viram link', () => {
  assert.equal(linkTarget('file:///etc/passwd'), null)
  assert.equal(linkTarget('javascript:alert(1)'), null)
  assert.equal(linkTarget('não é endereço'), null)
})

test('só o Ctrl+clique (Cmd no Mac) abre', () => {
  assert.equal(opensLink({ ctrlKey: false, metaKey: false }), false)
  assert.equal(opensLink({ ctrlKey: true, metaKey: false }), true)
  assert.equal(opensLink({ ctrlKey: false, metaKey: true }), true)
})
