// Os avisos do GitHub com o Jev na frente (Fase 117): ligado nas decisões rápidas, antes de
// interromper você (a notificação, o som e o mascote), o Wisp pergunta ao Jev, aviso por aviso, se
// vale interromper agora. Abaixo do limite (o mesmo do batimento), o aviso fica quieto: só a linha
// na ilha, e o Claude continua lendo tudo pelo github_status. As tarefas por evento rodam igual.
// Sem o Jev (desligado, sem chave, sem rede, fora do formato), todo aviso interrompe como antes.
//
// O título de um PR é de quem o abriu: vai para o Jev como estado, e o pior que um título pode
// fazer é calar o próprio aviso (que continua na ilha e no github_status).

import { describeAlert } from './github'
import type { GithubAlert } from './github'
import type { DecisionRequest, DecisionResult } from '../shared/decide'
import { dateLocale, t } from '../shared/i18n'

/** Quantos avisos de uma vez vão para o Jev (os outros interrompem como antes). */
export const MAX_ASKED = 10

/** Um aviso em poucas palavras, para o estado. */
function alertState(alert: GithubAlert): Record<string, unknown> {
  const { title, body } = describeAlert(alert)
  if (alert.kind === 'review-requested') {
    return { aviso: title, pr: body, de: alert.request.author || null }
  }
  return {
    aviso: title,
    pr: body,
    rascunho: alert.pr.draft,
    onde: alert.pr.host === 'gitlab' ? 'GitLab' : 'GitHub'
  }
}

/** O estado: a hora e os avisos, cada um com o id da pergunta dele. */
export function alertsState(alerts: GithubAlert[], now: number): Record<string, unknown> {
  return {
    agora: new Date(now).toLocaleString(dateLocale(), {
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit'
    }),
    avisos: Object.fromEntries(
      alerts.slice(0, MAX_ASKED).map((alert, index) => [`a${index}`, alertState(alert)])
    )
  }
}

/** Uma pergunta por aviso: vale interromper agora? */
export function alertsQuestions(alerts: GithubAlert[]): DecisionRequest['questions'] {
  return Object.fromEntries(
    alerts.slice(0, MAX_ASKED).map((_, index) => [
      `a${index}`,
      {
        type: 'noul' as const,
        instructions: t(
          'O aviso {id} do estado é sobre os PRs do usuário, que está trabalhando no computador. Vale interromper agora com uma notificação e um som? Vale: um CI vermelho num PR pronto, um pedido de mudanças, uma revisão pedida a ele. Pode esperar: um PR em rascunho, um CI que voltou a passar, um comentário sem pedido, o que ele vê depois sem perder nada.',
          { id: `a${index}` }
        ),
        criteria: {
          true: t('Interromper agora: ele precisa saber já.'),
          false: t('Pode esperar: fica quieto na ilha.')
        }
      }
    ])
  )
}

/**
 * A resposta do Jev separa os avisos: os que interrompem e os quietos. Sem resposta (ou uma
 * pergunta sem resposta), interrompe; os que passaram de MAX_ASKED também.
 */
export function splitAlerts(
  result: DecisionResult,
  alerts: GithubAlert[],
  threshold: number
): { loud: GithubAlert[]; quiet: GithubAlert[] } {
  if (!result.ok) return { loud: alerts, quiet: [] }
  const loud: GithubAlert[] = []
  const quiet: GithubAlert[] = []
  alerts.forEach((alert, index) => {
    const answer = index < MAX_ASKED ? result.answers[`a${index}`] : undefined
    if (answer?.type === 'noul' && answer.noul < threshold) quiet.push(alert)
    else loud.push(alert)
  })
  return { loud, quiet }
}

/** Pergunta ao Jev e separa os avisos; qualquer falha deixa todos interromperem. */
export async function gateAlerts(
  alerts: GithubAlert[],
  deps: {
    threshold: number
    decide(purpose: string, request: DecisionRequest): Promise<DecisionResult>
    now?(): number
  }
): Promise<{ loud: GithubAlert[]; quiet: GithubAlert[] }> {
  try {
    const result = await deps.decide(t('avisos do GitHub'), {
      state: alertsState(alerts, deps.now?.() ?? Date.now()),
      questions: alertsQuestions(alerts)
    })
    return splitAlerts(result, alerts, deps.threshold)
  } catch (err) {
    console.warn('[wisp] o Jev não decidiu os avisos do GitHub:', err)
    return { loud: alerts, quiet: [] }
  }
}
