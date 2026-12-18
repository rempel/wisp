// O modo terminal de uma conversa (Fase 17; saiu do conversation.ts, que estava no limite de
// linhas): o Claude Code de verdade num pseudo-terminal, na mesma sessão do chat. Sobe quando a aba
// aparece no modo terminal, recomeça com o que mudou (o modelo, o modo, o provedor), recebe a
// mensagem colada com os anexos como caminhos, e lê os hooks dele para o histórico, as
// ferramentas e os cards (que aparecem junto com o diálogo do próprio Claude Code).

import { createHash } from 'crypto'
import { copyAttachments, withAttachments } from './attachments'
import type { ClaudeSession } from './claude'
import { titleOf } from './history'
import type { History } from './history'
import type { PendingReply } from './hooks/server'
import type { RelayEvent, RelayReply } from './hooks/protocol'
import { STATUS_EVENT } from './hooks/protocol'
import { readStatus } from './hooks/status-line'
import type { Approval, ApprovalRequest } from './mcp-server'
import { QUESTION_TOOL } from './questions'
import { TerminalProcess } from './tui'
import type { ChatEvent, ConversationView } from '../shared/ipc'
import { t } from '../shared/i18n'

type TerminalState = Extract<ChatEvent, { type: 'terminal' }>['terminal']
type NoticeLevel = Extract<ChatEvent, { type: 'notice' }>['level']

/** O que o modo terminal usa da conversa dele. */
export interface TerminalOwner {
  readonly session: ClaudeSession
  readonly history: History
  /** O título da aba (a primeira mensagem, digitada no terminal, vira o título). */
  title(): string | null
  setTitle(title: string): void
  disposed(): boolean
  view(): ConversationView
  /** O terminal não subiu: a aba volta para o chat (e a lista de abas fica sabendo, se `changed`). */
  backToChat(changed: boolean): void
  deliver(event: ChatEvent): void
  notice(level: NoticeLevel, text: string): void
  cancelApprovals(): void
  requestApproval(request: ApprovalRequest): Promise<Approval>
  /** Um evento para a página (`keep`: entra no histórico da página). */
  emit(event: ChatEvent, keep: boolean): void
  /** O título ou a vista mudou: a lista de abas fica sabendo. */
  changed(): void
  /** O que o terminal escreveu, para a página. */
  data(chunk: string): void
  demo(): boolean
}

export class TerminalMode {
  /** O Claude Code do modo terminal (null: não está rodando). */
  private process: TerminalProcess | null = null
  /** Subindo o terminal (conferindo o CLI, a pasta, a chave). */
  private starting: Promise<void> | null = null
  /** O tamanho do terminal na página, para o próximo processo já nascer certo. */
  private size = { cols: 100, rows: 30 }
  /** Uma troca (modelo, modo) espera a resposta acabar para reiniciar o terminal. */
  private restartPending = false
  /** O id da ferramenta de cada entrada (pelo hash dela): liga o pedido de permissão ao card. */
  private readonly tools = new Map<string, string>()
  /** Os pedidos de permissão do terminal esperando o card, pelo hash da entrada. */
  private readonly waiting = new Map<string, AbortController>()
  /** Quantas respostas do terminal já vieram (para os ids dos blocos de texto). */
  private replies = 0
  /** O Esc no terminal com uma resposta no meio: se nenhum hook chegar, ela parou. */
  private escTimer: NodeJS.Timeout | null = null

  constructor(private readonly owner: TerminalOwner) {}

  /** A ficha do processo do terminal agora (os hooks dele trazem a mesma). */
  get token(): string | null {
    return this.process?.token ?? null
  }

  get pid(): number | undefined {
    return this.process?.pid ?? undefined
  }

  status(): TerminalState {
    return this.process ? { state: 'running' } : { state: 'idle' }
  }

  private emitStatus(terminal: TerminalState): void {
    this.owner.emit({ type: 'terminal', terminal }, false)
  }

  /**
   * A página abriu o terminal da aba: o que ele já mostrou, para repor a tela. Sobe o processo se
   * ele ainda não estiver rodando (uma aba que voltou no modo terminal sobe só quando aparece).
   */
  attach(): string {
    if (this.owner.view() === 'terminal' && !this.process) void this.start()
    return this.process?.snapshot() ?? ''
  }

  /** O que a pessoa digitou no terminal. */
  input(data: string): void {
    const terminal = this.process
    if (!terminal) return
    terminal.write(data)
    // Esc (ou Ctrl+C) com uma resposta no meio a interrompe, e nenhum hook avisa: se nada
    // chegar logo, a resposta parou.
    const session = this.owner.session
    if ((data === '\x1b' || data === '\x03') && session.isBusy()) {
      if (this.escTimer) clearTimeout(this.escTimer)
      this.escTimer = setTimeout(() => {
        this.escTimer = null
        if (!session.isBusy() || this.process !== terminal) return
        this.owner.cancelApprovals()
        this.owner.deliver({ type: 'turn-end', outcome: 'stopped' })
        session.terminalTurn(false, null)
        this.afterTurn()
      }, 600)
    }
  }

