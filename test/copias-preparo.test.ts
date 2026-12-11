// A cópia pronta para rodar (Fase 109), com o git de verdade: ao nascer, a cópia de um projeto leva
// os arquivos fora do Git que ele pede (o .env, com o modo dele), nunca um link, um arquivo grande
// ou um caminho para fora; esses arquivos não contam como mudança nem voltam no Juntar; a conversa
// na cópia sabe de onde ela é e como prepará-la; e o config.json só aceita padrões seguros.
import { HOME } from './helpers/home'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { checkSettings } from '../src/main/config'
import { copyIgnored, copyPrompt, gitRunner, MAX_COPY_SIZE, Worktrees } from '../src/main/worktrees'
import type { CopyPrep } from '../src/main/worktrees'
import { copyPatternsOf, validCopyPattern, validSetup } from '../src/shared/projects'

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8' })

function repo(name: string): string {
  const dir = join(HOME, name)
  mkdirSync(dir, { recursive: true })
  git(dir, 'init', '-q', '-b', 'main')
  git(dir, 'config', 'user.email', 'teste@exemplo.com')
  git(dir, 'config', 'user.name', 'Teste')
  git(dir, 'config', 'core.autocrlf', 'false')
  writeFileSync(join(dir, '.gitignore'), '.env*\nconfig/local.json\nnode_modules/\ngrande.bin\n')
  writeFileSync(join(dir, 'app.ts'), 'const a = 1\n')
  git(dir, 'add', '.')
  git(dir, 'commit', '-q', '-m', 'início')
  return dir
}

const registry = (name: string): string => join(HOME, `${name}.json`)
const make = (name: string, prep: CopyPrep | null): Worktrees =>
  new Worktrees(gitRunner('git'), join(HOME, `copias-${name}`), registry(name), () => prep)

test('os padrões de arquivos para a cópia: relativos, dentro da pasta, com * só no nome', () => {
  for (const ok of ['.env', '.env.*', 'config/local.json', 'certs/*.pem', '*']) {
    assert.ok(validCopyPattern(ok), ok)
  }
  for (const bad of [
    '',
    '/etc/passwd',
    '~/.ssh/id_rsa',
    'C:/segredo',
    '..',
    '../fora/.env',
    'a/../../b',
    'config/*/local.json',
    '.git/config',
    'a//b',
    'a\\b',
    'linha\nnova',
    'x'.repeat(201)
  ]) {
    assert.ok(!validCopyPattern(bad), JSON.stringify(bad))
  }
  assert.deepEqual(copyPatternsOf(' .env, .env.local\nconfig/local.json,, .env '), [
    '.env',
    '.env.local',
    'config/local.json'
  ])
  assert.ok(validSetup('npm ci'))
  assert.ok(validSetup(''))
  assert.ok(!validSetup('npm ci\nrm -rf ~'))
})

test('a cópia leva o .env e os da lista, com o modo; nada de link, grande demais ou de fora', async () => {
  const original = repo('loja')
  writeFileSync(join(original, '.env'), 'SEGREDO=1\n', { mode: 0o600 })
  writeFileSync(join(original, '.env.local'), 'LOCAL=1\n')
  mkdirSync(join(original, 'config'))
  writeFileSync(join(original, 'config', 'local.json'), '{}\n')
  writeFileSync(join(original, 'grande.bin'), Buffer.alloc(MAX_COPY_SIZE + 1))
  // Um link que leva para fora da pasta não vai.
  writeFileSync(join(HOME, 'fora.txt'), 'de fora\n')
  symlinkSync(join(HOME, 'fora.txt'), join(original, '.env.link'))
  const worktrees = make('loja', {
    copyFiles: ['.env', '.env.*', 'config/local.json', 'grande.bin', 'app.ts', '../fora.txt'],
    setup: ' npm ci '
  })
  const copy = await worktrees.create(original)
  assert.deepEqual(copy.copied, ['.env', '.env.local', 'config/local.json'])
  assert.equal(copy.setup, 'npm ci')
  assert.equal(readFileSync(join(copy.dir, '.env'), 'utf8'), 'SEGREDO=1\n')
  assert.equal(readFileSync(join(copy.dir, 'config', 'local.json'), 'utf8'), '{}\n')
  if (process.platform !== 'win32') {
    assert.equal(statSync(join(copy.dir, '.env')).mode & 0o777, 0o600)
  }
  assert.equal(existsSync(join(copy.dir, '.env.link')), false)
  assert.equal(existsSync(join(copy.dir, 'grande.bin')), false)
  // O app.ts já veio pelo Git: o da cópia não é trocado.
  assert.equal(readFileSync(join(copy.dir, 'app.ts'), 'utf8'), 'const a = 1\n')
  // A lista guarda o que veio e o preparo.
  assert.deepEqual(worktrees.byDir(copy.dir)?.copied, copy.copied)

  // O que veio não é mudança da cópia, e não volta por cima do original no Juntar.
  assert.deepEqual(await worktrees.changes(copy), [])
  writeFileSync(join(copy.dir, '.env'), 'SEGREDO=da-copia\n')
  writeFileSync(join(copy.dir, 'app.ts'), 'const a = 2\n')
  assert.deepEqual(
    (await worktrees.changes(worktrees.byDir(copy.dir)!)).map((change) => change.path),
    ['app.ts']
  )
  assert.deepEqual(await worktrees.join(worktrees.byDir(copy.dir)!), { files: 1 })
  assert.equal(readFileSync(join(original, '.env'), 'utf8'), 'SEGREDO=1\n')
  assert.equal(readFileSync(join(original, 'app.ts'), 'utf8'), 'const a = 2\n')
  // Ao abrir o Wisp, uma cópia só com os arquivos que vieram conta como sem mudança e sai.
  const other = await worktrees.create(original)
  await worktrees.tidy(() => false)
  assert.equal(existsSync(other.dir), false)
  assert.equal(existsSync(copy.dir), false)
})

