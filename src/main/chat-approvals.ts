// Os cards respondidos de fora do painel (saiu do chat.ts, que estava no limite de linhas): pelo
// celular, pela notificação e pela ilha; quantos esperam, negar o mais recente, e o começo da
// conversa que continua uma sessão do terminal.

import type { Conversation } from './conversation'
import type { Chat, SessionSeed } from './chat-types'
import type { ChatEvent } from '../shared/ipc'
import { t } from '../shared/i18n'

type Approvals = Pick<Chat, 'pendingApprovals' | 'denyApprovals' | 'answerRemote' | 'answerIsland'>

export function approvalsOf(conversations: () => Conversation[]): Approvals {
  const owner = (id: string): Conversation | undefined =>
    conversations().find((conversation) => conversation.owns(id))
  return {
    pendingApprovals() {
      return conversations().reduce((sum, conversation) => sum + conversation.pendingCount(), 0)
    },
    denyApprovals() {
      const latest = conversations()
        .filter((conversation) => conversation.pendingCount() > 0)
        .sort((a, b) => b.lastRequestAt - a.lastRequestAt)[0]
      latest?.denyPending()
    },
    answerRemote(id, decision, how) {
      const conversation = owner(id)
      if (!conversation) return false
      const expired = how === 'expired'
      const ok = conversation.answer(
        id,
        decision,
        expired ? t('Ninguém respondeu a tempo: o pedido foi para o celular e expirou.') : undefined
      )
      if (ok) {
        const where = how === 'notification' ? t('pela notificação') : t('pelo celular')
        conversation.notice(
          'info',
          expired
            ? t('O pedido foi para o celular e ninguém respondeu em 2 minutos: ficou negado.')
            : decision === 'allow'
              ? t('Permitido {where}.', { where })
              : t('Negado {where}.', { where })
        )
      }
      return ok
    },
    answerIsland(id, answer) {
      const conversation = owner(id)
      if (!conversation) return false
      if ('answers' in answer) return conversation.answerQuestion(id, answer.answers)
      const ok = conversation.answer(id, answer.decision)
      if (ok) {
        conversation.notice(
          'info',
          answer.decision === 'deny' ? t('Negado pela ilha.') : t('Permitido pela ilha.')
        )
      }
      return ok
    }
  }
}

/** O que se viu por último no terminal, para a conversa que continua a sessão não começar do nada. */
export function sessionPreface(seed: SessionSeed): ChatEvent[] {
  const preface: ChatEvent[] = []
  if (seed.prompt) preface.push({ type: 'user', text: seed.prompt, attachments: [] })
  if (seed.lastMessage) {
    preface.push({ type: 'text', blockId: `terminal:${seed.sessionId}`, delta: seed.lastMessage })
  }
  preface.push({
    type: 'notice',
    level: 'info',
    text: seed.alive
      ? t(
          'Sessão do terminal em {project}. Ela continua aberta lá, então o Wisp segue numa cópia: as duas não se misturam.',
          { project: seed.project }
        )
      : t('Sessão do terminal em {project}. O Claude continua de onde parou.', {
          project: seed.project
        })
  })
  return preface
}
