// O vigia das dependências (Fase 106): uma vez por dia, na hora escolhida (ou no Rodar agora das
// configurações), roda o osv-scanner (ou o `npm audit` e o `pip-audit`) em cada pasta de projeto,
// guarda o que achou e avisa só o que é novo: uma notificação e, por projeto, um cartão em A fazer
// para o Claude corrigir numa cópia (o quadro roda cada cartão numa cópia do Git). Desligado por
// padrão: os programas consultam os bancos de vulnerabilidades (osv.dev, o registro do npm, o PyPI)
// com os nomes e as versões dos pacotes. Nada muda nos projetos: o cartão espera o seu Começar.

import { execFile } from 'child_process'
import { ipcMain } from 'electron'
import type { WebContents } from 'electron'
import { readFileSync, writeFileSync } from 'fs'
import { homedir } from 'os'
import { join } from 'path'
import { activeBoard } from './board'
import { getConfig } from './config'
import {
  advisoryKey,
  depsPrompt,
  depsTitle,
  isDue,
  newAdvisories,
  osvLegacyArgs,
  parseOutput,
  plansFor,
  uniqueAdvisories
} from './deps-scan'
import type { Advisory, DepsPrograms, ScanPlan } from './deps-scan'
import { listProjects } from './desktop'
import type { Notify } from './notify'
import { DATA_DIR } from './paths'
import { findProgram } from './programs'
import { IPC_DEPS } from '../shared/ipc-deps'
import type { DepsProjectReport, DepsReport, DepsState, DepsToolName } from '../shared/ipc-deps'
import { t } from '../shared/i18n'

export const DEPS_FILE = join(DATA_DIR, 'dependencias.json')

/** Quantos projetos uma rodada olha, no máximo. */
export const MAX_PROJECTS = 40
/** Quanto um programa pode levar num projeto (o pip-audit monta um ambiente). */
export const SCAN_TIMEOUT_MS = 180_000
/** De quanto em quanto tempo o vigia confere se está na hora. */
const TICK_MS = 10 * 60_000

export interface ExecResult {
  stdout: string
  /** null: não rodou (não achou o programa, passou do tempo). */
  code: number | null
}

export interface DepsWatchHost {
  programs(): DepsPrograms
  exec(file: string, args: string[], cwd: string): Promise<ExecResult>
  folders(): { name: string; path: string }[]
  /** Põe o cartão em A fazer; false se não deu (o quadro cheio, já há um do vigia nesse projeto). */
  addCard(title: string, prompt: string, folder: string): boolean
  notify(title: string, body: string): void
  enabled(): boolean
  time(): string
  now?(): number
  file?: string
}

interface Stored {
  lastRun: number | null
  /** Os avisos da última rodada, por pasta (para saber o que é novo). */
  known: Record<string, string[]>
  report: DepsReport | null
}

function readStored(file: string): Stored {
  try {
    const raw = JSON.parse(readFileSync(file, 'utf8')) as Partial<Stored>
    const known: Record<string, string[]> = {}
    for (const [folder, keys] of Object.entries(raw.known ?? {})) {
      if (Array.isArray(keys)) known[folder] = keys.filter((key) => typeof key === 'string')
    }
    return {
      lastRun: typeof raw.lastRun === 'number' ? raw.lastRun : null,
      known,
      report: raw.report && typeof raw.report === 'object' ? raw.report : null
    }
  } catch {
    return { lastRun: null, known: {}, report: null }
  }
}

const programPath = (programs: DepsPrograms, tool: DepsToolName): string | null =>
  tool === 'osv-scanner' ? programs.osv : tool === 'npm' ? programs.npm : programs.pipAudit

export const toolsOf = (programs: DepsPrograms): DepsToolName[] =>
  (['osv-scanner', 'npm', 'pip-audit'] as const).filter((tool) => programPath(programs, tool))

export class DepsWatch {
  private stored: Stored
  private running: Promise<DepsReport> | null = null
  private readonly file: string

  constructor(private readonly host: DepsWatchHost) {
    this.file = host.file ?? DEPS_FILE
    this.stored = readStored(this.file)
  }

  state(): DepsState {
    return {
      tools: toolsOf(this.host.programs()),
      running: this.running !== null,
      report: this.stored.report
    }
  }

  /** Confere se está na hora (chamado de 10 em 10 minutos). */
  tick(): void {
    const now = this.host.now?.() ?? Date.now()
    if (!this.host.enabled() || this.running) return
    if (!isDue(now, this.stored.lastRun, this.host.time())) return
    void this.run()
  }

  /** Uma rodada em todos os projetos (a que já roda, se houver). */
  run(): Promise<DepsReport> {
    this.running ??= this.scanAll().finally(() => {
      this.running = null
    })
    return this.running
  }

  /** Roda um plano; null se o programa falhou (não rodou ou a saída não é o JSON esperado). */
  private async scan(plan: ScanPlan, programs: DepsPrograms): Promise<Advisory[] | null> {
    const file = programPath(programs, plan.tool)
    if (!file) return null
    const first = await this.host.exec(file, plan.args, plan.cwd)
    const found = parseOutput(plan.tool, first.stdout)
    if (found || plan.tool !== 'osv-scanner') return found
    // O osv-scanner 1.x não conhece o `scan source`.
    const legacy = await this.host.exec(file, osvLegacyArgs(plan.cwd), plan.cwd)
    return parseOutput(plan.tool, legacy.stdout)
  }

