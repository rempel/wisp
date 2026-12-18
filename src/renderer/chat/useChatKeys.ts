// Os atalhos do painel (saíram do Chat.tsx, que estava no limite de linhas): Esc fecha (ou volta
// do histórico); Ctrl+K recomeça a conversa da aba; Ctrl+T abre uma aba; Ctrl+W fecha a aba;
// Ctrl+Tab e Ctrl+1…9 trocam de aba; Ctrl+\ divide a janela; Alt+Shift+setas vão ao painel
// vizinho; Ctrl+M liga e desliga os sons; Ctrl+P, a paleta; Ctrl+Shift+B, a bancada; Ctrl+F, a
// busca; Ctrl+Shift+E, exportar; Ctrl+mais e Ctrl+menos, o tamanho. Voltar ao painel devolve o
// foco para a caixa de texto.
import { useEffect } from 'react'
import type { RefObject } from 'react'
import { MAX_PANES } from '../../shared/ipc'
import type { SoundSettings, TabsState, VoiceStatus } from '../../shared/ipc'
import { neighbor } from '../../shared/layout'
import type { Side } from '../../shared/layout'
import type { ChatView } from './ChatHeader'
import { fileViewOpen } from './fileView'
import type { PaneBus } from './paneBus'
import { markdownOpen } from './preview-store'
import { cardWaiting, fromTerminal, isCardShortcut, isWispTerminalShortcut } from './terminal-keys'
import { toggleWorkbench } from './workbench-store'

/** Alt+Shift+setas: o painel vizinho. */
const ARROWS: Record<string, Side> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'top',
  ArrowDown: 'bottom'
}

/** Os passos do tamanho do painel (o zoom da página), de 70% a 200%. */
const ZOOM_MIN = 0.7
const ZOOM_MAX = 2

/** Aumenta (+, =), diminui (-) ou volta ao normal (0) o tamanho do painel; fica no config.json. */
async function zoomPanel(key: string): Promise<void> {
  const snapshot = await window.wisp.settings.get()
  const now = snapshot?.values.panelZoom ?? 1
  const step = key === '-' ? -0.1 : key === '0' ? 0 : 0.1
  const next =
    key === '0' ? 1 : Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, now + step)) * 10) / 10
  if (next !== now) await window.wisp.settings.set({ panelZoom: next })
}

export interface ChatKeys {
  paletteRef: RefObject<boolean>
  tabsRef: RefObject<TabsState>
  viewRef: RefObject<ChatView>
  workbenchRef: RefObject<Parameters<typeof toggleWorkbench>[0]>
  voiceRef: RefObject<VoiceStatus>
  soundRef: RefObject<SoundSettings | null>
  setPalette(open: boolean): void
  setView(view: ChatView): void
  bus: PaneBus
  /** A conversa do painel em foco (null: uma sessão do terminal). */
  focusedConversation(): string | null
  /** A conversa embutida na aba Pentest, se ela está à vista. */
  pentestConversation(): string | null
  showConversation(): void
  toggleSound(current: SoundSettings): void
  exportConversation(conversation: string): Promise<void>
}

