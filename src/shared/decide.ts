// As decisões rápidas (Fase 115): o Jev, da TypeSafe AI, recebe um estado e perguntas tipadas e
// devolve as respostas com as probabilidades, sem escrever texto. Aqui ficam os tipos, as
// configurações e a conferência da resposta (o main confere tudo antes de usar: uma resposta fora
// do formato vale como "sem decisão", e o Wisp segue pelo caminho de antes).
//
// O formato é o da API de decisões da OpenRouter (/api/alpha/decisions), que é o mesmo da System
// One da TypeSafe (/v1/systemone): `noul` (sim ou não, com a probabilidade do sim), `choice` (uma
// das opções) e `score` (uma nota numa escala, da mais baixa para a mais alta).

import { t } from './i18n'

/** Por onde o Jev responde. */
export const DECIDE_PROVIDERS = ['openrouter', 'typesafe'] as const
export type DecideProvider = (typeof DECIDE_PROVIDERS)[number]

/** O modelo de cada provedor quando as configurações não dizem outro. */
export const DEFAULT_DECIDE_MODEL: Record<DecideProvider, string> = {
  openrouter: 'typesafe/jev-1.14',
  typesafe: 'jev-1.14'
}

/**
 * Os limites do batimento (Fase 116): abaixo desta chance de haver algo, o Claude não abre (e,
 * desde a Fase 117, um aviso ou o resultado de uma tarefa não interrompem).
 */
export const HEARTBEAT_THRESHOLDS = { cauteloso: 0.15, equilibrado: 0.3, economico: 0.5 } as const

/** As decisões rápidas no config.json. */
export interface DecisionsConfig {
  /** Por onde o Jev responde; null: desligado (nada sai da máquina). */
  provider: DecideProvider | null
  /** O modelo; null: o padrão do provedor. */
  model: string | null
  /** O batimento pergunta ao Jev antes de abrir o Claude (Fase 116). */
  heartbeat: boolean
  /**
   * A chance abaixo da qual o batimento não abre o Claude e um aviso do GitHub não interrompe
   * você (0 a 1).
   */
  heartbeatThreshold: number
  /** As tarefas agendadas perguntam ao Jev qual o menor modelo que dá conta (Fase 119). */
  models: boolean
  /** Os avisos do GitHub passam pelo Jev antes de interromper você (Fase 117). */
  github: boolean
  /** As issues do quadro ganham uma prioridade sugerida pelo Jev (Fase 120). */
  issues: boolean
  /**
   * O resultado de uma tarefa (o que ela leu do seu e-mail, de um CI) passa pelo Jev antes de
   * interromper você: notificação, só o diário ou nada (Fase 117).
   */
  results: boolean
  /** O texto de fora que o Claude lê (uma issue, um comentário, uma página) passa pelo Jev (Fase 117). */
  outside: boolean
}

export const DEFAULT_DECISIONS: DecisionsConfig = {
  provider: null,
  model: null,
  heartbeat: false,
  heartbeatThreshold: HEARTBEAT_THRESHOLDS.equilibrado,
  models: false,
  github: false,
  issues: false,
  results: false,
  outside: false
}

/** O id de um modelo: letras, números e . _ - / : ~ (como a OpenRouter e a TypeSafe escrevem). */
export const DECIDE_MODEL = /^[\w.~:/-]{1,100}$/

/** Uma pergunta tipada. */
export type DecisionQuestion =
  | { type: 'noul'; instructions: string; criteria?: { true: string; false: string } }
  | { type: 'choice'; instructions: string; criteria: Record<string, string> }
  | { type: 'score'; instructions: string; criteria: string[] }

/** O que vai para o Jev: o estado e as perguntas, cada uma com um id seu. */
export interface DecisionRequest {
  state: string | Record<string, unknown> | unknown[]
  questions: Record<string, DecisionQuestion>
}

/** Uma resposta, já conferida. `noul` é a probabilidade do sim. */
export type DecisionAnswer =
  | { type: 'noul'; noul: number }
  | {
      type: 'choice'
      choice: string
      probabilities: Record<string, number>
      confidence: number | null
    }
  | {
      type: 'score'
      score: number
      probabilities: Record<string, number>
      confidence: number | null
    }

export type DecisionResult =
  | {
      ok: true
      answers: Record<string, DecisionAnswer>
      /** O modelo exato que respondeu. */
      model: string
      /** O custo em dólares, quando o provedor diz. */
      cost: number | null
      ms: number
    }
  | { ok: false; message: string }

/** Uma decisão anotada (sem o estado: só o que foi decidido, para ver o porquê depois). */
export interface DecisionLogEntry {
  at: number
  /** Para quê: o batimento, o teste das configurações… */
  purpose: string
  ok: boolean
  /** A resposta de cada pergunta em poucas palavras ("sim 0,12", "pagamentos 0,78"); ou o erro. */
  summary: string
  model: string | null
  ms: number
  cost: number | null
}

