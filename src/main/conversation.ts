import { randomUUID } from 'crypto'
import { homedir } from 'os'
import { BROWSER_PREFIX, BrowserPolicy } from './browser-policy'
import { ClaudeSession } from './claude'
import { History, pointBefore, rewindPoint, titleOf } from './history'
import type { ConversationPoint, ConversationSeed, SavedConversation } from './history'
import type { Approval, ApprovalRequest } from './mcp-server'
import type { ConversationOptions, ForkSource, PreviewOf } from './conversation-types'
import { folderRisks, isTrusted, tilde, trustFolder } from './folders'
import { expandHome } from './paths'
import { pentestApproval } from './pentest'
import { EDIT_TOOLS, editAllowed, editedPath, permissionScope } from './permission-scope'
import type { PendingReply } from './hooks/server'
import type { RelayEvent } from './hooks/protocol'
import { checkAnswers, parseQuestions, QUESTION_TOOL } from './questions'
import { TerminalMode } from './conversation-terminal'
import { OutsideWatch, outsideNotice } from './outside-jev'
import { commandOf, isGitPush, pushCwd } from './push-review'
import type {
  AttachmentPreview,
  ChatEvent,
  ConversationView,
  OutgoingAttachment,
  PermissionDecision,
  PermissionMode,
  Provider
} from '../shared/ipc'
import { t } from '../shared/i18n'
import { editedPlan, planDenial } from '../shared/plan'
import { haltTree } from './proc-tree'

type PermissionRequestEvent = Extract<ChatEvent, { type: 'permission-request' }>

/** A ferramenta com que o Claude apresenta o plano, no modo Planejar. */
/** O tamanho máximo de um rascunho guardado (caracteres). */
const MAX_DRAFT = 20_000
export const PLAN_TOOL = 'ExitPlanMode'
/** O card do Wisp para confiar numa pasta antes de o Claude Code rodar nela (Fase 15). */
export const TRUST_TOOL = 'wisp_trust_folder'

export type { ConversationHost, ConversationOptions } from './conversation-types'

/**
 * Uma conversa do painel (uma aba): o processo do Claude Code, o histórico, os cards de
 * permissão esperando resposta, o que foi liberado "sempre" e o modo de permissão.
 */
export class Conversation {
  readonly id: string
  readonly session: ClaudeSession
  readonly history = new History()
  /** O título da aba: a primeira mensagem, ou o da conversa reaberta. */
  title: string | null = null
  /** A pasta de uma sessão trazida do terminal (para a aba mostrar o projeto). */
  project: string | null = null
  /** O rascunho da caixa de texto (Fase 21): volta com a aba, ao abrir o Wisp de novo. */
  draft = ''
  /** Quando chegou o card mais recente (o "não" falado nega os da conversa mais recente). */
  lastRequestAt = 0
  private readonly approvals = new Map<
    string,
    { scope: string; resolve: (approval: Approval) => void; event: PermissionRequestEvent }
  >()
  private readonly alwaysAllowed = new Set<string>()
  /** O navegador do Claude: sites liberados e em que página ele está (browser-policy.ts). */
  private readonly browser = new BrowserPolicy()
  /** A aba fechou: o que ainda chegar do processo é ignorado. */
  private disposed = false
  /** A pasta da conversa (null: o workspace do Wisp). */
  private folderPath: string | null = null
  /** O card de confiança na pasta, enquanto espera resposta. */
  private trusting: Promise<boolean> | null = null
  /** O que a aba mostra: o chat ou o Claude Code de verdade, num terminal (Fase 17). */
  private viewMode: ConversationView = 'chat'
  /** O Claude Code de verdade, num terminal (conversation-terminal.ts). */
  private readonly tui: TerminalMode
  /** O texto de fora que o Claude lê, pelo Jev (Fase 117, outside-jev.ts). */
  private readonly outside: OutsideWatch

