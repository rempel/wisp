// O Início (Fase 89): o que a tela com o seu dia mostra, juntado aqui num pedido só: a agenda de
// hoje, os próximos lembretes e tarefas (as suas e o batimento), o GitHub, o último batimento e as
// anotações recentes da memória. As conversas recentes e o uso do plano a página já tem.
// O painel de controle (Fases 94 a 97) pede o resto bloco a bloco: a agenda de um período, a
// atividade por dia, o que o Wisp fez hoje, as suas tarefas e hábitos, o foco, a música e o clima.

import { app } from 'electron'
import type { WebContents } from 'electron'
import { readFileSync } from 'fs'
import { z } from 'zod'
import type { ActivityLog } from './activity'
import type { Agenda } from './agenda'
import { getConfig, notifyConfigChange, updateConfig } from './config'
import type { FocusMode } from './focus'
import { heartbeatTasks } from './heartbeat'
import { Habits, Todos } from './home-store'
import { arg, handle } from './ipc-handle'
import type { From } from './ipc-handle'
import { setupPentest } from './pentest'
import type { MediaPlayers } from './media'
import { MEMORY_DIR, personalMemory } from './personal-memory'
import type { Reminder } from './reminders'
import { Weather } from './weather'
import { IPC, IPC_HOME } from '../shared/ipc'
import type {
  ActivityDay,
  FeedLine,
  FocusState,
  HabitChange,
  HomeEvent,
  HomeSnapshot,
  IslandMusicAction,
  TodoChange
} from '../shared/ipc'
import { dateLocale, t } from '../shared/i18n'
import { describeSchedule, nextRun } from '../shared/prompts'

const GITHUB_WAIT_MS = 4000

export interface HomeDeps {
  isSender(sender: WebContents): boolean
  agenda(): Agenda | null
  reminders(): Reminder[]
  /** Os seus PRs em texto (null: o GitHub está desligado). */
  github(): Promise<string> | null
  now?(): number
  /** O registro de atividade (Fase 13, para a semana do Wisp) e os players de música. */
  live?: () => { activity: ActivityLog | null; media: MediaPlayers | null }
  /** O modo foco (Fase 45), no bloco Foco. */
  focus?: FocusMode
  /** A notificação do sistema (os avisos do pentester, Fase 100). */
  notify?: (title: string, body: string) => void
}

let weatherStore: Weather | null = null
/** O clima: um só, para o bloco e a ferramenta weather do Claude dividirem a meia hora (Fase 108). */
export function weatherService(): Weather {
  weatherStore ??= new Weather(() => getConfig().weather)
  return weatherStore
}

let todosStore: Todos | null = null
/** As suas tarefas: uma lista só no app (o bloco e as ferramentas todo_* mexem nela). */
export function todos(): Todos {
  todosStore ??= new Todos()
  return todosStore
}

const DAY_MS = 24 * 60 * 60_000
/** A agenda de um período: no máximo seis semanas (o calendário do mês, com as pontas). */
const MAX_RANGE_MS = 43 * DAY_MS

/** O começo do dia (0h, no fuso local). */
const dayStart = (at: number): number => {
  const date = new Date(at)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

/** As contagens por dia dos últimos `days` dias (até 63, o que o registro guarda). */
export function activityDays(log: ActivityLog | null, days: number, now: number): ActivityDay[] {
  const count = Math.max(1, Math.min(63, Math.round(days)))
  const today = dayStart(now)
  const out: ActivityDay[] = []
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    out.push({ day: date.getTime(), conversations: 0, turns: 0, edits: 0, reminders: 0 })
  }
  for (const entry of log?.entries(out[0].day, Infinity) ?? []) {
    const slot = out.find((item) => item.day === dayStart(entry.t))
    if (!slot) continue
    if (entry.k === 'conversa') slot.conversations++
    if (entry.k === 'turno') slot.turns++
    if (entry.k === 'edicao') slot.edits++
    if (entry.k === 'lembrete') slot.reminders++
  }
  return out
}

/** As linhas do diário de hoje ("- 14:30 texto"), o que o Wisp fez. */
export function feedLines(text: string): FeedLine[] {
  return text
    .split('\n')
    .map((line) => /^- (\d{2}:\d{2}) (.+)$/.exec(line.trim()))
    .filter((match): match is RegExpExecArray => !!match)
    .map((match) => ({ time: match[1], text: match[2].slice(0, 300) }))
}

function focusState(focus: FocusMode | undefined): FocusState {
  return {
    endsAt: focus?.endsAt() ?? null,
    minutes: focus?.length() ?? 0,
    doneToday: focus?.doneToday() ?? 0
  }
}

/** As linhas do diário de hoje que falam do batimento, a última delas. */
function lastHeartbeat(): string | null {
  try {
    const text = readFileSync(personalMemory().path('diario'), 'utf8')
    const lines = text
      .split('\n')
      .filter((line) => /^- \d{2}:\d{2} .*(Batimento|Heartbeat)/.test(line))
    return lines.length ? lines[lines.length - 1].replace(/^- /, '') : null
  } catch {
    return null
  }
}

