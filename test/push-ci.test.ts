// O CI vermelho numa cópia e a revisão antes do push (Fase 107): o que é um `git push` e onde ele
// roda; os segredos nas linhas acrescentadas (com o arquivo e a linha); a resposta do Claude da
// revisão conferida; a revisão num repositório de verdade (só os commits que nenhum remoto tem);
// e o cartão do CI vermelho (o projeto pelo origin, um cartão por PR, o pedido sem push).
import { HOME } from './helpers/home'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { Board } from '../src/main/board'
import type { BoardHost } from '../src/main/board'
import { ciFixPrompt, startCiFix } from '../src/main/ci-fix'
import type { PullRequest } from '../src/main/github'
import {
  findSecrets,
  isGitPush,
  parseReview,
  pushCwd,
  reviewPush,
  reviewWarning
} from '../src/main/push-review'
import { gitRunner } from '../src/main/worktrees'

const git = gitRunner('git')
const run = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8' })

test('o que é um git push, e onde ele roda', () => {
  const bash = (command: string): boolean => isGitPush('Bash', { command })
  assert.equal(bash('git push'), true)
  assert.equal(bash('git push -u origin main'), true)
  assert.equal(bash('cd app && git push'), true)
  assert.equal(bash('git -C ../loja push origin HEAD'), true)
  assert.equal(bash('npm test; git push --force-with-lease'), true)
  assert.equal(bash('git pushd'), false)
  assert.equal(bash('git status'), false)
  assert.equal(bash('echo "git"; ls push'), false)
  assert.equal(isGitPush('Write', { command: 'git push' }), false)
  assert.equal(isGitPush('Bash', null), false)
  assert.equal(pushCwd('git push', '/p/loja'), '/p/loja')
  assert.equal(pushCwd('git -C ../site push', '/p/loja'), '/p/site')
  assert.equal(pushCwd('cd "/srv/app" && git push', '/p/loja'), '/srv/app')
  assert.equal(pushCwd('cd sub && npm test && git push', '/p/loja'), '/p/loja/sub')
  assert.equal(pushCwd('git push', null), null)
  assert.equal(pushCwd('git -C sub push', null), null)
})

test('os segredos nas linhas acrescentadas, com o arquivo e a linha', () => {
  const patch = [
    'commit abc1234 config',
    'diff --git a/src/config.ts b/src/config.ts',
    '--- a/src/config.ts',
    '+++ b/src/config.ts',
    '@@ -10,3 +10,5 @@',
    ' const region = "us-east-1"',
    '-const key = process.env.KEY',
    '+const key = "AKIAIOSFODNN7EXAMPLE"',
    '+const password = "hunter2hunter2"',
    ' export {}',
    'diff --git a/.env b/.env',
    '--- /dev/null',
    '+++ b/.env',
    '@@ -0,0 +1 @@',
    '+TOKEN=ghp_' + 'a'.repeat(36),
    'diff --git a/.env.example b/.env.example',
    '+++ b/.env.example',
    '@@ -0,0 +1 @@',
    '+TOKEN=coloque-aqui'
  ].join('\n')
  assert.deepEqual(findSecrets(patch), [
    { kind: 'chave da AWS', file: 'src/config.ts', line: 11 },
    { kind: 'senha ou token no código', file: 'src/config.ts', line: 12 },
    { kind: 'arquivo que não devia subir', file: '.env', line: 0 },
    { kind: 'token do GitHub', file: '.env', line: 1 }
  ])
  assert.deepEqual(findSecrets('+++ b/a.ts\n@@ -1 +1 @@\n-AKIAIOSFODNN7EXAMPLE\n'), [])
})

test('a resposta do Claude da revisão, conferida, e o aviso do card', () => {
  assert.equal(parseReview('não sei'), null)
  const findings = parseReview(
    'Aqui:\n```json\n{"achados": [{"arquivo": "api.ts", "linha": 4, "tipo": "injeção", "gravidade": "média", "resumo": "SQL montado com a entrada"}, {"resumo": ""}, {"arquivo": "auth.ts", "gravidade": "alta", "resumo": "o token não é conferido"}]}\n```'
  )
  assert.deepEqual(findings, [
    {
      file: 'api.ts',
      line: 4,
      kind: 'injeção',
      severity: 'média',
      summary: 'SQL montado com a entrada'
    },
    {
      file: 'auth.ts',
      line: null,
      kind: 'outro',
      severity: 'alta',
      summary: 'o token não é conferido'
    }
  ])
  const warning = reviewWarning([{ kind: 'chave da AWS', file: 'a.ts', line: 3 }], findings!)
  assert.equal(
    warning,
    [
      'Revisão antes do push:',
      '• chave da AWS (a.ts:3)',
      '• alta: o token não é conferido (auth.ts)',
      '• média: SQL montado com a entrada (api.ts:4)'
    ].join('\n')
  )
  assert.equal(reviewWarning([], []), null)
  assert.equal(reviewWarning([], [], ['nota']), 'nota')
})

