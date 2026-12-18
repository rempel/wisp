import type { WebContents } from 'electron'
import { z } from 'zod'
import { arg, bySender, handle, listen } from './ipc-handle'
import { IPC } from '../shared/ipc'
import type { SessionAnswer, SessionsSnapshot } from '../shared/ipc'
import { applyHooks, hooksStatus, previewHooks } from './hooks/install'
import type { ExternalSessions } from './sessions'
import { focusTerminal } from './terminal'
import type { FocusResult } from './terminal'
import { t } from '../shared/i18n'

export interface SessionsIpcOptions {
  sessions: ExternalSessions
  /** O IPC veio da página do painel? */
  isChat(sender: WebContents): boolean
  /** Se o Wisp está ouvindo os hooks (o socket subiu), ou por que não. */
  listening(): { ok: boolean; problem?: string }
  /** Os hooks mudaram (instalados ou tirados): a aba busca de novo. */
  changed(): void
  openFolder(cwd: string): void
  continueInChat(sessionId: string): void
}

const ACTION = z.enum(['install', 'uninstall'])
const INVALID = { error: t('pedido inválido') }

/** Confere a resposta que veio da página antes de ela chegar ao rastreador. */
function parseAnswer(value: unknown): SessionAnswer | null {
  if (!value || typeof value !== 'object') return null
  const answer = value as Record<string, unknown>
  if ('answers' in answer) {
    const answers = answer.answers
    if (answers === null) return { answers: null }
    return answers && typeof answers === 'object' && !Array.isArray(answers)
      ? { answers: answers as Record<string, string> }
      : null
  }
  const decision = answer.decision
  return decision === 'allow' ||
    decision === 'allow-always' ||
    decision === 'deny' ||
    decision === 'terminal'
    ? { decision }
    : null
}

/** IPC da aba Sessões: a lista, as respostas aos pedidos, os atalhos e os hooks. */
export function setupSessionsIpc(options: SessionsIpcOptions): void {
  const { sessions, isChat } = options

  const from = bySender(isChat)
  handle(IPC.sessionsGet, from, [], null, (): SessionsSnapshot | null => {
    const listening = options.listening()
    return {
      hooks: hooksStatus(),
      listening: listening.ok,
      problem: listening.problem,
      sessions: sessions.list()
    }
  })
  listen(IPC.sessionsAnswer, from, [arg.id, arg.id, arg.any], (sessionId, requestId, value) => {
    const answer = parseAnswer(value)
    if (answer) sessions.answer(sessionId, requestId, answer)
  })
  const notFound: FocusResult = { ok: false, message: t('Não achei esta sessão.') }
  handle(IPC.sessionsFocus, from, [arg.id], notFound, async (sessionId): Promise<FocusResult> => {
    const where = sessions.locate(sessionId)
    if (!where) return notFound
    if (!where.alive) return { ok: false, message: t('Esta sessão já foi encerrada.') }
    return focusTerminal(where)
  })
  listen(IPC.sessionsFolder, from, [arg.id], (sessionId) => {
    const where = sessions.locate(sessionId)
    if (where?.cwd) options.openFolder(where.cwd)
  })
  listen(IPC.sessionsContinue, from, [arg.id], (sessionId) => options.continueInChat(sessionId))
  listen(IPC.sessionsForget, from, [arg.id], (sessionId) => sessions.forget(sessionId))
  handle(IPC.hooksPreview, from, [ACTION], INVALID, (action) => previewHooks(action))
  handle(IPC.hooksApply, from, [ACTION, arg.text], INVALID, (action, fingerprint) => {
    const result = applyHooks(action, fingerprint)
    options.changed()
    return result
  })
}
