// A aba Requisições da bancada (Fase 104): o que o navegador da bancada pediu (o método, o
// endereço, o status), e o repetidor: escolha uma, edite o método, o endereço, os cabeçalhos e o
// corpo, e mande de novo, pelo main. Só vale para o que é desta máquina ou para o escopo do
// engajamento ativo (o main confere e diz o motivo).
import { useCallback, useEffect, useState } from 'react'
import type { JSX } from 'react'
import { RouteIcon } from './icons'
import { formatHeaders, parseHeaders } from '../../shared/ipc-requests'
import type { CapturedRequest, RepeatResult, RepeaterScope } from '../../shared/ipc-requests'
import { t } from '../../shared/i18n'

interface Draft {
  method: string
  url: string
  headers: string
  body: string
}

const EMPTY: Draft = { method: 'GET', url: '', headers: '', body: '' }

const draftOf = (request: CapturedRequest): Draft => ({
  method: request.method,
  url: request.url,
  headers: formatHeaders(request.headers),
  body: request.body ?? ''
})

/** O endereço curto, para a lista: o caminho com a busca (o host aparece no título). */
function shortUrl(url: string): string {
  try {
    const parsed = new URL(url)
    return `${parsed.host}${parsed.pathname}${parsed.search}`
  } catch {
    return url
  }
}

const statusClass = (status: number | null): string =>
  status === null ? 'fail' : status >= 400 ? 'fail' : status >= 300 ? 'redirect' : 'ok'

export function RequestsTab(): JSX.Element {
  const [requests, setRequests] = useState<CapturedRequest[]>([])
  const [scope, setScope] = useState<RepeaterScope | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [result, setResult] = useState<RepeatResult | null>(null)
  const [sending, setSending] = useState(false)
  const [onlyXhr, setOnlyXhr] = useState(false)

  const refresh = useCallback(() => {
    void window.wisp.requests.list().then(setRequests)
    void window.wisp.requests.scope().then(setScope)
  }, [])
  useEffect(refresh, [refresh])
  useEffect(() => window.wisp.requests.onChanged(refresh), [refresh])

  const pick = (request: CapturedRequest): void => {
    setSelected(request.id)
    setDraft(draftOf(request))
    setResult(null)
  }
  const send = (): void => {
    setSending(true)
    setResult(null)
    void window.wisp.requests
      .send({
        method: draft.method,
        url: draft.url,
        headers: parseHeaders(draft.headers),
        body: draft.body
      })
      .then(setResult)
      .finally(() => setSending(false))
  }
  const shown = onlyXhr
    ? requests.filter((request) => request.type === 'xhr' || request.type === 'fetch')
    : requests

  return (
    <div className="workbench-requests">
      <div className="requests-bar">
        <small className="muted requests-scope">
          {scope?.engagement
            ? t('Manda para esta máquina e para o escopo de "{name}": {scope}.', {
                name: scope.engagement,
                scope: scope.scope.join(', ')
              })
            : t('Sem engajamento ativo: manda só para esta máquina (localhost).')}
        </small>
        <label className="requests-filter">
          <input type="checkbox" checked={onlyXhr} onChange={(e) => setOnlyXhr(e.target.checked)} />
          {t('Só XHR e fetch')}
        </label>
        <button
          type="button"
          className="link"
          disabled={!requests.length}
          onClick={() => {
            void window.wisp.requests.clear()
            setSelected(null)
          }}
        >
          {t('Limpar')}
        </button>
      </div>
      {shown.length ? (
        <ul className="requests-list" aria-label={t('Requisições do navegador da bancada')}>
          {shown.map((request) => (
            <li key={request.id}>
              <button
                type="button"
                className={`requests-item${request.id === selected ? ' selected' : ''}`}
                title={request.url}
                onClick={() => pick(request)}
              >
                <span className="requests-method">{request.method}</span>
                <span className="requests-url ellipsis">{shortUrl(request.url)}</span>
                <span className={`requests-status ${statusClass(request.status)}`}>
                  {request.status ?? (request.error ? '✕' : '…')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="workbench-empty requests-empty">
          <RouteIcon />
          <strong>{t('Nenhuma requisição ainda')}</strong>
          <small className="muted">
            {t('Abra uma página no navegador da bancada: o que ela pedir aparece aqui.')}
          </small>
        </div>
      )}
      <form
        className="requests-editor"
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <div className="requests-line">
          <input
            className="requests-method-input"
            aria-label={t('Método')}
            list="requests-methods"
            value={draft.method}
            spellCheck={false}
            onChange={(e) => setDraft({ ...draft, method: e.target.value.toUpperCase() })}
          />
          <datalist id="requests-methods">
            {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map((method) => (
              <option key={method} value={method} />
            ))}
          </datalist>
          <input
            className="requests-url-input"
            aria-label={t('Endereço')}
            placeholder="https://…"
            value={draft.url}
            spellCheck={false}
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
          />
          <button
            type="submit"
            className="settings-button primary"
            disabled={sending || !draft.url.trim()}
          >
            {sending ? t('Mandando…') : t('Mandar')}
          </button>
        </div>
        <textarea
          className="requests-headers"
          aria-label={t('Cabeçalhos, um por linha')}
          placeholder={t('Nome: valor (um por linha)')}
          spellCheck={false}
          value={draft.headers}
          onChange={(e) => setDraft({ ...draft, headers: e.target.value })}
        />
        <textarea
          className="requests-body"
          aria-label={t('Corpo')}
          placeholder={t('Corpo (para POST, PUT, PATCH…)')}
          spellCheck={false}
          value={draft.body}
          onChange={(e) => setDraft({ ...draft, body: e.target.value })}
        />
      </form>
      {result && (
        <section className="requests-result" role="status" aria-label={t('Resposta')}>
          {result.ok ? (
            <>
              <strong className={`requests-status ${statusClass(result.status)}`}>
                {result.status} {result.statusText}
              </strong>{' '}
              <small className="muted">
                {t('{ms} ms · {bytes} bytes', { ms: result.ms, bytes: result.bytes })}
              </small>
              <details>
                <summary>{t('Cabeçalhos da resposta ({n})', { n: result.headers.length })}</summary>
                <pre>{formatHeaders(result.headers)}</pre>
              </details>
              <pre className="requests-response-body">{result.body}</pre>
            </>
          ) : (
            <p className="settings-error" role="alert">
              {result.message}
            </p>
          )}
        </section>
      )}
    </div>
  )
}
