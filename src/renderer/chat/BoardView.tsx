// O quadro de tarefas (Fase 51): A fazer, Rodando, Revisar e Feito. Um cartão é um pedido numa
// pasta de projeto; Começar o roda numa cópia do Git, o cartão anda sozinho para Revisar no fim
// da resposta, e Juntar ou Descartar decidem o que fica. Desde a Fase 112, as suas issues do
// GitHub viram cartões; desde a 113, o Claude também põe cartões (e começa, com o seu clique).
import { useEffect, useState } from 'react'
import type { JSX } from 'react'
import type { BoardCard, BoardColumn, BoardIssue, FolderChoice } from '../../shared/ipc'
import { t } from '../../shared/i18n'

const COLUMNS: [BoardColumn, string][] = [
  ['todo', t('A fazer')],
  ['running', t('Rodando')],
  ['review', t('Revisar')],
  ['done', t('Feito')]
]

const nameOf = (path: string): string => path.split(/[\\/]/).filter(Boolean).pop() ?? path

/** A prioridade que o Jev sugeriu para uma issue (Fase 120), e se ela cabe numa conversa só. */
function IssuePriority({
  priority
}: {
  priority: NonNullable<BoardIssue['priority']>
}): JSX.Element {
  const level = Math.max(0, Math.min(3, Math.round(priority.score)))
  const names = [t('pode esperar'), t('próximas semanas'), t('esta semana'), t('urgente')]
  const small = priority.small >= 0.6
  return (
    <span
      className={`board-issue-priority p${level}`}
      title={t('Sugestão do Jev: nota {score} de 3; {small}% de chance de caber numa conversa.', {
        score: priority.score.toFixed(1),
        small: Math.round(priority.small * 100)
      })}
    >
      {names[level]}
      {small ? ` · ${t('pequena')}` : ''}
    </span>
  )
}

