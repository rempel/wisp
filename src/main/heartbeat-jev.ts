// O batimento pergunta ao Jev antes (Fase 116): ligado nas decisões rápidas, o Wisp junta ele
// mesmo o que o checklist olha (a agenda, o GitHub, os lembretes, a sua lista de tarefas e o
// diário) e pergunta ao Jev se há algo que mereça a sua atenção agora. Abaixo do limite, o Claude
// não abre: o diário diz que o Jev conferiu, com a chance que ele deu. Acima, ou se o Jev achar
// que é para agora, o Claude abre como antes. Sem o Jev (desligado, sem chave, sem rede, fora do
// formato), o Claude abre como antes: a decisão rápida só poupa, nunca esconde.
//
// O que só as ferramentas do Claude alcançam (o e-mail, por um servidor MCP) fica fora do estado.

import { describeIn, describeWhen } from './reminders'
import type { Reminder } from './reminders'
import type { DecisionRequest, DecisionResult, DecisionsConfig } from '../shared/decide'
import type { TaskResult, Todo } from '../shared/ipc'
import type { ScheduledTask } from '../shared/prompts'
import { dateLocale, t } from '../shared/i18n'

/** O que o batimento junta para o Jev (cada fonte pode faltar). */
export interface HeartbeatSources {
  /** A agenda em texto (null: desligada). */
  agenda?(): Promise<string> | null
  /** Os seus PRs em texto (null: o GitHub está desligado). */
  github?(): Promise<string> | null
  reminders?(): Reminder[]
  todos?(): Todo[]
  /** O diário de hoje e o do último dia antes dele. */
  diary?(): string
}

/** Quanto o batimento espera a agenda e o GitHub (depois disso, vão sem eles). */
const SOURCE_WAIT_MS = 5000
/** O maior pedaço de cada fonte (o estado inteiro tem de caber em MAX_STATE). */
const MAX_PART = 6000
const MAX_ITEMS = 30
/** A nota a partir da qual o Jev acha que é para agora (na escala de 0 a 3). */
const NOW_SCORE = 2.5

const clip = (text: string): string =>
  text.length > MAX_PART ? `${text.slice(0, MAX_PART)}\n${t('(cortado)')}` : text

async function waitFor(
  pending: Promise<string> | null | undefined,
  ms: number
): Promise<string | null> {
  if (!pending) return null
  let timer: NodeJS.Timeout | undefined
  try {
    return await Promise.race([
      pending.catch(() => null),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), ms)
      })
    ])
  } finally {
    clearTimeout(timer)
  }
}

