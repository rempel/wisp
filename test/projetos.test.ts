// Os projetos (Fase 77): de que projeto é uma pasta, o nome e a cor de costume, e o que o
// config.json aceita. E (Fase 124) o modelo de cada um, onde entra uma aba nova e os grupos.
import './helpers/home'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkSettings } from '../src/main/config'
import {
  defaultProjectName,
  groupedIndex,
  modelChange,
  modelForFolder,
  nextProjectColor,
  projectOf,
  tabGroups
} from '../src/shared/projects'
import type { Project } from '../src/shared/projects'

const project = (folder: string, extra: Partial<Project> = {}): Project => ({
  folder,
  name: defaultProjectName(folder),
  color: 'cyan',
  mode: null,
  ...extra
})

test('de que projeto é uma pasta: a própria, uma de dentro, e o mais específico ganha', () => {
  const projects = [project('/home/eu/loja'), project('/home/eu/loja/painel', { color: 'green' })]
  assert.equal(projectOf('/home/eu/loja', projects)?.name, 'loja')
  assert.equal(projectOf('/home/eu/loja/', projects)?.name, 'loja')
  assert.equal(projectOf('/home/eu/loja/src/api', projects)?.name, 'loja')
  assert.equal(projectOf('/home/eu/loja/painel/src', projects)?.name, 'painel')
  // Um nome que só começa igual não é a mesma pasta.
  assert.equal(projectOf('/home/eu/loja-antiga', projects), null)
  assert.equal(projectOf('/home/eu', projects), null)
  assert.equal(projectOf(null, projects), null)
  assert.equal(projectOf('C:\\proj\\app\\src', [project('C:\\proj\\app')])?.name, 'app')
})

test('o nome e a cor de costume de um projeto novo', () => {
  assert.equal(defaultProjectName('/home/eu/minha-loja/'), 'minha-loja')
  assert.equal(nextProjectColor([]), 'cyan')
  assert.equal(nextProjectColor([project('/a'), project('/b', { color: 'green' })]), 'amber')
})

test('o config aceita projetos bem formados, sem pasta repetida', () => {
  const ok = (projects: unknown): boolean => checkSettings({ projects }).ok
  assert.ok(ok([]))
  assert.ok(ok([project('/home/eu/loja', { mode: 'plan' })]))
  assert.ok(!ok([project('/a'), project('/a')]), 'a mesma pasta duas vezes')
  assert.ok(!ok([{ ...project('/a'), color: 'roxo' }]))
  assert.ok(!ok([{ ...project('/a'), mode: 'bypassPermissions' }]))
  assert.ok(!ok([{ ...project('/a'), name: '' }]))
  assert.ok(!ok('texto'))
})

test('o modelo de uma conversa: o do projeto dela, ou o das configurações', () => {
  const projects = [project('/p/loja', { model: 'opus' }), project('/p/blog')]
  assert.equal(modelForFolder('/p/loja/src', projects, 'sonnet'), 'opus')
  assert.equal(modelForFolder('/p/blog', projects, 'sonnet'), 'sonnet')
  assert.equal(modelForFolder('/p/blog', projects, null), null)
  assert.equal(modelForFolder(null, projects, 'haiku'), 'haiku')
})

test('a pílula num projeto com modelo próprio muda o do projeto; fora, o das configurações', () => {
  const projects = [project('/p/loja', { model: 'opus' }), project('/p/blog')]
  const inProject = modelChange('/p/loja', projects, 'haiku')
  assert.ok('projects' in inProject)
  assert.equal(inProject.projects[0].model, 'haiku')
  assert.equal(inProject.projects[1], projects[1])
  assert.deepEqual(modelChange('/p/blog', projects, 'haiku'), { model: 'haiku' })
  assert.deepEqual(modelChange(null, projects, null), { model: null })
})

test('uma aba nova de um projeto entra logo depois das outras dele; sem projeto, no fim', () => {
  const owners = [null, '/p/loja', '/p/loja', null, '/p/blog']
  assert.equal(groupedIndex(owners, '/p/loja'), 3)
  assert.equal(groupedIndex(owners, '/p/blog'), 5)
  assert.equal(groupedIndex(owners, '/p/novo'), 5)
  assert.equal(groupedIndex(owners, null), 5)
  assert.equal(groupedIndex([], '/p/loja'), 0)
})

test('o nome do projeto vai em cima de duas ou mais abas seguidas dele', () => {
  const groups = tabGroups([null, 'loja', 'loja', 'blog', null, 'loja', 'blog', 'blog', 'blog'])
  assert.deepEqual(
    [...groups],
    [
      [1, 'loja'],
      [6, 'blog']
    ]
  )
  assert.equal(tabGroups([]).size, 0)
  assert.equal(tabGroups([null, null]).size, 0)
})

test('o config.json aceita o modelo do projeto, só dos apelidos', () => {
  const ok = checkSettings({ projects: [project('/p/loja', { model: 'opus' })] })
  assert.equal(ok.ok, true, JSON.stringify(ok))
  const bad = checkSettings({ projects: [project('/p/loja', { model: 'gpt-9' })] })
  assert.equal(bad.ok, false)
})
