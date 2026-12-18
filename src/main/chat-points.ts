// Voltar, ramificar e a pergunta lateral (Fase 46), pelo painel. Cada pedido vem com o id da
// conversa, o número do turno (contado das mensagens que começam um turno, a partir de 0) e o
// texto da mensagem dele, que o main confere com o histórico antes de mexer em qualquer coisa.

import { z } from 'zod'
import { askAside, MAX_ASIDE } from './aside'
import type { ChatTabs } from './chat-tabs'
import { applyRewinds, forkPoint, pointBefore, turnStarts } from './history'
import { arg, handle } from './ipc-handle'
import type { From } from './ipc-handle'
import { setupTurnReviews } from './turn-review'
import type { TurnReviews } from './turn-review'
import { IPC } from '../shared/ipc'
import type {
  AsideResult,
  ChatEvent,
  ReviewUndoResult,
  RewindPreview,
  RewindResult
} from '../shared/ipc'
import { t } from '../shared/i18n'

export interface PointsContext {
  fromChat: From
  tabs: ChatTabs
  toPage(conversation: string, event: ChatEvent): void
  /** O card do fim do turno ligado (Fase 42). */
  enabled(): boolean
}

const TURN = z.number().int().nonnegative()
const FILES = z.array(z.object({ path: z.string(), hash: z.string() })).max(500)

const failed = (message: string): RewindResult => ({
  ok: false,
  message,
  text: '',
  attachments: [],
  undone: [],
  problems: []
})

/** Liga as revisões do fim do turno (Fase 42) e os pontos da conversa (Fase 46). */
export function registerPoints(ctx: PointsContext): TurnReviews {
  const { fromChat, tabs } = ctx
  // O número do turno que começa: as mensagens que começaram um turno, a dele inclusive.
  const reviews = setupTurnReviews(fromChat, ctx.enabled, (id) => {
    const conversation = tabs.conversationById(id)
    return conversation ? turnStarts(applyRewinds(conversation.history.events())).length : 0
  })

  /** A conversa parada do pedido, e se o turno existe nela. */
  const stopped = (
    id: string,
    turn: number
  ):
    | { conversation: NonNullable<ReturnType<ChatTabs['conversationById']>>; turns: number }
    | string => {
    const conversation = tabs.conversationById(id)
    if (!conversation) return t('pedido inválido')
    if (conversation.busy) return t('Espere a resposta acabar (ou pare-a) para voltar a conversa.')
    if (conversation.view === 'terminal')
      return t('No modo terminal, use o Esc Esc do Claude Code.')
    const turns = turnStarts(applyRewinds(conversation.history.events())).length
    if (turn >= turns) return t('Essa mensagem não está no histórico da conversa.')
    return { conversation, turns }
  }

  // A aba Mudanças da bancada (Fase 74): tudo o que a conversa mexeu, do primeiro turno até agora.
  const noChanges = { files: [], partial: false }
  handle(IPC.chatChanges, fromChat, [arg.id], noChanges, (id) =>
    tabs.conversationById(id) ? reviews.preview(id, 0) : noChanges
  )
  const notUndone: ReviewUndoResult = { undone: [], problems: [t('pedido inválido')] }
  handle(IPC.chatChangesUndo, fromChat, [arg.id, FILES], notUndone, (id, files) => {
    const conversation = tabs.conversationById(id)
    if (!conversation) return notUndone
    if (conversation.busy) {
      return { undone: [], problems: [t('Espere a resposta acabar para desfazer.')] }
    }
    return reviews.restore(id, 0, files)
  })

  const noPreview = (message: string): RewindPreview => ({
    ok: false,
    message,
    files: [],
    partial: false
  })
  handle(
    IPC.chatRewindPreview,
    fromChat,
    [arg.id, TURN],
    () => noPreview(t('pedido inválido')),
    (id, turn): RewindPreview => {
      const found = stopped(id, turn)
      if (typeof found === 'string') return noPreview(found)
      return { ok: true, ...reviews.preview(found.conversation.id, turn) }
    }
  )

  handle(
    IPC.chatRewind,
    fromChat,
    [arg.id, TURN, FILES.nullable()],
    () => failed(t('pedido inválido')),
    (id, keep, files): RewindResult => {
      const found = stopped(id, keep)
      if (typeof found === 'string') return failed(found)
      const { conversation } = found
      if (!pointBefore(conversation.history.events(), keep)) {
        return failed(
          t('Não deu para voltar a conversa a este ponto: ele é de antes de o Wisp guardar ') +
            t('onde voltar, ou veio do terminal. Mande a mensagem como uma nova.')
        )
      }
      // Os arquivos primeiro: as cópias dos turnos que saem vão embora com o 'rewind'.
      const restored = files?.length
        ? reviews.restore(conversation.id, keep, files)
        : { undone: [], problems: [] }
      const point = conversation.rewindTo(keep)
      if (!point)
        return { ...failed(t('Não deu para voltar a conversa a este ponto.')), ...restored }
      const rewind: ChatEvent = { type: 'rewind', keep }
      reviews.onEvent(conversation.id, rewind)
      ctx.toPage(conversation.id, rewind)
      return { ok: true, text: point.text, attachments: point.attachments, ...restored }
    }
  )

  handle(IPC.chatFork, fromChat, [arg.id, TURN], false, (id, turn): boolean => {
    const found = stopped(id, turn)
    if (typeof found === 'string') return false
    const source = found.conversation
    const historyId = source.historyId
    const saved = historyId ? source.history.load(historyId) : null
    const point = saved ? forkPoint(saved.events, turn) : undefined
    if (!saved || !point) {
      source.notice(
        'warning',
        t('Não deu para ramificar daqui: a resposta dessa mensagem é de antes de o Wisp guardar ') +
          t('onde voltar, ou veio do terminal.')
      )
      return false
    }
    if (tabs.full) {
      source.notice('warning', t('As abas estão cheias: feche uma para ramificar a conversa.'))
      return false
    }
    const fork = tabs.addChat()
    const events = fork.forkOf({
      sessionId: saved.sessionId,
      at: point.at,
      folder: source.folder,
      provider: source.provider,
      title: source.title ?? saved.title,
      events: point.events
    })
    for (const replayed of events) ctx.toPage(fork.id, replayed)
    tabs.show(fork.id)
    return true
  })

  const invalidAside: AsideResult = { ok: false, text: t('pedido inválido') }
  handle(
    IPC.chatAside,
    fromChat,
    [arg.id, arg.text],
    invalidAside,
    async (id, question): Promise<AsideResult> => {
      const conversation = tabs.conversationById(id)
      if (!conversation) return invalidAside
      const launch = conversation.session.asideLaunch()
      if (!launch) {
        return {
          ok: false,
          text: t(
            'A pergunta lateral precisa do Claude Code (e, pela OpenRouter, da chave e do modelo).'
          )
        }
      }
      return askAside(launch, question.slice(0, MAX_ASIDE))
    }
  )
  return reviews
}
