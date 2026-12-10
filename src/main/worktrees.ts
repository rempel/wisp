// A conversa numa cópia (Fase 43): uma worktree do Git do projeto, num ramo só dela
// (wisp/<id>), para duas tarefas no mesmo repositório não pisarem uma na outra. No fim, você junta
// (as mudanças da cópia entram na pasta original, sem commit, como se tivessem sido feitas lá) ou
// descarta (a cópia e o ramo saem). Tudo pelo git, com a lista de argumentos (nada pelo shell).
//
// A lista das cópias fica em copias.json, com a pasta, o repositório, o ramo e a base: o que já foi
// juntado (uma árvore do Git, sem commit). Juntar de novo leva só o que mudou depois.
//
// A cópia pronta para rodar (Fase 109): ao nascer, ela leva da pasta original os arquivos que o
// projeto pede e o Git não tem (o .env), e guarda o comando de preparo dele, que vai no prompt da
// conversa para o Claude rodar uma vez, pelo card.

import { execFile } from 'child_process'
import { randomBytes } from 'crypto'
import {
  constants,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync
} from 'fs'
import { basename, dirname, isAbsolute, join, relative } from 'path'
import { DATA_DIR } from './paths'
import { validCopyPattern } from '../shared/projects'
import { t } from '../shared/i18n'

/** Onde as cópias ficam (os dados do Wisp: não somem com o cache). */
export const WORKTREES_DIR = join(DATA_DIR, 'copias')
const REGISTRY = join(DATA_DIR, 'copias.json')

/** Uma cópia, como fica na lista. */
export interface Worktree {
  dir: string
  /** A pasta do repositório original. */
  repo: string
  branch: string
  /** O que já está na pasta original: o commit de quando a cópia nasceu, ou a árvore do último juntar. */
  base: string
  createdAt: number
  /** Os arquivos que vieram da pasta original ao nascer (Fase 109), relativos à cópia. */
  copied?: string[]
  /** O comando de preparo do projeto (Fase 109), para o prompt da conversa. */
  setup?: string
  /** O ramo de onde a cópia saiu (Fase 111): a base do PR dela. */
  from?: string
}

/** O que uma cópia de um projeto leva ao nascer (Fase 109): os padrões e o preparo. */
export interface CopyPrep {
  copyFiles: string[]
  setup: string
}

/** Um arquivo copiado para a cópia tem até isso. */
export const MAX_COPY_SIZE = 2 * 1024 * 1024
/** Quantos arquivos uma cópia leva ao nascer, no máximo. */
export const MAX_COPIED = 50

const inside = (root: string, path: string): boolean => {
  const rel = relative(root, path)
  return !!rel && !rel.startsWith('..') && !isAbsolute(rel)
}

/** O nome bate com o pedaço do padrão (`*`: qualquer coisa, até nada). */
function matches(name: string, pattern: string): boolean {
  if (!pattern.includes('*')) return name === pattern
  const escaped = pattern.split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
  return new RegExp(`^${escaped.join('.*')}$`).test(name)
}

/**
 * Copia da pasta original para a cópia os arquivos dos padrões que existem lá e não na cópia:
 * só arquivos comuns (um link não vai), até MAX_COPY_SIZE cada e MAX_COPIED ao todo, sem sair da
 * pasta original. O modo do arquivo vai junto (um .env só seu continua só seu). Devolve os
 * caminhos copiados, relativos.
 */
