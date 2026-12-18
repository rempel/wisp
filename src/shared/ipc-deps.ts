// O vigia das dependências (Fase 106): os canais e os tipos da seção das configurações.

export const IPC_DEPS = {
  /** chat → main (invoke): o estado (ligado, a hora, os programas achados, a última rodada). */
  state: 'deps:state',
  /** chat → main (invoke): roda agora, em todos os projetos. */
  run: 'deps:run'
} as const

export type DepsToolName = 'osv-scanner' | 'npm' | 'pip-audit'

/** O que a rodada achou num projeto. */
export interface DepsProjectReport {
  name: string
  folder: string
  /** Os avisos de agora. */
  total: number
  /** Os que não estavam na rodada anterior. */
  fresh: number
  /** Virou um cartão em A fazer. */
  card: boolean
  /** Um programa que falhou (o nome), se algum. */
  failed: DepsToolName[]
}

export interface DepsReport {
  at: number
  /** Só os projetos com algum programa que se aplica. */
  projects: DepsProjectReport[]
  /** Quantos projetos foram olhados. */
  scanned: number
}

export interface DepsState {
  /** Os programas achados nesta máquina. */
  tools: DepsToolName[]
  running: boolean
  report: DepsReport | null
}

export interface DepsApi {
  state(): Promise<DepsState>
  run(): Promise<DepsState>
}