/** As issues abertas atribuídas a você (Fase 112), cada uma com o projeto para virar cartão. */
function IssuesPanel({
  projects,
  onClose,
  onMessage
}: {
  projects: FolderChoice[]
  onClose: () => void
  onMessage: (message: { ok: boolean; text: string }) => void
}): JSX.Element {
  const [issues, setIssues] = useState<BoardIssue[] | null>(null)
  const [problem, setProblem] = useState<{ ok: boolean; text: string } | null>(null)
  const [folders, setFolders] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    void window.wisp.board.issues().then((result) => {
      if (!alive) return
      setIssues(result.issues)
      setProblem(result.message ? { ok: result.ok, text: result.message } : null)
      setFolders(
        Object.fromEntries(
          result.issues.map((issue) => [issue.url, issue.folder ?? projects[0]?.path ?? ''])
        )
      )
    })
    return () => {
      alive = false
    }
  }, [projects])

  const toCard = async (issue: BoardIssue): Promise<void> => {
    setBusy(issue.url)
    try {
      const result = await window.wisp.board.fromIssue(issue.url, folders[issue.url] ?? '')
      if (result.ok) setIssues((list) => list?.filter((item) => item.url !== issue.url) ?? null)
      onMessage({
        ok: result.ok,
        text: result.ok
          ? t('A issue #{number} está em A fazer.', { number: issue.number })
          : result.message
      })
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="board-issues" aria-label={t('As suas issues')}>
      <div className="board-issues-head">
        <strong>{t('As suas issues abertas')}</strong>
        <button type="button" className="link" onClick={onClose}>
          {t('Fechar')}
        </button>
      </div>
      {issues === null && <small className="settings-hint">{t('Perguntando ao gh…')}</small>}
      {problem && (
        <small className={problem.ok ? 'settings-hint' : 'settings-error'} role="status">
          {problem.text}
        </small>
      )}
      {issues?.map((issue) => (
        <div key={issue.url} className="board-issue">
          <span className="board-issue-what" title={issue.url}>
            <code>
              {issue.repo}#{issue.number}
            </code>{' '}
            {issue.title}
          </span>
          {issue.priority && <IssuePriority priority={issue.priority} />}
          <select
            value={folders[issue.url] ?? ''}
            aria-label={t('Projeto da issue #{number}', { number: issue.number })}
            onChange={(event) =>
              setFolders((current) => ({ ...current, [issue.url]: event.target.value }))
            }
          >
            {projects.map((project) => (
              <option key={project.path} value={project.path}>
                {project.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="link"
            disabled={busy === issue.url || !folders[issue.url]}
            onClick={() => void toCard(issue)}
          >
            {t('Virar cartão')}
          </button>
        </div>
      ))}
    </section>
  )
}

export function BoardView({ onShow }: { onShow: () => void }): JSX.Element {
  const [cards, setCards] = useState<BoardCard[]>([])
  const [projects, setProjects] = useState<FolderChoice[]>([])
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ title: '', prompt: '', folder: '' })
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)
  const [issues, setIssues] = useState(false)

  useEffect(() => {
    void window.wisp.board.list().then(setCards)
    void window.wisp.tabs.projects().then((list) => {
      // As cópias guardadas também entram no menu das pastas; o quadro faz as dele.
      setProjects(list.filter((project) => !/[\\/]copias[\\/]/.test(project.path)))
    })
    return window.wisp.board.onChanged(setCards)
  }, [])

  const act = async (
    action: Parameters<typeof window.wisp.board.action>[0],
    card: BoardCard,
    column?: BoardColumn
  ): Promise<void> => {
    setBusy(card.id)
    setConfirm(null)
    setMessage(null)
    try {
      const result = await window.wisp.board.action(action, card.id, column)
      if (action === 'show' && result.ok) onShow()
      else if (result.message) setMessage({ ok: result.ok, text: result.message })
      if (action === 'start' && result.ok) onShow()
    } finally {
      setBusy(null)
    }
  }

  const add = async (): Promise<void> => {
    const result = await window.wisp.board.add(form.title, form.prompt, form.folder)
    if (!result.ok) {
      setMessage({ ok: false, text: result.message })
      return
    }
    setMessage(null)
    setAdding(false)
    setForm({ title: '', prompt: '', folder: form.folder })
  }

  const actions = (card: BoardCard): JSX.Element => {
    const disabled = busy === card.id
    const button = (label: string, run: () => void, extra = ''): JSX.Element => (
      <button type="button" className={`link${extra}`} disabled={disabled} onClick={run}>
        {label}
      </button>
    )
    switch (card.column) {
      case 'todo':
        return (
          <>
            {button(t('Começar'), () => void act('start', card))}
            {button(t('Tirar'), () => void act('remove', card))}
          </>
        )
      case 'running':
        return button(t('Abrir a conversa'), () => void act('show', card))
      case 'review':
        return (
          <>
            {card.conversation && button(t('Abrir'), () => void act('show', card))}
            {card.copy && button(t('Juntar'), () => void act('join', card))}
            {card.copy &&
              (confirm === card.id
                ? button(t('Descartar de vez?'), () => void act('discard', card), ' danger')
                : button(t('Descartar'), () => setConfirm(card.id)))}
            {!card.copy && button(t('Feito'), () => void act('move', card, 'done'))}
          </>
        )
      case 'done':
        return (
          <>
            {button(t('Voltar para A fazer'), () => void act('move', card, 'todo'))}
            {!card.copy && button(t('Tirar'), () => void act('remove', card))}
          </>
        )
    }
  }

  return (
    <div className="settings board-view">
      <div className="board-head">
        <p className="settings-hint">
          {t(
            'Cada cartão é um pedido num projeto. Começar abre uma conversa numa cópia do Git (as tarefas não pisam uma na outra); no fim da resposta, o cartão vai para Revisar, onde você junta as mudanças na pasta original (sem commit) ou descarta.'
          )}
        </p>
        {!adding && (
          <button
            type="button"
            className="settings-button"
            onClick={() => {
              setAdding(true)
              setForm((current) => ({
                ...current,
                folder: current.folder || projects[0]?.path || ''
              }))
            }}
          >
            {t('Novo cartão')}
          </button>
        )}
        {!issues && (
          <button
            type="button"
            className="settings-button"
            title={t('As issues abertas atribuídas a você no GitHub, pelo gh')}
            onClick={() => {
              setMessage(null)
              setIssues(true)
            }}
          >
            {t('Das issues')}
          </button>
        )}
      </div>
      {issues && (
        <IssuesPanel projects={projects} onClose={() => setIssues(false)} onMessage={setMessage} />
      )}
      {message && (
        <small className={message.ok ? 'settings-hint' : 'settings-error'} role="status">
          {message.text}
        </small>
      )}
      {adding && (
        <form
          className="agent-form board-form"
          onSubmit={(event) => {
            event.preventDefault()
            void add()
          }}
        >
          <label>
            {t('Título')}
            <input
              value={form.title}
              placeholder={t('Adicionar o modo escuro')}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
            />
          </label>
          <label>
            {t('O pedido para o Claude')}
            <textarea
              rows={4}
              value={form.prompt}
              placeholder={t('Adicione um modo escuro às configurações, com testes.')}
              onChange={(event) => setForm({ ...form, prompt: event.target.value })}
            />
          </label>
          <label>
            {t('Projeto')}
            <select
              value={form.folder}
              onChange={(event) => setForm({ ...form, folder: event.target.value })}
            >
              {projects.length === 0 && (
                <option value="">
                  {t('Nenhuma pasta de projeto (veja Configurações → Pastas)')}
                </option>
              )}
              {projects.map((project) => (
                <option key={project.path} value={project.path}>
                  {project.name} ({project.display})
                </option>
              ))}
            </select>
          </label>
          <div className="rewind-actions">
            <button type="submit" className="settings-button">
              {t('Pôr em A fazer')}
            </button>
            <button type="button" className="link" onClick={() => setAdding(false)}>
              {t('Cancelar')}
            </button>
          </div>
        </form>
      )}
      <div className="board-columns">
        {COLUMNS.map(([column, title]) => {
          const inColumn = cards.filter((card) => card.column === column)
          return (
            <section key={column} className={`board-column board-${column}`} aria-label={title}>
              <h3>
                {title} <span className="board-count">{inColumn.length}</span>
              </h3>
              {inColumn.map((card) => (
                <article key={card.id} className="board-card">
                  <strong>{card.title}</strong>
                  <small className="board-project">
                    {nameOf(card.folder)}
                    {card.copy ? ` · ${t('numa cópia')}` : ''}
                    {card.by === 'claude' ? ` · ${t('pelo Claude')}` : ''}
                    {card.by === 'task' ? ` · ${t('por uma tarefa')}` : ''}
                    {card.by === 'deps' ? ` · ${t('pelo vigia das dependências')}` : ''}
                    {card.by === 'ci' ? ` · ${t('de um CI vermelho')}` : ''}
                    {card.issue ? ` · ${t('de uma issue')}` : ''}
                  </small>
                  <p className="board-prompt">{card.prompt}</p>
                  {card.note && <small className="settings-hint">{card.note}</small>}
                  <div className="board-actions">{actions(card)}</div>
                </article>
              ))}
            </section>
          )
        })}
      </div>
    </div>
  )
}
