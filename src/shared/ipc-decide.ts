// As decisões rápidas com o Jev (Fase 115): os canais da seção das configurações. Os tipos ficam
// em decide.ts, com o resto do decisor.

export const IPC_DECIDE = {
  /** chat → main (invoke): se há as chaves no chaveiro (sem destrancar). */
  status: 'decide:status',
  /** chat → main (invoke): guarda a chave da TypeSafe no chaveiro. Arg: a chave. */
  setKey: 'decide:set-key',
  /** chat → main (invoke): tira a chave da TypeSafe do chaveiro. */
  clearKey: 'decide:clear-key',
  /** chat → main (invoke): uma decisão de exemplo, com o provedor e o modelo de agora. */
  test: 'decide:test',
  /** chat → main (invoke): as últimas decisões anotadas. */
  recent: 'decide:recent'
} as const