  constructor(private readonly options: ConversationOptions) {
    this.id = options.id
    this.session = new ClaudeSession(
      {
        ...options.claude,
        mcpConfig: options.mcpConfig,
        modeFile: options.modeFile,
        permissionMode: options.permissionMode,
        model: options.modelFor(options.provider, options.folder ?? null),
        provider: options.provider,
        folderGate: () => this.checkFolder(),
        onSessionId: (sessionId) => this.history.setSession(sessionId)
      },
      (event) => this.deliver(event)
    )
    this.history.provider = options.provider
    if (options.folder) this.setFolder(options.folder)
    const host = options.host
    this.tui = new TerminalMode({
      session: this.session,
      history: this.history,
      title: () => this.title,
      setTitle: (title) => {
        this.title = title
      },
      disposed: () => this.disposed,
      view: () => this.viewMode,
      backToChat: (changed) => {
        this.viewMode = 'chat'
        host.emit(this, { type: 'view', view: 'chat' }, false)
        if (changed) host.changed(this)
      },
      deliver: (event) => this.deliver(event),
      notice: (level, text) => this.notice(level, text),
      cancelApprovals: () => this.cancelApprovals(),
      requestApproval: (request) => this.requestApproval(request),
      emit: (event, keep) => host.emit(this, event, keep),
      changed: () => host.changed(this),
      data: (chunk) => host.terminalData(this, chunk),
      demo: () => !!options.demo?.()
    })
    this.outside = new OutsideWatch({
      decide: () => (options.demo?.() ? null : (options.decideOutside?.() ?? null)),
      flagged: (source) => this.notice('warning', outsideNotice(source))
    })
  }

  /** A pasta da conversa (null: o workspace do Wisp). */
  get folder(): string | null {
    return this.folderPath
  }

  /** A conversa passa a rodar nesta pasta (a aba mostra o nome dela). */
  private setFolder(folder: string | null): void {
    this.folderPath = folder
    this.session.setFolder(folder)
    this.history.cwd = folder
    this.project = folder ? (folder.split('/').pop() ?? null) : null
    // Noutra pasta, o modelo pode ser outro: o do projeto dela (Fase 124).
    this.session.setModel(this.options.modelFor(this.session.currentProvider, folder))
    this.options.host.emit(this, { type: 'folder', folder: folder ? tilde(folder) : null }, false)
  }

  /**
   * A pasta pode rodar o Claude Code? Sem hooks, comandos, ferramentas liberadas ou variáveis no
   * .claude dela, sim; com algum, só depois do card "Confiar nesta pasta", que vale até esses
   * arquivos mudarem.
   */
  checkFolder(): Promise<boolean> {
    const folder = this.folderPath
    if (!folder) return Promise.resolve(true)
    if (this.trusting) return this.trusting
    const risks = folderRisks(folder)
    if (!risks.items.length || isTrusted(folder, risks.fingerprint, this.options.trustFile)) {
      return Promise.resolve(true)
    }
    this.trusting = this.requestApproval({
      toolName: TRUST_TOOL,
      input: { path: tilde(folder), items: risks.items },
      toolUseId: `confiar-${Date.now()}`
    }).then((approval) => {
      this.trusting = null
      if (approval.allow) {
        trustFolder(folder, risks.fingerprint, this.options.trustFile)
        return true
      }
      this.notice(
        'warning',
        t('Não confiei em {v1}: o Claude Code não roda nela. Para continuar, mande a ', {
          v1: tilde(folder)
        }) + t('mensagem de novo e clique em **Confiar nesta pasta**, ou abra outra pasta.')
      )
      return false
    })
    return this.trusting
  }

  get provider(): Provider {
    return this.session.currentProvider
  }

  /**
   * Troca o provedor da aba: a conversa recomeça (a atual fica no histórico), com o modelo
   * escolhido para o outro lado.
   */
  setProvider(provider: Provider): void {
    if (provider === this.provider) return
    this.session.setProvider(provider)
    this.history.provider = provider
    this.session.setModel(this.options.modelFor(provider, this.folderPath))
    this.tui.restart()
  }

