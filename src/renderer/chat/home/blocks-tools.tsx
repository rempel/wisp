// O bloco Utilitários do Início (Fase 105): cole um texto e veja tudo o que ele pode ser,
// decodificado (JWT, base64, URL, hex), codificado e os hashes, cada um com o botão de copiar.
// Tudo na máquina; nada vai para fora.
import { useEffect, useMemo, useState } from 'react'
import type { JSX } from 'react'
import { HASHES, decodeAll, encodeAs, hashes } from '../../../shared/decoders'
import type { DecodedKind, HashName } from '../../../shared/decoders'
import { BoltIcon, CheckIcon, CopyIcon } from '../icons'
import { BlockHead, Empty } from './ui'
import { t } from '../../../shared/i18n'

const DECODED: Record<DecodedKind, string> = {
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

interface Row {
  id: string
  label: string
  value: string
  note?: string
}

function ToolRow({ row }: { row: Row }): JSX.Element {
  const [copied, setCopied] = useState(false)
  const copy = (): void => {
    void navigator.clipboard.writeText(row.value).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <li className="tools-row" data-row={row.id}>
      <span className="tools-label">{row.label}</span>
      <span className="tools-value" title={row.value}>
        <span className="tools-text">{row.value}</span>
        {row.note && <small className="muted">{row.note}</small>}
      </span>
      <button
        type="button"
        className="icon-button small"
        aria-label={t('Copiar {what}', { what: row.label })}
        onClick={copy}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
    </li>
  )
}

export function ToolsBlock(): JSX.Element {
  const [text, setText] = useState('')
  const [hashed, setHashed] = useState<{ text: string; values: Record<HashName, string> } | null>(
    null
  )
  useEffect(() => {
    if (!text) return
    let alive = true
    void hashes(text).then((values) => alive && setHashed({ text, values }))
    return () => {
      alive = false
    }
  }, [text])

  const rows = useMemo((): Row[] => {
    if (!text.trim()) return []
    const decoded = decodeAll(text).map((entry) => ({
      id: `dec-${entry.kind}`,
      label: t('{kind} decodificado', { kind: DECODED[entry.kind] }),
      value: entry.output,
      note: entry.note
    }))
    const encoded = (['base64', 'url', 'hex'] as const).map((kind) => ({
      id: `enc-${kind}`,
      label: t('Em {kind}', { kind: DECODED[kind] }),
      value: encodeAs(kind, text)
    }))
    const hashRows =
      hashed && hashed.text === text
        ? HASHES.map((name) => ({
            id: `hash-${name}`,
            label: HASH_LABEL[name],
            value: hashed.values[name]
          }))
        : []
    return [...decoded, ...encoded, ...hashRows]
  }, [text, hashed])

  return (
    <>
      <BlockHead icon={<BoltIcon />} title={t('Utilitários')}>
        {text && (
          <button type="button" className="link" onClick={() => setText('')}>
            {t('Limpar')}
          </button>
        )}
      </BlockHead>
      <textarea
        className="tools-input"
        aria-label={t('Texto para decodificar, codificar ou gerar os hashes')}
        placeholder={t('Cole um JWT, um base64, uma URL, um hex ou qualquer texto…')}
        spellCheck={false}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {rows.length ? (
        <ul className="tools-rows">
          {rows.map((row) => (
            <ToolRow key={row.id} row={row} />
          ))}
        </ul>
      ) : (
        <Empty>{t('Tudo aqui fica na máquina: nada vai para fora.')}</Empty>
      )}
    </>
  )
}
