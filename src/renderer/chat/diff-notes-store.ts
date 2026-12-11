// As notas no diff de cada conversa (Fase 110), na página: ficam enquanto o Wisp está aberto, como
// o rascunho de uma resposta, e somem ao mandar para a conversa ou limpar.
import { useSyncExternalStore } from 'react'
import { MAX_NOTE, MAX_NOTES } from '../../shared/diff-notes'
import type { DiffNote } from '../../shared/diff-notes'

const notes = new Map<string, DiffNote[]>()
const listeners = new Set<() => void>()
const EMPTY: DiffNote[] = []

function changed(): void {
  for (const listener of listeners) listener()
}

/** As notas da conversa, atualizadas a cada mudança. */
export function useDiffNotes(conversation: string | null): DiffNote[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => (conversation ? (notes.get(conversation) ?? EMPTY) : EMPTY)
  )
}

/** Uma nota nova (a mesma linha do mesmo arquivo troca a de antes). */
export function addDiffNote(conversation: string, note: Omit<DiffNote, 'id'>): boolean {
  const text = note.text.trim().slice(0, MAX_NOTE)
  if (!text) return false
  const list = (notes.get(conversation) ?? []).filter(
    (item) => item.path !== note.path || item.line !== note.line
  )
  if (list.length >= MAX_NOTES) return false
  notes.set(conversation, [...list, { ...note, text, id: crypto.randomUUID() }])
  changed()
  return true
}

export function removeDiffNote(conversation: string, id: string): void {
  const list = notes.get(conversation)
  if (!list) return
  notes.set(
    conversation,
    list.filter((note) => note.id !== id)
  )
  changed()
}

export function clearDiffNotes(conversation: string): void {
  if (!notes.delete(conversation)) return
  changed()
}