  /** O modelo volta a ser o do config.json (ele pode ter sido editado à mão), ou o do projeto. */
  syncModel(): void {
    this.session.setModel(this.options.modelFor(this.provider, this.folderPath))
  }

  get busy(): boolean {
    return this.session.isBusy()
  }

  get mode(): PermissionMode {
    return this.session.permissionMode
  }

  /** O id da conversa no histórico (null enquanto nada foi dito). */
  get historyId(): string | null {
    return this.history.currentId()
  }

  /** Um evento novo: os cards, o "sempre", o navegador e o histórico acompanham. */
  deliver(event: ChatEvent): void {
    if (this.disposed) return
    // Turno encerrado (parado, com erro) ou conversa nova: nenhum pedido aberto vai ser usado.
    if (event.type === 'turn-end' || event.type === 'reset') this.cancelApprovals()
    if (event.type === 'reset') {
      this.alwaysAllowed.clear()
      if (this.title) {
        this.title = null
        // Numa pasta, a aba continua com o nome do projeto.
        this.project = this.folderPath ? (this.folderPath.split('/').pop() ?? null) : null
        this.options.host.changed(this)
      }
    }
    this.browser.track(event)
    this.outside.track(event)
    this.history.record(event)
    this.options.host.emit(this, event, true)
  }

  /** Um aviso na conversa (fora do histórico, que só guarda o que o Claude Code disse). */
  notice(level: Extract<ChatEvent, { type: 'notice' }>['level'], text: string): void {
    this.options.host.emit(this, { type: 'notice', level, text }, true)
  }

  /**
   * Manda uma mensagem (a página já a mostra: a caixa na hora, o --ask e a voz pelo showUser).
   * Com o Claude trabalhando, ela vai para a fila: ele a recebe na próxima pausa, como no
   * terminal. Devolve false se não deu para mandar agora.
   */
  send(text: string, files: OutgoingAttachment[], preview: PreviewOf, voice = false): boolean {
    if (!text.trim() && !files.length) return false
    // No modo terminal, o texto vai colado no Claude Code (o hook dele registra a mensagem).
    if (this.viewMode === 'terminal') {
      void this.tui.send(
        text,
        files.map((file) => file.path)
      )
      return true
    }
    if (this.session.isBusy()) {
      if (!this.session.canQueue()) return false
      if (!this.options.demo?.()) {
        this.history.user(this.session.ensureSessionId(), text, files.map(preview), voice, true)
      }
      void this.session.queue(
        text,
        files.map((file) => file.path)
      )
      return true
    }
    const previews = files.map(preview)
    if (!this.title) {
      this.title = titleOf(text, previews)
      this.options.host.changed(this)
    }
    // Uma conversa da demonstração não vai para o histórico: não há o que retomar depois.
    if (!this.options.demo?.()) {
      this.history.user(this.session.ensureSessionId(), text, previews, voice)
    } else {
      this.session.ensureSessionId()
    }
    void this.session.send(
      text,
      files.map((file) => file.path)
    )
    return true
  }

  /** Guarda o rascunho da caixa (cortado em MAX_DRAFT). */
  setDraft(text: string): void {
    this.draft = text.slice(0, MAX_DRAFT)
  }

  /**
   * Troca a última mensagem por outra (Fase 21): a conversa volta, no Claude Code, para antes
   * dela (a resposta dela e o que veio depois saem do contexto) e a nova vai no lugar. A página
   * já tirou a velha e mostrou a nova. Devolve false (com um aviso) se não deu.
   */
  editLast(text: string, files: OutgoingAttachment[], preview: PreviewOf): boolean {
    if (!text.trim() && !files.length) return false
    const point = this.rewindTo(null)
    if (!point) return false
    if (point.at === null) {
      this.title = titleOf(text, files.map(preview))
      this.options.host.changed(this)
    }
    return this.send(text, files, preview)
  }

