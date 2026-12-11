// O decisor (Fase 115): manda um estado e perguntas tipadas ao Jev, pela OpenRouter (a API de
// decisões, com a chave da OpenRouter que já está no chaveiro) ou pela TypeSafe (a System One, com
// uma chave própria), e confere a resposta. Desligado por padrão: nada sai da máquina sem você
// escolher o provedor. Qualquer falha (sem chave, sem rede, devagar, fora do formato) volta como
// "sem decisão", e quem pediu segue pelo caminho de antes.
//
// Cada decisão fica anotada em decisoes.json (o propósito, as respostas em poucas palavras, o
// modelo, o tempo e o custo; nunca o estado), para as configurações mostrarem o porquê.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'fs'
import { join } from 'path'
import { getConfig } from './config'
import { OPENROUTER_SECRET } from './openrouter'
import { DATA_DIR } from './paths'
import { readSecret } from './secrets'
import { DEFAULT_DECIDE_MODEL, describeAnswer, parseDecision } from '../shared/decide'
import type {
  DecideProvider,
  DecisionLogEntry,
  DecisionRequest,
  DecisionResult,
  DecisionsConfig
} from '../shared/decide'
import { t } from '../shared/i18n'

/** O nome da chave da TypeSafe no chaveiro. */
export const TYPESAFE_SECRET = 'typesafe'
export const DECISIONS_FILE = join(DATA_DIR, 'decisoes.json')
/** O Jev responde em 70 a 500 ms: passou disso com folga, o caminho de antes é mais rápido. */
const TIMEOUT_MS = 8000
const MAX_LOG = 200
/** O maior estado que vai (em caracteres de JSON). */
export const MAX_STATE = 60_000

/** O endereço de cada provedor (WISP_OPENROUTER_URL e WISP_TYPESAFE_URL trocam, para os testes). */
export function decideEndpoint(provider: DecideProvider, env = process.env): string {
  const base = (value: string | undefined, fallback: string): string =>
    (value || fallback).trim().replace(/\/+$/, '')
  return provider === 'openrouter'
    ? `${base(env.WISP_OPENROUTER_URL, 'https://openrouter.ai/api')}/alpha/decisions`
    : `${base(env.WISP_TYPESAFE_URL, 'https://api.typesafe.ai')}/v1/systemone`
}

export interface DeciderOptions {
  config: () => DecisionsConfig
  /** Lê uma chave do chaveiro (os testes trocam). */
  readKey?: (name: string) => Promise<string | null>
  fetch?: typeof fetch
  file?: string
  now?: () => number
  env?: NodeJS.ProcessEnv
}

const failed = (message: string): DecisionResult => ({ ok: false, message })

export class Decider {
  constructor(private readonly options: DeciderOptions) {}

  /** Há um provedor escolhido (o resto, como a chave, só se sabe ao pedir). */
  get enabled(): boolean {
    return this.options.config().provider !== null
  }

  /** Pergunta ao Jev. `purpose` vai para o registro (o batimento, o teste…). */
  async decide(purpose: string, request: DecisionRequest): Promise<DecisionResult> {
    const now = this.options.now ?? Date.now
    const started = now()
    const config = this.options.config()
    const result = config.provider
      ? await this.call(config.provider, config, request, started)
      : failed(t('As decisões rápidas estão desligadas.'))
    if (config.provider) this.log(purpose, result, now() - started)
    return result
  }

  /** As últimas decisões, da mais nova para a mais velha. */
  recent(): DecisionLogEntry[] {
    return readLog(this.file()).reverse()
  }

  private file(): string {
    return this.options.file ?? DECISIONS_FILE
  }

  private async key(provider: DecideProvider): Promise<string | null> {
    const read = this.options.readKey ?? ((name: string) => readSecret(name))
    try {
      const key = await read(provider === 'openrouter' ? OPENROUTER_SECRET : TYPESAFE_SECRET)
      return key?.trim() || null
    } catch {
      // Sem chaveiro, ou trancado e sem a senha: sem chave.
      return null
    }
  }

