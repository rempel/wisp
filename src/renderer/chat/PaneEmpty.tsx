// O painel vazio (saiu do Pane.tsx, que estava no limite de linhas): o avatar, a pasta da
// conversa, o próximo compromisso, os dias anteriores da Wisp e, na demonstração, o que pedir.
import type { JSX } from 'react'
import type { AgendaItem, MascotState } from '../../shared/ipc'
import { Avatar } from './icons'
import { MainDays } from './MainDays'
import { NextEvent } from './NextEvent'
import { t } from '../../shared/i18n'

/** O que a demonstração sugere pedir (cada um tem uma resposta gravada). */
const DEMO_PROMPTS = [
  'O que você faz?',
  'Abre o Firefox',
  'Arruma o bug do contador',
  'Pesquisa a previsão do tempo',
  'Me lembra de beber água'
]

/** A conversa sem mensagens: quem é o Wisp, onde ele trabalha e o que dá para pedir. */
export function PaneEmpty({
  mood,
  folder,
  agenda,
  main,
  demo,
  busy,
  onPrompt
}: {
  mood: MascotState
  folder: string | null
  agenda: AgendaItem | null
  /** A conversa principal, a Wisp: mostra os dias anteriores. */
  main: boolean
  demo: boolean
  busy: boolean
  onPrompt: (prompt: string) => void
}): JSX.Element {
  return (
    <div className="empty">
      <Avatar size={64} mood={mood} />
      <p className="hello">{t('Oi! Eu sou o Wisp.')}</p>
      {folder && (
        <p className="empty-folder">
          {t('Trabalhando em')} <code>{folder}</code>
          {t(
            ', como o Claude Code no terminal: com o CLAUDE.md, as configurações e as skills deste projeto.'
          )}
        </p>
      )}
      {agenda && <NextEvent event={agenda} />}
      {main && !demo && <MainDays />}
      {demo ? (
        <>
          <p>
            {t('Esta é a')} <strong>{t('demonstração')}</strong>
            {t(
              ': as respostas são gravadas, e nada roda de verdade no seu computador. Experimente:'
            )}
          </p>
          <div className="demo-prompts">
            {DEMO_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="demo-prompt"
                onClick={() => onPrompt(prompt)}
                disabled={busy}
              >
                {prompt}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p>
          {t(
            'Pergunte qualquer coisa, arraste arquivos para cá ou cole uma imagem. Enter envia, Shift+Enter quebra a linha e Shift+Tab troca o modo de permissão.'
          )}
        </p>
      )}
    </div>
  )
}
