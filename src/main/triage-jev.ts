// A triagem em três (Fase 117): o que chega de fora (um aviso do GitHub, o resultado de uma tarefa
// que leu o seu e-mail) merece uma notificação, só uma linha no diário, ou nada? O Jev responde
// com uma escolha e a probabilidade de cada opção; a notificação vale a partir do limite das
// decisões rápidas (o mesmo do batimento), e abaixo dele o que o Jev preferiu entre o diário e nada.

import type { DecisionAnswer, DecisionQuestion } from '../shared/decide'
import { t } from '../shared/i18n'

/** O que fazer com o que chegou. */
export type Triage = 'notify' | 'diary' | 'nothing'

/** As opções da pergunta (os ids que vão para o Jev). */
const OPTIONS = { notify: 'notificar', diary: 'diario', nothing: 'nada' } as const

/** A pergunta da triagem, com o que perguntar e o que vale cada opção. */
export function triageQuestion(instructions: string): DecisionQuestion {
  return {
    type: 'choice',
    instructions,
    criteria: {
      [OPTIONS.notify]: t('Interromper agora, com uma notificação e um som: ele precisa saber já.'),
      [OPTIONS.diary]: t(
        'Só uma linha no diário: vale lembrar depois, mas não vale interromper agora.'
      ),
      [OPTIONS.nothing]: t('Nada: não muda nada para ele (um "obrigado", um "LGTM", um teste).')
    }
  }
}

/**
 * A resposta vira a triagem: a notificação a partir do limite (pela probabilidade dela, ou pela
 * escolha, quando o provedor não manda as probabilidades); abaixo, o diário ou nada, pelo que o
 * Jev preferiu. Sem resposta (ou fora do formato), `fallback`.
 */
export function triageOf(
  answer: DecisionAnswer | undefined,
  threshold: number,
  fallback: Triage
): Triage {
  if (answer?.type !== 'choice') return fallback
  const { probabilities: p, choice } = answer
  const known = Object.values(OPTIONS) as string[]
  if (!known.includes(choice)) return fallback
  const notify = p[OPTIONS.notify] ?? (choice === OPTIONS.notify ? 1 : 0)
  if (notify >= threshold) return 'notify'
  const diary = p[OPTIONS.diary] ?? (choice === OPTIONS.diary ? 1 : 0)
  const nothing = p[OPTIONS.nothing] ?? (choice === OPTIONS.nothing ? 1 : 0)
  if (choice === OPTIONS.notify) return diary >= nothing ? 'diary' : 'nothing'
  return choice === OPTIONS.nothing && nothing >= diary ? 'nothing' : 'diary'
}
