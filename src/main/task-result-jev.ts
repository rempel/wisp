// O resultado de uma tarefa passa pelo Jev (Fase 117): ligado nas decisões rápidas, quando uma
// tarefa termina (a que lê o seu e-mail, a que olha um CI vermelho), antes de interromper você (a
// notificação, o mascote, o Telegram) o Wisp pergunta ao Jev o que fazer com o que ela respondeu:
// notificar, só anotar no diário, ou nada. A notificação vale a partir do limite (o mesmo do
// batimento). Só a resposta que terminou bem passa: um erro ou uma tarefa parada avisam como antes.
// Sem o Jev (desligado, sem chave, sem rede, fora do formato), a entrega é a de antes.
//
// O que a tarefa respondeu pode trazer texto de fora (um e-mail): vai para o Jev como estado, e o
// pior que ele pode fazer é calar o próprio resultado (que fica na conversa, no histórico).

import { triageOf, triageQuestion } from './triage-jev'
import type { Triage } from './triage-jev'
import type { DecisionRequest, DecisionResult, DecisionsConfig } from '../shared/decide'
import { TASK_DELIVERIES } from '../shared/prompts'
import type { ScheduledTask, TaskDelivery } from '../shared/prompts'
import { dateLocale, t } from '../shared/i18n'

/** O pedaço do pedido e o da resposta que vão no estado. */
const MAX_PROMPT = 2000
const MAX_REPLY = 6000

/** Os lugares que interrompem você (a conversa principal, não: ela só guarda). */
const LOUD: TaskDelivery[] = ['notify', 'mascot', 'telegram']

/** Os lugares de uma tarefa (sem a lista, todos). */
export const deliveriesOf = (task: Pick<ScheduledTask, 'deliver'>): TaskDelivery[] =>
  task.deliver?.length ? task.deliver : [...TASK_DELIVERIES]

/** O resultado desta tarefa passa pelo Jev? Só com o uso ligado, terminado bem e se ele interromperia. */
export function gatesResult(
  task: Pick<ScheduledTask, 'deliver'>,
  outcome: 'done' | 'error' | 'stopped',
  reply: string,
  decisions: DecisionsConfig
): boolean {
  if (!decisions.provider || !decisions.results || outcome !== 'done' || !reply.trim()) return false
  return deliveriesOf(task).some((place) => LOUD.includes(place))
}

const clip = (text: string, max: number): string =>
  text.length > max ? `${text.slice(0, max)}\n${t('(cortado)')}` : text

/** O estado: a hora, a tarefa (o nome, o pedido e o gatilho) e o que ela respondeu. */
export function resultState(
  task: Pick<ScheduledTask, 'name' | 'prompt' | 'trigger'>,
  reply: string,
  now: number
): Record<string, unknown> {
  return {
    agora: new Date(now).toLocaleString(dateLocale(), {
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit'
    }),
    tarefa: task.name,
    pedido: clip(task.prompt, MAX_PROMPT),
    gatilho: task.trigger ?? 'time',
    resposta: clip(reply.trim(), MAX_REPLY)
  }
}

/** A pergunta: o que fazer com o que a tarefa respondeu? */
export function resultQuestions(): DecisionRequest['questions'] {
  return {
    resultado: triageQuestion(
      t(
        'A tarefa do estado rodou sozinha, sem o usuário pedir agora, e "resposta" é o que ela encontrou. O que fazer com isso? Notificar: algo que pede uma ação dele hoje (um e-mail importante, um prazo, um problema, um pedido). Só o diário: o que vale saber depois (um resumo, uma cotação, um "tudo certo" com detalhes). Nada: a resposta diz que não há nada de novo.'
      )
    )
  }
}

/** Pergunta ao Jev o que fazer com o resultado; qualquer falha entrega como antes. */
export async function gateResult(
  task: Pick<ScheduledTask, 'name' | 'prompt' | 'trigger'>,
  reply: string,
  deps: {
    threshold: number
    decide(purpose: string, request: DecisionRequest): Promise<DecisionResult>
    now?(): number
  }
): Promise<Triage> {
  try {
    const result = await deps.decide(t('resultado de uma tarefa'), {
      state: resultState(task, reply, deps.now?.() ?? Date.now()),
      questions: resultQuestions()
    })
    return result.ok ? triageOf(result.answers.resultado, deps.threshold, 'notify') : 'notify'
  } catch (err) {
    console.warn('[wisp] o Jev não decidiu o resultado da tarefa:', err)
    return 'notify'
  }
}

/** Para onde vai um resultado que o Jev mandou para o diário: só a conversa principal, se era dela. */
export const quietDeliveries = (task: Pick<ScheduledTask, 'deliver'>): TaskDelivery[] =>
  deliveriesOf(task).filter((place) => !LOUD.includes(place))