export async function homeSnapshot(deps: HomeDeps): Promise<HomeSnapshot> {
  const now = deps.now?.() ?? Date.now()
  const day = new Date(now)
  const endOfDay = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1).getTime()
  const config = getConfig()

  const agenda = deps.agenda()
  const events = agenda?.enabled
    ? (await agenda.between(now - 60 * 60_000, endOfDay).catch(() => [])).map((item) => ({
        title: item.title,
        start: item.start,
        end: item.end,
        location: item.location,
        allDay: item.allDay
      }))
    : null

  const after = new Date(now)
  const tasks = [...config.scheduledTasks, ...heartbeatTasks(config, MEMORY_DIR)]
    .map((task) => ({ task, at: nextRun(task, after)?.getTime() ?? null }))
    .filter((item): item is { task: (typeof item)['task']; at: number } => item.at !== null)
    .sort((a, b) => a.at - b.at)
    .slice(0, 5)
    .map(({ task, at }) => ({ id: task.id, name: task.name, at, schedule: describeSchedule(task) }))

  const reminders = deps
    .reminders()
    .filter((item) => item.at >= now)
    .slice(0, 5)
    .map((item) => ({ text: item.text, at: item.at }))

  let github: string | null = null
  const pending = deps.github()
  if (pending) {
    github = await Promise.race([
      pending.catch(() => null),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), GITHUB_WAIT_MS))
    ])
  }

  return {
    events,
    tasks,
    reminders,
    github,
    heartbeat: config.heartbeat ? lastHeartbeat() : null,
    notes: personalMemory()
      .notes()
      .filter((note) => !note.undone && note.action === 'save')
      .slice(0, 4)
      .map((note) => ({ text: note.text, at: note.at }))
  }
}

const INVALID = { error: 'pedido inválido' }
/** Uma mudança na lista (de tarefas, de hábitos, na música): a loja confere o resto. */
const CHANGE = z.object({}).loose()
const FOCUS = z
  .object({ kind: z.unknown(), minutes: z.number().optional().catch(undefined) })
  .nullable()
  .catch(null)

export function setupHomeIpc(deps: HomeDeps): void {
  // A página do painel que pediu por último: é ela que fica sabendo das mudanças.
  let page: WebContents | null = null
  const ok: From = (event) => {
    const yes = deps.isSender(event.sender)
    if (yes) page = event.sender
    return yes
  }
  const now = (): number => deps.now?.() ?? Date.now()
  const send = (channel: string, value: unknown): void => {
    if (page && !page.isDestroyed()) page.send(channel, value)
  }
  // O pentester (Fases 98 a 103) é aberto junto: a tela dele é a irmã do Início.
  const stopPentest = setupPentest({
    isSender: deps.isSender,
    notify: (title, body) => deps.notify?.(title, body)
  })
  app.on('before-quit', stopPentest)
  const habits = new Habits()
  const weather = weatherService()
  todos().onChange((list) => send(IPC_HOME.todosChanged, list))
  deps.focus?.subscribe(() => send(IPC_HOME.focusChanged, focusState(deps.focus)))

  handle(IPC.homeSnapshot, ok, [], null, (): Promise<HomeSnapshot | null> => homeSnapshot(deps))
  handle(
    IPC_HOME.agenda,
    ok,
    [arg.any, arg.any],
    null,
    async (from, to): Promise<HomeEvent[] | null> => {
      const agenda = deps.agenda()
      if (!agenda?.enabled) return null
      if (typeof from !== 'number' || typeof to !== 'number' || to <= from) return []
      const items = await agenda.between(from, Math.min(to, from + MAX_RANGE_MS)).catch(() => [])
      return items.map((item) => ({
        title: item.title,
        start: item.start,
        end: item.end,
        location: item.location,
        allDay: item.allDay
      }))
    }
  )
  handle(IPC_HOME.activity, ok, [z.number()], [], (days) =>
    activityDays(deps.live?.().activity ?? null, days, now())
  )
  handle(IPC_HOME.feed, ok, [], [], () => {
    try {
      return feedLines(readFileSync(personalMemory().path('diario'), 'utf8'))
    } catch {
      return []
    }
  })
  handle(IPC_HOME.note, ok, [arg.text], INVALID, (text) => {
    const result = personalMemory().save('memoria', text, { title: t('Início') })
    return result.ok ? { ok: true } : { error: result.error }
  })
  handle(IPC_HOME.todos, ok, [], [], () => todos().list())
  handle(
    IPC_HOME.todoChange,
    ok,
    [CHANGE],
    () => todos().list(),
    (change) => {
      todos().change(change as TodoChange)
      return todos().list()
    }
  )
  handle(IPC_HOME.habits, ok, [], [], () => habits.list())
  handle(
    IPC_HOME.habitChange,
    ok,
    [CHANGE],
    () => habits.list(),
    (change) => habits.change(change as HabitChange)
  )
  handle(IPC_HOME.focus, ok, [], focusState(undefined), () => focusState(deps.focus))
  handle(
    IPC_HOME.focusAction,
    ok,
    [FOCUS],
    () => focusState(deps.focus),
    (action) => {
      if (deps.focus && action?.kind === 'stop') deps.focus.stop()
      if (deps.focus && action?.kind === 'start' && action.minutes !== undefined) {
        deps.focus.start(Math.max(1, Math.min(180, Math.round(action.minutes))))
      }
      return focusState(deps.focus)
    }
  )
  handle(
    IPC_HOME.music,
    ok,
    [],
    null,
    async () =>
      (await deps
        .live?.()
        .media?.nowPlaying()
        .catch(() => null)) ?? null
  )
  handle(IPC_HOME.musicAction, ok, [CHANGE], undefined, async (action) => {
    await deps
      .live?.()
      .media?.musicAction(action as IslandMusicAction)
      .catch(() => undefined)
  })
  handle(IPC_HOME.weather, ok, [], { state: 'error', message: '' }, () => weather.get())
  handle(IPC_HOME.weatherPlace, ok, [arg.text], INVALID, async (name) => {
    if (!name.trim()) {
      updateConfig({ weather: null })
      notifyConfigChange()
      return { ok: true, place: '' }
    }
    const found = await weather.find(name, dateLocale().slice(0, 2))
    if ('error' in found) return found
    updateConfig({ weather: found })
    notifyConfigChange()
    return { ok: true, place: found.place }
  })
}
