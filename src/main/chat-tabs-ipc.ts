// O que a página do painel pede das abas e dos cards (saiu do chat.ts, que estava no limite de
// linhas): responder um card ou uma pergunta, abrir, fechar, mostrar e focar abas, dividir,
// arrastar, redimensionar e juntar os painéis, e abrir uma sessão do terminal. Cada pedido
// confere quem mandou e os tipos.

import { ipcMain } from 'electron'
import type { IpcMainEvent, IpcMainInvokeEvent } from 'electron'
import type { ChatTabs } from './chat-tabs'
import type { Conversation } from './conversation'
import { IPC } from '../shared/ipc'
import type { PermissionDecision } from '../shared/ipc'
import type { DropZone } from '../shared/layout'

const DECISIONS: PermissionDecision[] = [
  'allow',
  'allow-always',
  'deny',
  'allow-edits',
  'allow-auto'
]
const DIRECTIONS = new Set(['row', 'column'])
const ZONES = new Set(['left', 'right', 'top', 'bottom', 'center'])

export interface TabsIpcContext {
  fromChat(event: IpcMainEvent | IpcMainInvokeEvent): boolean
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
  ipcMain.on(IPC.chatPermission, (event, id: unknown, decision: unknown, plan: unknown) => {
    if (!fromChat(event) || typeof id !== 'string') return
    if (!DECISIONS.includes(decision as PermissionDecision)) return
    // O plano editado no card (Fase 125); a conversa confere se é um card de plano.
    const edited = typeof plan === 'string' ? plan : undefined
    owner(id)?.answer(id, decision as PermissionDecision, undefined, edited)
  })
  ipcMain.on(IPC.chatAnswer, (event, id: unknown, answers: unknown) => {
    if (!fromChat(event) || typeof id !== 'string') return
    owner(id)?.answerQuestion(id, answers)
  })
  ipcMain.on(IPC.tabsNew, (event) => {
    if (!fromChat(event) || tabs.full) return
    tabs.addChat()
  })
  ipcMain.on(IPC.tabsNewAnonymous, (event) => {
    if (!fromChat(event) || tabs.full) return
    const conversation = tabs.addChat()
    conversation.history.anonymous = true
    tabs.changed()
  })
  ipcMain.on(IPC.tabsClose, (event, id: unknown) => {
    if (fromChat(event) && typeof id === 'string') tabs.close(id)
  })
  ipcMain.on(IPC.tabsShow, (event, id: unknown) => {
    if (fromChat(event) && typeof id === 'string') ctx.showTab(id)
  })
  ipcMain.on(IPC.tabsFocus, (event, pane: unknown) => {
    if (fromChat(event) && Number.isInteger(pane)) tabs.focus(pane as number)
  })
  ipcMain.on(IPC.tabsSplit, (event, dir: unknown) => {
    if (fromChat(event))
      tabs.split(DIRECTIONS.has(dir as string) ? (dir as 'row' | 'column') : 'row')
  })
  ipcMain.on(IPC.tabsDrop, (event, tab: unknown, target: unknown, zone: unknown) => {
    if (!fromChat(event) || typeof tab !== 'string' || typeof target !== 'string') return
    if (ZONES.has(zone as string)) tabs.drop(tab, target, zone as DropZone)
  })
  ipcMain.on(IPC.tabsResize, (event, path: unknown, sizes: unknown) => {
    if (!fromChat(event) || !tabs.layout) return
    if (!Array.isArray(path) || !path.every((i) => Number.isInteger(i) && i >= 0)) return
    if (!Array.isArray(sizes) || !sizes.every((n) => typeof n === 'number' && Number.isFinite(n))) {
      return
    }
    tabs.resize(path as number[], sizes as number[])
    ctx.sendTabs()
    ctx.scheduleSave()
  })
  ipcMain.on(IPC.tabsUnsplit, (event, pane: unknown) => {
    if (fromChat(event) && Number.isInteger(pane)) tabs.unsplit(pane as number)
  })
  ipcMain.on(IPC.tabsOpenSession, (event, sessionId: unknown) => {
    if (fromChat(event) && typeof sessionId === 'string') tabs.openSession(sessionId)
  })
}