export function copyIgnored(repo: string, dir: string, patterns: string[]): string[] {
  let root: string
  try {
    root = realpathSync(repo)
  } catch {
    return []
  }
  const copied: string[] = []
  for (const pattern of patterns.filter(validCopyPattern)) {
    const parts = pattern.split('/')
    const name = parts.pop() as string
    const folder = join(root, ...parts)
    let names: string[]
    try {
      // A pasta do padrão precisa estar mesmo dentro da original (um link para fora não vale).
      if (parts.length && !inside(root, realpathSync(folder))) continue
      names = name.includes('*') ? readdirSync(folder) : [name]
    } catch {
      continue
    }
    for (const found of names.filter((item) => item !== '.git' && matches(item, name)).sort()) {
      if (copied.length >= MAX_COPIED) return copied
      const rel = [...parts, found].join('/')
      const source = join(root, rel)
      const target = join(dir, rel)
      try {
        const stat = lstatSync(source)
        if (!stat.isFile() || stat.size > MAX_COPY_SIZE || existsSync(target)) continue
        if (copied.includes(rel)) continue
        mkdirSync(dirname(target), { recursive: true })
        copyFileSync(source, target, constants.COPYFILE_EXCL)
        copied.push(rel)
      } catch {
        // Sumiu no meio, ou não deu para ler: fica de fora.
      }
    }
  }
  return copied
}

/**
 * O pedido pronto de Commit e PR de uma cópia (Fase 111): conferir, fazer o commit no ramo dela,
 * mandar o ramo e abrir o PR com o gh. Vai para a caixa da conversa; cada comando passa pelo card.
 */
export function prPrompt(copy: Worktree): string {
  const commit =
    t(
      '2. Faça o commit no ramo {branch}, com uma mensagem curta no estilo do repositório (veja `git log --oneline -10`).',
      { branch: copy.branch }
    ) +
    (copy.copied?.length
      ? ` ${t('Não inclua o que veio de fora do Git: {files}.', { files: copy.copied.join(', ') })}`
      : '')
  return [
    t('Abra um PR com as mudanças desta cópia (o ramo {branch}, de {repo}):', {
      branch: copy.branch,
      repo: copy.repo
    }),
    '',
    t('1. Confira o que mudou (`git status` e `git diff`) e rode os testes do projeto, se houver.'),
    commit,
    t('3. Mande o ramo: `git push -u origin {branch}`.', { branch: copy.branch }),
    copy.from
      ? t(
          '4. Abra o PR com `gh pr create --base {from}`, com o título e a descrição tirados do diff (o que mudou e por quê).',
          { from: copy.from }
        )
      : t(
          '4. Abra o PR com `gh pr create`, com o título e a descrição tirados do diff (o que mudou e por quê).'
        ),
    '',
    t('No fim, me diga o endereço do PR.')
  ].join('\n')
}

/**
 * O que a conversa numa cópia sabe dela (Fase 109), no prompt de sistema: de onde é, o ramo, o
 * que veio da pasta original e o preparo. Vazio fora de uma cópia.
 */
export function copyPrompt(folder: string | null, file = REGISTRY): string {
  const copy = folder ? readWorktrees(file).find((item) => item.dir === folder) : undefined
  if (!copy) return ''
  const lines = [
    t(
      'Esta conversa roda numa cópia do Git (uma worktree) de {repo}, no ramo {branch}. O que você mudar fica aqui até o usuário juntar na pasta original ou pedir um PR; não mude de ramo nem mexa na pasta original.',
      { repo: copy.repo, branch: copy.branch }
    )
  ]
  if (copy.copied?.length) {
    lines.push(
      t('Vieram da pasta original, por estarem fora do Git: {files}.', {
        files: copy.copied.join(', ')
      })
    )
  }
  if (copy.setup) {
    lines.push(
      t(
        'Antes de rodar pela primeira vez nesta cópia os testes, o build ou o servidor, prepare-a com o comando de preparo do projeto: `{setup}`. Se ele já rodou nesta cópia, não repita.',
        { setup: copy.setup }
      )
    )
  }
  return lines.join(' ')
}

/** Um arquivo mudado na cópia (desde a base). */
export interface WorktreeChange {
  path: string
  added: number
  removed: number
}

/** Roda o git e devolve a saída (o erro, com a mensagem do git). */
export type GitRunner = (
  args: string[],
  options?: { cwd?: string; input?: string }
) => Promise<string>

