// A aba Mudanças da bancada (Fase 74): os arquivos que a conversa em foco mexeu, de antes da
// primeira edição até agora, com o diff de cada um e o desfazer, um a um ou todos. É o card do
// fim da resposta (Fase 42) que fica à vista durante o trabalho, somando as respostas. Desde a
// Fase 110, um clique no número de uma linha do diff deixa uma nota, e as notas vão juntas para a
// caixa da conversa.
import { useCallback, useEffect, useState } from 'react'
import type { JSX } from 'react'
import { addDiffNote, clearDiffNotes, removeDiffNote, useDiffNotes } from './diff-notes-store'
import { DiffCount, DiffView } from './DiffView'
import { openFileView } from './fileView'
import { ChevronIcon } from './icons'
import { MAX_NOTE, notesMessage } from '../../shared/diff-notes'
import type { ReviewFile } from '../../shared/ipc'
import { t } from '../../shared/i18n'

/** De quanto em quanto tempo a lista é relida com a aba à vista (ms). */
const REFRESH_MS = 2500

const STATUS: Record<ReviewFile['status'], () => string> = {
  created: () => t('novo'),
  modified: () => t('mudou'),
  deleted: () => t('apagado')
}

/** O nome do arquivo e a pasta dele, para a lista. */
function splitPath(path: string): { name: string; dir: string } {
  const normal = path.replaceAll('\\', '/')
  const cut = normal.lastIndexOf('/')
  return { name: normal.slice(cut + 1), dir: cut > 0 ? normal.slice(0, cut) : '' }
}

/** A linha escolhida para uma nota, esperando o texto. */
interface Drafting {
  path: string
  line: number
  code: string
}

/** A caixa da nota de uma linha, embaixo do diff do arquivo. */
function NoteForm({
  drafting,
  onSave,
  onCancel
}: {
  drafting: Drafting
  onSave: (text: string) => void
  onCancel: () => void
}): JSX.Element {
  const [text, setText] = useState('')
  return (
    <form
      className="diff-note-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (text.trim()) onSave(text)
      }}
    >
      <small>
        {t('Nota na linha {line}', { line: drafting.line })}
        {drafting.code.trim() && <code>{drafting.code.trim().slice(0, 120)}</code>}
      </small>
      <textarea
        rows={2}
        autoFocus
        maxLength={MAX_NOTE}
        value={text}
        placeholder={t('O que mudar aqui?')}
        aria-label={t('Nota na linha {line}', { line: drafting.line })}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onCancel()
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && text.trim()) {
            event.preventDefault()
            onSave(text)
          }
        }}
      />
      <div className="rewind-actions">
        <button type="submit" className="settings-button" disabled={!text.trim()}>
          {t('Guardar a nota')}
        </button>
        <button type="button" className="link" onClick={onCancel}>
          {t('Cancelar')}
        </button>
      </div>
    </form>
  )
}

