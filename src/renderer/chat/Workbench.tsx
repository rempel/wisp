// A bancada (Fase 55): o navegador e o terminal ao lado da conversa, na mesma janela, como o
// painel de preview e o terminal do Claude Desktop. O navegador é a pré-visualização da Fase 47
// (só arquivos e endereços desta máquina): a página fica numa vista isolada que o main põe por
// cima do lugar que esta página reserva. O terminal é o seu shell, na pasta da conversa em foco.
import { useCallback, useEffect, useRef, useState } from 'react'
import type { JSX, PointerEvent as ReactPointerEvent } from 'react'
import type { Terminal } from '@xterm/xterm'
import { useFileTarget } from './fileView'
import {
  CloseIcon,
  DockBottomIcon,
  GlobeIcon,
  PencilIcon,
  PlanIcon,
  PlusIcon,
  RouteIcon,
  TerminalIcon,
  WorkbenchIcon
} from './icons'
import { lastLocalhost, openPreview, terminalFailure, useMarkdown } from './preview-store'
import { LaunchRow } from './LaunchRow'
import { TerminalView } from './TerminalView'
import { BrowserTab } from './WorkbenchBrowser'
import { ChangesTab } from './WorkbenchChanges'
import { PlanTab } from './WorkbenchPlan'
import { RequestsTab } from './WorkbenchRequests'
import type { Item } from './state'
import type { TerminalLink } from './TerminalView'
import { askedForWorkbench, wasAsked } from './workbench-store'
import {
  draggedHeight,
  draggedWidth,
  MAX_SHELLS,
  WORKBENCH_HEIGHT,
  WORKBENCH_WIDTH
} from '../../shared/ipc'
import type { ShellInfo, WorkbenchState, WorkbenchTab } from '../../shared/ipc'
import { t } from '../../shared/i18n'

/** O terminal da bancada fala com um shell (o do modo terminal, com o Claude Code da conversa). */
const SHELL_LINK: TerminalLink = {
  attach: (id) => window.wisp.shell.attach(id),
  input: (id, data) => window.wisp.shell.input(id, data),
  resize: (id, cols, rows) => window.wisp.shell.resize(id, cols, rows),
  onData: (listener) => window.wisp.shell.onData(listener)
}

/** Quanto do fim da saída de um terminal fica guardado para achar o localhost (caracteres). */
const SERVED_TAIL = 400
/** E quanto fica guardado para achar (e mandar) um erro. */
const FAILURE_TAIL = 6000

