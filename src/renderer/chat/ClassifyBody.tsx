// O card da classify (Fase 118): quantos itens saem da máquina, de onde, para quê, e os primeiros.
import type { JSX } from 'react'
import { describeKind, readClassify } from '../../shared/classify'
import { t } from '../../shared/i18n'

/** Quantos itens o card mostra. */
const PREVIEW = 5

export function ClassifyBody({ input }: { input: unknown }): JSX.Element {
  const request = readClassify(input)
  if (!request) return <p className="permission-explain">{t('O pedido veio fora do formato.')}</p>
  const more = request.items.length - PREVIEW
  return (
    <div className="classify-card">
      <p>
        <strong>
          {t('{count} itens de {origin}', {
            count: request.items.length,
            origin: request.origin || t('origem não dita')
          })}
        </strong>
      </p>
      <p>{request.question}</p>
      <p className="permission-explain">
        <span className="permission-explain-label">{t('Resposta:')}</span> {describeKind(request)}
      </p>
      <ul className="classify-preview">
        {request.items.slice(0, PREVIEW).map((item, index) => (
          <li key={index}>{item.length > 120 ? `${item.slice(0, 119)}…` : item}</li>
        ))}
        {more > 0 && <li className="classify-more">{t('e mais {count}', { count: more })}</li>}
      </ul>
      <p className="permission-explain">
        {t(
          'Os itens vão para o provedor do Jev (a OpenRouter ou a TypeSafe), que responde item a item. Nada na máquina muda.'
        )}
      </p>
    </div>
  )
}