  private async scanAll(): Promise<DepsReport> {
    const programs = this.host.programs()
    const now = this.host.now?.() ?? Date.now()
    const folders = this.host.folders().slice(0, MAX_PROJECTS)
    const projects: DepsProjectReport[] = []
    const known: Record<string, string[]> = {}
    let fresh = 0
    for (const folder of folders) {
      const plans = plansFor(folder.path, programs)
      if (!plans.length) continue
      const found: Advisory[] = []
      const failed: DepsToolName[] = []
      const ran: DepsToolName[] = []
      for (const plan of plans) {
        const result = await this.scan(plan, programs)
        if (result) {
          found.push(...result)
          ran.push(plan.tool)
        } else failed.push(plan.tool)
      }
      const advisories = uniqueAdvisories(found)
      // Um programa que falhou não apaga o que se sabia dele: o que ele achou antes continua visto.
      const before = this.stored.known[folder.path] ?? []
      known[folder.path] = failed.length
        ? [...new Set([...before, ...advisories.map(advisoryKey)])]
        : advisories.map(advisoryKey)
      const novel = newAdvisories(before, advisories)
      let card = false
      if (novel.length) {
        fresh += novel.length
        card = this.host.addCard(
          depsTitle(folder.name, novel.length),
          depsPrompt(novel, ran),
          folder.path
        )
      }
      projects.push({
        name: folder.name,
        folder: folder.path,
        total: advisories.length,
        fresh: novel.length,
        card,
        failed
      })
    }
    const report: DepsReport = { at: now, projects, scanned: folders.length }
    this.stored = { lastRun: now, known, report }
    try {
      writeFileSync(this.file, JSON.stringify(this.stored, null, 2) + '\n', { mode: 0o600 })
    } catch (error) {
      console.warn('dependências: não deu para guardar', error)
    }
    const withNews = projects.filter((project) => project.fresh > 0)
    if (withNews.length) {
      this.host.notify(
        t('Dependências: {n} avisos novos', { n: fresh }),
        withNews
          .map((project) =>
            project.card
              ? t('{name}: {n} (um cartão em A fazer)', { name: project.name, n: project.fresh })
              : t('{name}: {n}', { name: project.name, n: project.fresh })
          )
          .join('\n')
      )
    }
    return report
  }
}

/** Roda um programa, sem shell, com o tempo contado; o código de saída 1 (achou avisos) vale. */
export function execScan(file: string, args: string[], cwd: string): Promise<ExecResult> {
  return new Promise((resolve) => {
    execFile(
      file,
      args,
      { cwd, timeout: SCAN_TIMEOUT_MS, maxBuffer: 32 * 1024 * 1024, windowsHide: true },
      (error, stdout) => {
        const code = error ? (typeof error.code === 'number' ? error.code : null) : 0
        resolve({ stdout: String(stdout ?? ''), code })
      }
    )
  })
}

/** Onde os programas costumam morar, além do PATH (o go install, o pipx, o Homebrew). */
const SCAN_DIRS = [
  join(homedir(), 'go', 'bin'),
  join(homedir(), '.local', 'bin'),
  '/usr/local/bin',
  '/snap/bin',
  '/home/linuxbrew/.linuxbrew/bin'
]

/** As peças de verdade: os programas, as pastas de projeto, o quadro e as notificações. */
export function depsHost(notify: Notify, openBoard: () => void): DepsWatchHost {
  return {
    programs: () => ({
      osv: findProgram('osv-scanner', ['osv-scanner'], SCAN_DIRS),
      npm: findProgram('npm', ['npm'], SCAN_DIRS),
      pipAudit: findProgram('pip-audit', ['pip-audit'], SCAN_DIRS)
    }),
    exec: execScan,
    folders: () =>
      listProjects(getConfig().projectRoots).map(({ nome, caminho }) => ({
        name: nome,
        path: caminho
      })),
    addCard: (title, prompt, folder) => {
      const board = activeBoard()
      if (!board) return false
      // Um cartão do vigia ainda em A fazer nesse projeto: não põe outro (a notificação avisa).
      const waiting = board
        .list()
        .some((card) => card.by === 'deps' && card.folder === folder && card.column === 'todo')
      return !waiting && board.add(title, prompt, folder, { by: 'deps' }).ok
    },
    notify: (title, body) => notify(title, body, openBoard),
    enabled: () => getConfig().depsWatch,
    time: () => getConfig().depsWatchTime
  }
}

export function setupDepsWatch(
  isSender: (sender: WebContents) => boolean,
  host: DepsWatchHost
): DepsWatch {
  const watch = new DepsWatch(host)
  setInterval(() => watch.tick(), TICK_MS).unref()
  // Na abertura, um pouco depois: se o Wisp estava fechado na hora, roda agora.
  setTimeout(() => watch.tick(), 60_000).unref()
  const empty: DepsState = { tools: [], running: false, report: null }
  ipcMain.handle(IPC_DEPS.state, (event) => (isSender(event.sender) ? watch.state() : empty))
  ipcMain.handle(IPC_DEPS.run, async (event) => {
    if (!isSender(event.sender)) return empty
    await watch.run()
    return watch.state()
  })
  return watch
}
