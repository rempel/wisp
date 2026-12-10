// Da cópia ao PR (Fase 111), com o git de verdade: a cópia guarda o ramo de onde saiu, e o pedido
// de Commit e PR diz o ramo dela, o push, a base do PR e o que não entra no commit (o que veio de
// fora do Git); sem ramo de origem (HEAD destacado), o PR vai para a base de costume do gh.
import { HOME } from './helpers/home'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { gitRunner, prPrompt, readWorktrees, Worktrees } from '../src/main/worktrees'

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8' })

function repo(name: string, branch = 'main'): string {
  const dir = join(HOME, name)
  mkdirSync(dir, { recursive: true })
  git(dir, 'init', '-q', '-b', branch)
  git(dir, 'config', 'user.email', 'teste@exemplo.com')
  git(dir, 'config', 'user.name', 'Teste')
  git(dir, 'config', 'core.autocrlf', 'false')
  writeFileSync(join(dir, '.gitignore'), '.env\n')
  writeFileSync(join(dir, 'app.ts'), 'const a = 1\n')
  git(dir, 'add', '.')
  git(dir, 'commit', '-q', '-m', 'início')
  return dir
}

test('o pedido de Commit e PR: o ramo da cópia, o push, a base e o que fica de fora', async () => {
  const original = repo('loja', 'desenvolvimento')
  writeFileSync(join(original, '.env'), 'A=1\n')
  const file = join(HOME, 'loja.json')
  const worktrees = new Worktrees(gitRunner('git'), join(HOME, 'copias-loja'), file, () => ({
    copyFiles: ['.env'],
    setup: ''
  }))
  const copy = await worktrees.create(original)
  assert.equal(copy.from, 'desenvolvimento')
  // A lista guarda o ramo de origem.
  assert.equal(readWorktrees(file)[0].from, 'desenvolvimento')
  const prompt = prPrompt(copy)
  assert.ok(prompt.includes(`o ramo ${copy.branch}, de ${original}`), prompt)
  assert.ok(prompt.includes(`Faça o commit no ramo ${copy.branch}`))
  assert.ok(prompt.includes(`\`git push -u origin ${copy.branch}\``))
  assert.ok(prompt.includes('`gh pr create --base desenvolvimento`'))
  assert.ok(prompt.includes('Não inclua o que veio de fora do Git: .env.'))
  assert.match(prompt, /me diga o endereço do PR\.$/)
})

test('sem ramo de origem (HEAD destacado), o PR vai para a base de costume', async () => {
  const original = repo('destacado')
  git(original, 'checkout', '-q', '--detach')
  const worktrees = new Worktrees(
    gitRunner('git'),
    join(HOME, 'copias-destacado'),
    join(HOME, 'destacado.json')
  )
  const copy = await worktrees.create(original)
  assert.equal(copy.from, undefined)
  const prompt = prPrompt(copy)
  assert.ok(prompt.includes('`gh pr create`,'))
  assert.doesNotMatch(prompt, /--base/)
  assert.doesNotMatch(prompt, /fora do Git/)
})