  private async call(
    provider: DecideProvider,
    config: DecisionsConfig,
    request: DecisionRequest,
    started: number
  ): Promise<DecisionResult> {
    let body: string
    try {
      body = JSON.stringify({
        model: config.model ?? DEFAULT_DECIDE_MODEL[provider],
        state: request.state,
        questions: request.questions
      })
    } catch {
      return failed(t('O estado não vira JSON.'))
    }
    if (JSON.stringify(request.state).length > MAX_STATE) {
      return failed(t('O estado passou de {max} caracteres.', { max: MAX_STATE }))
    }
    const key = await this.key(provider)
    if (!key) {
      return failed(
        provider === 'openrouter'
          ? t('Falta a chave da OpenRouter (guarde-a em Configurações, no provedor das conversas).')
          : t('Falta a chave da TypeSafe (guarde-a na seção Decisões rápidas).')
      )
    }
    let response: Response
    try {
      response = await (this.options.fetch ?? fetch)(
        decideEndpoint(provider, this.options.env ?? process.env),
        {
          method: 'POST',
          headers: {
            authorization: `Bearer ${key}`,
            'content-type': 'application/json',
            accept: 'application/json'
          },
          body,
          signal: AbortSignal.timeout(TIMEOUT_MS)
        }
      )
    } catch (err) {
      return failed(
        t('Não consegui falar com o Jev ({message}).', { message: (err as Error).message })
      )
    }
    let json: unknown = null
    try {
      json = await response.json()
    } catch {
      // Sem corpo, ou não é JSON: o status diz o que houve.
    }
    if (response.status === 401 || response.status === 403) {
      return failed(t('O provedor recusou a chave ({status}).', { status: response.status }))
    }
    if (response.status !== 200) {
      const detail = (json as { error?: { message?: unknown } } | null)?.error?.message
      return failed(
        typeof detail === 'string' && detail
          ? t('O Jev respondeu {status}: {message}', {
              status: response.status,
              message: detail.slice(0, 200)
            })
          : t('O Jev respondeu {status}.', { status: response.status })
      )
    }
    const parsed = parseDecision(json, request.questions)
    if ('error' in parsed) {
      return failed(t('O Jev respondeu fora do formato: {problem}.', { problem: parsed.error }))
    }
    const model = parsed.model || config.model || DEFAULT_DECIDE_MODEL[provider]
    const ms = (this.options.now ?? Date.now)() - started
    return { ok: true, answers: parsed.answers, model, cost: parsed.cost, ms }
  }

  private log(purpose: string, result: DecisionResult, ms: number): void {
    const entry: DecisionLogEntry = {
      at: (this.options.now ?? Date.now)(),
      purpose: purpose.slice(0, 60),
      ok: result.ok,
      summary: result.ok
        ? Object.entries(result.answers)
            .map(([id, answer]) => `${id}: ${describeAnswer(answer)}`)
            .join('; ')
            .slice(0, 300)
        : result.message.slice(0, 300),
      model: result.ok ? result.model : null,
      ms,
      cost: result.ok ? result.cost : null
    }
    const file = this.file()
    try {
      mkdirSync(join(file, '..'), { recursive: true, mode: 0o700 })
      const list = [...readLog(file), entry].slice(-MAX_LOG)
      writeFileSync(`${file}.tmp`, JSON.stringify(list, null, 1), { mode: 0o600 })
      renameSync(`${file}.tmp`, file)
    } catch (err) {
      console.warn('[wisp] não consegui anotar a decisão:', err)
    }
  }
}

function readLog(file: string): DecisionLogEntry[] {
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as unknown
    return Array.isArray(parsed)
      ? parsed.filter(
          (entry): entry is DecisionLogEntry =>
            !!entry &&
            typeof entry === 'object' &&
            typeof (entry as DecisionLogEntry).at === 'number' &&
            typeof (entry as DecisionLogEntry).summary === 'string'
        )
      : []
  } catch {
    return []
  }
}

let shared: Decider | null = null

/** O decisor do app, com as configurações do config.json. */
export function decider(): Decider {
  shared ??= new Decider({ config: () => getConfig().decisions })
  return shared
}
