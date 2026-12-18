import { app, Menu, nativeImage, shell, Tray } from 'electron'
import type { BrowserWindow, MenuItemConstructorOptions } from 'electron'
import trayIcon from '../../resources/tray.png?asset'
import { menuTemplate } from './menu'
import type { TrayActions } from './menu'
import { isAutostartEnabled, setAutostart } from './autostart'
import type { Chat } from './chat'
import { CONFIG_PATH, getConfig, notifyConfigChange, updateConfig } from './config'
import type { FocusMode } from './focus'
import { isMascotVisible, setMascotVisible } from './mascot'
import type { Notify } from './notify'
import type { Sounds } from './sounds'
import { attachFrontWindow } from './window-context'
import { t } from '../shared/i18n'

export interface AppMenu {
  /** Algo do menu mudou (mascote escondido, sons): monta de novo. */
  refresh(): void
  /** Abre o mesmo menu junto do mascote (botão direito nele). */
  popup(window: BrowserWindow): void
}

// Guardado aqui para o ícone não ser coletado pelo garbage collector e sumir da bandeja.
let tray: Tray | null = null

/**
 * Ícone na bandeja (seção 7.3) e o mesmo menu no botão direito do mascote. Tudo fica no menu: no
 * Linux, muitos painéis (inclusive a extensão AppIndicator do GNOME) não repassam o clique no
 * ícone ao app, e o GNOME sem a extensão nem mostra a bandeja.
 */
export function setupTray(actions: TrayActions): AppMenu {
  const template = (): MenuItemConstructorOptions[] => menuTemplate(actions, refresh)
  const refresh = (): void => {
    tray?.setContextMenu(Menu.buildFromTemplate(template()))
  }

  try {
    tray = new Tray(nativeImage.createFromPath(trayIcon))
    tray.setToolTip('Wisp')
    refresh()
  } catch (err) {
    console.warn('[wisp] não consegui criar o ícone na bandeja:', err)
  }

  return {
    refresh,
    popup(window) {
      Menu.buildFromTemplate(template()).popup({ window })
    }
  }
}

export interface AppTrayOptions {
  chat(): Chat | null
  sounds: Sounds
  /** As configurações mudaram por fora (a tela delas mostra de novo). */
  settingsChanged(): void
  notify: Notify
  /** O "não perturbe" do desktop deixa o Wisp quieto agora. */
  quiet(): boolean
  focus: FocusMode
  /** O texto de um atalho global ("Ctrl+Alt+W"), ou null. */
  shortcutLabel(id: string): string | null
  /** O ícone das entradas .desktop (o início com o sistema). */
  entryIcon: string
}

/** O menu do app (saiu do index.ts, que estava no limite de linhas): o que cada item faz. */
export function setupAppTray(options: AppTrayOptions): AppMenu {
  const { chat, notify } = options
  return setupTray({
    mascotVisible: isMascotVisible,
    setMascotVisible,
    newConversation: () => chat()?.newConversation(),
    avatar: () => getConfig().avatar,
    setAvatar: (avatar) => {
      updateConfig({ avatar })
      notifyConfigChange()
    },
    compactEnabled: () => getConfig().compact,
    setCompactEnabled: (enabled) => {
      updateConfig({ compact: enabled })
      notifyConfigChange()
    },
    soundEnabled: () => options.sounds.settings().enabled,
    setSoundEnabled: (enabled) => options.sounds.setEnabled(enabled),
    autostartEnabled: isAutostartEnabled,
    setAutostartEnabled: (enabled) => {
      const problem = setAutostart(enabled, options.entryIcon)
      if (problem) notify(t('Não mudei o início com o sistema'), problem)
      options.settingsChanged()
    },
    demoEnabled: () => getConfig().demo,
    setDemoEnabled: (enabled) => {
      updateConfig({ demo: enabled })
      notifyConfigChange()
    },
    openSettings: () => chat()?.openSettings(),
    openDiagnostics: () => chat()?.showView('diagnostics'),
    openPalette: () => chat()?.showView('palette'),
    showFrontWindow: () => void attachFrontWindow(chat(), notify),
    quiet: options.quiet,
    focusEndsAt: () => options.focus.endsAt(),
    startFocus: (minutes) => options.focus.start(minutes),
    stopFocus: () => options.focus.stop(),
    shortcutLabel: () => options.shortcutLabel('toggle'),
    voiceShortcutLabel: () => options.shortcutLabel('voice'),
    openConfig: () => {
      // Abre no app padrão para .json; sem um, mostra o arquivo na pasta.
      void shell.openPath(CONFIG_PATH).then((error) => {
        if (error) shell.showItemInFolder(CONFIG_PATH)
      })
    },
    quit: () => app.quit()
  })
}
