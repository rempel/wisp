import { useEffect, useRef, useState } from 'react'
import type { JSX, KeyboardEvent } from 'react'
import type { SearchAddon, ISearchOptions } from '@xterm/addon-search'
import { t } from '../../shared/i18n'

// Buscar no terminal (Ctrl+Shift+F): no modo terminal de uma aba e nos terminais da bancada.
// O termo fica marcado em todo o histórico do xterm (as 5000 linhas), Enter e Shift+Enter andam
// entre os achados, e Esc fecha e devolve o foco ao terminal. Sem diferenciar maiúsculas.

/** As cores dos achados: as mesmas da busca na conversa (amarelo; o atual, laranja). */
const SEARCH_OPTIONS: ISearchOptions = {
  caseSensitive: false,
  decorations: {
    matchBackground: '#6b5a12',
    matchOverviewRuler: '#facc15',
    activeMatchBackground: '#c2570c',
    activeMatchColorOverviewRuler: '#f97316'
  }
}

export function TerminalSearch({
  search,
  onClose
}: {
  search: SearchAddon
  onClose: () => void
}): JSX.Element {
  const [query, setQuery] = useState('')
  const [found, setFound] = useState({ index: -1, count: 0 })
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    input.current?.focus()
    const results = search.onDidChangeResults(({ resultIndex, resultCount }) =>
      setFound({ index: resultIndex, count: resultCount })
    )
    return () => {
      results.dispose()
      search.clearDecorations()
    }
  }, [search])

  const find = (value: string): void => {
    setQuery(value)
    if (!value) {
      search.clearDecorations()
      setFound({ index: -1, count: 0 })
      return
    }
    // Digitando, o achado atual cresce com o termo em vez de pular para o próximo.
    search.findNext(value, { ...SEARCH_OPTIONS, incremental: true })
  }

  const step = (direction: 1 | -1): void => {
    if (!query) return
    if (direction === 1) search.findNext(query, SEARCH_OPTIONS)
    else search.findPrevious(query, SEARCH_OPTIONS)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      step(event.shiftKey ? -1 : 1)
    }
  }

  const status = !query
    ? ''
    : found.count
      ? t('{n} de {total}', { n: found.index + 1, total: found.count })
      : t('nada')

  return (
    <div className="find-bar terminal-search" role="search">
      <input
        ref={input}
        type="text"
        value={query}
        placeholder={t('Buscar no terminal')}
        aria-label={t('Buscar no terminal')}
        spellCheck={false}
        onChange={(event) => find(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <span className="find-count" role="status">
        {status}
      </span>
      <button
        type="button"
        className="icon-button"
        disabled={!found.count}
        onClick={() => step(-1)}
        title={t('Anterior (Shift+Enter)')}
        aria-label={t('Anterior')}
      >
        ↑
      </button>
      <button
        type="button"
        className="icon-button"
        disabled={!found.count}
        onClick={() => step(1)}
        title={t('Próximo (Enter)')}
        aria-label={t('Próximo')}
      >
        ↓
      </button>
      <button
        type="button"
        className="icon-button"
        onClick={onClose}
        title={t('Fechar (Esc)')}
        aria-label={t('Fechar a busca')}
      >
        ✕
      </button>
    </div>
  )
}