  resize(cols: number, rows: number): void {
    this.size = { cols, rows }
    this.process?.resize(cols, rows)
  }

  /** Cola um texto no Claude Code do terminal (`submit`: e manda). */
  paste(text: string, submit: boolean): void {
    this.process?.paste(text, submit)
  }

  start(): Promise<void> {
    if (this.process || this.owner.disposed()) return Promise.resolve()
    if (this.starting) return this.starting
    const owner = this.owner
    this.starting = (async () => {
      const terminal = new TerminalProcess(
        {
          data: (chunk) => {
            if (this.process === terminal) owner.data(chunk)
          },
          exit: (code) => {
            if (this.process !== terminal) return
            this.process = null
            if (owner.session.isBusy()) {
              owner.cancelApprovals()
              owner.deliver({ type: 'turn-end', outcome: 'error' })
              owner.session.terminalTurn(false, null)
            }
            owner.data(
              t('\r\n\u001b[2m[O Claude Code saiu{v1}. ', {
                v1: code ? t(' com o código {code}', { code }) : ''
              }) + t('Mande uma mensagem ou troque de modo para abrir de novo.]\u001b[0m\r\n')
            )
            this.emitStatus({ state: 'exited', code })
          }
        },
        this.size.cols,
        this.size.rows
      )
      const launch = await owner.session.terminalLaunch(terminal.token)
      if (!launch || owner.disposed() || owner.view() !== 'terminal') {
        // Não deu (o aviso explica): a aba volta para o chat, onde o aviso aparece.
        if (!launch && owner.view() === 'terminal' && !owner.disposed()) owner.backToChat(true)
        return
      }
      this.tools.clear()
      this.process = terminal
      // A tela começa limpa (o processo anterior, se houve, já saiu).
      owner.data('\x1bc')
      try {
        terminal.start(launch)
      } catch (err) {
        this.process = null
        owner.notice(
          'error',
          t('Não consegui abrir o terminal: {message}', { message: (err as Error).message })
        )
        owner.backToChat(false)
        return
      }
      this.emitStatus({ state: 'running' })
    })().finally(() => {
      this.starting = null
    })
    return this.starting
  }

  async stop(): Promise<void> {
    if (this.starting) await this.starting
    const terminal = this.process
    this.process = null
    if (this.escTimer) clearTimeout(this.escTimer)
    this.escTimer = null
    this.owner.cancelApprovals()
    if (terminal) await terminal.kill()
    this.emitStatus({ state: 'idle' })
  }

  /**
   * O terminal recomeça com o que mudou (o modelo, o modo, o provedor, outra conversa), na mesma
   * sessão. Com uma resposta no meio, espera ela acabar. `now`: a conversa mudou, recomeça já.
   */
  restart(now = false): void {
    if (this.owner.view() !== 'terminal' || this.owner.disposed()) return
    if (this.owner.session.isBusy() && !now) {
      this.restartPending = true
      this.owner.notice(
        'info',
        t('A troca vale quando esta resposta terminar: o terminal recomeça na mesma conversa.')
      )
      return
    }
    this.restartPending = false
    void this.stop().then(() => this.start())
  }

  /** Uma resposta do terminal acabou: uma troca que esperava por isso acontece agora. */
  private afterTurn(): void {
    if (this.restartPending) this.restart()
  }

  /** O pedido desta entrada foi respondido no terminal: o card dele some. */
  private answered(inputHash: string): void {
    this.waiting.get(inputHash)?.abort()
    this.waiting.delete(inputHash)
  }

  /** Manda uma mensagem ao Claude Code do terminal (colada, com os anexos como caminhos). */
  async send(text: string, files: string[]): Promise<void> {
    if (!this.process) await this.start()
    if (!this.process) return
    let content = text
    if (files.length) {
      try {
        const copied = await copyAttachments(files, this.owner.session.ensureSessionId())
        for (const problem of copied.problems) this.owner.notice('warning', problem)
        content = withAttachments(text, copied.paths)
      } catch (err) {
        this.owner.notice(
          'error',
          t('Não consegui preparar os anexos: {message}', { message: (err as Error).message })
        )
      }
    }
    // Só arquivos (o + e o print): entram na caixa do Claude Code, sem enviar, para você
    // escrever o que fazer com eles.
    if (content.trim()) this.process?.paste(content, text.trim() !== '')
  }

