// O vigia das dependências (Fase 106), a parte pura: o que rodar em cada projeto (o osv-scanner,
// que lê todos os arquivos de travamento de uma vez; sem ele, o `npm audit` e o `pip-audit`), a
// leitura do JSON de cada um num aviso só, o que é novo e o pedido do cartão. O texto do aviso
// (o resumo do banco de vulnerabilidades) não entra no pedido: só o pacote, a versão, o id e a
// versão que corrige, que o Claude confere por conta dele.

import { existsSync } from 'fs'
import { join } from 'path'
import type { DepsToolName } from '../shared/ipc-deps'
import { t } from '../shared/i18n'

export type DepsTool = DepsToolName
export type Severity = 'critical' | 'high' | 'moderate' | 'low'

export interface Advisory {
  /** O id principal (GHSA, PYSEC, CVE...). */
  id: string
  pkg: string
  /** A versão instalada (o npm audit só dá a faixa). */
  version: string
  ecosystem: string
  severity: Severity | null
  /** A versão que corrige, quando se sabe. */
  fixed: string | null
}

/** O que rodar numa pasta: o programa, os argumentos e onde. */
export interface ScanPlan {
  tool: DepsTool
  args: string[]
  cwd: string
}

/** Os programas achados nesta máquina (o caminho, ou null). */
export interface DepsPrograms {
  osv: string | null
  npm: string | null
  pipAudit: string | null
}

const NPM_LOCKS = ['package-lock.json', 'npm-shrinkwrap.json']
const PIP_FILES = ['requirements.txt']

/** O que rodar no projeto: o osv-scanner, se houver; senão, um para cada arquivo que ele tem. */
export function plansFor(dir: string, programs: DepsPrograms, exists = existsSync): ScanPlan[] {
  if (programs.osv) {
    return [
      { tool: 'osv-scanner', args: ['scan', 'source', '--format', 'json', '-r', dir], cwd: dir }
    ]
  }
  const plans: ScanPlan[] = []
  if (programs.npm && NPM_LOCKS.some((file) => exists(join(dir, file)))) {
    plans.push({ tool: 'npm', args: ['audit', '--json'], cwd: dir })
  }
  const requirements = PIP_FILES.find((file) => exists(join(dir, file)))
  if (programs.pipAudit && requirements) {
    plans.push({
      tool: 'pip-audit',
      args: ['-r', requirements, '-f', 'json', '--progress-spinner', 'off'],
      cwd: dir
    })
  }
  return plans
}

/** O osv-scanner 1.x não tem o `scan source`: os mesmos argumentos, do jeito antigo. */
export const osvLegacyArgs = (dir: string): string[] => ['--format', 'json', '-r', dir]

type Json = Record<string, unknown>
const obj = (value: unknown): Json =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Json) : {}
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const str = (value: unknown): string => (typeof value === 'string' ? value.slice(0, 200) : '')

const SEVERITIES: Severity[] = ['critical', 'high', 'moderate', 'low']

/** A gravidade em palavra ("HIGH", "moderate", "medium") ou a nota do CVSS ("7.5"). */
export function severityOf(value: unknown): Severity | null {
  const text = str(value).toLowerCase()
  if (!text) return null
  if (text === 'medium') return 'moderate'
  if ((SEVERITIES as string[]).includes(text)) return text as Severity
  const score = Number(text)
  if (!Number.isFinite(score) || score <= 0) return null
  return score >= 9 ? 'critical' : score >= 7 ? 'high' : score >= 4 ? 'moderate' : 'low'
}

/** A versão que corrige, nas faixas do formato OSV, para o pacote dado. */
function osvFixed(vuln: Json, pkg: string): string | null {
  for (const affected of list(vuln.affected)) {
    const name = str(obj(obj(affected).package).name)
    if (name && name !== pkg) continue
    for (const range of list(obj(affected).ranges)) {
      for (const event of list(obj(range).events)) {
        const fixed = str(obj(event).fixed)
        if (fixed) return fixed
      }
    }
  }
  return null
}

/** O JSON do osv-scanner (`--format json`): um aviso por grupo de ids do mesmo problema. */
export function parseOsv(raw: unknown): Advisory[] {
  const out: Advisory[] = []
  for (const result of list(obj(raw).results)) {
    for (const entry of list(obj(result).packages)) {
      const info = obj(obj(entry).package)
      const pkg = str(info.name)
      if (!pkg) continue
      const groups = list(obj(entry).groups).map((group) => ({
        ids: list(obj(group).ids).map(str).filter(Boolean),
        max: obj(group).max_severity
      }))
      const seen = new Set<string>()
      for (const item of list(obj(entry).vulnerabilities)) {
        const vuln = obj(item)
        const id = str(vuln.id)
        if (!id || seen.has(id)) continue
        const group = groups.find((g) => g.ids.includes(id))
        const aliases = [...(group?.ids ?? []), ...list(vuln.aliases).map(str)].filter(Boolean)
        for (const alias of aliases) seen.add(alias)
        seen.add(id)
        out.push({
          id,
          pkg,
          version: str(info.version),
          ecosystem: str(info.ecosystem) || '?',
          severity: severityOf(obj(vuln.database_specific).severity) ?? severityOf(group?.max),
          fixed: osvFixed(vuln, pkg)
        })
      }
    }
  }
  return out
}

