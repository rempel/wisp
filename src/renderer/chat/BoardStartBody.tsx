// O card de começar um cartão do quadro pelo Claude (Fase 113): o título, o projeto e o pedido
// inteiro do cartão (lidos do quadro, e não do que o Claude escreveu no pedido), e onde vai rodar.
import { useEffect, useState } from 'react'
import type { JSX } from 'react'
import type { BoardCard } from '../../shared/ipc'
import { t } from '../../shared/i18n'

export function BoardStartBody({ input }: { input: unknown }): JSX.Element {
  const value = (input as Record<string, unknown> | null)?.id
  const id = typeof value === 'string' ? value : ''
  const [card, setCard] = useState<BoardCard | null | undefined>(undefined)
  useEffect(() => {
    let alive = true
    void window.wisp.board.list().then((cards) => {
      if (alive) setCard(cards.find((item) => item.id === id) ?? null)
    })
    return () => {
      alive = false
    }
  }, [id])
  if (card === undefined) return <p className="permission-explain">{t('Lendo o quadro…')}</p>
  if (card === null) {
    return (
      <p className="permission-explain">
        {t('Esse cartão não está no quadro ({id}).', { id: id || '?' })}
      </p>
    )
  }
  return (
    <div className="board-start-card">
      <p>
        <strong>{card.title}</strong> · <code className="permission-path">{card.folder}</code>
      </p>
      <pre>{card.prompt}</pre>
      <p className="permission-explain">
        {t(
          'Roda sozinho numa cópia do Git do projeto, numa aba nova, no modo de sempre das conversas novas. Quando acabar, o cartão vai para Revisar, e juntar ou descartar é com você.'
        )}
      </p>
    </div>
  )
}
