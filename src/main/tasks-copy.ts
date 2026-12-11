// As tarefas agendadas numa cópia (Fase 114): em vez de uma aba solta, a tarefa vira um cartão do
// quadro, que começa numa cópia do Git da pasta dela (no modo Pedir, como toda tarefa) e cai em
// Revisar quando a resposta acaba, com uma notificação. "Toda segunda, atualiza as dependências"
// vira um cartão para você revisar e juntar, sem mexer na sua pasta.

import type { Board } from './board'
import { usableFolder } from './folders'
import { expandHome } from './paths'
import type { BoardCard, TaskResult } from '../shared/ipc'
import type { ScheduledTask } from '../shared/prompts'
import { t } from '../shared/i18n'

/** O que a tarefa usa do quadro (os testes passam um de verdade, com um painel de mentira). */
export type CopyBoard = Pick<Board, 'list' | 'add' | 'start' | 'onReview'>

/** A tarefa roda numa cópia: marcada, com a pasta (o batimento nunca). */
export const runsInCopy = (task: ScheduledTask): boolean => !!task.inCopy && !!task.folder

/**
 * Põe a tarefa no quadro e a começa. Devolve logo depois de pôr (a cópia demora): se começar der
 * errado, o cartão fica em A fazer e `failed` diz por quê. `prompt` é o da tarefa, já com as
 * variáveis preenchidas.
 */
export function runTaskInCopy(
  task: ScheduledTask,
  prompt: string,
  board: CopyBoard | null,
  failed: (message: string) => void
): TaskResult {
  if (!board) return { ok: false, message: t('O Wisp ainda está abrindo.') }
  const folder = task.folder ? usableFolder(expandHome(task.folder)) : null
  if (!folder) {
    return {
      ok: false,
      message: t('A pasta {folder} não existe (ou não dá para abrir numa conversa).', {
        folder: task.folder ?? ''
      })
    }
  }
  // A rodada de antes ainda no quadro (rodando, ou esperando a sua revisão): não empilha cópias.
  const previous = board
    .list()
    .find(
      (card) => card.task === task.id && (card.column === 'running' || card.column === 'review')
    )
  if (previous) {
    return {
      ok: false,
      message:
        previous.column === 'running'
          ? t('A rodada anterior ainda está rodando no quadro.')
          : t('A rodada anterior ainda espera em Revisar no quadro: junte ou descarte antes.')
    }
  }
  const added = board.add(task.name, prompt, folder, { by: 'task', task: task.id })
  if (!added.ok || !added.id) return { ok: false, message: added.message }
  void board.start(added.id, { background: true }).then(
    (result) => {
      if (!result.ok) failed(result.message)
    },
    (err: Error) => failed(err.message)
  )
  return { ok: true }
}

const watched = new WeakSet<CopyBoard>()

/** Avisa quando o cartão de uma tarefa cai em Revisar (uma vez por quadro). */
export function watchTaskCards(board: CopyBoard | null, reviewed: (card: BoardCard) => void): void {
  if (!board || watched.has(board)) return
  watched.add(board)
  board.onReview((card) => {
    if (card.by === 'task') reviewed(card)
  })
}