/** O estado que vai para o Jev: a hora, o checklist e cada fonte, cortada. */
export async function heartbeatState(
  sources: HeartbeatSources,
  checklist: string,
  now: number,
  waitMs = SOURCE_WAIT_MS
): Promise<Record<string, unknown>> {
  const [agenda, github] = await Promise.all([
    waitFor(sources.agenda?.(), waitMs),
    waitFor(sources.github?.(), waitMs)
  ])
  const state: Record<string, unknown> = {
    agora: new Date(now).toLocaleString(dateLocale(), {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    checklist: clip(checklist.replace(/<!--[\s\S]*?-->/g, '').trim())
  }
  if (agenda) state.agenda = clip(agenda)
  if (github) state.github = clip(github)
  const reminders = sources.reminders?.()
  if (reminders) {
    state.lembretes = reminders.slice(0, MAX_ITEMS).map((reminder) => ({
      texto: reminder.text.slice(0, 300),
      quando: `${describeWhen(reminder.at, new Date(now))} (${describeIn(reminder.at, now)})`
    }))
  }
  const todos = sources.todos?.()
  if (todos) {
    state.tarefas = todos
      .filter((todo) => todo.doneAt === null)
      .slice(0, MAX_ITEMS)
      .map((todo) => ({
        texto: todo.text.slice(0, 300),
        ...(todo.due !== null
          ? {
              prazo: `${describeWhen(todo.due, new Date(now))}${todo.due < now ? ` (${t('vencida')})` : ''}`
            }
          : {}),
        ...(todo.star ? { importante: true } : {})
      }))
  }
  const diary = sources.diary?.()
  if (diary) state.diario = clip(diary)
  return state
}

/** As perguntas do batimento: há algo para você agora, e quão urgente. */
export function heartbeatQuestions(): DecisionRequest['questions'] {
  return {
    atencao: {
      type: 'noul',
      instructions: t(
        'É um batimento do assistente do usuário: ele confere, em horários fixos, o checklist do estado. Há algo aqui que mereça a atenção do usuário agora? Conta: um compromisso nas próximas horas ou um conflito na agenda, um CI quebrado num PR dele, uma revisão pedida a ele, um lembrete ou tarefa vencidos ou para hoje, algo deixado em aberto no diário. Não conta: o que ele já sabe ou já foi feito, e o que só vale para outro dia.'
      ),
      criteria: {
        true: t('Há algo novo ou com hora que ele precisa saber agora.'),
        false: t('Nada pede atenção agora; pode esperar o próximo batimento.')
      }
    },
    urgencia: {
      type: 'score',
      instructions: t('Quão urgente é o mais urgente do estado?'),
      criteria: [
        t('Não há nada'),
        t('Pode esperar outro dia'),
        t('Precisa ser visto hoje'),
        t('Precisa ser visto agora')
      ]
    }
  }
}

export type HeartbeatVerdict =
  { run: false; chance: number; line: string } | { run: true; chance: number | null }

const percent = (p: number): string => `${Math.round(p * 100)}%`

/** A resposta do Jev vira o veredito: abaixo do limite (e não para agora), o Claude não abre. */
export function verdictOf(
  result: DecisionResult,
  threshold: number,
  name: string
): HeartbeatVerdict {
  if (!result.ok) return { run: true, chance: null }
  const attention = result.answers.atencao
  const urgency = result.answers.urgencia
  if (attention?.type !== 'noul') return { run: true, chance: null }
  const chance = attention.noul
  const now = urgency?.type === 'score' && urgency.score >= NOW_SCORE
  if (chance >= threshold || now) return { run: true, chance }
  return {
    run: false,
    chance,
    line: t('{name}: o Jev conferiu ({chance} de haver algo), e o Claude não abriu.', {
      name,
      chance: percent(chance)
    })
  }
}

export interface HeartbeatGateDeps {
  config(): DecisionsConfig
  decide(purpose: string, request: DecisionRequest): Promise<DecisionResult>
  sources: HeartbeatSources
  /** O texto do CHECKLIST.md de agora. */
  checklist(): string
  /** Abre o Claude, como o batimento sempre fez. */
  runClaude(): TaskResult
  /** Uma linha no diário de hoje. */
  diary(line: string): void
  now?(): number
  waitMs?: number
}

/**
 * O batimento com o Jev na frente. Desligado, abre o Claude na hora (e devolve o que ele deu).
 * Ligado, devolve logo um "começou" e decide em segundo plano; `done` acaba com a decisão.
 */
export function gateHeartbeat(
  task: ScheduledTask,
  deps: HeartbeatGateDeps
): { result: TaskResult; done: Promise<HeartbeatVerdict | null> } {
  const config = deps.config()
  if (!config.provider || !config.heartbeat) {
    return { result: deps.runClaude(), done: Promise.resolve(null) }
  }
  const done = (async (): Promise<HeartbeatVerdict> => {
    let verdict: HeartbeatVerdict = { run: true, chance: null }
    try {
      const state = await heartbeatState(
        deps.sources,
        deps.checklist(),
        deps.now?.() ?? Date.now(),
        deps.waitMs
      )
      const result = await deps.decide(t('batimento das {time}', { time: task.time }), {
        state,
        questions: heartbeatQuestions()
      })
      verdict = verdictOf(result, config.heartbeatThreshold, task.name)
    } catch (err) {
      console.warn('[wisp] o Jev não decidiu o batimento:', err)
    }
    try {
      if (verdict.run) {
        const ran = deps.runClaude()
        if (!ran.ok) console.warn('[wisp] o batimento não abriu o Claude:', ran.message)
      } else {
        deps.diary(verdict.line)
      }
    } catch (err) {
      // Em segundo plano, ninguém espera o `done`: o erro fica no log.
      console.warn('[wisp] o batimento não terminou:', err)
    }
    return verdict
  })()
  return { result: { ok: true }, done }
}
