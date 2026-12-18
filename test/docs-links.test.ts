// Os links da documentação: cada link relativo de um .md (o README, o ROADMAP, o docs/ e o guia por
// assunto em docs/guia/) aponta para um arquivo que existe e, com #, para um título que existe nele.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { test } from 'node:test'

const ROOT = join(__dirname, '../..')

/** O id que o GitHub dá a um título: minúsculas, sem pontuação, espaços viram hífens. */
function slug(title: string): string {
  return (
    title
      .replace(/<[^>]+>/g, '')
      .trim()
      .toLowerCase()
      // O seletor de variação de um emoji (U+FE0F) fica, como no GitHub: "⚙️ Settings" é "️-settings".
      .replace(/[^\p{L}\p{N}_\- ]/gu, (c) => (c === '\uFE0F' ? c : ''))
      .replace(/ /g, '-')
  )
}

/** Os ids dos títulos de um .md, fora dos blocos de código (os repetidos ganham -1, -2...). */
function anchorsOf(text: string): Set<string> {
  const anchors = new Set<string>()
  const seen = new Map<string, number>()
  let fence = false
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) fence = !fence
    if (fence) continue
    const heading = /^#{1,6} (.*)$/.exec(line)
    if (!heading) continue
    const base = slug(heading[1])
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    anchors.add(count ? `${base}-${count}` : base)
  }
  // Os <a id="..."> à mão também valem.
  for (const match of text.matchAll(/<a (?:id|name)="([^"]+)"/g)) anchors.add(match[1])
  return anchors
}

/** Os links relativos de um .md: os de Markdown e os href/src do HTML, fora dos blocos de código. */
function linksOf(text: string): string[] {
  const outside = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '')
  const links = [
    ...[...outside.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1]),
    ...[...outside.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1])
  ]
  return links.filter((link) => !/^[a-z]+:/i.test(link))
}

const docs = [
  'README.md',
  'ROADMAP.md',
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  ...['docs', 'docs/guia'].flatMap((dir) =>
    readdirSync(join(ROOT, dir))
      .filter((name) => name.endsWith('.md'))
      .map((name) => `${dir}/${name}`)
  )
]

test('docs: o id de um título é o do GitHub', () => {
  assert.equal(slug('Instalar (pacotes prontos)'), 'instalar-pacotes-prontos')
  assert.equal(slug('O comando `wisp`'), 'o-comando-wisp')
  assert.equal(
    slug('4. Ubuntu 24.04 ou mais novo: o AppArmor'),
    '4-ubuntu-2404-ou-mais-novo-o-apparmor'
  )
  assert.equal(slug('Privacidade e segurança'), 'privacidade-e-segurança')
  assert.equal(slug('⚙️ Settings'), '\uFE0F-settings')
})

test('docs: o guia por assunto está em docs/guia/, e o GUIA.md é o índice', () => {
  const index = readFileSync(join(ROOT, 'docs/GUIA.md'), 'utf8')
  const pages = readdirSync(join(ROOT, 'docs/guia')).filter((name) => name.endsWith('.md'))
  assert.ok(pages.length >= 10, `${pages.length} páginas`)
  for (const page of pages) assert.ok(index.includes(`(guia/${page})`), `${page} fora do índice`)
  assert.ok(statSync(join(ROOT, 'docs/GUIA.md')).size < 60_000, 'o índice voltou a crescer')
})

test('docs: todo link relativo aponta para um arquivo e um título que existem', () => {
  const problems: string[] = []
  const cache = new Map<string, Set<string>>()
  const anchors = (file: string): Set<string> => {
    if (!cache.has(file)) cache.set(file, anchorsOf(readFileSync(file, 'utf8')))
    return cache.get(file) as Set<string>
  }
  for (const doc of docs) {
    const file = join(ROOT, doc)
    for (const link of linksOf(readFileSync(file, 'utf8'))) {
      const [path, hash] = link.split('#')
      const target = path ? resolve(dirname(file), decodeURI(path)) : file
      if (!existsSync(target)) {
        problems.push(`${doc}: ${link} (o arquivo não existe)`)
        continue
      }
      if (hash && target.endsWith('.md') && !anchors(target).has(decodeURI(hash))) {
        problems.push(`${doc}: ${link} (não há esse título em ${relative(ROOT, target)})`)
      }
    }
  }
  assert.deepEqual(problems, [])
})
