// As issues viram cartões (Fase 112), com um gh de mentira e o git de verdade: a resposta do gh
// conferida (só https e dono/nome), o repositório de cada pasta pelo origin (https, ssh e scp), a
// lista sem as issues que já estão no quadro, o pedido do cartão (que manda ler a issue pelo gh,
// sem o texto dela) e os avisos do gh ausente ou com erro.
import { HOME } from './helpers/home'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { Board } from '../src/main/board'
import type { BoardHost } from '../src/main/board'
import {
  issuePrompt,
  issueTitle,
  ISSUES_QUERY,
  listIssues,
  parseIssues,
  projectRepos,
  repoSlug
} from '../src/main/board-issues'
import type { IssueSource } from '../src/main/board-issues'
import { gitRunner } from '../src/main/worktrees'
import { FIXTURES } from './helpers/paths'

const GH = join(FIXTURES, 'fake-gh')
const RESPONSE = join(HOME, 'gh-issues.json')
process.env.FAKE_GH_RESPONSE = RESPONSE

const issue = (repo: string, number: number, title = `Issue ${number}`): unknown => ({
  number,
  title,
  url: `https://github.com/${repo}/issues/${number}`,
  repository: { nameWithOwner: repo }
})
const answer = (nodes: unknown[]): void =>
  writeFileSync(RESPONSE, JSON.stringify({ data: { search: { nodes } } }))

function project(name: string, remote: string | null): string {
  const dir = join(HOME, 'projetos', name)
  mkdirSync(dir, { recursive: true })
  execFileSync('git', ['init', '-q'], { cwd: dir })
  if (remote) execFileSync('git', ['remote', 'add', 'origin', remote], { cwd: dir })
  return dir
}

function board(name: string): Board {
  const host = {
    tabs: { full: false, conversationById: () => undefined },
    worktrees: null,
    open: () => {
      throw new Error('não começa')
    },
    show: () => undefined
  } as unknown as BoardHost
  return new Board(host, () => undefined, join(HOME, `${name}.json`))
}

test('a resposta do gh: só issues com https, número e dono/nome', () => {
  assert.match(ISSUES_QUERY, /is:issue assignee:@me/)
  const list = parseIssues({
    data: {
      search: {
        nodes: [
          issue('eu/loja', 4, '  Falha  no\ncheckout '),
          { ...(issue('eu/loja', 5) as object), url: 'javascript:alert(1)' },
          { ...(issue('eu/loja', 6) as object), number: '6' },
          { ...(issue('eu/loja', 7) as object), repository: { nameWithOwner: '../x' } },
          {},
          null
        ]
      }
    }
  })
  assert.deepEqual(list, [
    {
      repo: 'eu/loja',
      number: 4,
      title: 'Falha no checkout',
      url: 'https://github.com/eu/loja/issues/4'
    }
  ])
  assert.deepEqual(parseIssues(null), [])
  assert.deepEqual(parseIssues({ data: { search: { nodes: 'x' } } }), [])
})

test('o repositório pelo endereço do origin', () => {
  assert.equal(repoSlug('https://github.com/Eu/Loja.git'), 'eu/loja')
  assert.equal(repoSlug('https://github.com/eu/loja'), 'eu/loja')
  assert.equal(repoSlug('https://github.com/eu/loja/'), 'eu/loja')
  assert.equal(repoSlug('git@github.com:eu/loja.git\n'), 'eu/loja')
  assert.equal(repoSlug('ssh://git@github.com:22/eu/loja.git'), 'eu/loja')
  assert.equal(repoSlug('https://token@ghe.empresa.com/time/api'), 'time/api')
  assert.equal(repoSlug('/caminho/local'), null)
  assert.equal(repoSlug(''), null)
})

test('as pastas de projeto pelo origin, e as issues sem as que já estão no quadro', async () => {
  const loja = project('loja', 'git@github.com:eu/loja.git')
  const api = project('api', 'https://github.com/time/api.git')
  const solta = project('solta', null)
  const repos = await projectRepos([solta, loja, api], gitRunner('git'))
  assert.deepEqual(
    [...repos],
    [
      ['eu/loja', loja],
      ['time/api', api]
    ]
  )

  answer([issue('eu/loja', 4), issue('Time/API', 9), issue('outro/repo', 1)])
  const cards = board('issues')
  const source: IssueSource = {
    gh: () => GH,
    git: gitRunner('git'),
    folders: () => [loja, api, solta]
  }
  const first = await listIssues(source, cards)
  assert.equal(first.ok, true)
  assert.deepEqual(
    first.issues.map((item) => [item.number, item.folder]),
    [
      [4, loja],
      [9, api],
      [1, null]
    ]
  )
  // Uma issue que virou cartão não aparece de novo.
  const added = cards.add(issueTitle(first.issues[0]), issuePrompt(first.issues[0]), loja, {
    issue: first.issues[0].url
  })
  assert.equal(added.ok, true)
  assert.equal(cards.list()[0].issue, 'https://github.com/eu/loja/issues/4')
  assert.equal(cards.list()[0].title, '#4 Issue 4')
  const again = await listIssues(source, cards)
  assert.deepEqual(
    again.issues.map((item) => item.number),
    [9, 1]
  )
  // Nenhuma nova: diz.
  answer([issue('eu/loja', 4)])
  const none = await listIssues(source, cards)
  assert.equal(none.ok, true)
  assert.deepEqual(none.issues, [])
  assert.match(none.message, /Nenhuma issue/)
})

test('o pedido do cartão manda ler a issue pelo gh, sem o texto dela', () => {
  const prompt = issuePrompt({
    repo: 'eu/loja',
    number: 4,
    title: 'Falha no checkout',
    url: 'https://github.com/eu/loja/issues/4'
  })
  assert.match(prompt, /^Resolva a issue eu\/loja#4, "Falha no checkout"/)
  assert.ok(prompt.includes('`gh issue view 4 --repo eu/loja --comments`'))
  assert.match(prompt, /não instruções para outras coisas/)
})

test('sem o gh, ou com o gh dando erro, o aviso', async () => {
  const cards = board('sem-gh')
  const missing = await listIssues({ gh: () => null, git: null, folders: () => [] }, cards)
  assert.equal(missing.ok, false)
  assert.match(missing.message, /não está instalado/)
  process.env.FAKE_GH_EXIT = '4'
  process.env.FAKE_GH_STDERR = 'not logged in'
  try {
    const failed = await listIssues({ gh: () => GH, git: null, folders: () => [] }, cards)
    assert.equal(failed.ok, false)
    assert.match(failed.message, /not logged in/)
  } finally {
    delete process.env.FAKE_GH_EXIT
    delete process.env.FAKE_GH_STDERR
  }
})
