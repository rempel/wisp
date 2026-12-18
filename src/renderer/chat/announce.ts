// O que o leitor de tela anuncia quando a resposta termina (saiu do Pane.tsx).
import { lastTurnStart } from './state'
import type { Item } from './state'
import { t } from '../../shared/i18n'

/** O começo da resposta, em texto corrido, para o leitor de tela (sem a marcação do Markdown). */
function plainStart(markdown: string, max = 200): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' (código) ')
    .replace(/[#*_`>|~[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > max ? `${text.slice(0, max)}…` : text
}

/** O que dizer quando a resposta termina: o começo do último texto do Claude. */
export function replyAnnouncement(items: Item[]): string {
  const from = lastTurnStart(items)
  for (let i = items.length - 1; i > from; i--) {
    const item = items[i]
    if (item.kind === 'text' && item.text.trim())
      return t('Resposta pronta: {v1}', { v1: plainStart(item.text) })
  }
  return t('O Claude terminou.')
}
