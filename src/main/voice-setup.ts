// A voz do app (saiu do index.ts, que estava no limite de linhas): o botão do microfone do painel,
// o atalho de voz, o ditado e os comandos rápidos. Escuta só quando pedida, e nunca com a tela
// bloqueada; o que foi dito vai para a conversa, para a caixa (para revisar), para a ilha ou para
// o programa da frente (o ditado).

import { ipcMain } from 'electron'
import type { Chat } from './chat'
import { getConfig } from './config'
import { dictate } from './dictation'
import type { IslandWiring } from './island-wiring'
import { sendVoiceCommand, setMascotVoice } from './mascot'
import type { MediaPlayers } from './media'
import type { Notify } from './notify'
import { synthesize } from './piper'
import { Voice } from './voice'
import { voiceQuick } from './voice-quick'
import { transcribe, whisperSetup } from './whisper'
import { IPC } from '../shared/ipc'
import type { VoiceTestResult } from '../shared/ipc'
import { pcmStats } from '../shared/vad'

/** O whisper das configurações: o programa, o modelo e o idioma. */
export function whisperOptions(): { binary: string; model: string; language: string } {
  const config = getConfig()
  return {
    binary: config.whisperPath,
    model: config.whisperModel,
    language: config.voiceLanguage
  }
}

export interface VoiceSetup {
  chat(): Chat | null
  media(): MediaPlayers | null
  island(): IslandWiring | null
  notify: Notify
  /** O mascote fica feliz (um comando rápido deu certo). */
  happy(): void
  /** O usuário fez algo (o mascote não cochila). */
  activity(): void
  /** A tela está bloqueada? */
  locked(): boolean
}

export function setupVoice(options: VoiceSetup): Voice {
  const { chat, notify } = options
  const quick = voiceQuick({ chat, media: options.media, notify, happy: options.happy })
  const voice = new Voice({
    command: sendVoiceCommand,
    status: (status) => {
      setMascotVoice(status)
      chat()?.voiceStatus(status)
    },
    level: (level) => chat()?.voiceLevel(level),
    check: () => void whisperSetup(whisperOptions()),
    transcribe: async (pcm) => {
      // No registro, como foi (nunca o que foi dito): quanto áudio, quão alto e quanto demorou.
      const { seconds, peakDb } = pcmStats(pcm)
      const started = Date.now()
      const text = await transcribe(pcm, whisperOptions())
      console.log(
        `[wisp] voz: ${seconds.toFixed(1)} s de áudio, pico de ${peakDb} dB, transcrito em ` +
          `${((Date.now() - started) / 1000).toFixed(1)} s (${text.length} caracteres)`
      )
      return text
    },
    locked: options.locked,
    pendingApprovals: () => chat()?.pendingApprovals() ?? 0,
    denyApprovals: () => chat()?.denyApprovals(),
    quickCommands: () => getConfig().quickCommands,
    runQuick: quick.run,
    deliver: (text, source) => {
      // O ditado (Fase 53): colado no programa da frente, sem passar pela conversa.
      if (source === 'dictation') {
        void dictate(text, getConfig().dictationReplacements, notify)
        return null
      }
      const panel = chat()
      if (!panel) return null
      // Pelo botão de falar da ilha (Fase 38): vai pela ilha, sem abrir o painel.
      if (source === 'island') return options.island()?.askByVoice(text) ?? null
      // Pelo botão do painel (ou com voiceReview), o texto fica na caixa para revisar.
      if (source === 'panel' || getConfig().voiceReview) {
        panel.compose(text)
        return null
      }
      return panel.ask(text, { voice: true })
    },
    notice: quick.notice,
    activity: options.activity,
    replies: () => getConfig().voiceReplies,
    synthesize: (text) =>
      synthesize(text, { binary: getConfig().piperPath, model: getConfig().piperModel })
  })
  ipcMain.on(IPC.voiceToggle, (event) => {
    if (chat()?.isSender(event.sender)) voice.togglePanel()
  })
  ipcMain.on(IPC.voiceCancel, (event) => {
    if (chat()?.isSender(event.sender)) voice.cancel()
  })
  ipcMain.handle(IPC.voiceTest, async (event): Promise<VoiceTestResult | null> =>
    chat()?.isSender(event.sender) ? voice.test() : null
  )
  return voice
}