  /**
   * Volta a conversa para antes do turno `turn` (Fase 46; null: o último, a edição da Fase 21):
   * no Claude Code, a próxima mensagem retoma só até a resposta de antes dele, numa cópia, e o
   * histórico ganha o 'rewind'. Devolve o ponto (o texto e os anexos da mensagem que saiu) ou
   * null, com um aviso, se não deu.
   */
  rewindTo(turn: number | null): ConversationPoint | null {
    if (this.viewMode === 'terminal' || this.session.isBusy()) return null
    const events = this.history.events()
    const point = turn === null ? rewindPoint(events) : pointBefore(events, turn)
    if (!point) {
      this.notice(
        'warning',
        t('Não deu para voltar a conversa a este ponto: ele é de antes de o Wisp guardar ') +
          t('onde voltar, ou veio do terminal. Mande a mensagem como uma nova.')
      )
      return null
    }
    if (!this.session.rewind(point.at)) return null
    this.history.record(turn === null ? { type: 'rewind' } : { type: 'rewind', keep: turn })
    // De volta ao começo: a próxima mensagem dá o nome à aba.
    if (turn !== null && point.at === null) {
      this.title = null
      this.options.host.changed(this)
    }
    return point
  }

  /**
   * Começa nesta aba uma cópia de outra conversa até o fim de um turno dela (Fase 46): o que ela
   * mostrava até ali volta, e a próxima mensagem retoma a sessão dela só até a resposta `at`, numa
   * cópia. Devolve os eventos para a página.
   */
  forkOf(source: ForkSource): ChatEvent[] {
    this.setProvider(source.provider)
    this.setFolder(source.folder)
    this.session.resume(source.sessionId, {
      ...(source.folder ? { cwd: source.folder } : {}),
      fork: true,
      at: source.at
    })
    this.title = t('{title} (ramo)', { title: source.title })
    this.history.prepare({
      ...(source.folder ? { cwd: source.folder } : {}),
      preface: source.events,
      title: this.title
    })
    this.options.host.changed(this)
    this.tui.restart(true)
    return source.events
  }

  /** Mostra na página uma mensagem que não veio da caixa (o --ask, a voz, a ilha). */
  showUser(text: string, voice: boolean, attachments: AttachmentPreview[] = []): void {
    // No terminal, a mensagem aparece nele, e o hook dela a leva ao histórico.
    if (this.viewMode === 'terminal') return
    const queued = this.session.isBusy()
    this.options.host.emit(
      this,
      {
        type: 'user',
        text,
        attachments,
        ...(voice ? { voice } : {}),
        ...(queued ? { queued } : {})
      },
      false
    )
  }

  /** Dá para mandar uma mensagem agora (parada, ou trabalhando e pronta para a fila)? */
  get canSend(): boolean {
    return !this.session.isBusy() || this.session.canQueue()
  }

  stop(): void {
    if (this.viewMode === 'terminal') {
      if (this.session.isBusy()) this.terminalInput('\x1b')
      return
    }
    this.session.stop()
  }

  /**
   * O Cancelar do pentest: para o turno e o Claude Code com tudo o que ele abriu (servidores MCP,
   * fases, ferramentas). A próxima mensagem (ou o terminal, que recomeça) retoma a sessão.
   */
  async halt(): Promise<void> {
    const terminal = this.viewMode === 'terminal'
    await haltTree(terminal ? this.tui.pid : this.session.pid, () =>
      terminal ? this.tui.restart(true) : this.session.halt()
    )
  }

  /** Recomeça a conversa da aba (Ctrl+K); o modo e o modelo continuam. */
  reset(): void {
    this.session.reset()
    this.tui.restart(true)
  }