/** O git do sistema (sem shell; a entrada, quando há, pelo stdin). */
export function gitRunner(git: string): GitRunner {
  return (args, options = {}) =>
    new Promise((resolve, reject) => {
      const child = execFile(
        git,
        args,
        {
          cwd: options.cwd,
          maxBuffer: 64 * 1024 * 1024,
          windowsHide: true,
          env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }
        },
        (err, stdout, stderr) => {
          if (err) reject(new Error((stderr || err.message).trim().split('\n')[0]))
          else resolve(stdout)
        }
      )
      if (options.input !== undefined) child.stdin?.end(options.input)
    })
}

export function readWorktrees(file = REGISTRY): Worktree[] {
  try {
    const list = JSON.parse(readFileSync(file, 'utf8')) as unknown
    return Array.isArray(list)
      ? list
          .filter(
            (item): item is Worktree =>
              !!item &&
              typeof item.dir === 'string' &&
              typeof item.repo === 'string' &&
              typeof item.branch === 'string' &&
              typeof item.base === 'string'
          )
          .map(({ copied, setup, from, ...item }) => ({
            ...item,
            ...(typeof from === 'string' && from ? { from } : {}),
            ...(Array.isArray(copied) && copied.every((path) => typeof path === 'string')
              ? { copied }
              : {}),
            ...(typeof setup === 'string' && setup ? { setup } : {})
          }))
      : []
  } catch {
    return []
  }
}

function saveWorktrees(list: Worktree[], file: string): void {
  mkdirSync(join(file, '..'), { recursive: true })
  writeFileSync(file, JSON.stringify(list, null, 2))
}

export class Worktrees {
  constructor(
    private readonly git: GitRunner,
    private readonly root = WORKTREES_DIR,
    private readonly file = REGISTRY,
    /** O que a cópia de uma pasta leva ao nascer (Fase 109): o do projeto dela, se houver. */
    private readonly prep: (folder: string, repo: string) => CopyPrep | null = () => null
  ) {}

  list(): Worktree[] {
    return readWorktrees(this.file)
  }

  /** A cópia de uma pasta (a pasta de uma conversa), se for uma. */
  byDir(dir: string | null): Worktree | null {
    return dir ? (this.list().find((item) => item.dir === dir) ?? null) : null
  }

