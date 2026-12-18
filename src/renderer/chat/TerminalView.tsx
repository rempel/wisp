import { useEffect, useRef, useState } from 'react'
import type { JSX } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { SearchAddon } from '@xterm/addon-search'
import { WebLinksAddon } from '@xterm/addon-web-links'
import '@xterm/xterm/css/xterm.css'
import { t } from '../../shared/i18n'
import { highContrast, onAppearance } from '../common/appearance'
import { openPreview } from './preview-store'
import { cardWaiting, isCardShortcut, isWispTerminalShortcut } from './terminal-keys'
import { linkTarget, opensLink } from './terminal-links'
import { TerminalSearch } from './TerminalSearch'

/**
 * As cores do terminal: sempre escuro, como o tema padrão do Claude Code (o tema dele pensa num
 * fundo escuro), com as cores do Wisp. No alto contraste (Fase 22), preto e branco puros.
 */
const THEME = {
  background: '#0c0e0f',
  foreground: '#eceff1',
  cursor: '#2ed3ee',
  cursorAccent: '#0c0e0f',
  selectionBackground: '#1d444d'
}
const CONTRAST_THEME = {
  background: '#000000',
  foreground: '#ffffff',
  cursor: '#ffff00',
  cursorAccent: '#000000',
  selectionBackground: '#3a3a00'
}
const theme = (): typeof THEME => (highContrast() ? CONTRAST_THEME : THEME)

/** De onde vem e para onde vai o que o terminal mostra: o modo terminal, ou um shell da bancada. */
export interface TerminalLink {
  attach(id: string): Promise<string>
  input(id: string, data: string): void
  resize(id: string, cols: number, rows: number): void
  onData(listener: (id: string, data: string) => void): () => void
}

/**
 * O modo terminal de uma aba (Fase 17): o Claude Code de verdade, pelo xterm.js. O que se digita
 * vai para o processo no main; a saída chega pelo IPC. Ao abrir (ou trocar de aba), a tela
 * volta com o que o terminal já tinha mostrado. Com `link`, é um terminal da bancada (Fase 55):
 * o mesmo desenho, ligado a um shell; `onTerminal` entrega o xterm (para ler a seleção).
 */
export function TerminalView({
  conversation,
  focused,
  link,
  onTerminal
}: {
  conversation: string
  focused: boolean
  link?: TerminalLink
  onTerminal?: (terminal: Terminal | null) => void
}): JSX.Element {
  const host = useRef<HTMLDivElement>(null)
  const term = useRef<Terminal | null>(null)
  // A busca aberta (Ctrl+Shift+F): o addon do xterm desta tela, ou `null` com a barra fechada.
  const [searching, setSearching] = useState<SearchAddon | null>(null)
  const ready = useRef(onTerminal)
  useEffect(() => {
    ready.current = onTerminal
  }, [onTerminal])

  useEffect(() => {
    const element = host.current
    if (!element) return
    const io = link ?? window.wisp.tui
    const terminal = new Terminal({
      fontFamily: getComputedStyle(document.documentElement).getPropertyValue('--mono').trim(),
      fontSize: 13,
      lineHeight: 1.15,
      cursorBlink: true,
      scrollback: 5000,
      // As marcas da busca (Ctrl+Shift+F) usam as decorações do xterm, ainda uma API "proposta".
      allowProposedApi: true,
      theme: theme()
    })
    const fit = new FitAddon()
    terminal.loadAddon(fit)
    const search = new SearchAddon()
    terminal.loadAddon(search)
    // Ctrl+clique num endereço: o local vai para o navegador da bancada; o resto, para o sistema.
    terminal.loadAddon(
      new WebLinksAddon(
        (event, uri) => {
          if (!opensLink(event)) return
          const where = linkTarget(uri)
          if (where === 'bancada') void openPreview(uri, null)
          else if (where === 'sistema') window.open(uri)
        },
        {
          hover: (_event, uri) => {
            element.title =
              linkTarget(uri) === 'bancada'
                ? t('Ctrl+clique abre {url} no navegador da bancada', { url: uri })
                : t('Ctrl+clique abre {url} no navegador', { url: uri })
          },
          leave: () => element.removeAttribute('title')
        }
      )
    )
    terminal.open(element)
    term.current = terminal
    ready.current?.(terminal)
    // Os atalhos das abas e da grade continuam do Wisp; Ctrl+Shift+C copia a seleção e
    // Ctrl+Shift+F abre a busca.
    terminal.attachCustomKeyEventHandler((event) => {
      if (event.type !== 'keydown') return true
      if (isWispTerminalShortcut(event)) return false
      if (isCardShortcut(event) && cardWaiting(element)) return false
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'f') {
        setSearching(search)
        return false
      }
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'c') {
        const selection = terminal.getSelection()
        if (selection) {
          void navigator.clipboard.writeText(selection)
          window.wisp.chat.copied()
        }
        return false
      }
      return true
    })
    let alive = true
    const pending: string[] = []
    let attached = false
    // A saída que chega antes da tela antiga voltar espera por ela.
    const offData = io.onData((id, data) => {
      if (id !== conversation) return
      if (attached) terminal.write(data)
      else pending.push(data)
    })
    void io.attach(conversation).then((snapshot) => {
      if (!alive) return
      if (snapshot) terminal.write(snapshot)
      for (const data of pending.splice(0)) terminal.write(data)
      attached = true
    })
    const input = terminal.onData((data) => io.input(conversation, data))
    const offAppearance = onAppearance(() => (terminal.options.theme = theme()))
    const resize = (): void => {
      if (!element.clientWidth || !element.clientHeight) return
      try {
        fit.fit()
      } catch {
        return
      }
      io.resize(conversation, terminal.cols, terminal.rows)
    }
    const observer = new ResizeObserver(() => requestAnimationFrame(resize))
    observer.observe(element)
    resize()
    return () => {
      alive = false
      observer.disconnect()
      offData()
      offAppearance()
      input.dispose()
      terminal.dispose()
      setSearching(null)
      term.current = null
      ready.current?.(null)
    }
  }, [conversation, link])

  // Em foco (clique, troca de aba), o cursor vai para o terminal.
  useEffect(() => {
    if (focused) term.current?.focus()
  }, [focused])

  const closeSearch = (): void => {
    setSearching(null)
    term.current?.focus()
  }

  return (
    <div className="terminal-box">
      <div className="terminal-view" ref={host} />
      {searching && <TerminalSearch search={searching} onClose={closeSearch} />}
    </div>
  )
}