export function ChangesTab({
  conversation,
  folder,
  busy,
  onCompose
}: {
  /** A conversa em foco (null: uma sessão do terminal, ou nenhuma). */
  conversation: string | null
  /** A pasta dela: as notas dizem os caminhos a partir daqui. */
  folder: string | null
  /** O Claude está respondendo: desfazer espera. */
  busy: boolean
  /** Um texto para a caixa da conversa em foco (as notas, Fase 110). */
  onCompose: (text: string) => void
}): JSX.Element {
  const [files, setFiles] = useState<ReviewFile[] | null>(null)
  const [partial, setPartial] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  const [problems, setProblems] = useState<string[]>([])
  const [working, setWorking] = useState(false)
  const [drafting, setDrafting] = useState<Drafting | null>(null)
  const [noteProblem, setNoteProblem] = useState(false)
  const notes = useDiffNotes(conversation)

  const sendNotes = (): void => {
    const message = notesMessage(notes, folder)
    if (!conversation || !message) return
    onCompose(message)
    clearDiffNotes(conversation)
  }

  const refresh = useCallback(async (): Promise<void> => {
    if (!conversation) return setFiles([])
    const result = await window.wisp.chat.changes(conversation)
    setFiles(result.files)
    setPartial(result.partial)
  }, [conversation])
  useEffect(() => {
    let alive = true
    const read = (): void => {
      if (alive && !document.hidden) void refresh()
    }
    read()
    const timer = window.setInterval(read, REFRESH_MS)
    return () => {
      alive = false
      window.clearInterval(timer)
    }
  }, [refresh])

  const undo = async (targets: ReviewFile[]): Promise<void> => {
    if (!conversation || !targets.length) return
    setWorking(true)
    try {
      const result = await window.wisp.chat.undoChanges(
        conversation,
        targets.map(({ path, hash }) => ({ path, hash }))
      )
      setProblems(result.problems)
      await refresh()
    } finally {
      setWorking(false)
    }
  }

  const list = files ?? []
  const undoable = list.filter((file) => file.canUndo)
  const added = list.reduce((sum, file) => sum + file.added, 0)
  const removed = list.reduce((sum, file) => sum + file.removed, 0)
  const blocked = busy || working

  return (
    <div className="workbench-body workbench-changes" role="tabpanel" aria-label={t('Mudanças')}>
      <div className="workbench-bar">
        <span className="workbench-changes-total">
          {list.length === 1
            ? t('1 arquivo mudou')
            : t('{count} arquivos mudaram', { count: list.length })}{' '}
          {list.length > 0 && <DiffCount diff={{ added, removed, hunks: [], truncated: false }} />}
        </span>
        <button
          type="button"
          className="settings-button"
          disabled={blocked || !undoable.length}
          title={
            busy
              ? t('Espere a resposta acabar para desfazer')
              : t('Cada arquivo volta a ser como era antes de a conversa mexer nele')
          }
          onClick={() => void undo(undoable)}
        >
          {t('Desfazer tudo')}
        </button>
      </div>
      {notes.length > 0 && (
        <div className="diff-notes" role="region" aria-label={t('Notas para o Claude')}>
          <div className="diff-notes-head">
            <strong>
              {notes.length === 1
                ? t('1 nota para o Claude')
                : t('{count} notas para o Claude', { count: notes.length })}
            </strong>
            <button type="button" className="settings-button" onClick={sendNotes}>
              {t('Mandar para a conversa')}
            </button>
            <button
              type="button"
              className="link"
              onClick={() => conversation && clearDiffNotes(conversation)}
            >
              {t('Limpar')}
            </button>
          </div>
          <ul>
            {notes.map((note) => (
              <li key={note.id}>
                <code title={note.path}>
                  {splitPath(note.path).name}:{note.line}
                </code>
                <span>{note.text}</span>
                <button
                  type="button"
                  className="link"
                  aria-label={t('Tirar a nota da linha {line}', { line: note.line })}
                  onClick={() => conversation && removeDiffNote(conversation, note.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {noteProblem && (
        <small className="settings-error workbench-note" role="alert">
          {t('Já são muitas notas: mande as que estão aí antes de escrever outras.')}
        </small>
      )}
      {partial && (
        <small className="workbench-note settings-hint">
          {t('Parte das respostas é de antes de o Wisp abrir: as edições delas não aparecem aqui.')}
        </small>
      )}
      {problems.map((problem) => (
        <small key={problem} className="settings-error workbench-note" role="alert">
          {problem}
        </small>
      ))}
      {list.length === 0 ? (
        <div className="workbench-empty">
          <strong>{t('Nenhuma mudança ainda')}</strong>
          <span>
            {t(
              'Os arquivos que o Claude editar nesta conversa aparecem aqui, com o diff e o desfazer. Os comandos do terminal não entram.'
            )}
          </span>
        </div>
      ) : (
        <ul className="workbench-change-list">
          {list.map((file) => {
            const { name, dir } = splitPath(file.path)
            const expanded = open === file.path
            return (
              <li key={file.path} className={`workbench-change status-${file.status}`}>
                <div className="workbench-change-head">
                  <button
                    type="button"
                    className="workbench-change-name"
                    aria-expanded={expanded}
                    title={file.path}
                    onClick={() => setOpen(expanded ? null : file.path)}
                  >
                    <ChevronIcon open={expanded} />
                    <strong>{name}</strong>
                    <small>{dir}</small>
                  </button>
                  <span className="workbench-change-status">{STATUS[file.status]()}</span>
                  {file.diff && <DiffCount diff={file.diff} />}
                  {file.status !== 'deleted' && (
                    <button
                      type="button"
                      className="link"
                      onClick={() => openFileView({ path: file.path, line: 1, changed: [] })}
                    >
                      {t('Abrir')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="link"
                    disabled={blocked || !file.canUndo}
                    onClick={() => void undo([file])}
                  >
                    {t('Desfazer')}
                  </button>
                </div>
                {expanded &&
                  (file.diff ? (
                    <>
                      <DiffView
                        diff={file.diff}
                        path={file.path}
                        onLine={
                          conversation && file.status !== 'deleted'
                            ? (line, code) => setDrafting({ path: file.path, line, code })
                            : undefined
                        }
                      />
                      {conversation && file.status !== 'deleted' && !drafting && (
                        <small className="settings-hint diff-note-hint">
                          {t('Clique no número de uma linha para deixar uma nota para o Claude.')}
                        </small>
                      )}
                      {conversation && drafting?.path === file.path && (
                        <NoteForm
                          key={`${drafting.path}:${drafting.line}`}
                          drafting={drafting}
                          onCancel={() => setDrafting(null)}
                          onSave={(text) => {
                            const ok = addDiffNote(conversation, { ...drafting, text })
                            setNoteProblem(!ok)
                            setDrafting(null)
                          }}
                        />
                      )}
                    </>
                  ) : (
                    <small className="settings-hint">
                      {t('Sem diff: o arquivo é binário ou grande demais.')}
                    </small>
                  ))}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
