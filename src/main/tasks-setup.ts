// As tarefas (Fase 26 e 44): cada uma roda o prompt dela numa aba nova, no modo Pedir, e o card
// dela espera você (ou vai para o celular e para a notificação, como qualquer card). Pelo
// horário (o agendador), ou, desde a Fase 44, por um evento: uma revisão num PR seu, um CI que
// falhou, um arquivo novo numa pasta ou a tela desbloqueada. O {evento} do prompt diz o que
// aconteceu.

import { readdirSync, watch } from 'fs'
import type { FSWatcher } from 'fs'
import { homedir } from 'os'
import { join } from 'path'
import type { Chat } from './chat'
import { activeBoard } from './board'
import { promptValues } from './chat-library'
import { decider } from './decide'
import { gateHeartbeat } from './heartbeat-jev'
import { gateResult, gatesResult, quietDeliveries } from './task-result-jev'
import { gateTaskModel, routesTask } from './task-model-jev'
import type { RoutedModel } from './task-model-jev'
import { todos } from './home-ipc'
import type { Reminder } from './reminders'
import { runsInCopy, runTaskInCopy, watchTaskCards } from './tasks-copy'
import { getConfig, notifyConfigChange, onConfigChange, updateConfig } from './config'
import { deliver, lastReply, resultLine } from './delivery'
import { islandMessage, reactMascot } from './mascot'
import { memoryAccess, MEMORY_DIR, personalMemory } from './personal-memory'
import {
  checklist,
  heartbeatPrompt,
  heartbeatTasks,
  isHeartbeat,
  isQuiet,
  saysNothing
} from './heartbeat'
import type { Conversation } from './conversation'
import { describeAlert } from './github'
import type { GithubAlert } from './github'
import type { GithubAlerts } from './github-alerts'
import type { AlertVerdict } from './github-jev'
import type { Notify } from './notify'
import { DATA_DIR } from './paths'
import { TaskScheduler } from './scheduler'
import type { BoardCard, TaskResult } from '../shared/ipc'
import { expandPrompt } from '../shared/prompts'
import type { ScheduledTask, TaskDelivery, TaskTrigger } from '../shared/prompts'
import { dateLocale, t } from '../shared/i18n'

/** Uma tarefa por evento não roda de novo antes disso (um PR com dez comentários não abre dez abas). */
export const TRIGGER_COOLDOWN_MS = 5 * 60_000
/** Os arquivos novos de uma pasta que chegam juntos (um download, uma cópia) viram uma rodada só. */
const FOLDER_SETTLE_MS = 3000
/** Quantos arquivos o {evento} lista. */
const MAX_FILES_LISTED = 20

/** As tarefas de um gatilho que valem agora (ligadas, com o gatilho). */
export function tasksFor(tasks: ScheduledTask[], trigger: TaskTrigger): ScheduledTask[] {
  return tasks.filter((task) => task.enabled && (task.trigger ?? 'time') === trigger)
}

export interface TriggerDeps {
  tasks(): ScheduledTask[]
  run(task: ScheduledTask, event: string): void
  now?(): number
  /** Os nomes numa pasta (os testes trocam). */
  list?(dir: string): string[]
  watch?(dir: string, onChange: () => void): { close(): void }
}

/** Os gatilhos por evento, com o intervalo mínimo de cada tarefa e as pastas acompanhadas. */
export class TaskTriggers {
  private readonly last = new Map<string, number>()
  private readonly watchers = new Map<string, { close(): void; known: Set<string> }>()
  private readonly pending = new Map<string, { files: Set<string>; timer: NodeJS.Timeout }>()

  constructor(private readonly deps: TriggerDeps) {}

  private now(): number {
    return this.deps.now?.() ?? Date.now()
  }

  /** Um evento aconteceu: roda cada tarefa dele (que não rodou há pouco). */
  fire(trigger: TaskTrigger, event: string, only?: (task: ScheduledTask) => boolean): number {
    let ran = 0
    for (const task of tasksFor(this.deps.tasks(), trigger)) {
      if (only && !only(task)) continue
      const last = this.last.get(task.id)
      if (last !== undefined && this.now() - last < TRIGGER_COOLDOWN_MS) continue
      this.last.set(task.id, this.now())
      this.deps.run(task, event)
      ran++
    }
    return ran
  }

