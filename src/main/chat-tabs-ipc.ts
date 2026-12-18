// O que a página do painel pede das abas e dos cards (saiu do chat.ts, que estava no limite de
// linhas): responder um card ou uma pergunta, abrir, fechar, mostrar e focar abas, dividir,
// arrastar, redimensionar e juntar os painéis, e abrir uma sessão do terminal. Quem mandou e os
// tipos: o ipc-handle.ts confere.

import { z } from 'zod'
import type { ChatTabs } from './chat-tabs'
import type { Conversation } from './conversation'
import { arg, listen } from './ipc-handle'
import type { From } from './ipc-handle'
import { IPC } from '../shared/ipc'

const DECISION = z.enum(['allow', 'allow-always', 'deny', 'allow-edits', 'allow-auto'])
const ZONE = z.enum(['left', 'right', 'top', 'bottom', 'center'])
const PANE = z.number().int()
/** O caminho até um nó da grade: os índices de cada nível. */
const LAYOUT_PATH = z.array(z.number().int().nonnegative())
const SIZES = z.array(z.number())

export interface TabsIpcContext {
  fromChat: From
  tabs: ChatTabs
  conversations(): Conversation[]
  /** Mostra uma aba (no painel em foco, ou onde ela já está). */
  showTab(id: string): void
  /** Manda a grade de agora para a página. */
  sendTabs(): void
  scheduleSave(): void
}

export function registerTabsIpc(ctx: TabsIpcContext): void {
  const { fromChat, tabs } = ctx
  const owner = (id: string): Conversation | undefined =>
    ctx.conversations().find((conversation) => conversation.owns(id))
  // O plano editado no card (Fase 125); a conversa confere se é um card de plano.
  listen(
    IPC.chatPermission,
    fromChat,
    [arg.id, DECISION, z.string().optional().catch(undefined)],
    (id, decision, plan) => owner(id)?.answer(id, decision, undefined, plan)
  )
  listen(IPC.chatAnswer, fromChat, [arg.id, arg.any], (id, answers) =>
    owner(id)?.answerQuestion(id, answers)
  )
  listen(IPC.tabsNew, fromChat, [], () => {
    if (!tabs.full) tabs.addChat()
  })
  listen(IPC.tabsNewAnonymous, fromChat, [], () => {
    if (tabs.full) return
    const conversation = tabs.addChat()
    conversation.history.anonymous = true
    tabs.changed()
  })
  listen(IPC.tabsClose, fromChat, [arg.id], (id) => tabs.close(id))
  listen(IPC.tabsShow, fromChat, [arg.id], (id) => ctx.showTab(id))
  listen(IPC.tabsFocus, fromChat, [PANE], (pane) => tabs.focus(pane))
  listen(IPC.tabsSplit, fromChat, [z.enum(['row', 'column']).catch('row')], (dir) =>
    tabs.split(dir)
  )
  listen(IPC.tabsDrop, fromChat, [arg.id, arg.id, ZONE], (tab, target, zone) =>
    tabs.drop(tab, target, zone)
  )
  listen(IPC.tabsResize, fromChat, [LAYOUT_PATH, SIZES], (path, sizes) => {
    if (!tabs.layout) return
    tabs.resize(path, sizes)
    ctx.sendTabs()
    ctx.scheduleSave()
  })
  listen(IPC.tabsUnsplit, fromChat, [PANE], (pane) => tabs.unsplit(pane))
  listen(IPC.tabsOpenSession, fromChat, [arg.id], (sessionId) => tabs.openSession(sessionId))
}