  /** Compacta a conversa (o /compact do Claude Code). */
  compact(instructions?: string): void {
    if (this.viewMode === 'terminal') {
      if (this.session.isBusy()) {
        this.notice('info', t('Espere a resposta terminar para compactar.'))
        return
      }
      const extra = (instructions ?? '').replace(/\s+/g, ' ').trim().slice(0, 500)
      this.tui.paste(extra ? `/compact ${extra}` : '/compact', true)
      return
    }
    if (!this.session.compact(instructions)) {
      this.notice(
        'info',
        this.session.isBusy()
          ? t('Espere a resposta terminar para compactar.')
          : t('Ainda não há o que compactar nesta conversa.')
      )
    }
  }

  setModel(model: string | null): void {
    this.session.setModel(model)
    this.tui.restart()
  }

  setMode(mode: PermissionMode): void {
    if (mode === this.mode) return
    this.session.setPermissionMode(mode)
    this.tui.restart()
  }

  /** Reabre uma conversa do histórico: o que ela mostrava volta à página, e a próxima mensagem a retoma. */
  restore(saved: SavedConversation): ChatEvent[] {
    // Cada provedor tem as suas sessões no Claude Code: retoma pelo mesmo lado.
    this.setProvider(saved.provider ?? 'subscription')
    // A pasta da conversa vale também para uma conversa nova nesta aba (Ctrl+K).
    this.setFolder(saved.cwd ?? null)
    this.session.resume(saved.sessionId, { cwd: saved.cwd })
    this.history.continue(saved)
    this.title = saved.title
    this.options.host.changed(this)
    this.tui.restart(true)
    return [...saved.events, { type: 'restored', createdAt: saved.createdAt }]
  }

  /** Continua aqui uma sessão do terminal. */
  continueSession(
    seed: ConversationSeed & { cwd: string; sessionId: string; alive: boolean; project: string }
  ): void {
    // As sessões do terminal são do Claude Code da assinatura.
    this.setProvider('subscription')
    this.setFolder(seed.cwd)
    this.session.resume(seed.sessionId, { cwd: seed.cwd, fork: seed.alive })
    this.history.prepare({ cwd: seed.cwd, preface: seed.preface })
    this.title = seed.project
    this.project = seed.project
    this.options.host.changed(this)
    this.tui.restart(true)
  }

  /** O que a página precisa para mostrar esta conversa de novo (ela recarregou). */
  replay(): ChatEvent[] {
    const id = this.history.currentId()
    this.history.flush()
    const saved = id ? this.history.load(id) : null
    const events: ChatEvent[] = saved
      ? [...saved.events]
      : [...this.approvals.values()].map((approval) => approval.event)
    events.push(...this.initialEvents())
    if (this.session.isBusy()) events.push({ type: 'busy', busy: true })
    return events
  }

  /** O que a página recebe ao abrir: o provedor, o modelo, o modo e o custo de agora. */
  initialEvents(): ChatEvent[] {
    const cost = this.session.costEvent()
    const context = this.session.contextEvent()
    return [
      this.session.providerEvent(),
      { type: 'folder', folder: this.folderPath ? tilde(this.folderPath) : null },
      this.session.modelEvent(),
      { type: 'mode', mode: this.mode },
      ...(cost ? [cost] : []),
      ...(context ? [context] : []),
      { type: 'view', view: this.viewMode },
      { type: 'terminal', terminal: this.tui.status() },
      ...(this.draft ? [{ type: 'draft' as const, text: this.draft }] : [])
    ]
  }

  /**
   * A aba dorme se está parada há `after` ms (Fase 23): só no chat (o terminal é do usuário),
   * sem card esperando. Devolve se dormiu agora.
   */
  sleepIfIdle(after: number, now = Date.now()): boolean {
    if (this.disposed || this.viewMode !== 'chat' || this.approvals.size) return false
    if (this.session.idleFor(now) < after) return false
    return this.session.sleep()
  }

  /** Quantos cards de permissão (não perguntas) esperam resposta. */
  pendingCount(): number {
    let count = 0
    for (const approval of this.approvals.values()) {
      if (approval.event.toolName !== QUESTION_TOOL) count++
    }
    return count
  }