  /** As pastas das tarefas de arquivo novo: liga as que entraram e desliga as que saíram. */
  refreshFolders(): void {
    const wanted = new Map<string, ScheduledTask[]>()
    for (const task of tasksFor(this.deps.tasks(), 'new-file')) {
      if (!task.watch) continue
      const dir = task.watch.replace(/^~(?=\/|\\|$)/, homedir())
      wanted.set(dir, [...(wanted.get(dir) ?? []), task])
    }
    for (const [dir, watcher] of this.watchers) {
      if (wanted.has(dir)) continue
      watcher.close()
      this.watchers.delete(dir)
    }
    const list = this.deps.list ?? ((dir: string) => readdirSync(dir))
    for (const dir of wanted.keys()) {
      if (this.watchers.has(dir)) continue
      let known: Set<string>
      try {
        // O que já estava lá não conta como novo.
        known = new Set(list(dir))
      } catch {
        continue
      }
      const onChange = (): void => this.scan(dir)
      try {
        const handle = (this.deps.watch ?? defaultWatch)(dir, onChange)
        this.watchers.set(dir, { close: () => handle.close(), known })
      } catch {
        // A pasta sumiu ou não dá para acompanhar: a tarefa fica sem rodar.
      }
    }
  }

  /** Confere a pasta: os nomes que apareceram esperam um pouco (chegam juntos) e rodam. */
  scan(dir: string): void {
    const watcher = this.watchers.get(dir)
    if (!watcher) return
    let names: string[]
    try {
      names = (this.deps.list ?? ((path: string) => readdirSync(path)))(dir)
    } catch {
      return
    }
    const fresh = names.filter((name) => !watcher.known.has(name) && !name.startsWith('.'))
    // Um arquivo baixando (.part, .crdownload) ainda não chegou.
    const arrived = fresh.filter((name) => !/\.(part|crdownload|download|tmp)$/i.test(name))
    for (const name of names) watcher.known.add(name)
    // O arquivo temporário que vira o de verdade aparece de novo, com o nome final.
    for (const name of fresh) if (!arrived.includes(name)) watcher.known.delete(name)
    if (!arrived.length) return
    const batch = this.pending.get(dir)
    if (batch) {
      for (const name of arrived) batch.files.add(name)
      return
    }
    const files = new Set(arrived)
    const timer = setTimeout(() => {
      this.pending.delete(dir)
      const listed = [...files].slice(0, MAX_FILES_LISTED).map((name) => join(dir, name))
      const event =
        files.size === 1
          ? t('Um arquivo novo em {dir}: {file}', { dir, file: listed[0] })
          : t('{count} arquivos novos em {dir}:\n{files}', {
              count: files.size,
              dir,
              files: listed.map((path) => `- ${path}`).join('\n')
            })
      this.fire('new-file', event, (task) => {
        const watched = (task.watch ?? '').replace(/^~(?=\/|\\|$)/, homedir())
        return watched === dir
      })
    }, FOLDER_SETTLE_MS)
    this.pending.set(dir, { files, timer })
  }

  dispose(): void {
    for (const watcher of this.watchers.values()) watcher.close()
    this.watchers.clear()
    for (const batch of this.pending.values()) clearTimeout(batch.timer)
    this.pending.clear()
  }
}

/** O fs.watch da pasta (sem descer nas de dentro), quieto se der erro. */
function defaultWatch(dir: string, onChange: () => void): FSWatcher {
  const watcher = watch(dir, { persistent: false }, () => onChange())
  watcher.on('error', () => watcher.close())
  return watcher
}

/**
 * O gatilho e o {evento} de um alerta do GitHub; null para os que não rodam tarefa. Com o Jev
 * (Fase 117), a tarefa "quando chega uma revisão" roda para os comentários que pedem mudança, e não
 * para uma revisão só de comentário que não pede; a aprovação e o pedido de mudanças, como antes.
 */
