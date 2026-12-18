// Os utilitários na paleta (Fase 105): "jwt <token>", "b64 <texto>", "url <texto>", "hex <texto>"
// e "hash <texto>" (ou só colar um JWT) mostram o resultado como itens; o Enter copia. Os
// "-enc" (b64enc, urlenc, hexenc) codificam. Tudo na máquina.
import { useEffect, useMemo, useState } from 'react'
import { HASHES, decodeAll, encodeAs, hashes, parseToolCommand } from '../../shared/decoders'
import type { DecodedKind, HashName } from '../../shared/decoders'
import { t } from '../../shared/i18n'
import type { PaletteItem } from './palette'

const KIND_LABEL: Record<DecodedKind, string> = {
  jwt: 'JWT',
  base64: 'Base64',
  url: 'URL',
  hex: 'Hex'
}

const HASH_LABEL: Record<HashName, string> = {
  md5: 'MD5',
  sha1: 'SHA-1',
  sha256: 'SHA-256',
  sha512: 'SHA-512'
}

/** Quanto do resultado o título mostra (o resto vai na cópia). */
const TITLE_MAX = 160

const oneLine = (text: string): string => {
  const flat = text.replace(/\s+/g, ' ').trim()
  return flat.length > TITLE_MAX ? `${flat.slice(0, TITLE_MAX)}…` : flat
}

const copy = (text: string): void => void navigator.clipboard.writeText(text)

/** Os itens de utilitário para a busca da paleta (vazio quando ela não pede um). */
export function useToolItems(query: string): PaletteItem[] {
  const command = useMemo(() => parseToolCommand(query), [query])
  const [hashed, setHashed] = useState<{ text: string; values: Record<HashName, string> } | null>(
    null
  )
  const hashText = command?.tool === 'hash' ? command.text : null
  useEffect(() => {
    if (hashText === null) return
    let alive = true
    void hashes(hashText).then((values) => alive && setHashed({ text: hashText, values }))
    return () => {
      alive = false
    }
  }, [hashText])

  return useMemo(() => {
    if (!command) return []
    const item = (id: string, title: string, detail: string, value: string): PaletteItem => ({
      id: `tool-${id}`,
      group: 'tool',
      title: oneLine(value) || title,
      detail: `${title} · ${detail}`,
      run: () => copy(value)
    })
    const copyHint = t('Enter copia')
    if (command.tool === 'encode') {
      const value = encodeAs(command.kind, command.text)
      return [
        item(
          `enc-${command.kind}`,
          t('{kind} codificado', { kind: KIND_LABEL[command.kind] }),
          copyHint,
          value
        )
      ]
    }
    if (command.tool === 'hash') {
      if (!hashed || hashed.text !== command.text) return []
      const names = command.only ? [command.only] : [...HASHES]
      return names.map((name) =>
        item(`hash-${name}`, HASH_LABEL[name], copyHint, hashed.values[name])
      )
    }
    // Nada decodificado: a busca segue como sempre (pode ser só uma conversa sobre "url").
    return decodeAll(command.text).map((entry) =>
      item(
        `dec-${entry.kind}`,
        t('{kind} decodificado', { kind: KIND_LABEL[entry.kind] }),
        [entry.note, copyHint].filter(Boolean).join(' · '),
        entry.output
      )
    )
  }, [command, hashed])
}
