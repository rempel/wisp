// Os avisos do GitHub com o Jev na frente (Fase 117): ligado nas decisões rápidas, antes de
// interromper você (a notificação, o som e o mascote), o Wisp pergunta ao Jev, aviso por aviso, o
// que fazer: notificar, só anotar no diário, ou nada. A notificação vale a partir do limite (o
// mesmo do batimento); abaixo dele, o aviso fica quieto na ilha, e o Claude continua lendo tudo
// pelo github_status. Com o Jev, chegam também os comentários dos seus PRs, com o texto (e de cada
// comentário o Jev diz se ele pede uma mudança: só esses rodam a tarefa "quando chega uma
// revisão"). Sem o Jev (desligado, sem chave, sem rede, fora do formato), todo aviso interrompe
// como antes, e os comentários nem chegam.
//
// O título de um PR e o texto de um comentário são de quem os escreveu: vão para o Jev como
// estado, e o pior que eles podem fazer é calar o próprio aviso (que continua na ilha e no
// github_status) ou pedir uma notificação.

import { describeAlert } from './github'
import type { GithubAlert } from './github'
import { triageOf, triageQuestion } from './triage-jev'
import type { Triage } from './triage-jev'
import type { DecisionRequest, DecisionResult } from '../shared/decide'
import { dateLocale, t } from '../shared/i18n'

/** Quantos avisos de uma vez vão para o Jev (os outros interrompem como antes). */
export const MAX_ASKED = 10
/** O pedaço do texto de um comentário que vai no estado. */
const MAX_TEXT = 1000

/** O que o Jev decidiu de um aviso. */
export interface AlertVerdict {
  action: Triage
  /** O comentário (ou a revisão com texto) pede uma mudança? null: não perguntado ou sem resposta. */
  asksChange: boolean | null
}

/** Sem o Jev: interrompe como antes, e um comentário (que antes nem chegava) não faz nada. */
export const fallbackVerdict = (alert: GithubAlert): AlertVerdict => ({
  action: alert.kind === 'comment' ? 'nothing' : 'notify',
  asksChange: null
})

/** O texto que o aviso traz (um comentário, uma revisão com texto), ou null. */
function textOf(alert: GithubAlert): string | null {
  if (alert.kind === 'comment') return alert.body
  if (alert.kind === 'review' && alert.body) return alert.body
  return null
}

/** Um aviso em poucas palavras, para o estado. */
function alertState(alert: GithubAlert): Record<string, unknown> {
  const { title, body } = describeAlert(alert)
  if (alert.kind === 'review-requested') {
    return { aviso: title, pr: body, de: alert.request.author || null }
  }
  const text = textOf(alert)
  return {
    aviso: title,
    pr: body,
    rascunho: alert.pr.draft,
    onde: alert.pr.host === 'gitlab' ? 'GitLab' : 'GitHub',
    ...(text ? { texto: text.slice(0, MAX_TEXT) } : {})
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

/**
 * As perguntas: de cada aviso, o que fazer (a{i}); e, de cada um com texto, se ele pede uma
 * mudança (m{i}).
 */
export function alertsQuestions(alerts: GithubAlert[]): DecisionRequest['questions'] {
  const questions: DecisionRequest['questions'] = {}
  alerts.slice(0, MAX_ASKED).forEach((alert, index) => {
    questions[`a${index}`] = triageQuestion(
      t(
        'O aviso {id} do estado é sobre os PRs do usuário, que está trabalhando no computador. O que fazer com ele? Notificar: um CI vermelho num PR pronto, um pedido de mudanças, uma revisão pedida a ele, um comentário que aponta um problema. Só o diário: um CI que voltou a passar, uma aprovação, um PR em rascunho. Nada: um comentário sem pedido nem problema ("obrigado", "LGTM", "+1").',
        { id: `a${index}` }
      )
    )
    if (textOf(alert)) {
      questions[`m${index}`] = {
        type: 'noul',
        instructions: t(
          'O texto do aviso {id} do estado pede uma mudança no código do PR (um problema a corrigir, algo a trocar, uma pergunta que pede uma alteração)?',
          { id: `a${index}` }
        ),
        criteria: {
          true: t('Pede uma mudança.'),
          false: t('Não pede: é um elogio, um agradecimento, uma aprovação ou um comentário solto.')
        }
      }
    }
  })
  return questions
}

/**
 * A resposta do Jev vira um veredito por aviso, na ordem dos avisos. Sem resposta (ou uma
 * pergunta sem resposta), o de antes: interrompe (e o comentário não faz nada); os que passaram de
 * MAX_ASKED também.
 */
export function verdictsOf(
  result: DecisionResult,
  alerts: GithubAlert[],
  threshold: number
): AlertVerdict[] {
  return alerts.map((alert, index) => {
    const fallback = fallbackVerdict(alert)
    if (!result.ok || index >= MAX_ASKED) return fallback
    const change = result.answers[`m${index}`]
    return {
      action: triageOf(result.answers[`a${index}`], threshold, fallback.action),
      asksChange: change?.type === 'noul' ? change.noul >= 0.5 : null
    }
  })
}

/** Pergunta ao Jev e decide cada aviso; qualquer falha deixa tudo como antes. */
export async function gateAlerts(
  alerts: GithubAlert[],
  deps: {
    threshold: number
    decide(purpose: string, request: DecisionRequest): Promise<DecisionResult>
    now?(): number
  }
): Promise<AlertVerdict[]> {
  try {
    const result = await deps.decide(t('avisos do GitHub'), {
      state: alertsState(alerts, deps.now?.() ?? Date.now()),
      questions: alertsQuestions(alerts)
    })
    return verdictsOf(result, alerts, deps.threshold)
  } catch (err) {
    console.warn('[wisp] o Jev não decidiu os avisos do GitHub:', err)
    return alerts.map(fallbackVerdict)
  }
}

/** A linha do diário de um aviso que o Jev mandou para lá. */
export function alertDiaryLine(alert: GithubAlert): string {
  const { title, body } = describeAlert(alert)
  const text = textOf(alert)
  const quote = text ? ` — “${text.replace(/\s+/g, ' ').trim().slice(0, 160)}”` : ''
  return `GitHub: ${title} (${body})${quote}`
}
