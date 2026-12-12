// A prioridade das issues com o Jev (Fase 120): ligado nas decisões rápidas, a lista "Das issues"
// do quadro vem com a prioridade sugerida de cada issue (de pode esperar a urgente) e a chance de
// ela caber numa conversa só, e as mais urgentes vêm primeiro. É só uma sugestão: nada vira
// cartão sozinho. Sem o Jev (desligado, sem chave, sem rede, fora do formato), a lista vem como
// antes, das mais novas para as mais velhas.
//
// Vão para o Jev o repositório, o número, o título e as etiquetas (nunca o texto da issue). O
// título é de quem abriu a issue: o pior que ele pode fazer é subir a própria prioridade.

import type { DecisionAnswer, DecisionRequest, DecisionResult } from '../shared/decide'
import type { BoardIssue } from '../shared/ipc'
import { dateLocale, t } from '../shared/i18n'

/** Quantas issues por pergunta ao Jev (as perguntas vão em paralelo). */
export const ISSUES_PER_CALL = 8

/** A escala da prioridade, de 0 a 3. */
export function priorityScale(): string[] {
  return [
    t('Pode esperar'),
    t('Para as próximas semanas'),
    t('Para esta semana'),
    t('Urgente: algo quebrado ou bloqueando alguém')
  ]
}

/** O estado de um lote: a hora e as issues, cada uma com o id das perguntas dela. */
export function issuesState(issues: BoardIssue[], now: number): Record<string, unknown> {
  return {
    hoje: new Date(now).toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric' }),
    issues: Object.fromEntries(
      issues.map((issue, index) => [
        `i${index}`,
        {
          repositorio: issue.repo,
          numero: issue.number,
          titulo: issue.title,
          etiquetas: issue.labels ?? []
        }
      ])
    )
  }
}

/** Duas perguntas por issue: a prioridade (pN) e se cabe numa conversa só (sN). */
export function issuesQuestions(issues: BoardIssue[]): DecisionRequest['questions'] {
  const questions: DecisionRequest['questions'] = {}
  issues.forEach((_, index) => {
    questions[`p${index}`] = {
      type: 'score',
      instructions: t(
        'Pela issue i{index} do estado (o título e as etiquetas), quão cedo o dono do repositório deveria resolvê-la?',
        { index }
      ),
      criteria: priorityScale()
    }
    questions[`s${index}`] = {
      type: 'noul',
      instructions: t(
        'A issue i{index} do estado parece pequena e clara o bastante para um assistente de código resolver numa conversa só, sem decisões de produto?',
        { index }
      ),
      criteria: {
        true: t('Pequena e clara: cabe numa conversa.'),
        false: t('Grande, vaga ou precisa de decisões antes.')
      }
    }
  })
  return questions
}

/** A prioridade de uma issue pela resposta do lote; null sem as duas respostas. */
function priorityOf(
  answers: Record<string, DecisionAnswer>,
  index: number
): BoardIssue['priority'] {
  const score = answers[`p${index}`]
  const small = answers[`s${index}`]
  if (score?.type !== 'score' || small?.type !== 'noul') return null
  return { score: score.score, small: small.noul }
}

/** As issues com a prioridade da resposta (sem resposta, ficam sem prioridade). */
export function withPriorities(result: DecisionResult, issues: BoardIssue[]): BoardIssue[] {
  if (!result.ok) return issues.map((issue) => ({ ...issue, priority: null }))
  return issues.map((issue, index) => ({ ...issue, priority: priorityOf(result.answers, index) }))
}

/** As mais urgentes primeiro; as sem prioridade no fim, na ordem de antes (as mais novas). */
export function byPriority(issues: BoardIssue[]): BoardIssue[] {
  return issues
    .map((issue, order) => ({ issue, order }))
    .sort((a, b) => {
      const pa = a.issue.priority?.score ?? -1
      const pb = b.issue.priority?.score ?? -1
      return pb - pa || a.order - b.order
    })
    .map(({ issue }) => issue)
}

/** Pergunta ao Jev, em lotes, e devolve as issues com a prioridade, as mais urgentes primeiro. */
export async function rankIssues(
  issues: BoardIssue[],
  deps: {
    decide(purpose: string, request: DecisionRequest): Promise<DecisionResult>
    now?(): number
  }
): Promise<BoardIssue[]> {
  const now = deps.now?.() ?? Date.now()
  const batches: BoardIssue[][] = []
  for (let start = 0; start < issues.length; start += ISSUES_PER_CALL) {
    batches.push(issues.slice(start, start + ISSUES_PER_CALL))
  }
  const ranked = await Promise.all(
    batches.map(async (batch) => {
      try {
        const result = await deps.decide(t('prioridade das issues'), {
          state: issuesState(batch, now),
          questions: issuesQuestions(batch)
        })
        return withPriorities(result, batch)
      } catch (err) {
        console.warn('[wisp] o Jev não deu a prioridade das issues:', err)
        return batch.map((issue) => ({ ...issue, priority: null }))
      }
    })
  )
  return byPriority(ranked.flat())
}