  /** Cria a cópia de um projeto, a partir do commit de agora, num ramo novo. */
  async create(folder: string, now = Date.now()): Promise<Worktree> {
    let repo: string
    try {
      repo = (await this.git(['rev-parse', '--show-toplevel'], { cwd: folder })).trim()
    } catch {
      throw new Error(t('Essa pasta não é um repositório do Git.'))
    }
    let head: string
    try {
      head = (await this.git(['rev-parse', 'HEAD'], { cwd: repo })).trim()
    } catch {
      throw new Error(t('O repositório ainda não tem nenhum commit para copiar.'))
    }
    const id = randomBytes(3).toString('hex')
    const branch = `wisp/${id}`
    const dir = join(this.root, `${basename(repo)}-${id}`)
    mkdirSync(this.root, { recursive: true })
    await this.git(['worktree', 'add', '-b', branch, dir, head], { cwd: repo })
    const worktree: Worktree = { dir, repo, branch, base: head, createdAt: now }
    // O ramo de onde ela saiu (Fase 111); destacado (sem ramo), nenhum.
    const from = await this.git(['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: repo }).catch(
      () => ''
    )
    if (from.trim() && from.trim() !== 'HEAD') worktree.from = from.trim()
    const prep = this.prep(folder, repo)
    if (prep) {
      const copied = copyIgnored(repo, dir, prep.copyFiles)
      if (copied.length) worktree.copied = copied
      if (prep.setup.trim()) worktree.setup = prep.setup.trim()
    }
    saveWorktrees([...this.list(), worktree], this.file)
    return worktree
  }

  /** O que mudou na cópia desde a base (os arquivos novos também). */
  async changes(worktree: Worktree): Promise<WorktreeChange[]> {
    await this.stage(worktree)
    const out = await this.git(['diff', '--cached', '--numstat', '-z', worktree.base], {
      cwd: worktree.dir
    })
    const changes: WorktreeChange[] = []
    for (const entry of out.split('\0').filter(Boolean)) {
      const [added, removed, ...rest] = entry.split('\t')
      const path = rest.join('\t')
      if (!path) continue
      changes.push({
        path,
        added: added === '-' ? 0 : Number(added) || 0,
        removed: removed === '-' ? 0 : Number(removed) || 0
      })
    }
    return changes
  }

  /**
   * Junta: as mudanças da cópia desde a base entram na pasta original (sem commit). Antes, confere
   * que elas aplicam limpas; se não, nada muda e o ramo fica para juntar à mão.
   */
  async join(worktree: Worktree): Promise<{ files: number }> {
    await this.stage(worktree)
    const patch = await this.git(['diff', '--cached', '--binary', worktree.base], {
      cwd: worktree.dir
    })
    if (!patch.trim()) return { files: 0 }
    try {
      await this.git(['apply', '--check', '--binary', '-'], { cwd: worktree.repo, input: patch })
    } catch (err) {
      throw new Error(
        t(
          'As mudanças não entram limpas na pasta original ({message}). Nada mudou lá; o ramo {branch} fica com elas, para juntar à mão.',
          { message: (err as Error).message, branch: worktree.branch }
        ),
        { cause: err }
      )
    }
    await this.git(['apply', '--binary', '-'], { cwd: worktree.repo, input: patch })
    // A base vira o que acabou de entrar: juntar de novo leva só o que mudar depois.
    const tree = (await this.git(['write-tree'], { cwd: worktree.dir })).trim()
    saveWorktrees(
      this.list().map((item) => (item.dir === worktree.dir ? { ...item, base: tree } : item)),
      this.file
    )
    return { files: patch.match(/^diff --git /gm)?.length ?? 0 }
  }

  /**
   * Põe no índice da cópia tudo o que mudou, menos o que veio da pasta original ao nascer (Fase
   * 109): o .env não é mudança da cópia, e voltaria por cima do original no Juntar.
   */
  private async stage(worktree: Worktree): Promise<void> {
    await this.git(['add', '-A'], { cwd: worktree.dir })
    // Um caminho ignorado não pode ir num `add` (nem para excluir): sai do índice depois.
    const copied = (worktree.copied ?? []).map((path) => `:(literal)${path}`)
    if (copied.length) await this.git(['reset', '-q', '--', ...copied], { cwd: worktree.dir })
  }

  /** Descarta: a cópia e o ramo saem (o que não foi juntado se perde). */
  async discard(worktree: Worktree): Promise<void> {
    if (existsSync(worktree.dir)) {
      await this.git(['worktree', 'remove', '--force', worktree.dir], { cwd: worktree.repo })
    } else {
      await this.git(['worktree', 'prune'], { cwd: worktree.repo }).catch(() => '')
    }
    await this.git(['branch', '-D', worktree.branch], { cwd: worktree.repo }).catch(() => '')
    saveWorktrees(
      this.list().filter((item) => item.dir !== worktree.dir),
      this.file
    )
  }

  /**
   * Ao abrir o Wisp: as cópias sem mudança e sem aba aberta saem; as com mudança ficam (e
   * aparecem no menu das pastas). As que sumiram do disco saem da lista.
   */
  async tidy(open: (dir: string) => boolean): Promise<void> {
    for (const worktree of this.list()) {
      if (open(worktree.dir)) continue
      try {
        if (!existsSync(worktree.dir) || !(await this.changes(worktree)).length) {
          await this.discard(worktree)
        }
      } catch {
        // O repositório original sumiu: fica, e o menu mostra.
      }
    }
  }
}