/** O JSON do `npm audit --json` (o formato 2, do npm 7 em diante). */
export function parseNpmAudit(raw: unknown): Advisory[] {
  const out: Advisory[] = []
  for (const [name, value] of Object.entries(obj(obj(raw).vulnerabilities))) {
    const vuln = obj(value)
    const fix = obj(vuln.fixAvailable)
    const fixed = str(fix.name) === name ? str(fix.version) || null : null
    // Só os avisos do próprio pacote: um "via" em texto é a dependência que o arrasta.
    for (const via of list(vuln.via)) {
      const advisory = obj(via)
      if (!Object.keys(advisory).length) continue
      const url = str(advisory.url)
      const ghsa = /GHSA(-[\w]{4}){3}/i.exec(url)?.[0]
      const id =
        ghsa ?? (advisory.source !== undefined ? `npm-${str(String(advisory.source))}` : '')
      if (!id) continue
      out.push({
        id,
        pkg: str(advisory.name) || name,
        version: str(advisory.range) || str(vuln.range),
        ecosystem: 'npm',
        severity: severityOf(advisory.severity) ?? severityOf(vuln.severity),
        fixed
      })
    }
  }
  return out
}

/** O JSON do `pip-audit -f json` (o atual, com `dependencies`, ou a lista dos antigos). */
export function parsePipAudit(raw: unknown): Advisory[] {
  const deps = Array.isArray(raw) ? raw : list(obj(raw).dependencies)
  const out: Advisory[] = []
  for (const dep of deps) {
    const pkg = str(obj(dep).name)
    if (!pkg) continue
    for (const item of list(obj(dep).vulns)) {
      const vuln = obj(item)
      const id = str(vuln.id)
      if (!id) continue
      out.push({
        id,
        pkg,
        version: str(obj(dep).version),
        ecosystem: 'PyPI',
        severity: null,
        fixed: str(list(vuln.fix_versions)[0]) || null
      })
    }
  }
  return out
}

/** Lê a saída de um dos programas; null se não for o JSON esperado. */
export function parseOutput(tool: DepsTool, stdout: string): Advisory[] | null {
  let raw: unknown
  try {
    raw = JSON.parse(stdout)
  } catch {
    return null
  }
  if (tool === 'osv-scanner') return 'results' in obj(raw) ? parseOsv(raw) : null
  if (tool === 'npm') return 'vulnerabilities' in obj(raw) ? parseNpmAudit(raw) : null
  return Array.isArray(raw) || 'dependencies' in obj(raw) ? parsePipAudit(raw) : null
}

/** O que identifica um aviso entre uma rodada e outra. */
export const advisoryKey = (advisory: Advisory): string =>
  `${advisory.ecosystem}:${advisory.pkg}:${advisory.id}`

/** Sem repetir o mesmo aviso (dois arquivos de travamento com o mesmo pacote). */
export function uniqueAdvisories(advisories: Advisory[]): Advisory[] {
  const seen = new Set<string>()
  return advisories.filter((advisory) => {
    const key = advisoryKey(advisory)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** Os avisos que não estavam na rodada anterior. */
export const newAdvisories = (known: readonly string[], found: Advisory[]): Advisory[] => {
  const before = new Set(known)
  return found.filter((advisory) => !before.has(advisoryKey(advisory)))
}

const rank = (severity: Severity | null): number =>
  severity ? SEVERITIES.indexOf(severity) : SEVERITIES.length

/** Os mais graves primeiro. */
export const bySeverity = (advisories: Advisory[]): Advisory[] =>
  [...advisories].sort((a, b) => rank(a.severity) - rank(b.severity) || a.pkg.localeCompare(b.pkg))

/** Quantos avisos o pedido do cartão lista (o resto, o Claude acha rodando o mesmo programa). */
export const MAX_IN_PROMPT = 30

export const depsTitle = (project: string, count: number): string =>
  count === 1
    ? t('Corrigir 1 dependência vulnerável em {project}', { project })
    : t('Corrigir {n} dependências vulneráveis em {project}', { n: count, project })

/** Uma linha do aviso: pacote@versão, o id, a gravidade e a versão que corrige. */
export function advisoryLine(advisory: Advisory): string {
  const parts = [`${advisory.pkg}${advisory.version ? `@${advisory.version}` : ''}`, advisory.id]
  if (advisory.severity) parts.push(advisory.severity)
  parts.push(
    advisory.fixed
      ? t('corrige em {version}', { version: advisory.fixed })
      : t('sem versão que corrige')
  )
  return `- ${parts.join(' · ')} (${advisory.ecosystem})`
}

/** O pedido do cartão: corrigir os avisos novos, na cópia, com os testes, sem push. */
export function depsPrompt(advisories: Advisory[], tools: DepsTool[]): string {
  const sorted = bySeverity(advisories)
  const shown = sorted.slice(0, MAX_IN_PROMPT).map(advisoryLine)
  const more = sorted.length - shown.length
  return [
    t('O vigia das dependências do Wisp ({tools}) achou avisos novos neste projeto:', {
      tools: tools.join(', ')
    }),
    '',
    ...shown,
    ...(more > 0 ? [t('- e mais {n}.', { n: more })] : []),
    '',
    t(
      'Confira cada um rodando o mesmo programa, atualize só o necessário (a menor versão que corrige; uma versão maior que quebra a API, só com o motivo), rode os testes do projeto e faça commit nesta cópia. Não faça push. No fim, diga o que foi atualizado, o que ficou de fora e por quê.'
    )
  ].join('\n')
}

/** A hora do dia em minutos ("09:30" → 570); null se não for HH:MM. */
export function minutesOf(time: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time)
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

/** Se a rodada do dia está na hora: passou do horário de hoje e ainda não rodou depois dele. */
export function isDue(now: number, lastRun: number | null, time: string): boolean {
  const minutes = minutesOf(time)
  if (minutes === null) return false
  const slot = new Date(now)
  slot.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return now >= slot.getTime() && (lastRun === null || lastRun < slot.getTime())
}
