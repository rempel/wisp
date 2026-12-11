// As notas no diff (Fase 110): na aba Mudanças, um clique no número de uma linha do diff deixa uma
// nota para o Claude. As notas se juntam numa mensagem só, que vai para a caixa da conversa (você
// revisa e manda): o arquivo e a linha, o trecho e o que você escreveu.

import { t } from './i18n'

export interface DiffNote {
  id: string
  /** O arquivo, como a aba Mudanças o mostra. */
  path: string
  /** A linha no arquivo de agora (o lado novo do diff). */
  line: number
  /** O texto da linha, para o Claude achar mesmo se o arquivo andar. */
  code: string
  text: string
}

/** Quantas notas ficam esperando, e o tamanho de cada uma. */
export const MAX_NOTES = 30
export const MAX_NOTE = 2000
/** Quanto do trecho da linha vai na mensagem. */
const MAX_CODE = 160

/** O trecho entre crases, sem quebrar o Markdown se ele mesmo tiver crases. */
function inlineCode(code: string): string {
  const clipped = code.trim().length > MAX_CODE ? `${code.trim().slice(0, MAX_CODE)}…` : code.trim()
  if (!clipped) return ''
  const longest = Math.max(0, ...(clipped.match(/`+/g) ?? []).map((run) => run.length))
  const fence = '`'.repeat(longest + 1)
  const pad = clipped.startsWith('`') || clipped.endsWith('`') ? ' ' : ''
  return `${fence}${pad}${clipped}${pad}${fence}`
}

/** A mensagem com as notas, na ordem do arquivo e da linha. Vazia sem notas. */
/**
 * O caminho relativo à pasta da conversa, quando está dentro dela (o resto fica inteiro). A pasta
 * pode vir com o ~ da pasta pessoal (como o painel a mostra): aí vale o resto dela.
 */
function shown(path: string, base: string | null): string {
  const root = base?.replace(/[\\/]+$/, '')
  if (!root) return path
  if (root.startsWith('~/')) {
    const rest = `${root.slice(1)}/`
    const at = path.indexOf(rest)
    return at > 0 ? path.slice(at + rest.length) : path
  }
  return path.startsWith(`${root}/`) || path.startsWith(`${root}\\`)
    ? path.slice(root.length + 1)
    : path
}

export function notesMessage(notes: DiffNote[], base: string | null = null): string {
  const kept = notes
    .filter((note) => note.text.trim())
    .map((note) => ({ ...note, path: shown(note.path, base) }))
  if (!kept.length) return ''
  const sorted = [...kept].sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line)
  const items = sorted.map((note, index) => {
    const code = inlineCode(note.code)
    const head = `${index + 1}. \`${note.path}:${note.line}\`${code ? ` — ${code}` : ''}`
    const body = note.text
      .trim()
      .slice(0, MAX_NOTE)
      .split('\n')
      .map((line) => `   ${line}`)
      .join('\n')
    return `${head}\n${body}`
  })
  return [
    kept.length === 1
      ? t('Revisei as mudanças e deixei uma nota. Ajuste o código nessa linha:')
      : t('Revisei as mudanças e deixei {count} notas. Ajuste o código em cada linha:', {
          count: kept.length
        }),
    '',
    ...items
  ].join('\n')
}