test('a revisão num repositório de verdade: só o que nenhum remoto tem', async () => {
  const base = join(HOME, 'revisao-push')
  const remote = join(base, 'remoto.git')
  const repo = join(base, 'loja')
  mkdirSync(repo, { recursive: true })
  run(base, 'init', '-q', '--bare', remote)
  run(repo, 'init', '-q', '-b', 'main')
  run(repo, 'config', 'user.email', 'teste@exemplo.com')
  run(repo, 'config', 'user.name', 'Teste')
  writeFileSync(join(repo, 'antigo.ts'), 'const velho = "AKIAIOSFODNN7EXAMPLE"\n')
  run(repo, 'add', '.')
  run(repo, 'commit', '-q', '-m', 'antigo')
  run(repo, 'remote', 'add', 'origin', remote)
  run(repo, 'push', '-q', '-u', 'origin', 'main')
  const prompts: string[] = []
  const ask = async (prompt: string) => {
    prompts.push(prompt)
    return {
      ok: true,
      cost: 0,
      text: '{"achados": [{"arquivo": "novo.ts", "linha": 1, "tipo": "segredo", "gravidade": "alta", "resumo": "uma chave no código"}]}'
    }
  }
  // Nada a subir: nem pergunta.
  assert.deepEqual(await reviewPush(repo, { git, ask }), { warning: null, commits: 0 })
  assert.equal(prompts.length, 0)
  writeFileSync(join(repo, 'novo.ts'), 'export const token = "ghp_' + 'b'.repeat(36) + '"\n')
  run(repo, 'add', '.')
  run(repo, 'commit', '-q', '-m', 'novo')
  const result = await reviewPush(repo, { git, ask })
  assert.equal(result.commits, 1)
  assert.match(result.warning ?? '', /token do GitHub \(novo\.ts:1\)/)
  assert.match(result.warning ?? '', /alta: uma chave no código \(novo\.ts:1\)/)
  // O commit que já subiu não entra no que o Claude lê.
  assert.doesNotMatch(prompts[0], /antigo\.ts/)
  assert.match(prompts[0], /<diff>[\s\S]*novo\.ts[\s\S]*<\/diff>/)
  // O Claude da revisão não respondeu: os segredos continuam, com a nota.
  const silent = await reviewPush(repo, {
    git,
    ask: async () => ({ ok: false, text: '', cost: 0 })
  })
  assert.match(silent.warning ?? '', /token do GitHub/)
  assert.match(silent.warning ?? '', /A leitura do Claude não veio/)
  // Fora de um repositório.
  const outside = await reviewPush(base, { git, ask })
  assert.match(outside.warning ?? '', /não conseguiu ler os commits/)
})

const PR: PullRequest = {
  repo: 'ana/loja',
  number: 42,
  title: 'Novo checkout',
  url: 'https://github.com/ana/loja/pull/42',
  branch: 'checkout-novo',
  ci: 'FAILURE',
  decision: null,
  reviews: []
} as unknown as PullRequest

test('o pedido do CI vermelho: o ramo com outro nome, o log, sem push', () => {
  const prompt = ciFixPrompt(PR)
  assert.match(prompt, /gh pr checkout 42 --repo ana\/loja --branch wisp-ci-42/)
  assert.match(prompt, /--log-failed/)
  assert.match(prompt, /Não faça push/)
  assert.match(prompt, /git push origin HEAD:checkout-novo/)
  // Um ramo com caractere estranho não vai para o comando.
  assert.doesNotMatch(ciFixPrompt({ ...PR, branch: 'x; rm -rf ~' }), /HEAD:/)
})

test('o cartão do CI vermelho: o projeto pelo origin, um por PR, começado', async () => {
  const projects = join(HOME, 'ci-projetos')
  const loja = join(projects, 'loja')
  const site = join(projects, 'site')
  for (const [dir, origin] of [
    [loja, 'git@github.com:Ana/Loja.git'],
    [site, 'https://github.com/ana/site']
  ]) {
    mkdirSync(dir, { recursive: true })
    run(dir, 'init', '-q', '-b', 'main')
    run(dir, 'remote', 'add', 'origin', origin)
  }
  const started: string[] = []
  const host: BoardHost = {
    tabs: { full: false } as BoardHost['tabs'],
    worktrees: null,
    open: (folder, mode) => {
      started.push(`${folder} ${mode}`)
      return {
        id: `c${started.length}`,
        showUser: () => undefined,
        send: () => undefined,
        busy: false
      } as unknown as ReturnType<BoardHost['open']>
    },
    show: () => undefined
  }
  const board = new Board(host, () => undefined, join(projects, 'quadro.json'))
  const deps = { board, git, folders: () => [site, loja] }
  assert.equal(await startCiFix(PR, deps), 'started')
  const cards = board.list()
  assert.equal(cards.length, 1)
  assert.equal(cards[0].folder, loja)
  assert.equal(cards[0].by, 'ci')
  assert.equal(cards[0].issue, PR.url)
  assert.equal(cards[0].column, 'running')
  assert.deepEqual(started, [`${loja} default`])
  // O mesmo PR de novo: o cartão aberto fica como está.
  assert.equal(await startCiFix(PR, deps), 'exists')
  assert.equal(board.list().length, 1)
  // Um repositório fora das pastas, o GitLab, sem o git: segue como antes.
  assert.equal(await startCiFix({ ...PR, repo: 'ana/outro', url: 'u2' }, deps), null)
  assert.equal(await startCiFix({ ...PR, host: 'gitlab', url: 'u3' }, deps), null)
  assert.equal(await startCiFix({ ...PR, url: 'u4' }, { ...deps, git: null }), null)
})
