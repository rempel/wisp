// A seção Decisões rápidas das configurações (Fase 115): as chaves (a da TypeSafe entra e sai do
// chaveiro por aqui; a da OpenRouter é a das conversas), o Testar e as últimas decisões. Só a
// janela do chat pede.

import type { WebContents } from 'electron'
import { arg, bySender, handle } from './ipc-handle'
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
  const from = bySender(isSender)
  handle(
    IPC_DECIDE.status,
    from,
    [],
    { typesafeKey: null, openrouterKey: null },
    async (): Promise<{ typesafeKey: boolean | null; openrouterKey: boolean | null }> => ({
      typesafeKey: await has(TYPESAFE_SECRET),
      openrouterKey: await has(OPENROUTER_SECRET)
    })
  )
  handle(IPC_DECIDE.setKey, from, [arg.any], invalid, async (value) => {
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
  handle(IPC_DECIDE.clearKey, from, [], invalid, async () => {
    try {
      await deleteSecret(TYPESAFE_SECRET)
    } catch (err) {
      return { ok: false, message: (err as Error).message }
    }
    return { ok: true, message: t('A chave saiu do chaveiro.') }
  })
  handle(
    IPC_DECIDE.test,
    from,
    [],
    { ok: false, message: t('pedido inválido') },
    (): Promise<DecisionResult> => decider().decide(t('teste das configurações'), testRequest())
  )
  handle(IPC_DECIDE.recent, from, [], [], () => decider().recent().slice(0, 20))
}