  /** Tem este card? */
  owns(requestId: string): boolean {
    return this.approvals.has(requestId)
  }

  /** Nega os cards de permissão que esperam resposta (o "não" falado). */
  denyPending(): void {
    for (const [id, approval] of this.approvals) {
      if (approval.event.toolName === QUESTION_TOOL) continue
      this.approvals.delete(id)
      approval.resolve({ allow: false, message: t('Usuário negou') })
      this.deliver({ type: 'permission-resolved', id, decision: 'deny' })
    }
  }

  /**
   * O Claude quer usar uma ferramenta que precisa de aprovação: decide pelo modo ou mostra o card.
   * Com o Jev ainda lendo um texto de fora desta resposta (Fase 117), espera a resposta dele.
   */
  requestApproval(request: ApprovalRequest): Promise<Approval> {
    const review = this.reviewPush(request)
    if (!this.outside.busy && !review) return this.approve(request)
    const outside = this.outside.busy ? this.outside.settled() : null
    return Promise.all([outside, review]).then(([, warning]) => this.approve(request, warning))
  }

  /**
   * Um `git push` com a revisão ligada (Fase 107): antes do card, a revisão do que vai subir. O
   * aviso volta para o card (null: nada achado, ou a revisão não se aplica).
   */
  private reviewPush(request: ApprovalRequest): Promise<string | null> | null {
    const review = this.options.reviewPush?.()
    if (!review || !isGitPush(request.toolName, request.input)) return null
    const cwd = pushCwd(commandOf(request.input), this.folder)
    if (!cwd) return null
    this.notice('info', t('Revisando o que vai no push antes do card…'))
    return review(cwd).then(
      ({ warning, commits }) => {
        if (!warning) {
          this.notice(
            'info',
            commits
              ? t('Revisão antes do push: nada achado em {n} commits.', { n: commits })
              : t('Revisão antes do push: nenhum commit novo para subir.')
          )
        }
        return warning
      },
      () => t('A revisão antes do push falhou: confira o diff antes de permitir.')
    )
  }

  private approve(request: ApprovalRequest, review: string | null = null): Promise<Approval> {
    if (request.signal?.aborted) {
      return Promise.resolve({ allow: false, message: t('O pedido foi cancelado.') })
    }
    const scope = permissionScope(request.toolName, request.input)
    let extra: Pick<PermissionRequestEvent, 'site' | 'always' | 'scope' | 'exact' | 'warning'> = {}
    // O Jev viu instruções para o agente num texto de fora (Fase 117): até o fim da resposta, nada
    // passa direto, e o card leva o aviso.
    const outside = request.toolName === QUESTION_TOOL ? null : this.outside.warning
    // A revisão achou algo no push (Fase 107): o card aparece, com o aviso, sem o "sempre".
    const held = !!outside || !!review
    // O pentester (Fase 99): o começo e as fases de ataque pedem o card; o resto passa direto.
    const pentest = pentestApproval(request.toolName, request.input)
    if (pentest === 'allow' && !held) return Promise.resolve({ allow: true })
    if (pentest) {
      extra = {
        always: 'none',
        warning: pentest === 'allow' ? undefined : (pentest.warning ?? undefined)
      }
    } else if (request.toolName.startsWith(BROWSER_PREFIX)) {
      const verdict = this.browser.check(request.toolName, request.input)
      if (verdict.allow) {
        if (!held) return Promise.resolve({ allow: true })
        extra = { always: 'none' }
      } else {
        extra = {
          ...(verdict.site ? { site: verdict.site } : {}),
          always: verdict.always ? 'site' : 'none'
        }
      }
    } else if (request.toolName === PLAN_TOOL || request.toolName === TRUST_TOOL) {
      // O plano tem os seus botões (aprovar e em que modo seguir); não há "sempre".
      extra = { always: 'none' }
    } else if (!held && request.toolName !== QUESTION_TOOL && this.alwaysAllowed.has(scope.key)) {
      return Promise.resolve({ allow: true })
    } else if (!held && this.acceptsEdit(request)) {
      return Promise.resolve({ allow: true })
    } else if (review) {
      extra = { always: 'none' }
    } else if (scope.label) {
      extra = { scope: scope.label, ...(scope.exact ? { exact: true } : {}) }
    }
    const warnings = [extra.warning, outside, review].filter(Boolean)
    if (warnings.length) extra.warning = warnings.join(' ')
    const id = randomUUID()
    return new Promise<Approval>((resolve) => {
      const event: PermissionRequestEvent = {
        type: 'permission-request',
        id,
        toolName: request.toolName,
        input: request.input,
        toolUseId: request.toolUseId,
        ...extra
      }
      this.approvals.set(id, { scope: scope.key, resolve, event })
      this.lastRequestAt = Date.now()
      // O Claude Code desistiu (Parar, turno encerrado, conexão fechada): o card some.
      request.signal?.addEventListener(
        'abort',
        () => {
          if (!this.approvals.delete(id)) return
          resolve({ allow: false, message: 'O pedido foi cancelado.' })
          this.deliver({ type: 'permission-resolved', id, decision: 'cancelled' })
        },
        { once: true }
      )
      // O painel aparece antes do evento, para o mascote já olhar para o lado certo.
      this.options.host.attention(this)
      this.deliver(event)
    })
  }

