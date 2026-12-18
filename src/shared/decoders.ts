// Os utilitários (Fase 105): decodificar um JWT, base64, URL e hex, codificar de volta e gerar os
// hashes (MD5, SHA-1, SHA-256 e SHA-512), na paleta de comandos e num bloco do Início. Tudo aqui,
// na máquina: nada vai para fora. O JWT só é lido (a assinatura não é conferida: para isso seria
// preciso a chave).

import { dateLocale, t } from './i18n'

/** O que um texto pode ser, decodificado. */
export type DecodedKind = 'jwt' | 'base64' | 'url' | 'hex'

export interface Decoded {
  kind: DecodedKind
  /** O resultado, pronto para copiar (o JSON do JWT, indentado). */
  output: string
  /** Uma linha a mais: as datas do JWT, "binário" quando não é texto. */
  note?: string
}

const utf8 = new TextDecoder('utf-8', { fatal: true })
const encoder = new TextEncoder()

/** Os bytes como texto, se forem UTF-8 legível; senão, null. */
function readable(bytes: Uint8Array): string | null {
  try {
    const text = utf8.decode(bytes)
    // Controles (fora quebra de linha e tab) dizem que é binário.
    // eslint-disable-next-line no-control-regex
    return /[\u0000-\u0008\u000e-\u001f\u007f]/.test(text) ? null : text
  } catch {
    return null
  }
}

const toHex = (bytes: Uint8Array): string =>
  [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')

/** Os bytes de um base64 (o comum ou o de URL, com ou sem o "="); null se não for. */
export function base64Bytes(text: string): Uint8Array | null {
  const clean = text.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/')
  if (!clean || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean) || clean.length % 4 === 1) return null
  const padded = clean.padEnd(Math.ceil(clean.length / 4) * 4, '=')
  try {
    const binary = atob(padded)
    return Uint8Array.from(binary, (char) => char.charCodeAt(0))
  } catch {
    return null
  }
}

export function base64Encode(text: string): string {
  let binary = ''
  for (const byte of encoder.encode(text)) binary += String.fromCharCode(byte)
  return btoa(binary)
}

export function hexEncode(text: string): string {
  return toHex(encoder.encode(text))
}

/** Os bytes de um hex (com ou sem espaços, ":" ou "0x"); null se não for. */
export function hexBytes(text: string): Uint8Array | null {
  const clean = text.trim().replace(/^0x/i, '').replace(/[\s:]/g, '')
  if (!clean || clean.length % 2 || !/^[0-9a-f]+$/i.test(clean)) return null
  return Uint8Array.from(clean.match(/../g) ?? [], (pair) => parseInt(pair, 16))
}

export function urlDecode(text: string): string | null {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '))
  } catch {
    return null
  }
}

export const urlEncode = (text: string): string => encodeURIComponent(text)

/** Uma data do JWT (segundos) em texto, no fuso do computador. */
const jwtDate = (value: unknown, locale: string): string | null =>
  typeof value === 'number' && Number.isFinite(value)
    ? new Date(value * 1000).toLocaleString(locale)
    : null

/** O JWT lido: o cabeçalho e o conteúdo, e as datas; null se não for um. */
export function decodeJwt(
  token: string,
  now = Date.now(),
  locale = dateLocale()
): { header: unknown; payload: unknown; output: string; note: string } | null {
  const parts = token.trim().split('.')
  if (parts.length !== 3 || !parts[0].startsWith('eyJ')) return null
  const json = (part: string): unknown => {
    const bytes = base64Bytes(part)
    const text = bytes ? readable(bytes) : null
    if (text === null) throw new Error('não é JSON')
    return JSON.parse(text)
  }
  let header: unknown
  let payload: unknown
  try {
    header = json(parts[0])
    payload = json(parts[1])
  } catch {
    return null
  }
  const claims = (payload ?? {}) as Record<string, unknown>
  const notes: string[] = []
  const issued = jwtDate(claims.iat, locale)
  if (issued) notes.push(t('emitido {date}', { date: issued }))
  const expires = jwtDate(claims.exp, locale)
  if (expires) {
    const expired = typeof claims.exp === 'number' && claims.exp * 1000 < now
    notes.push(
      expired ? t('venceu {date}', { date: expires }) : t('vence {date}', { date: expires })
    )
  }
  notes.push(parts[2] ? t('assinatura não conferida') : t('sem assinatura'))
  return {
    header,
    payload,
    output: JSON.stringify({ header, payload }, null, 2),
    note: notes.join(' · ')
  }
}

/** O que o texto pode ser, do mais provável para o menos. */
export function decodeAll(text: string, now = Date.now(), locale = dateLocale()): Decoded[] {
  const value = text.trim()
  if (!value) return []
  const out: Decoded[] = []
  const jwt = decodeJwt(value, now, locale)
  if (jwt) return [{ kind: 'jwt', output: jwt.output, note: jwt.note }]
  if (/%[0-9a-f]{2}/i.test(value)) {
    const decoded = urlDecode(value)
    if (decoded !== null && decoded !== value) out.push({ kind: 'url', output: decoded })
  }
  // Hex antes do base64: "cafe" é os dois, e um hex de verdade tem número par de 0-9a-f.
  const hex = /[a-f]/i.test(value) || value.length >= 8 ? hexBytes(value) : null
  if (hex && value.replace(/[\s:]/g, '').length >= 4) {
    const textOf = readable(hex)
    out.push(
      textOf === null
        ? { kind: 'hex', output: toHex(hex), note: t('binário, {n} bytes', { n: hex.length }) }
        : { kind: 'hex', output: textOf }
    )
  }
  const bytes = value.length >= 4 ? base64Bytes(value) : null
  if (bytes && bytes.length) {
    const textOf = readable(bytes)
    // Um hex legível também passa por base64, mas dá lixo: só o mostra se não houver nada melhor.
    if (textOf === null && out.some((entry) => !entry.note)) return out
    out.push(
      textOf === null
        ? {
            kind: 'base64',
            output: toHex(bytes),
            note: t('binário, {n} bytes (em hex)', { n: bytes.length })
          }
        : { kind: 'base64', output: textOf }
    )
  }
  return out
}

