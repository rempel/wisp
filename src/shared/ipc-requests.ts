// O repetidor HTTP da bancada (Fase 104): os canais, os tipos e o texto dos cabeçalhos (o mesmo
// no painel e no main).

export const IPC_REQUESTS = {
  /** chat → main (invoke): as requisições guardadas, as mais novas primeiro. */
  list: 'requests:list',
  /** main → chat: a lista mudou. */
  changed: 'requests:changed',
  /** chat → main (invoke): esquece todas. */
  clear: 'requests:clear',
  /** chat → main (invoke): manda uma requisição (editada). Arg: RepeatSpec. */
  send: 'requests:send',
  /** chat → main (invoke): para onde dá para mandar (o engajamento ativo e o escopo). */
  scope: 'requests:scope'
} as const

export type HeaderList = [string, string][]

/** Uma requisição que o navegador da bancada fez. */
export interface CapturedRequest {
  id: number
  at: number
  method: string
  url: string
  /** O tipo do Chromium: mainFrame, xhr, script... */
  type: string
  headers: HeaderList
  /** O corpo (texto; null sem corpo; "(binário…)" quando não é texto). */
  body: string | null
  status: number | null
  error: string | null
  responseHeaders: HeaderList
}

/** O que mandar: a requisição editada. */
export interface RepeatSpec {
  method: string
  url: string
  headers: HeaderList
  body: string
}

export type RepeatResult =
  | {
      ok: true
      status: number
      statusText: string
      headers: HeaderList
      body: string
      /** O tamanho do corpo de verdade (o mostrado pode estar cortado). */
      bytes: number
      ms: number
    }
  | { ok: false; message: string }

export interface RepeaterScope {
  /** O engajamento ativo (null: nenhum; só o que é desta máquina). */
  engagement: string | null
  scope: string[]
}

export interface RequestsApi {
  list(): Promise<CapturedRequest[]>
  clear(): Promise<void>
  send(spec: RepeatSpec): Promise<RepeatResult>
  scope(): Promise<RepeaterScope>
  onChanged(listener: () => void): () => void
}

/** Os cabeçalhos em texto, um por linha ("Nome: valor"). */
export const formatHeaders = (headers: HeaderList): string =>
  headers.map(([name, value]) => `${name}: ${value}`).join('\n')

/** O texto dos cabeçalhos de volta (linhas sem ":" ou sem nome ficam de fora). */
export function parseHeaders(text: string): HeaderList {
  const out: HeaderList = []
  for (const line of text.split(/\r?\n/)) {
    const at = line.indexOf(':')
    if (at <= 0) continue
    const name = line.slice(0, at).trim()
    if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name)) continue
    out.push([name, line.slice(at + 1).trim()])
  }
  return out
}