test('um arquivo não ignorado que vem para a cópia também não volta no Juntar', async () => {
  const original = repo('solto')
  // Fora do Git, mas sem estar no .gitignore.
  writeFileSync(join(original, 'notas.txt'), 'minhas notas\n')
  const worktrees = make('solto', { copyFiles: ['notas.txt'], setup: '' })
  const copy = await worktrees.create(original)
  assert.deepEqual(copy.copied, ['notas.txt'])
  assert.equal(copy.setup, undefined)
  assert.deepEqual(await worktrees.changes(copy), [])
  writeFileSync(join(copy.dir, 'novo.ts'), 'export {}\n')
  assert.deepEqual(await worktrees.join(worktrees.byDir(copy.dir)!), { files: 1 })
  assert.equal(readFileSync(join(original, 'notas.txt'), 'utf8'), 'minhas notas\n')
  await worktrees.discard(worktrees.byDir(copy.dir)!)
})

test('copyIgnored: o limite de arquivos e uma pasta que leva para fora', () => {
  const root = join(HOME, 'muitos')
  mkdirSync(join(root, 'certs'), { recursive: true })
  for (let n = 0; n < 60; n++) writeFileSync(join(root, 'certs', `c${n}.pem`), 'x')
  mkdirSync(join(HOME, 'fora-dir'))
  writeFileSync(join(HOME, 'fora-dir', 'segredo.pem'), 'x')
  symlinkSync(join(HOME, 'fora-dir'), join(root, 'link'))
  const target = join(HOME, 'muitos-copia')
  mkdirSync(target)
  assert.equal(copyIgnored(root, target, ['certs/*.pem']).length, 50)
  assert.deepEqual(copyIgnored(root, target, ['link/segredo.pem', 'link/*']), [])
  assert.deepEqual(copyIgnored(join(HOME, 'nao-existe'), target, ['.env']), [])
})

test('a conversa numa cópia sabe de onde ela é, o que veio e como prepará-la', async () => {
  const original = repo('prompt')
  writeFileSync(join(original, '.env'), 'A=1\n')
  const worktrees = make('prompt', { copyFiles: ['.env'], setup: 'npm ci' })
  const copy = await worktrees.create(original)
  const prompt = copyPrompt(copy.dir, registry('prompt'))
  assert.match(prompt, new RegExp(copy.branch))
  assert.ok(prompt.includes(original))
  assert.match(prompt, /\.env/)
  assert.match(prompt, /`npm ci`/)
  // Fora de uma cópia, nada.
  assert.equal(copyPrompt(original, registry('prompt')), '')
  assert.equal(copyPrompt(null, registry('prompt')), '')
  // Um projeto sem preparo nem arquivos: só de onde é.
  const plain = make('simples', null)
  const bare = await plain.create(original)
  const text = copyPrompt(bare.dir, registry('simples'))
  assert.match(text, new RegExp(bare.branch))
  assert.doesNotMatch(text, /preparo/)
})

test('o config aceita os arquivos para a cópia e o preparo, e recusa os inseguros', () => {
  const base = { folder: '/home/eu/loja', name: 'loja', color: 'cyan', mode: null }
  const ok = (extra: Record<string, unknown>): boolean =>
    checkSettings({ projects: [{ ...base, ...extra }] }).ok
  assert.ok(ok({}))
  assert.ok(ok({ copyFiles: ['.env', '.env.*'], setup: 'npm ci' }))
  assert.ok(!ok({ copyFiles: ['../fora'] }))
  assert.ok(!ok({ copyFiles: ['/etc/passwd'] }))
  assert.ok(!ok({ copyFiles: Array.from({ length: 21 }, (_, n) => `a${n}`) }))
  assert.ok(!ok({ setup: 'npm ci\nrm -rf /' }))
  assert.ok(!ok({ setup: 'x'.repeat(301) }))
})
