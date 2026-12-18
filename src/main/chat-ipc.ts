// O que a página do painel pede de uma conversa (saiu do chat.ts, que estava no limite de
// linhas): mandar e parar, editar a última, o rascunho, recomeçar, o modelo, o provedor, o modo,
// compactar, o modo terminal e a imagem colada. Quem mandou e os tipos: o ipc-handle.ts confere.

import { z } from 'zod'
import { savePasted } from './attachments'
import { bytesOf, outgoing, previewOf } from './chat-conversation'
import { getConfig, MODEL_NAME, updateConfig } from './config'
import { arg, handle, listen } from './ipc-handle'
import type { From } from './ipc-handle'
import { modelChange } from '../shared/projects'
import type { Conversation } from './conversation'
import { IPC, MODEL_CHOICES, PERMISSION_MODES } from '../shared/ipc'
import type { PastedImage } from '../shared/ipc'
import { t } from '../shared/i18n'

export interface ConversationIpcContext {
  /** O pedido veio da página do painel? */
  fromChat: From
  /** A conversa com esse id, se existe. */
  conversation(id: string): Conversation | undefined
  /** O usuário mexeu no painel (o mascote não cochila). */
  onActivity?: () => void
  /** Algo que fica guardado mudou (o rascunho): as abas são gravadas logo. */
  scheduleSave(): void
}

/** O que a página digita no terminal: até 1 MB por vez. */
const terminalData = z.string().max(1_000_000)

export function registerConversationIpc(ctx: ConversationIpcContext): void {
  const { fromChat, conversation: byId, onActivity, scheduleSave } = ctx
  listen(IPC.chatActivity, fromChat, [], () => onActivity?.())
  listen(IPC.chatSend, fromChat, [arg.id, arg.text, arg.any], (id, text, attachments) =>
    byId(id)?.send(text, outgoing(attachments), previewOf)
  )
  listen(IPC.chatStop, fromChat, [arg.id], (id) => byId(id)?.stop())
  handle(
    IPC.chatEditLast,
    fromChat,
    [arg.id, arg.text, arg.any],
    false,
    (id, text, attachments) => byId(id)?.editLast(text, outgoing(attachments), previewOf) ?? false
  )
  listen(IPC.chatDraft, fromChat, [arg.id, arg.text], (id, text) => {
    const conversation = byId(id)
    if (!conversation || text === conversation.draft) return
    conversation.setDraft(text)
    scheduleSave()
  })
  listen(IPC.chatNew, fromChat, [arg.id], (id) => byId(id)?.reset())
  listen(IPC.chatModel, fromChat, [arg.id, z.string().nullable()], (id, choice) => {
    const conversation = byId(id)
    if (!conversation) return
    if (conversation.provider === 'openrouter') {
      // Qualquer modelo da OpenRouter, desde que o nome tenha cara de nome de modelo.
      if (choice === null || !MODEL_NAME.test(choice)) return
      updateConfig({ openrouterModel: choice })
      conversation.setModel(choice)
      return
    }
    const model = z.enum(MODEL_CHOICES).nullable().safeParse(choice)
    if (!model.success) return
    // Numa conversa de um projeto com modelo próprio, muda o do projeto (Fase 124).
    updateConfig(modelChange(conversation.folder, getConfig().projects, model.data))
    conversation.setModel(model.data)
  })
  listen(IPC.chatView, fromChat, [arg.id, z.enum(['chat', 'terminal'])], (id, view) => {
    void byId(id)?.setView(view)
  })
  handle(IPC.tuiAttach, fromChat, [arg.id], '', (id) => byId(id)?.attachTerminal() ?? '')
  listen(IPC.tuiInput, fromChat, [arg.id, terminalData], (id, data) =>
    byId(id)?.terminalInput(data)
  )
  listen(IPC.tuiResize, fromChat, [arg.id, arg.int, arg.int], (id, cols, rows) =>
    byId(id)?.resizeTerminal(cols, rows)
  )
  listen(IPC.chatCompact, fromChat, [arg.id, z.string().catch('')], (id, instructions) =>
    byId(id)?.compact(instructions)
  )
  listen(
    IPC.chatProvider,
    fromChat,
    [arg.id, z.enum(['subscription', 'openrouter'])],
    (id, provider) => byId(id)?.setProvider(provider)
  )
  listen(IPC.chatMode, fromChat, [arg.id, z.enum(PERMISSION_MODES)], (id, mode) =>
    byId(id)?.setMode(mode)
  )
  handle(
    IPC.chatPaste,
    fromChat,
    [arg.any, arg.text],
    { error: t('pedido inválido') },
    async (data, type): Promise<PastedImage> => {
      const bytes = bytesOf(data)
      if (!bytes) return { error: t('pedido inválido') }
      try {
        return await savePasted(bytes, type)
      } catch (err) {
        return { error: (err as Error).message }
      }
    }
  )
}
