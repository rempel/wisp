// O repetidor HTTP da bancada (Fase 104): o navegador da bancada anota as requisições que faz (o
// método, o endereço, os cabeçalhos, o corpo e a resposta: o status e os cabeçalhos), só em
// memória, as 200 mais novas; a aba Requisições mostra, deixa editar e manda de novo, pelo main.
// Mandar só vale para o que é desta máquina (localhost) ou para um host dentro do escopo do
// engajamento ativo (e dentro da validade): o resto é recusado, com o motivo. As anotações têm os
// cookies e os tokens das páginas: não vão para o disco nem saem da janela do painel.

import { ipcMain, session } from 'electron'
import type { WebContents } from 'electron'
import { engagements } from './pentest'
import { blockReason } from './pentest-store'
import type { Engagement } from '../shared/ipc-pentest'
import { isLocalAddress } from './preview-target'
import { IPC_REQUESTS } from '../shared/ipc-requests'
import type {
  CapturedRequest,
  HeaderList,
  RepeatResult,
  RepeatSpec,
  RepeaterScope
} from '../shared/ipc-requests'
import { t } from '../shared/i18n'

/** Quantas requisições ficam guardadas. */
export const MAX_CAPTURED = 200
/** Quanto de um corpo fica guardado (e quanto da resposta o painel mostra). */
export const MAX_BODY = 64 * 1024
export const MAX_RESPONSE = 256 * 1024
/** Quanto uma requisição mandada pode levar. */
export const SEND_TIMEOUT_MS = 30_000

/** O que não é anotado: o que só desenha a página. */
const SKIPPED_TYPES = new Set(['image', 'font', 'stylesheet', 'media', 'cspReport', 'ping'])

/** Os cabeçalhos que o fetch do Node monta sozinho (ou recusa). */
const HOP_BY_HOP = new Set([
  'host',
  'connection',
  'content-length',
  'transfer-encoding',
  'keep-alive',
  'upgrade',
  'expect',
  'te',
  'trailer',
  'proxy-connection',
  'proxy-authorization'
])

const METHODS = /^[A-Z]{3,10}$/

const utf8 = new TextDecoder('utf-8', { fatal: true })

/** Os bytes como texto, se forem UTF-8; senão, a nota de binário. */
export function bodyText(bytes: Uint8Array, max = MAX_BODY): string {
  try {
    const text = utf8.decode(bytes.subarray(0, max))
    return bytes.length > max
      ? `${text}\n${t('… (cortado: {n} bytes)', { n: bytes.length })}`
      : text
  } catch {
    return t('(binário, {n} bytes)', { n: bytes.length })
  }
}

const headerList = (headers: Record<string, string | string[]> | undefined): HeaderList =>
  Object.entries(headers ?? {}).flatMap(([name, value]) =>
    (Array.isArray(value) ? value : [value]).map((item): [string, string] => [name, String(item)])
  )

/** As requisições guardadas, das mais velhas para as mais novas. */
export class RequestLog {
  private readonly items = new Map<number, CapturedRequest>()
  constructor(private readonly changed: () => void = () => undefined) {}

  list(): CapturedRequest[] {
    return [...this.items.values()].reverse()
  }

  clear(): void {
    this.items.clear()
    this.changed()
  }

  start(entry: Omit<CapturedRequest, 'headers' | 'status' | 'error' | 'responseHeaders'>): void {
    if (SKIPPED_TYPES.has(entry.type) || !/^https?:/i.test(entry.url)) return
    this.items.set(entry.id, {
      ...entry,
      headers: [],
      status: null,
      error: null,
      responseHeaders: []
    })
    while (this.items.size > MAX_CAPTURED) {
      const oldest = this.items.keys().next().value
      if (oldest === undefined) break
      this.items.delete(oldest)
    }
    this.changed()
  }

  headers(id: number, headers: HeaderList): void {
    const item = this.items.get(id)
    if (item) item.headers = headers
  }

  done(id: number, status: number | null, headers: HeaderList, error: string | null = null): void {
    const item = this.items.get(id)
    if (!item) return
    item.status = status
    item.responseHeaders = headers
    item.error = error
    this.changed()
  }
}

/** O motivo de não poder mandar para o endereço, ou null se pode. */
export function repeatBlock(
  url: string,
  engagement: Engagement | null,
  now = Date.now()
): string | null {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return t('Esse endereço não é válido.')
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return t('Só endereços http e https.')
  }
  if (isLocalAddress(url)) return null
  if (!engagement) {
    return t('Fora desta máquina, só dentro do escopo de um engajamento ativo (na tela Pentest).')
  }
  return blockReason(engagement, url, now)
}