/** Os terminais: o seu shell, na pasta da conversa em foco. */
function TerminalTab({
  terminals,
  folder,
  onCompose
}: {
  terminals: ShellInfo[]
  folder: string | null
  onCompose: (text: string) => void
}): JSX.Element {
  const [picked, setPicked] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  /** O localhost que cada terminal mostrou por último (o "Local: http://localhost:5173"). */
  const [served, setServed] = useState<Record<string, string>>({})
  /** O trecho de erro que cada terminal mostrou e ainda não foi para a conversa (Fase 73). */
  const [failed, setFailed] = useState<Record<string, string>>({})
  const term = useRef<Terminal | null>(null)
  const reset = useRef<(id: string) => void>(() => undefined)
  const started = useRef(false)
  const [focus, setFocus] = useState(wasAsked)
  const active = terminals.find((item) => item.id === picked) ?? terminals[terminals.length - 1]

  const create = useCallback((): void => {
    setNote(null)
    void window.wisp.shell.create(folder).then((result) => {
      if (typeof result === 'string') setPicked(result)
      else setNote(result.error)
    })
  }, [folder])
  // Sem nenhum, o primeiro abre sozinho (uma vez: fechar o último deixa a aba vazia).
  useEffect(() => {
    if (terminals.length || started.current) return
    started.current = true
    create()
  }, [terminals.length, create])
  useEffect(() => {
    // O fim do que cada terminal mostrou: um endereço pode chegar partido em dois pedaços.
    const tails = new Map<string, string>()
    // O que veio desde o último erro mandado (ou dispensado): um erro antigo não volta.
    const outputs = new Map<string, string>()
    reset.current = (id) => outputs.set(id, '')
    return window.wisp.shell.onData((id, data) => {
      const text = ((tails.get(id) ?? '') + data).slice(-SERVED_TAIL)
      tails.set(id, text)
      const url = lastLocalhost(text)
      if (url) setServed((current) => (current[id] === url ? current : { ...current, [id]: url }))
      const output = ((outputs.get(id) ?? '') + data).slice(-FAILURE_TAIL)
      outputs.set(id, output)
      const failure = terminalFailure(output)
      if (failure) {
        setFailed((current) => (current[id] === failure ? current : { ...current, [id]: failure }))
      }
    })
  }, [])
  const onTerminal = useCallback((terminal: Terminal | null) => {
    term.current = terminal
  }, [])

  const local = active ? served[active.id] : undefined
  const failure = active ? failed[active.id] : undefined
  const clearFailure = (id: string): void => {
    reset.current(id)
    setFailed((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }
  return (
    <div className="workbench-body" role="tabpanel" aria-label={t('Terminal')}>
      <div className="workbench-bar workbench-shells">
        <div className="workbench-shell-list" role="tablist" aria-label={t('Terminais')}>
          {terminals.map((item) => (
            <span
              key={item.id}
              className={`workbench-shell${item.id === active?.id ? ' active' : ''}${item.exited ? ' exited' : ''}${item.claude ? ' claude' : ''}`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={item.id === active?.id}
                title={
                  item.claude
                    ? t('O terminal do Claude nesta conversa: ele roda e lê aqui ({cwd})', {
                        cwd: item.cwd
                      })
                    : item.cwd
                }
                onClick={() => {
                  setFocus(true)
                  setPicked(item.id)
                }}
              >
                {item.title}
              </button>
              <button
                type="button"
                className="workbench-shell-close"
                onClick={() => window.wisp.shell.close(item.id)}
                title={t('Fechar este terminal (o que roda nele para)')}
                aria-label={t('Fechar o terminal {title}', { title: item.title })}
              >
                <CloseIcon />
              </button>
            </span>
          ))}
        </div>
        <button
          type="button"
          className="icon-button"
          disabled={terminals.length >= MAX_SHELLS}
          onClick={() => {
            setFocus(true)
            create()
          }}
          title={t('Terminal novo, na pasta da conversa em foco')}
          aria-label={t('Terminal novo')}
        >
          <PlusIcon />
        </button>
        <button
          type="button"
          className="settings-button"
          disabled={!active}
          title={t('O texto selecionado no terminal vai para a caixa da conversa em foco')}
          onClick={() => {
            const text = term.current?.getSelection().trim()
            if (text) onCompose('```\n' + text + '\n```\n')
            else setNote(t('Selecione no terminal o que mandar para a conversa.'))
          }}
        >
          {t('Seleção para a conversa')}
        </button>
      </div>
      <LaunchRow folder={folder} />
      {failure && active && (
        <div className="workbench-served workbench-errors">
          <button
            type="button"
            className="workbench-chip"
            title={t('As últimas linhas do terminal vão para a caixa da conversa em foco')}
            onClick={() => {
              onCompose(t('O terminal mostrou este erro:') + '\n```\n' + failure + '\n```\n')
              clearFailure(active.id)
            }}
          >
            {t('Parece um erro no terminal: mandar ao Claude')}
          </button>
          <button
            type="button"
            className="link"
            onClick={() => clearFailure(active.id)}
            aria-label={t('Dispensar o aviso de erro')}
          >
            {t('Dispensar')}
          </button>
        </div>
      )}
      {local && (
        <div className="workbench-served">
          <button
            type="button"
            className="workbench-chip"
            onClick={() => void openPreview(local, null)}
          >
            {t('Abrir {url} no navegador da bancada', { url: local })}
          </button>
        </div>
      )}
      {note && (
        <small className="settings-error workbench-note" role="alert">
          {note}
        </small>
      )}
      {active ? (
        <TerminalView
          key={active.id}
          conversation={active.id}
          focused={focus}
          link={SHELL_LINK}
          onTerminal={onTerminal}
        />
      ) : (
        <div className="workbench-empty">
          <TerminalIcon />
          <strong>{t('Nenhum terminal aberto')}</strong>
          <button type="button" className="settings-button" onClick={create}>
            {t('Terminal novo')}
          </button>
        </div>
      )}
    </div>
  )
}

/**
 * A bancada, à direita das conversas ou embaixo delas (Fase 122). `covered`: algo do painel está por cima da janela toda (a
 * paleta, um arraste), e a página do navegador sai da frente. `folder`: a pasta da conversa em
 * foco. `onCompose`: um texto para a caixa dela.
 */
export function Workbench({
  state,
  folder,
  conversation,
  busy,
  items,
  covered,
  onCompose
}: {
  state: WorkbenchState
  folder: string | null
  /** A conversa em foco (null: uma sessão do terminal), e se o Claude está respondendo nela. */
  conversation: string | null
  busy: boolean
  /** Os itens da conversa em foco (o plano e os passos dela, na aba Plano). */
  items: Item[]
  covered: boolean
  onCompose: (text: string) => void
}): JSX.Element {
  const root = useRef<HTMLElement>(null)
  /** O tamanho (a largura, ou a altura embaixo) durante o arraste da divisória (null: o guardado). */
  const [dragSize, setDragSize] = useState<number | null>(null)
  // Um arquivo ou um Markdown aberto cobrem o painel inteiro.
  const file = useFileTarget()
  const markdown = useMarkdown()
  const overlay = file !== null || markdown !== null
  const bottom = state.dock === 'bottom'
  const saved = bottom ? state.height : state.width
  const size = dragSize ?? saved

  const onDivider = (event: ReactPointerEvent<HTMLDivElement>): void => {
    const aside = root.current
    const parent = aside?.parentElement
    const total = bottom ? parent?.clientHeight : parent?.clientWidth
    if (!aside || !total || event.button !== 0) return
    event.preventDefault()
    const box = aside.getBoundingClientRect()
    let last = saved
    const move = (ev: PointerEvent): void => {
      last = bottom
        ? draggedHeight(box.bottom, ev.clientY, total)
        : draggedWidth(box.right, ev.clientX, total)
      setDragSize(last)
    }
    const up = (): void => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      setDragSize(null)
      window.wisp.workbench.set(bottom ? { height: last } : { width: last })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    setDragSize(saved)
  }

  const tabs: [WorkbenchTab, string, JSX.Element][] = [
    ['browser', t('Navegador'), <GlobeIcon key="browser" />],
    ['terminal', t('Terminal'), <TerminalIcon key="terminal" />],
    ['changes', t('Mudanças'), <PencilIcon key="changes" />],
    ['plan', t('Plano'), <PlanIcon key="plan" />],
    ['requests', t('Requisições'), <RouteIcon key="requests" />]
  ]
  return (
    <aside
      className={`workbench${bottom ? ' dock-bottom' : ''}`}
      ref={root}
      style={bottom ? { height: size } : { width: size }}
      aria-label={t('Bancada: navegador e terminal')}
    >
      <div
        className="workbench-divider"
        role="separator"
        aria-orientation={bottom ? 'horizontal' : 'vertical'}
        title={t('Arraste para ajustar (duplo clique volta ao tamanho de começo)')}
        onPointerDown={onDivider}
        onDoubleClick={() =>
          window.wisp.workbench.set(
            bottom ? { height: WORKBENCH_HEIGHT.initial } : { width: WORKBENCH_WIDTH.initial }
          )
        }
      />
      <div className="workbench-head">
        <div className="view-toggle" role="tablist" aria-label={t('Bancada')}>
          {tabs.map(([tab, label, icon]) => (
            <button
              key={tab}
              type="button"
              role="tab"
              className={state.tab === tab ? 'active' : ''}
              aria-selected={state.tab === tab}
              onClick={() => {
                askedForWorkbench()
                window.wisp.workbench.set({ tab })
              }}
            >
              {icon}
              <span>{label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="icon-button workbench-dock"
          onClick={() => window.wisp.workbench.set({ dock: bottom ? 'right' : 'bottom' })}
          title={
            bottom
              ? t('Passar a bancada para a direita das conversas')
              : t('Passar a bancada para baixo das conversas')
          }
          aria-label={bottom ? t('Bancada à direita') : t('Bancada embaixo')}
        >
          {bottom ? <WorkbenchIcon /> : <DockBottomIcon />}
        </button>
        <button
          type="button"
          className="icon-button workbench-close"
          onClick={() => window.wisp.workbench.set({ open: false })}
          title={t('Fechar a bancada (Ctrl+Shift+B); os terminais continuam rodando')}
          aria-label={t('Fechar a bancada')}
        >
          <CloseIcon />
        </button>
      </div>
      {state.tab === 'browser' ? (
        <BrowserTab
          folder={folder}
          hidden={covered || overlay || dragSize !== null}
          recent={state.recent}
        />
      ) : state.tab === 'plan' ? (
        <PlanTab items={items} />
      ) : state.tab === 'requests' ? (
        <RequestsTab />
      ) : state.tab === 'changes' ? (
        <ChangesTab conversation={conversation} folder={folder} busy={busy} onCompose={onCompose} />
      ) : (
        <TerminalTab terminals={state.terminals} folder={folder} onCompose={onCompose} />
      )}
    </aside>
  )
}
