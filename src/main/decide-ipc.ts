// A seção Decisões rápidas das configurações (Fase 115): as chaves (a da TypeSafe entra e sai do
// chaveiro por aqui; a da OpenRouter é a das conversas), o Testar e as últimas decisões. Só a
// janela do chat pede.

import { ipcMain } from 'electron'
import type { WebContents } from 'electron'
import { decider, TYPESAFE_SECRET } from './decide'
import { OPENROUTER_SECRET } from './openrouter'
import { deleteSecret, hasSecret, storeSecret } from './secrets'
import type { DecisionRequest, DecisionResult } from '../shared/decide'
import { IPC_DECIDE } from '../shared/ipc-decide'
import { t } from '../shared/i18n'

/** Uma chave da TypeSafe: letras, números e - _ . (o formato exato não está documentado). */
export const looksLikeTypesafeKey = (key: string): boolean => /^[\w.-]{16,300}$/.test(key)

/** A decisão do Testar: um caso pequeno, com as três formas de pergunta. */
export function testRequest(): DecisionRequest {
  return {
    state: {
      mensagem: t('O pagamento falha para todos os clientes desde as 14h, depois do deploy.')
    },
    questions: {
      urgente: {
        type: 'noul',
        instructions: t('Isto precisa da atenção de alguém agora?')
      },
      area: {
        type: 'choice',
        instructions: t('Qual área deve cuidar disto?'),
        criteria: {
          pagamentos: t('Cobrança, checkout e pagamentos.'),
          infraestrutura: t('Deploy, servidores e rede.'),
          outra: t('Nenhuma das acima.')
        }
      },
      gravidade: {
        type: 'score',
        instructions: t('Quão grave é?'),
        criteria: [t('Pode esperar'), t('Precisa de conserto nesta semana'), t('Parou tudo')]
      }
    }
  }
}

const has = async (name: string): Promise<boolean | null> => {
  try {
    return await hasSecret(name)
  } catch {
    return null
  }
}

export function setupDecideIpc(isSender: (sender: WebContents) => boolean): void {
  const invalid = { ok: false, message: t('pedido inválido') }
  ipcMain.handle(IPC_DECIDE.status, async (event) =>
    isSender(event.sender)
      ? { typesafeKey: await has(TYPESAFE_SECRET), openrouterKey: await has(OPENROUTER_SECRET) }
      : { typesafeKey: null, openrouterKey: null }
  )
  ipcMain.handle(IPC_DECIDE.setKey, async (event, value: unknown) => {
    if (!isSender(event.sender)) return invalid
    const key = typeof value === 'string' ? value.trim() : ''
    if (!looksLikeTypesafeKey(key)) {
      return { ok: false, message: t('Isso não parece uma chave da TypeSafe.') }
    }
    try {
      await storeSecret(TYPESAFE_SECRET, 'Wisp: chave da TypeSafe', key)
    } catch (err) {
      return { ok: false, message: (err as Error).message }
    }
    return { ok: true, message: t('A chave está no chaveiro. Confira com Testar.') }
  })
  ipcMain.handle(IPC_DECIDE.clearKey, async (event) => {
    if (!isSender(event.sender)) return invalid
    try {
      await deleteSecret(TYPESAFE_SECRET)
    } catch (err) {
      return { ok: false, message: (err as Error).message }
    }
    return { ok: true, message: t('A chave saiu do chaveiro.') }
  })
  ipcMain.handle(IPC_DECIDE.test, async (event): Promise<DecisionResult> =>
    isSender(event.sender)
      ? decider().decide(t('teste das configurações'), testRequest())
      : { ok: false, message: t('pedido inválido') }
  )
  ipcMain.handle(IPC_DECIDE.recent, (event) =>
    isSender(event.sender) ? decider().recent().slice(0, 20) : []
  )
}
