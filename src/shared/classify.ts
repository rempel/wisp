// O pedido da ferramenta classify (Fase 118), lido para o card: no painel, no celular e no ntfy.
// O que o Claude manda é conferido aqui de novo (o card não confia no formato).

import { t } from './i18n'

export interface ClassifyRequest {
  items: string[]
  question: string
  kind: 'sim-ou-nao' | 'escolha' | 'nota'
  options: string[]
  origin: string
}

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

/** O pedido conferido; null fora do formato. */
export function readClassify(input: unknown): ClassifyRequest | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const raw = input as Record<string, unknown>
  const kind = raw.tipo
  if (kind !== 'sim-ou-nao' && kind !== 'escolha' && kind !== 'nota') return null
  return {
    items: strings(raw.itens),
    question: typeof raw.pergunta === 'string' ? raw.pergunta : '',
    kind,
    options: strings(raw.opcoes),
    origin: typeof raw.origem === 'string' ? raw.origem : ''
  }
}

/** O tipo da pergunta em palavras. */
export function describeKind(request: ClassifyRequest): string {
  if (request.kind === 'sim-ou-nao') return t('sim ou não')
  const options = request.options.join(', ')
  return request.kind === 'escolha'
    ? t('uma de: {options}', { options })
    : t('uma nota, de {low} a {high}', {
        low: request.options[0] ?? '?',
        high: request.options.at(-1) ?? '?'
      })
}

/** O pedido numa linha: quantos itens, de onde e a pergunta. */
export function classifyLine(request: ClassifyRequest): string {
  return t('{count} itens de {origin}: {question}', {
    count: request.items.length,
    origin: request.origin || t('origem não dita'),
    question: request.question
  })
}
