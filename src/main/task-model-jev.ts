// O modelo de cada tarefa agendada (Fase 119): ligado nas decisões rápidas, antes de abrir a aba
// o Wisp pergunta ao Jev qual o menor modelo que faz aquele pedido bem: o Haiku, o Sonnet ou o seu
// de sempre. O Jev só desce: um pedido simples que rodaria no Opus toda hora passa a rodar no
// Haiku, e nada sobe acima do modelo que você escolheu. Sem o Jev (desligado, sem chave, sem
// rede, fora do formato, ou uma escolha sem confiança), a tarefa roda no modelo de sempre.
//
// Vale para as tarefas que se repetem, numa aba solta, pela assinatura do Claude: a de uma vez só
// sai da lista quando começa (e esta decisão a faria começar antes de abrir a aba), a que roda
// numa cópia do Git é um cartão com o seu próprio caminho, e o modelo da OpenRouter é outro nome.

import type { DecisionRequest, DecisionResult, DecisionsConfig } from '../shared/decide'
import type { TaskResult } from '../shared/ipc'
import type { ScheduledTask } from '../shared/prompts'
import { dateLocale, t } from '../shared/i18n'

/** Os modelos para onde o Jev pode mandar uma tarefa, do menor para o maior. */
export const ROUTED_MODELS = ['haiku', 'sonnet'] as const
export type RoutedModel = (typeof ROUTED_MODELS)[number]

/** O maior pedaço do pedido que vai para o Jev. */
const MAX_PROMPT = 4000
/** Abaixo desta probabilidade da escolha, a tarefa fica no modelo de sempre. */
export const MIN_CONFIDENCE = 0.6

/** A posição de um modelo: o Haiku, o Sonnet e o resto (o Opus, um nome completo, o padrão). */
export function modelRank(model: string | null): number {
  const name = (model ?? '').toLowerCase()
  if (name.includes('haiku')) return 0
  if (name.includes('sonnet')) return 1
  return 2
}

/** A tarefa passa pelo Jev? Só as que se repetem, numa aba, pela assinatura do Claude. */
export function routesTask(
  task: ScheduledTask,
  options: { decisions: DecisionsConfig; provider: string; model: string | null; inCopy: boolean }
): boolean {
  const { decisions } = options
  if (!decisions.provider || !decisions.models) return false
  if (options.provider !== 'subscription' || options.inCopy) return false
  if (task.repeat === 'once') return false
  // Já no Haiku, não há para onde descer.
  return modelRank(options.model) > 0
}

/** O estado que vai para o Jev: o nome, o pedido (cortado), onde roda e o que a dispara. */
export function taskModelState(task: ScheduledTask, now: number): Record<string, unknown> {
  const prompt =
    task.prompt.length > MAX_PROMPT
      ? `${task.prompt.slice(0, MAX_PROMPT)}\n${t('(cortado)')}`
      : task.prompt
  return {
    agora: new Date(now).toLocaleString(dateLocale(), { weekday: 'long', hour: '2-digit' }),
    tarefa: task.name,
    pedido: prompt,
    pasta: task.folder ? t('roda numa pasta de projeto') : t('sem pasta'),
    gatilho: task.trigger && task.trigger !== 'time' ? task.trigger : t('horário')
  }
}

/** A pergunta: o menor modelo que dá conta do pedido. */
export function taskModelQuestions(): DecisionRequest['questions'] {
  return {
    modelo: {
      type: 'choice',
      instructions: t(
        'É uma tarefa agendada que um assistente roda sozinho, sem ninguém olhando, com acesso à web e às ferramentas do computador. Qual o menor modelo que faz este pedido bem, sem errar?'
      ),
      criteria: {
        haiku: t(
          'Haiku: buscar e resumir uma informação, conferir algo e responder curto, seguir passos simples e já descritos.'
        ),
        sonnet: t(
          'Sonnet: escrever com cuidado, comparar e analisar fontes, mexer em pouco código, várias etapas que dependem umas das outras.'
        ),
        padrao: t(
          'O modelo de sempre: código grande ou delicado, decisões difíceis, raciocínio longo, um erro que custa caro.'
        )
      }
    }
  }
}

/** A resposta do Jev vira o modelo da tarefa: null é o de sempre. Nunca sobe. */
export function modelOf(result: DecisionResult, current: string | null): RoutedModel | null {
  if (!result.ok) return null
  const answer = result.answers.modelo
  if (answer?.type !== 'choice') return null
  if ((answer.probabilities[answer.choice] ?? 0) < MIN_CONFIDENCE) return null
  const chosen = ROUTED_MODELS.find((model) => model === answer.choice)
  if (!chosen) return null
  return modelRank(chosen) < modelRank(current) ? chosen : null
}

export interface TaskModelDeps {
  decide(purpose: string, request: DecisionRequest): Promise<DecisionResult>
  /** O modelo de sempre (o das conversas). */
  current(): string | null
  /** Abre a aba da tarefa, com o modelo escolhido (null: o de sempre). */
  run(model: RoutedModel | null): TaskResult
  now?(): number
}

/**
 * A tarefa com o Jev na frente: devolve logo um "começou" e decide em segundo plano (o Jev
 * responde em menos de um segundo, e espera no máximo o tempo do decisor). `done` acaba com a
 * aba aberta e diz em que modelo.
 */
export function gateTaskModel(
  task: ScheduledTask,
  deps: TaskModelDeps
): { result: TaskResult; done: Promise<{ model: RoutedModel | null; result: TaskResult }> } {
  const done = (async () => {
    let model: RoutedModel | null = null
    try {
      const decided = await deps.decide(t('modelo de “{name}”', { name: task.name }), {
        state: taskModelState(task, deps.now?.() ?? Date.now()),
        questions: taskModelQuestions()
      })
      model = modelOf(decided, deps.current())
    } catch (err) {
      console.warn('[wisp] o Jev não escolheu o modelo da tarefa:', err)
    }
    return { model, result: deps.run(model) }
  })()
  return { result: { ok: true }, done }
}