  /**
   * A resposta a um card de permissão (`denial` troca o motivo da negação, para o Claude).
   * `plan`: o plano editado no card (Fase 125), que vai no lugar do apresentado (ou, em
   * "Continuar planejando", no motivo). Devolve false se o card não é desta conversa.
   */
  answer(id: string, decision: PermissionDecision, denial?: string, plan?: string): boolean {
    const approval = this.approvals.get(id)
    // Perguntas se respondem pelo answerQuestion: liberadas sem respostas, o Claude entenderia que
    // o usuário não respondeu.
    if (!approval || approval.event.toolName === QUESTION_TOOL) return false
    const isPlan = approval.event.toolName === PLAN_TOOL
    // Os botões do plano só valem no card do plano, e o "sempre" só fora dele.
    if (isPlan && decision === 'allow-always') return false
    if (!isPlan && (decision === 'allow-edits' || decision === 'allow-auto')) return false
    // A confiança numa pasta é só sim ou não.
    if (approval.event.toolName === TRUST_TOOL && decision !== 'allow' && decision !== 'deny') {
      return false
    }
    this.approvals.delete(id)
    const input = approval.event.input as Record<string, unknown> | null
    const edited = isPlan && plan ? editedPlan(input?.plan, plan) : null
    const withPlan = edited && input ? { updatedInput: { ...input, plan: edited } } : {}
    if (decision === 'allow-always') {
      // No navegador, o "sempre" vale para o site; código na página e arquivos não têm "sempre".
      const { always, site } = approval.event
      if (always === 'site' && site) this.browser.allowSite(site)
      else if (!always) this.alwaysAllowed.add(approval.scope)
    }
    if (decision === 'deny') {
      approval.resolve({
        allow: false,
        message:
          denial ??
          (edited
            ? planDenial(edited)
            : isPlan
              ? t('O usuário quer continuar planejando. Pergunte o que ajustar no plano.')
              : t('Usuário negou'))
      })
    } else if (decision === 'allow-edits' || decision === 'allow-auto') {
      // Aprovado o plano, o Claude Code passa para o modo escolhido (sem isso, volta ao Pedir).
      const mode: PermissionMode = decision === 'allow-edits' ? 'acceptEdits' : 'auto'
      approval.resolve({
        allow: true,
        ...withPlan,
        updatedPermissions: [{ type: 'setMode', mode, destination: 'session' }]
      })
    } else {
      approval.resolve({ allow: true, ...withPlan })
    }
    this.deliver({ type: 'permission-resolved', id, decision, ...(edited ? { plan: edited } : {}) })
    return true
  }