/** Manda a requisição editada e devolve a resposta (o corpo cortado). */
export async function repeat(
  spec: RepeatSpec,
  engagement: Engagement | null,
  fetcher: typeof fetch = fetch
): Promise<RepeatResult> {
  const method = spec.method.trim().toUpperCase()
  if (!METHODS.test(method)) return { ok: false, message: t('Esse método não é válido.') }
  const blocked = repeatBlock(spec.url.trim(), engagement)
  if (blocked) return { ok: false, message: blocked }
  const headers = new Headers()
  try {
    for (const [name, value] of spec.headers) {
      if (!HOP_BY_HOP.has(name.toLowerCase())) headers.append(name, value)
    }
  } catch {
    return { ok: false, message: t('Um cabeçalho não é válido.') }
  }
  const started = Date.now()
  try {
    const response = await fetcher(spec.url.trim(), {
      method,
      headers,
      body: method === 'GET' || method === 'HEAD' || !spec.body ? undefined : spec.body,
      redirect: 'manual',
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS)
    })
    const bytes = new Uint8Array(await response.arrayBuffer())
    return {
      ok: true,
      status: response.status,
      statusText: response.statusText,
      headers: [...response.headers.entries()],
      body: bodyText(bytes, MAX_RESPONSE),
      bytes: bytes.length,
      ms: Date.now() - started
    }
  } catch (error) {
    const err = error as Error & { cause?: { code?: string; message?: string } }
    const cause = err.cause?.code ?? err.cause?.message
    if (err.name === 'TimeoutError')
      return { ok: false, message: t('Sem resposta em 30 segundos.') }
    return {
      ok: false,
      message: t('Não deu para mandar: {message}', {
        message: cause ? `${err.message} (${cause})` : err.message
      })
    }
  }
}

/** Liga a anotação no navegador da bancada e os pedidos da aba. */
export function setupRepeater(
  partition: string,
  isSender: (sender: WebContents) => boolean,
  page: () => WebContents | null
): RequestLog {
  let pending: NodeJS.Timeout | null = null
  const log = new RequestLog(() => {
    if (pending) return
    pending = setTimeout(() => {
      pending = null
      page()?.send(IPC_REQUESTS.changed)
    }, 300)
  })
  const web = session.fromPartition(partition).webRequest
  const filter = { urls: ['http://*/*', 'https://*/*'] }
  web.onBeforeRequest(filter, (details, callback) => {
    const upload = details.uploadData ?? []
    const parts = upload.flatMap((part) => (part.bytes ? [new Uint8Array(part.bytes)] : []))
    const size = parts.reduce((sum, part) => sum + part.length, 0)
    const joined = new Uint8Array(size)
    let offset = 0
    for (const part of parts) {
      joined.set(part, offset)
      offset += part.length
    }
    log.start({
      id: details.id,
      at: Date.now(),
      method: details.method,
      url: details.url,
      type: details.resourceType,
      body: size ? bodyText(joined) : upload.length ? t('(arquivo enviado)') : null
    })
    callback({})
  })
  web.onSendHeaders(filter, (details) =>
    log.headers(details.id, headerList(details.requestHeaders))
  )
  web.onCompleted(filter, (details) =>
    log.done(details.id, details.statusCode, headerList(details.responseHeaders))
  )
  web.onErrorOccurred(filter, (details) => log.done(details.id, null, [], details.error))

  const scope = (): RepeaterScope => {
    const engagement = engagements().active()
    return { engagement: engagement?.name ?? null, scope: engagement?.scope ?? [] }
  }
  ipcMain.handle(IPC_REQUESTS.list, (event) => (isSender(event.sender) ? log.list() : []))
  ipcMain.handle(IPC_REQUESTS.clear, (event) => {
    if (isSender(event.sender)) log.clear()
  })
  ipcMain.handle(IPC_REQUESTS.scope, (event) =>
    isSender(event.sender) ? scope() : { engagement: null, scope: [] }
  )
  ipcMain.handle(IPC_REQUESTS.send, async (event, raw: unknown): Promise<RepeatResult> => {
    const spec = raw as Partial<RepeatSpec> | null
    if (
      !isSender(event.sender) ||
      !spec ||
      typeof spec.method !== 'string' ||
      typeof spec.url !== 'string' ||
      typeof spec.body !== 'string' ||
      !Array.isArray(spec.headers) ||
      !spec.headers.every(
        (pair) => Array.isArray(pair) && typeof pair[0] === 'string' && typeof pair[1] === 'string'
      )
    ) {
      return { ok: false, message: t('pedido inválido') }
    }
    return repeat(spec as RepeatSpec, engagements().active())
  })
  return log
}
