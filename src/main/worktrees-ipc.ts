// A conversa numa cópia (Fase 43) no painel: abrir um projeto numa cópia, ver o que mudou nela,
// juntar na pasta original e descartar. Cada pedido vem com o id da conversa; a cópia é a da
// pasta dela (nunca um caminho mandado pela página). Desde a Fase 111, o pedido pronto de Commit e
// PR, e o caminho de volta: um pedido (o CI vermelho do PR) para a caixa da conversa da cópia.

import { arg, handle } from './ipc-handle'
import type { From } from './ipc-handle'
import { basename } from 'path'
import type { ChatTabs } from './chat-tabs'
import { getConfig } from './config'
import { tilde } from './folders'
import { findProgram } from './programs'
import { gitRunner, prPrompt, Worktrees } from './worktrees'
import type { CopyPrep, Worktree } from './worktrees'
import { IPC } from '../shared/ipc'
import type { ChatEvent, FolderChoice, WorktreeResult, WorktreeStatus } from '../shared/ipc'
import { projectOf } from '../shared/projects'
import { t } from '../shared/i18n'

export interface WorktreesIpcOptions {
  fromChat: From
  tabs: ChatTabs
  /** Manda um evento de uma conversa para a página (o rascunho da caixa). */
  toPage(conversation: string, event: ChatEvent): void
  /** Mostra o painel. */
  show(): void
}

/**
 * Leva um texto à caixa da conversa aberta na cópia de um ramo (Fase 111): o CI vermelho ou o
 * pedido de mudanças do PR que saiu dela. `has` só diz se há essa conversa; `draft` põe o texto
 * (depois do que já estava na caixa) e mostra a aba. false: nenhuma aba aberta nessa cópia.
 */
export const copyInbox: {
  has(branch: string): boolean
  draft(branch: string, text: string): boolean
} = { has: () => false, draft: () => false }

/** As cópias do painel, ou null sem o git (o menu das pastas não oferece a cópia). */
export function setupWorktrees(options: WorktreesIpcOptions): {
  worktrees: Worktrees | null
  /** As cópias guardadas que nenhuma aba abriu, para o menu das pastas. */
  saved(): FolderChoice[]
} {
  const git = findProgram('git', ['git'])
  // A cópia de um projeto leva o que ele pede (Fase 109): os arquivos e o preparo.
  const prep = (folder: string, repo: string): CopyPrep | null => {
    const projects = getConfig().projects
    const project = projectOf(folder, projects) ?? projectOf(repo, projects)
    return project ? { copyFiles: project.copyFiles ?? [], setup: project.setup ?? '' } : null
  }
  const worktrees = git ? new Worktrees(gitRunner(git), undefined, undefined, prep) : null
  const { fromChat, tabs, toPage } = options
  const openDirs = (): Set<string> =>
    new Set(
      tabs
        .conversations()
        .map((conversation) => conversation.folder)
        .filter(Boolean) as string[]
    )
  // Ao abrir o Wisp, as cópias sem mudança e sem aba saem (depois que as abas voltaram).
  if (worktrees) {
    setTimeout(() => {
      const open = openDirs()
      void worktrees.tidy((dir) => open.has(dir)).catch(() => undefined)
    }, 5000)
  }

  const of = (id: string): Worktree | null =>
    worktrees ? worktrees.byDir(tabs.conversationById(id)?.folder ?? null) : null
  const notCopy: WorktreeResult = { ok: false, message: t('Essa conversa não está numa cópia.') }

  handle(
    IPC.worktreeStatus,
    fromChat,
    [arg.id],
    null,
    async (id): Promise<WorktreeStatus | null> => {
      const worktree = of(id)
      if (!worktree || !worktrees) return null
      const base = { repo: tilde(worktree.repo), branch: worktree.branch }
      try {
        return { ...base, changes: await worktrees.changes(worktree) }
      } catch (err) {
        return { ...base, changes: [], error: (err as Error).message }
      }
    }
  )
  handle(IPC.worktreeJoin, fromChat, [arg.id], notCopy, async (id): Promise<WorktreeResult> => {
    const worktree = of(id)
    if (!worktree || !worktrees) return notCopy
    try {
      const { files } = await worktrees.join(worktree)
      return {
        ok: true,
        message: files
          ? t('{files} {v2} na pasta original ({repo}), sem commit.', {
              files,
              v2: files === 1 ? t('arquivo entrou') : t('arquivos entraram'),
              repo: tilde(worktree.repo)
            })
          : t('Nada novo para juntar.')
      }
    } catch (err) {
      return { ok: false, message: (err as Error).message }
    }
  })
  // Commit e PR (Fase 111): o pedido pronto na caixa, para você revisar e mandar.
  handle(IPC.worktreePr, fromChat, [arg.id], notCopy, (id): WorktreeResult => {
    const worktree = of(id)
    const conversation = tabs.conversationById(id)
    if (!worktree || !conversation) return notCopy
    conversation.setDraft(prPrompt(worktree))
    toPage(conversation.id, { type: 'draft', text: conversation.draft })
    return { ok: true, message: t('O pedido de Commit e PR está na caixa: revise e mande.') }
  })
  /** A conversa aberta na cópia de um ramo, se houver. */
  const inBranch = (branch: string): ReturnType<ChatTabs['conversationById']> => {
    const dir = worktrees?.list().find((item) => item.branch === branch)?.dir
    return dir
      ? tabs.conversations().find((conversation) => conversation.folder === dir)
      : undefined
  }
  copyInbox.has = (branch) => !!inBranch(branch)
  copyInbox.draft = (branch, text) => {
    const conversation = inBranch(branch)
    if (!conversation) return false
    conversation.setDraft(conversation.draft ? `${conversation.draft}\n\n${text}` : text)
    toPage(conversation.id, { type: 'draft', text: conversation.draft })
    tabs.show(conversation.id)
    options.show()
    return true
  }
  handle(IPC.worktreeDiscard, fromChat, [arg.id], notCopy, async (id): Promise<WorktreeResult> => {
    const worktree = of(id)
    if (!worktree || !worktrees) return notCopy
    // A aba fecha antes (a conversa fica no histórico): o Claude Code dela sai da pasta, que no
    // Windows não sai do disco com um processo dentro. Depois, algumas tentativas.
    tabs.close(id)
    let problem: Error | null = null
    for (let attempt = 0; attempt < 10; attempt++) {
      try {
        await worktrees.discard(worktree)
        return { ok: true, message: t('A cópia saiu.') }
      } catch (err) {
        problem = err as Error
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
    }
    console.warn(`[wisp] cópia: não consegui tirar ${worktree.dir}: ${problem?.message}`)
    return { ok: false, message: problem?.message ?? '' }
  })

  return {
    worktrees,
    saved: () => {
      if (!worktrees) return []
      const open = openDirs()
      return worktrees
        .list()
        .filter((item) => !open.has(item.dir))
        .map((item) => ({
          name: t('{name} (cópia {branch})', { name: basename(item.repo), branch: item.branch }),
          display: tilde(item.dir),
          path: item.dir
        }))
    }
  }
}