  /** As respostas a uma pergunta do Claude (null pula). Devolve false se não é desta conversa. */
  answerQuestion(id: string, answers: unknown): boolean {
    const approval = this.approvals.get(id)
    if (!approval || approval.event.toolName !== QUESTION_TOOL) return false
    const input = approval.event.input as Record<string, unknown>
    if (answers === null) {
      this.approvals.delete(id)
      approval.resolve({ allow: false, message: t('O usuário preferiu não responder.') })
      this.deliver({ type: 'permission-resolved', id, decision: 'deny' })
      return true
    }
    const questions = parseQuestions(input)
    const checked = questions && checkAnswers(questions, answers)
    if (!checked) return true
    this.approvals.delete(id)
    approval.resolve({ allow: true, updatedInput: { ...input, answers: checked } })
    this.deliver({ type: 'permission-resolved', id, decision: 'answered', answers: checked })
    return true
  }

  /** A aba fechou ou o app está fechando: o processo do Claude Code vai embora. */
  dispose(): void {
    this.cancelApprovals()
    this.history.flush()
    this.session.dispose()
    this.tui.dispose()
    this.disposed = true
  }

  // ---- Modo terminal (Fase 17) ---------------------------------------------------------------

  get view(): ConversationView {
    return this.viewMode
  }

  /** A aba volta no modo terminal (ao abrir o Wisp): o processo sobe quando a aba aparecer. */
  presetView(view: ConversationView): void {
    this.viewMode = view
    this.options.host.emit(this, { type: 'view', view }, false)
  }

  /** A ficha do processo do terminal agora (os hooks dele trazem a mesma). */
  get terminalToken(): string | null {
    return this.tui.token
  }

  /**
   * Troca entre o chat e o terminal. A conversa é a mesma (o Claude Code retoma a sessão), então
   * só dá com ela parada.
   */
  async setView(view: ConversationView): Promise<void> {
    if (view === this.viewMode || this.disposed) return
    if (this.session.isBusy()) {
      this.notice('info', t('Espere a resposta terminar para trocar entre o chat e o terminal.'))
      return
    }
    this.viewMode = view
    this.options.host.emit(this, { type: 'view', view }, false)
    this.options.host.changed(this)
    if (view === 'terminal') await this.tui.start()
    else await this.tui.stop()
  }

  /** A página abriu o terminal da aba: o que ele já mostrou (e o processo sobe, se preciso). */
  attachTerminal(): string {
    return this.tui.attach()
  }

  /** O que a pessoa digitou no terminal. */
  terminalInput(data: string): void {
    this.tui.input(data)
  }

  resizeTerminal(cols: number, rows: number): void {
    this.tui.resize(cols, rows)
  }

  /** Um evento dos hooks do Claude Code do terminal desta aba. */
  terminalEvent(event: RelayEvent, pending: PendingReply | null): void {
    this.tui.event(event, pending)
  }

  /**
   * No modo Aceitar edições, o Wisp libera as edições de arquivos na pasta pessoal e nas pastas
   * de projetos, menos os ocultos (o Claude Code só libera sozinho a pasta de trabalho).
   */
  private acceptsEdit(request: ApprovalRequest): boolean {
    if (this.mode !== 'acceptEdits' || !EDIT_TOOLS.has(request.toolName)) return false
    const path = editedPath(request.input)
    const roots = [
      ...this.options.projectRoots().map(expandHome),
      ...(this.folderPath ? [this.folderPath] : [])
    ]
    return path !== null && editAllowed(path, roots, this.options.trustedDirs, homedir())
  }

  private cancelApprovals(): void {
    for (const [id, approval] of this.approvals) {
      approval.resolve({ allow: false, message: t('O usuário parou a resposta.') })
      this.approvals.delete(id)
      this.deliver({ type: 'permission-resolved', id, decision: 'cancelled' })
    }
  }
}