export function useChatKeys(keys: ChatKeys): void {
  const {
    paletteRef,
    tabsRef,
    viewRef,
    workbenchRef,
    voiceRef,
    soundRef,
    setPalette,
    setView,
    bus,
    focusedConversation,
    pentestConversation,
    showConversation,
    toggleSound,
    exportConversation
  } = keys
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent): void => {
      // Com a paleta ou um arquivo aberto (Fase 34), as teclas são deles.
      if (paletteRef.current || fileViewOpen() || markdownOpen()) return
      // No terminal, as teclas são do Claude Code (o Esc interrompe), menos as das abas.
      if (
        fromTerminal(event.target) &&
        !isWispTerminalShortcut(event) &&
        !(isCardShortcut(event) && cardWaiting(event.target))
      )
        return
      const ctrl = event.ctrlKey && !event.altKey && !event.metaKey
      const plain = ctrl && !event.shiftKey
      const state = tabsRef.current
      const key = event.key.toLowerCase()
      const focusedTab = state.panes[state.focused]
      if (ctrl && key === 'p' && (event.shiftKey || !fromTerminal(event.target))) {
        // A paleta de comandos (Fase 32): Ctrl+P (no terminal, que usa o Ctrl+P, Ctrl+Shift+P).
        event.preventDefault()
        setPalette(true)
      } else if (ctrl && event.shiftKey && key === 'b') {
        // A bancada (Fase 55): abre e fecha (na aba Pentest, ali mesmo).
        event.preventDefault()
        if (viewRef.current !== 'pentest') setView('chat')
        toggleWorkbench(workbenchRef.current)
      } else if (event.key === 'Escape') {
        // Ouvindo, transcrevendo ou falando, o Esc só desiste disso.
        if (voiceRef.current.state !== 'idle') window.wisp.voice.cancel()
        // Na conversa ou na bancada da aba Pentest, o Esc não tira você de lá.
        else if (
          viewRef.current === 'pentest' &&
          (event.target as Element | null)?.closest?.('.pentest-conversation, .workbench')
        )
          return
        else if (viewRef.current !== 'chat') setView('chat')
        else window.wisp.chat.hide()
      } else if (plain && key === 'k') {
        event.preventDefault()
        const conversation = focusedConversation()
        if (conversation) window.wisp.chat.newConversation(conversation)
        showConversation()
      } else if (ctrl && ['=', '+', '-', '0'].includes(event.key)) {
        // O tamanho do painel (Fase 22): Ctrl+mais, Ctrl+menos e Ctrl+0 volta ao normal.
        event.preventDefault()
        void zoomPanel(event.key)
      } else if (isCardShortcut(event)) {
        // Alt+P (Fase 22): o foco vai para o card que espera resposta, sem o mouse.
        event.preventDefault()
        const conversation = focusedConversation()
        if (conversation) bus.emit(conversation, { type: 'focus-card' })
      } else if (plain && key === 'f') {
        // A busca na conversa em foco (Fase 21).
        event.preventDefault()
        showConversation()
        const conversation = focusedConversation()
        if (conversation) bus.emit(conversation, { type: 'find' })
      } else if (ctrl && event.shiftKey && key === 'e') {
        // Exportar a conversa em foco em Markdown.
        event.preventDefault()
        const conversation = focusedConversation()
        if (conversation) void exportConversation(conversation)
      } else if (plain && key === 't') {
        event.preventDefault()
        window.wisp.tabs.create()
        setView('chat')
      } else if (plain && key === 'w') {
        event.preventDefault()
        if (focusedTab) window.wisp.tabs.close(focusedTab)
      } else if (ctrl && event.key === 'Tab' && state.tabs.length > 1) {
        event.preventDefault()
        const index = state.tabs.findIndex((tab) => tab.id === focusedTab)
        const step = event.shiftKey ? -1 : 1
        const next = state.tabs[(index + step + state.tabs.length) % state.tabs.length]
        window.wisp.tabs.show(next.id)
        setView('chat')
      } else if (plain && /^[1-9]$/.test(event.key)) {
        const tab = state.tabs[Number(event.key) - 1]
        if (!tab) return
        event.preventDefault()
        window.wisp.tabs.show(tab.id)
        setView('chat')
      } else if (ctrl && event.code === 'Backslash') {
        // Ctrl+\ divide ao lado; com Shift, embaixo.
        event.preventDefault()
        if (state.panes.length < MAX_PANES) {
          window.wisp.tabs.split(event.shiftKey ? 'column' : 'row')
        }
      } else if (
        event.altKey &&
        event.shiftKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        ARROWS[event.key] &&
        focusedTab
      ) {
        event.preventDefault()
        const next = neighbor(state.layout, focusedTab, ARROWS[event.key])
        const index = next ? state.panes.indexOf(next) : -1
        if (index >= 0) window.wisp.tabs.focus(index)
      } else if (plain && key === 'm') {
        event.preventDefault()
        const current = soundRef.current
        if (current) toggleSound(current)
      }
    }
    // A janela ganhou o foco: a caixa da conversa o recebe (na aba Pentest, não: há outros campos).
    const onFocus = (): void => {
      const conversation = pentestConversation() ? null : focusedConversation()
      if (conversation) bus.emit(conversation, { type: 'focus' })
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('focus', onFocus)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('focus', onFocus)
    }
  }, [
    paletteRef,
    tabsRef,
    viewRef,
    workbenchRef,
    voiceRef,
    soundRef,
    setPalette,
    setView,
    bus,
    focusedConversation,
    pentestConversation,
    showConversation,
    toggleSound,
    exportConversation
  ])
}