/** O que a tela de configurações mostra e faz (window.wisp.decide). */
export interface DecideApi {
  /** Há uma chave da TypeSafe no chaveiro? (não destranca nada) */
  status(): Promise<{ typesafeKey: boolean | null; openrouterKey: boolean | null }>
  setTypesafeKey(key: string): Promise<{ ok: boolean; message: string }>
  clearTypesafeKey(): Promise<{ ok: boolean; message: string }>
  /** Uma decisão de exemplo, com o provedor e o modelo de agora. */
  test(): Promise<DecisionResult>
  /** As últimas decisões, da mais nova para a mais velha. */
  recent(): Promise<DecisionLogEntry[]>
}

const isProbability = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1

/** As probabilidades de uma resposta, só com as chaves conhecidas e valores entre 0 e 1. */
function probabilitiesOf(value: unknown, keys: string[]): Record<string, number> | null {
  if (value === undefined) return {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const out: Record<string, number> = {}
  for (const [key, p] of Object.entries(value as Record<string, unknown>)) {
    if (!keys.includes(key) || !isProbability(p)) return null
    out[key] = p
  }
  return out
}

function confidenceOf(value: unknown): number | null | undefined {
  if (value === undefined || value === null) return null
  return isProbability(value) ? value : undefined
}

/**
 * Confere a resposta do provedor contra as perguntas feitas: cada pergunta tem a resposta do
 * mesmo tipo, com os valores dentro do esperado. Qualquer coisa fora disso é um erro (e não um
 * padrão), como pede a documentação da API.
 */
export function parseDecision(
  body: unknown,
  questions: Record<string, DecisionQuestion>
):
  | { answers: Record<string, DecisionAnswer>; model: string; cost: number | null }
  | { error: string } {
  if (!body || typeof body !== 'object') return { error: t('a resposta não é um objeto') }
  const raw = body as Record<string, unknown>
  const answers = raw.answers
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return { error: t('a resposta não tem as respostas (answers)') }
  }
  const out: Record<string, DecisionAnswer> = {}
  for (const [id, question] of Object.entries(questions)) {
    const answer = (answers as Record<string, unknown>)[id]
    if (!answer || typeof answer !== 'object')
      return { error: t('faltou a resposta de {id}', { id }) }
    const value = answer as Record<string, unknown>
    if (value.type !== question.type)
      return { error: t('a resposta de {id} veio com outro tipo', { id }) }
    if (question.type === 'noul') {
      if (!isProbability(value.noul))
        return { error: t('a resposta de {id} não é uma probabilidade', { id }) }
      out[id] = { type: 'noul', noul: value.noul }
      continue
    }
    const keys =
      question.type === 'choice'
        ? Object.keys(question.criteria)
        : question.criteria.map((_, index) => String(index))
    const probabilities = probabilitiesOf(value.probabilities, keys)
    const confidence = confidenceOf(value.confidence)
    if (!probabilities || confidence === undefined) {
      return { error: t('as probabilidades de {id} estão fora do formato', { id }) }
    }
    if (question.type === 'choice') {
      if (typeof value.choice !== 'string' || !keys.includes(value.choice)) {
        return { error: t('a escolha de {id} não é uma das opções', { id }) }
      }
      out[id] = { type: 'choice', choice: value.choice, probabilities, confidence }
    } else {
      const score = value.score
      if (
        typeof score !== 'number' ||
        !Number.isFinite(score) ||
        score < 0 ||
        score > question.criteria.length - 1
      ) {
        return { error: t('a nota de {id} está fora da escala', { id }) }
      }
      out[id] = { type: 'score', score, probabilities, confidence }
    }
  }
  const model = typeof raw.model === 'string' ? raw.model.slice(0, 120) : ''
  const cost = (raw.usage as Record<string, unknown> | undefined)?.cost
  return {
    answers: out,
    model,
    cost: typeof cost === 'number' && Number.isFinite(cost) && cost >= 0 ? cost : null
  }
}

/** Uma resposta em poucas palavras, para o registro e o diário. */
export function describeAnswer(answer: DecisionAnswer): string {
  const percent = (p: number): string => `${Math.round(p * 100)}%`
  if (answer.type === 'noul') return t('sim {p}', { p: percent(answer.noul) })
  if (answer.type === 'choice') {
    const p = answer.probabilities[answer.choice]
    return p === undefined ? answer.choice : `${answer.choice} ${percent(p)}`
  }
  return t('nota {score}', { score: answer.score.toFixed(2) })
}

/** O resultado do Testar em uma linha: as respostas, o tempo e o modelo. */
export function describeTest(result: DecisionResult): string {
  if (!result.ok) return result.message
  const answers = Object.entries(result.answers)
    .map(([id, answer]) => `${id}: ${describeAnswer(answer)}`)
    .join('; ')
  return t('Respondeu em {ms} ms ({model}): {answers}.', {
    ms: result.ms,
    model: result.model,
    answers
  })
}
