import { shell } from 'electron'
import type { WebContents } from 'electron'
import { arg, bySender, handle, listen } from './ipc-handle'
import { mkdirSync } from 'fs'
import { SOUNDS_DIR } from './sounds'
import { homedir } from 'os'
import {
  checkSettings,
  CONFIG_PATH,
  configProblems,
  getConfig,
  isConfigWritable,
  notifyConfigChange,
  onConfigChange,
  updateConfig
} from './config'
import { LOG_PATH } from './log'
import { IPC, SETTINGS_KEYS } from '../shared/ipc'
import type {
  PhoneStatus,
  Settings,
  SettingsResult,
  SettingsSnapshot,
  TaskResult
} from '../shared/ipc'
import { getLocale, resolveLocale, t } from '../shared/i18n'
import { systemTag } from './locale-init'

export interface SettingsOptions {
  /** O pedido veio da página do painel? */
  isSender(sender: WebContents): boolean
  /** Manda o estado novo para a página do painel. */
  send(snapshot: SettingsSnapshot): void
  /** Iniciar com o sistema: fica num arquivo à parte, fora do config.json. */
  autostart: { get(): boolean; set(enabled: boolean): string | null }
  /** Alguma configuração mudou (o menu da bandeja acompanha). */
  onChange?(): void
  /** Há uma chave da OpenRouter no chaveiro (o que se sabe até agora). */
  openrouterKey(): boolean | null
  /** A aprovação pelo celular (Fase 18). */
  phone(): PhoneStatus
  /** Fecha e abre o Wisp de novo (o idioma novo vale a partir daí). */
  relaunch(): void
  /** Quando cada tarefa agendada rodou pela última vez (Fase 26). */
  taskRuns(): Record<string, number>
  /** Roda uma tarefa agendada agora (o botão "Rodar agora"). */
  runTask(id: string): Promise<TaskResult>
  /** O "não perturbe" do desktop agora (Fase 32); null se o desktop não diz. */
  dnd(): boolean | null
}

const tilde = (path: string): string =>
  path.startsWith(homedir() + '/') ? `~${path.slice(homedir().length)}` : path

/**
 * A tela de configurações do painel: lê e grava os campos do config.json que ela mostra. Cada
 * mudança é conferida campo a campo (com o motivo, em português, do que estiver errado), gravada
 * sem mexer no resto do arquivo e aplicada na hora, como uma edição no próprio arquivo.
 */
export function setupSettings(options: SettingsOptions): { notify(): void } {
  const snapshot = (): SettingsSnapshot => {
    const config = getConfig()
    const values = Object.fromEntries(
      SETTINGS_KEYS.map((key) => [key, config[key]])
    ) as unknown as Settings
    return {
      values,
      autostart: options.autostart.get(),
      configPath: tilde(CONFIG_PATH),
      logPath: tilde(LOG_PATH),
      problems: configProblems(),
      openrouterKey: options.openrouterKey(),
      phone: options.phone(),
      locale: getLocale(),
      nextLocale: resolveLocale(config.language, systemTag()),
      taskRuns: options.taskRuns(),
      dnd: options.dnd(),
      calendarLinks: config.calendarLinks.map(({ id, name }) => ({ id, name }))
    }
  }
  const notify = (): void => {
    options.send(snapshot())
    options.onChange?.()
  }
  // O arquivo editado à mão, o menu, a pílula da demonstração: a tela acompanha.
  onConfigChange(notify)

  const from = bySender(options.isSender)
  handle(IPC.settingsGet, from, [], null, (): SettingsSnapshot | null => snapshot())
  const invalid: SettingsResult = { ok: false, field: '', message: t('pedido inválido') }
  handle(IPC.settingsSet, from, [arg.any], invalid, (patch): SettingsResult => {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      return { ok: false, field: '', message: t('mudança inválida') }
    }
    const { autostart, ...fields } = patch as Record<string, unknown>
    const unknown = Object.keys(fields).find(
      (key) => !SETTINGS_KEYS.includes(key as keyof Settings)
    )
    if (unknown)
      return { ok: false, field: unknown, message: t('esta configuração não muda por aqui') }
    const checked = checkSettings(fields)
    if (!checked.ok) return checked
    if (Object.keys(checked.patch).length && !isConfigWritable()) {
      return {
        ok: false,
        field: '',
        message: t(
          'O config.json está com um erro e o Wisp não grava nele assim. Corrija o arquivo (ou apague-o, para voltar aos padrões) e tente de novo.'
        )
      }
    }
    if (autostart !== undefined) {
      const problem = options.autostart.set(Boolean(autostart))
      if (problem) return { ok: false, field: 'autostart', message: problem }
    }
    if (Object.keys(checked.patch).length) {
      updateConfig(checked.patch)
      // Vale na hora, como uma edição no arquivo: atalhos, sons, demonstração…
      notifyConfigChange()
    } else {
      notify()
    }
    return { ok: true }
  })
  listen(IPC.settingsRelaunch, from, [], () => options.relaunch())
  const noTask: TaskResult = { ok: false, message: t('pedido inválido') }
  handle(IPC.settingsRunTask, from, [arg.text], noTask, async (id): Promise<TaskResult> => {
    const result = await options.runTask(id)
    notify()
    return result
  })
  listen(IPC.settingsOpenFile, from, [arg.any], (which) => {
    // A pasta dos seus sons (Fase 52): criada na hora, para você soltar os arquivos nela.
    if (which === 'sounds') {
      mkdirSync(SOUNDS_DIR, { recursive: true })
      void shell.openPath(SOUNDS_DIR)
      return
    }
    const path = which === 'log' ? LOG_PATH : CONFIG_PATH
    // Abre no app padrão do tipo; sem um (ou sem o arquivo ainda), mostra na pasta.
    void shell.openPath(path).then((error) => {
      if (error) shell.showItemInFolder(path)
    })
  })
  return { notify }
}
