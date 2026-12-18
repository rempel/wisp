// O IPC conferido num lugar só: cada canal diz quem pode pedir (a página do painel, quase
// sempre) e o esquema zod de cada argumento, na ordem. O pedido de outra página, ou com um
// argumento fora do esquema, não chega à função: um `handle` devolve o `invalid` combinado, e um
// `listen` não faz nada. Assim a função recebe os tipos certos, sem os `typeof` à mão.

import { ipcMain } from 'electron'
import type { IpcMainEvent, IpcMainInvokeEvent, WebContents } from 'electron'
import { z } from 'zod'

/** Quem pode pedir: o pedido veio da página certa (a do painel, a do mascote...)? */
export type From = (event: IpcMainEvent | IpcMainInvokeEvent) => boolean

/** O `From` de quem confere só a página (o `isSender` dos módulos). */
export const bySender =
  (isSender: (sender: WebContents) => boolean): From =>
  (event) =>
    isSender(event.sender)

type Schemas = readonly z.ZodType[]
/** Os argumentos como a função os recebe: o que cada esquema dá. */
export type ArgsOf<T extends Schemas> = { -readonly [K in keyof T]: z.output<T[K]> }

/**
 * Os argumentos conferidos, um esquema por posição (os que faltam chegam como undefined, e os a
 * mais são ignorados); null se algum não bate.
 */
export function parseArgs<const T extends Schemas>(schemas: T, raw: unknown[]): ArgsOf<T> | null {
  const parsed: unknown[] = []
  for (let i = 0; i < schemas.length; i++) {
    const result = schemas[i].safeParse(raw[i])
    if (!result.success) return null
    parsed.push(result.data)
  }
  return parsed as ArgsOf<T>
}

/**
 * A resposta a um pedido barrado: um valor, ou uma função que a dá na hora (a lista de agora, por
 * exemplo). Uma resposta do IPC nunca é uma função, então as duas não se confundem.
 */
export type Invalid<R> = NoInfer<Awaited<R> | (() => Awaited<R>)>

/**
 * Um pedido com resposta (o `invoke` da página). `invalid`: a resposta para quem não pode pedir
 * ou mandou um argumento fora do esquema (vem antes da função, que fica por último e ocupa menos
 * linhas).
 */
export function handle<const T extends Schemas, R>(
  channel: string,
  from: From,
  schemas: T,
  invalid: Invalid<R>,
  fn: (...args: ArgsOf<T>) => R
): void {
  const refuse = (): Awaited<R> =>
    typeof invalid === 'function' ? (invalid as () => Awaited<R>)() : invalid
  ipcMain.handle(channel, (event, ...raw: unknown[]) => {
    if (!from(event)) return refuse()
    const args = parseArgs(schemas, raw)
    return args ? fn(...args) : refuse()
  })
}

/** Um aviso sem resposta (o `send` da página): fora do esquema, nada acontece. */
export function listen<const T extends Schemas>(
  channel: string,
  from: From,
  schemas: T,
  fn: (...args: ArgsOf<T>) => void
): void {
  ipcMain.on(channel, (event, ...raw: unknown[]) => {
    if (!from(event)) return
    const args = parseArgs(schemas, raw)
    if (args) fn(...args)
  })
}

/** Os esquemas que se repetem nos canais. */
export const arg = {
  /** O id de uma conversa, de um card, de um terminal. */
  id: z.string().min(1).max(500),
  text: z.string(),
  /** Um caminho ou um endereço (até 4096). */
  path: z.string().min(1).max(4096),
  /** Uma pasta, ou null (sem pasta). */
  folder: z.string().max(4096).nullable(),
  flag: z.boolean(),
  /** Um número inteiro (o tamanho de um terminal, um índice). */
  int: z.number().transform(Math.floor),
  /** Qualquer coisa: a função confere (um objeto que outro código já valida). */
  any: z.unknown()
}