// ---- Os hashes ----

/** O MD5 (RFC 1321): o Web Crypto não tem, e ele ainda aparece em todo canto. */
export function md5(text: string): string {
  const bytes = encoder.encode(text)
  const length = bytes.length
  const words = new Uint32Array((((length + 8) >>> 6) + 1) * 16)
  for (let i = 0; i < length; i++) words[i >> 2] |= bytes[i] << ((i % 4) * 8)
  words[length >> 2] |= 0x80 << ((length % 4) * 8)
  words[words.length - 2] = (length * 8) >>> 0
  words[words.length - 1] = Math.floor((length * 8) / 0x100000000)
  const shifts = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21]
  const table = Array.from({ length: 64 }, (_, i) =>
    Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32)
  )
  let a0 = 0x67452301
  let b0 = 0xefcdab89
  let c0 = 0x98badcfe
  let d0 = 0x10325476
  for (let block = 0; block < words.length; block += 16) {
    let [a, b, c, d] = [a0, b0, c0, d0]
    for (let i = 0; i < 64; i++) {
      const round = i >> 4
      let f: number
      let g: number
      if (round === 0) {
        f = (b & c) | (~b & d)
        g = i
      } else if (round === 1) {
        f = (d & b) | (~d & c)
        g = (5 * i + 1) % 16
      } else if (round === 2) {
        f = b ^ c ^ d
        g = (3 * i + 5) % 16
      } else {
        f = c ^ (b | ~d)
        g = (7 * i) % 16
      }
      const sum = (a + f + table[i] + words[block + g]) >>> 0
      const shift = shifts[round * 4 + (i % 4)]
      a = d
      d = c
      c = b
      b = (b + ((sum << shift) | (sum >>> (32 - shift)))) >>> 0
    }
    a0 = (a0 + a) >>> 0
    b0 = (b0 + b) >>> 0
    c0 = (c0 + c) >>> 0
    d0 = (d0 + d) >>> 0
  }
  return [a0, b0, c0, d0]
    .map((word) => toHex(new Uint8Array([word, word >>> 8, word >>> 16, word >>> 24])))
    .join('')
}

export const HASHES = ['md5', 'sha1', 'sha256', 'sha512'] as const
export type HashName = (typeof HASHES)[number]

const SUBTLE: Record<Exclude<HashName, 'md5'>, string> = {
  sha1: 'SHA-1',
  sha256: 'SHA-256',
  sha512: 'SHA-512'
}

/** Os quatro hashes do texto (em UTF-8), em hex. */
export async function hashes(text: string): Promise<Record<HashName, string>> {
  const bytes = encoder.encode(text)
  const out = { md5: md5(text) } as Record<HashName, string>
  for (const [name, algorithm] of Object.entries(SUBTLE) as [Exclude<HashName, 'md5'>, string][]) {
    out[name] = toHex(new Uint8Array(await crypto.subtle.digest(algorithm, bytes)))
  }
  return out
}

/** Um comando da paleta: "jwt …", "b64 …", "url …", "hex …", "hash …" (e o que ele quer). */
export type ToolCommand =
  | { tool: 'decode'; text: string }
  | { tool: 'encode'; kind: 'base64' | 'url' | 'hex'; text: string }
  | { tool: 'hash'; text: string; only?: HashName }

/** O comando de utilitário que a busca da paleta pede, ou null. */
export function parseToolCommand(query: string): ToolCommand | null {
  // Um JWT colado sozinho já é um pedido para lê-lo.
  if (/^\s*eyJ[\w-]+\.eyJ[\w-]+\.[\w-]*\s*$/.test(query))
    return { tool: 'decode', text: query.trim() }
  const match =
    /^\s*(jwt|b64|base64|url|hex|hash|md5|sha1|sha256|sha512|decod\w*)(-?enc\w*)?\s+([\s\S]+)$/i.exec(
      query
    )
  if (!match) return null
  const [, raw, enc, rest] = match
  const name = raw.toLowerCase()
  const text = rest.trim()
  if (!text) return null
  if (name === 'hash') return { tool: 'hash', text }
  if ((HASHES as readonly string[]).includes(name)) {
    return { tool: 'hash', text, only: name as HashName }
  }
  if (enc && (name === 'b64' || name === 'base64' || name === 'url' || name === 'hex')) {
    return {
      tool: 'encode',
      kind: name === 'b64' ? 'base64' : (name as 'base64' | 'url' | 'hex'),
      text
    }
  }
  return { tool: 'decode', text }
}

/** Codifica no formato pedido. */
export function encodeAs(kind: 'base64' | 'url' | 'hex', text: string): string {
  if (kind === 'base64') return base64Encode(text)
  if (kind === 'url') return urlEncode(text)
  return hexEncode(text)
}