  /** Um evento dos hooks do Claude Code do terminal desta aba. */
  event(event: RelayEvent, pending: PendingReply | null): void {
    const owner = this.owner
    if (owner.disposed() || event.tab !== this.process?.token) {
      pending?.reply({ decision: null })
      return
    }
    const input = event.input
    if (this.escTimer && event.event !== STATUS_EVENT) {
      clearTimeout(this.escTimer)
      this.escTimer = null
    }
    if (event.event !== STATUS_EVENT) owner.session.terminalMode(input.permission_mode)
    switch (event.event) {
      case STATUS_EVENT:
        owner.session.terminalStatus(readStatus(input))
        return
      case 'UserPromptSubmit': {
        const prompt = typeof input.prompt === 'string' ? input.prompt : ''
        if (!owner.title() && prompt.trim()) {
          owner.setTitle(titleOf(prompt, []))
          owner.changed()
        }
        const queued = owner.session.isBusy()
        owner.session.terminalTurn(true, input.session_id)
        if (prompt) {
          if (!owner.demo()) {
            owner.history.user(owner.session.ensureSessionId(), prompt, [], false)
          }
          // Mandada no meio de uma resposta: na página, os itens da resposta continuam depois.
          owner.emit(
            { type: 'user', text: prompt, attachments: [], ...(queued ? { queued } : {}) },
            true
          )
          if (queued) owner.emit({ type: 'user-delivered' }, true)
        }
        return
      }
      case 'PreToolUse': {
        const id = typeof input.tool_use_id === 'string' ? input.tool_use_id : null
        const name = typeof input.tool_name === 'string' ? input.tool_name : '?'
        if (!id) return
        if (event.inputHash) this.tools.set(event.inputHash, id)
        owner.deliver({ type: 'tool-input', id, name, input: input.tool_input })
        return
      }
      case 'PostToolUse':
      case 'PostToolUseFailure': {
        const id = typeof input.tool_use_id === 'string' ? input.tool_use_id : null
        // A ferramenta rodou: um card dela que ainda esperava foi respondido no terminal.
        if (event.inputHash) this.answered(event.inputHash)
        if (!id) return
        const failed = event.event === 'PostToolUseFailure'
        const error = typeof input.error === 'string' ? input.error : ''
        owner.deliver({
          type: 'tool-result',
          id,
          isError: failed,
          output: failed ? error.slice(0, 4000) : '',
          ...(event.diff && !failed ? { diff: event.diff } : {})
        })
        return
      }
      case 'PermissionRequest':
        if (pending) this.permission(event, pending)
        return
      case 'Stop': {
        // A resposta acabou: nenhum card dela vai ser usado (foram respondidos no terminal).
        owner.cancelApprovals()
        const text =
          typeof input.last_assistant_message === 'string' ? input.last_assistant_message : ''
        if (text)
          owner.deliver({ type: 'text', blockId: `terminal-${++this.replies}`, delta: text })
        owner.deliver({ type: 'turn-end', outcome: 'done' })
        owner.session.terminalTurn(false, input.session_id)
        this.afterTurn()
        return
      }
      case 'StopFailure': {
        owner.cancelApprovals()
        const error = typeof input.error === 'string' ? input.error : t('a resposta falhou')
        owner.notice(
          'error',
          t('O Claude Code parou com um erro: {v1}', { v1: error.slice(0, 500) })
        )
        owner.deliver({ type: 'turn-end', outcome: 'error' })
        owner.session.terminalTurn(false, input.session_id)
        this.afterTurn()
        return
      }
    }
  }

  /**
   * Um pedido de permissão do terminal: o card do Wisp aparece junto com o diálogo do próprio
   * Claude Code, e vale o que for respondido primeiro. Respondido no terminal, o Claude Code
   * encerra o relay, e o card some.
   */
  private permission(event: RelayEvent, pending: PendingReply): void {
    const input = event.input
    const toolName = typeof input.tool_name === 'string' ? input.tool_name : '?'
    const toolInput = input.tool_input ?? {}
    const controller = new AbortController()
    pending.onClose(() => controller.abort())
    if (event.inputHash) this.waiting.set(event.inputHash, controller)
    controller.signal.addEventListener('abort', () => {
      if (event.inputHash && this.waiting.get(event.inputHash) === controller) {
        this.waiting.delete(event.inputHash)
      }
    })
    const toolUseId =
      (event.inputHash ? this.tools.get(event.inputHash) : undefined) ??
      `terminal-${createHash('sha256').update(JSON.stringify(toolInput)).digest('hex').slice(0, 12)}`
    void this.owner
      .requestApproval({ toolName, input: toolInput, toolUseId, signal: controller.signal })
      .then((approval) => {
        let reply: RelayReply
        if (!approval.allow) reply = { decision: 'deny', message: approval.message }
        else if (toolName === QUESTION_TOOL) {
          const answers = approval.updatedInput?.answers
          reply =
            answers && typeof answers === 'object'
              ? { decision: 'answer', answers: answers as Record<string, string> }
              : { decision: null }
        } else {
          const plan = approval.updatedInput?.plan
          reply = {
            decision: 'allow',
            ...(approval.updatedPermissions ? { permissions: approval.updatedPermissions } : {}),
            ...(typeof plan === 'string' && plan !== (toolInput as { plan?: unknown }).plan
              ? { plan }
              : {})
          }
        }
        pending.reply(reply)
      })
  }

  /** A aba fechou: o processo vai embora. */
  dispose(): void {
    if (this.escTimer) clearTimeout(this.escTimer)
    void this.process?.kill()
    this.process = null
  }
}