export function githubTrigger(
  alert: GithubAlert,
  verdict?: AlertVerdict
): { trigger: TaskTrigger; event: string } | null {
  if (alert.kind === 'comment' && verdict?.asksChange !== true) return null
  if (alert.kind === 'review' && alert.state === 'COMMENTED' && verdict?.asksChange === false) {
    return null
  }
  if (alert.kind !== 'ci-failed' && alert.kind !== 'review' && alert.kind !== 'comment') return null
  const { title, body, url } = describeAlert(alert)
  return {
    trigger: alert.kind === 'ci-failed' ? 'ci-failed' : 'pr-review',
    event: `${title}: ${body} (${url})`
  }
}

/** As tarefas do app: o agendador, os gatilhos e o rodar (com o aviso). */
export function setupTasks(options: {
  chat: () => Chat | null
  notify: Notify
  github: GithubAlerts
  /** A tela bloqueada (o 'change' com true ao bloquear e false ao desbloquear). */
  screenLock: { on(event: 'change', listener: (locked: boolean) => void): unknown }
  /** A agenda em texto (null: desligada), para o batimento com o Jev (Fase 116). */
  agenda?: (days: number) => Promise<string> | null
  reminders?: () => Reminder[]
}): {
  scheduler: TaskScheduler
  triggers: TaskTriggers
  /** Roda uma tarefa agora (o "Rodar agora" das configurações). */
  runNow(id: string): TaskResult
} {
  const { notify } = options
  // O cartão de uma tarefa numa cópia (Fase 114) caiu em Revisar: avisa, e o clique mostra a aba.
  const reviewed = (card: BoardCard): void =>
    notify(
      t('Para revisar: {title}', { title: card.title }),
      t(
        'A tarefa acabou numa cópia do Git, e o cartão está em Revisar: veja o que mudou e junte ou descarte.'
      ),
      () => {
        options.chat()?.open()
        activeBoard()?.show(card.id)
      }
    )
  watchTaskCards(activeBoard(), reviewed)
  /** A tarefa numa cópia: um cartão do quadro, com o {pasta} sendo a da conversa (a cópia). */
  const runInCopy = (task: ScheduledTask, event?: string): TaskResult => {
    const board = activeBoard()
    watchTaskCards(board, reviewed)
    const values = { ...promptValues(null, '', event ?? ''), folder: '.' }
    return runTaskInCopy(task, expandPrompt(task.prompt, values), board, (message) =>
      notify(
        t('A tarefa “{name}” não começou', { name: task.name }),
        t('O cartão ficou em A fazer: {message}', { message })
      )
    )
  }
  const runTask = (task: ScheduledTask, late: boolean, event?: string): TaskResult => {
    const chat = options.chat()
    const heartbeat = isHeartbeat(task)
    const inCopy = !heartbeat && runsInCopy(task)
    // O batimento (Fase 84): o checklist de agora, no Haiku, numa aba à parte e quieto.
    const run = heartbeat
      ? {
          ...task,
          prompt: heartbeatPrompt(checklist(MEMORY_DIR).text, task.time)
        }
      : task
    if (heartbeat) {
      if (!chat) return { ok: false, message: t('O Wisp ainda está abrindo.') }
      // Com as decisões rápidas ligadas, o Jev decide antes se o Claude abre (Fase 116).
      return gateHeartbeat(task, {
        config: () => getConfig().decisions,
        decide: (purpose, request) => decider().decide(purpose, request),
        sources: {
          agenda: () => options.agenda?.(2) ?? null,
          github: () => (getConfig().github ? options.github.describe() : null),
          reminders: options.reminders,
          todos: () => todos().list(),
          diary: () => personalMemory().recentDiary()
        },
        checklist: () => checklist(MEMORY_DIR).text,
        runClaude: () =>
          options.chat()?.runTask(run, event, { quiet: true, model: 'haiku' }) ?? {
            ok: false,
            message: t('O Wisp ainda está abrindo.')
          },
        diary: (line) =>
          personalMemory().save('diario', line, { title: task.name, auto: true as const })
      }).result
    }
    const config = getConfig()
    // Com as decisões rápidas ligadas, o Jev escolhe antes o menor modelo que dá conta (Fase 119):
    // a aba abre em segundo plano, e o aviso sai quando ela abre.
    if (
      chat &&
      routesTask(task, {
        decisions: config.decisions,
        provider: config.provider,
        model: config.model,
        inCopy
      })
    ) {
      const gate = gateTaskModel(task, {
        decide: (purpose, request) => decider().decide(purpose, request),
        current: () => getConfig().model,
        run: (model) =>
          options.chat()?.runTask(run, event, model ? { model } : {}) ?? {
            ok: false,
            message: t('O Wisp ainda está abrindo.')
          }
      })
      void gate.done.then(({ model, result }) => announce(task, late, false, result, event, model))
      return gate.result
    }
    const result: TaskResult = inCopy
      ? runInCopy(task, event)
      : chat
        ? chat.runTask(run, event)
        : { ok: false, message: t('O Wisp ainda está abrindo.') }
    announce(task, late, inCopy, result, event, null)
    return result
  }
  /** O aviso de uma tarefa que começou (ou não), com o modelo que o Jev escolheu, se escolheu. */
  const announce = (
    task: ScheduledTask,
    late: boolean,
    inCopy: boolean,
    result: TaskResult,
    event: string | undefined,
    model: RoutedModel | null
  ): void => {
    if (result.ok) {
      notify(
        event
          ? t('Tarefa: {name}', { name: task.name })
          : late
            ? t('Tarefa agendada (atrasada): {name}', { name: task.name })
            : t('Tarefa agendada: {name}', { name: task.name }),
        inCopy
          ? t(
              'Começou num cartão do quadro, numa cópia do Git, no modo Pedir. No fim, ele vai para Revisar.'
            )
          : t(
              'Começou numa aba nova, no modo Pedir. O que precisar do seu clique espera no painel.'
            ) +
              (model
                ? ` ${t('O Jev achou que o {model} dá conta.', { model: model === 'haiku' ? 'Haiku' : 'Sonnet' })}`
                : ''),
        () => options.chat()?.open()
      )
    } else {
      notify(t('A tarefa “{name}” não rodou', { name: task.name }), result.message)
    }
  }
  const scheduler = new TaskScheduler({
    // As suas tarefas e as do batimento (Fase 84), uma por horário.
    tasks: () => [...getConfig().scheduledTasks, ...heartbeatTasks(getConfig(), MEMORY_DIR)],
    run: (task, late) => {
      const result = runTask(task, late)
      // Uma tarefa de uma vez só (Fase 83) sai da lista depois de rodar.
      if (result.ok && task.repeat === 'once') {
        updateConfig({
          scheduledTasks: getConfig().scheduledTasks.filter((item) => item.id !== task.id)
        })
        notifyConfigChange()
      }
    },
    file: join(DATA_DIR, 'tarefas.json')
  })
  // O resultado de cada tarefa vai para os lugares dela (Fase 83).
  /**
   * O fim do batimento: sem nada, só o diário diz que conferiu; com algo, vai para todos os
   * lugares, como uma tarefa. A aba dele fecha nos dois casos (a conversa fica no histórico).
   */
  const heartbeatDone = (
    task: ScheduledTask,
    conversation: Conversation,
    outcome: 'done' | 'error' | 'stopped'
  ): void => {
    const reply = lastReply(conversation.history.events())
    const memory = personalMemory()
    const origin = {
      ...(conversation.historyId ? { conversation: conversation.historyId } : {}),
      title: task.name,
      auto: true as const
    }
    if (outcome !== 'done') {
      memory.save('diario', t('{name}: não deu para conferir.', { name: task.name }), origin)
    } else if (isQuiet(reply)) {
      memory.save('diario', t('{name}: conferiu, nada de novo.', { name: task.name }), origin)
    } else {
      deliver({ title: task.name, text: reply, outcome }, undefined, {
        postMain: (text) => options.chat()?.postToMain(text),
        notify: (title, body) => notify(title, body, () => options.chat()?.open()),
        mascot: (title, text) => {
          islandMessage(title, text, 8000)
          reactMascot('remind')
        },
        diary: (line) => memory.save('diario', line, origin)
      })
    }
    options.chat()?.closeConversation(conversation.id)
  }
  options.chat()?.onTaskDone((task, conversation, outcome) => {
    if (isHeartbeat(task)) {
      heartbeatDone(task, conversation, outcome)
      return
    }
    const inMemory =
      memoryAccess(false, conversation.folder, getConfig().memoryExcludedFolders) === 'full'
    const origin = {
      ...(conversation.historyId ? { conversation: conversation.historyId } : {}),
      title: task.name,
      auto: true as const
    }
    /** Nada a avisar: só uma linha no diário, e a aba fecha. */
    const nothing = (line: string): void => {
      if (inMemory) personalMemory().save('diario', line, origin)
      options.chat()?.closeConversation(conversation.id)
    }
    // Um aviso condicional sem nada a avisar (Fase 108): só uma linha no diário.
    const reply = lastReply(conversation.history.events())
    if (outcome === 'done' && saysNothing(reply)) {
      return nothing(t('{name}: conferiu, nada a avisar.', { name: task.name }))
    }
    const send = (to: TaskDelivery[] | undefined): void => {
      deliver(
        {
          title: task.name,
          text: reply,
          outcome,
          ...(conversation.historyId ? { conversation: conversation.historyId } : {})
        },
        to,
        {
          postMain: (text) => options.chat()?.postToMain(text),
          notify: (title, body) => notify(title, body, () => options.chat()?.open()),
          mascot: (title, text) => {
            islandMessage(title, text, 8000)
            reactMascot('remind')
          },
          diary: (line, from) => {
            if (inMemory) personalMemory().save('diario', line, { ...from, auto: true })
          }
        }
      )
    }
    // Com o Jev (Fase 117), o resultado que interromperia você passa por ele antes.
    const { decisions } = getConfig()
    if (!gatesResult(task, outcome, reply, decisions)) return send(task.deliver)
    void gateResult(task, reply, {
      threshold: decisions.heartbeatThreshold,
      decide: (purpose, request) => decider().decide(purpose, request)
    }).then((action) => {
      if (action === 'notify') return send(task.deliver)
      if (action === 'nothing') {
        return nothing(t('{name}: o Jev achou que não há nada a avisar.', { name: task.name }))
      }
      // Só o diário (e a conversa principal, se ela era um dos lugares, que não interrompe).
      const quiet = quietDeliveries(task)
      if (quiet.length) send(quiet)
      else if (inMemory) personalMemory().save('diario', resultLine(task.name, reply), origin)
      islandMessage(task.name, t('O Jev achou que pode esperar: está no diário.'), 8000)
    })
  })
  const triggers = new TaskTriggers({
    tasks: () => getConfig().scheduledTasks,
    run: (task, event) => void runTask(task, false, event)
  })
  triggers.refreshFolders()
  options.github.onAlerts((alerts, verdicts) => {
    for (const [index, alert] of alerts.entries()) {
      const fired = githubTrigger(alert, verdicts[index])
      if (fired) triggers.fire(fired.trigger, fired.event)
    }
  })
  options.screenLock.on('change', (locked) => {
    if (locked) return
    const time = new Date().toLocaleTimeString(dateLocale(), { hour: '2-digit', minute: '2-digit' })
    triggers.fire('unlock', t('A tela foi desbloqueada às {time}.', { time }))
  })
  onConfigChange(() => {
    scheduler.refresh()
    triggers.refreshFolders()
  })
  return {
    scheduler,
    triggers,
    runNow: (id) => {
      const task = [...getConfig().scheduledTasks, ...heartbeatTasks(getConfig(), MEMORY_DIR)].find(
        (item) => item.id === id
      )
      if (!task) return { ok: false, message: t('Essa tarefa não existe mais.') }
      if ((task.trigger ?? 'time') !== 'time') {
        return runTask(task, false, t('(rodada à mão, sem um evento)'))
      }
      let result: TaskResult = { ok: true }
      scheduler.runNow(id, (ran) => (result = runTask(ran, false)))
      return result
    }
  }
}
