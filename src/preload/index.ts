import { contextBridge, ipcRenderer, webUtils } from 'electron'
import type { IpcRendererEvent } from 'electron'
import { IPC, IPC_HOME, IPC_PENTEST } from '../shared/ipc'
import { IPC_DECIDE } from '../shared/ipc-decide'
import { IPC_DEPS } from '../shared/ipc-deps'
import { IPC_REQUESTS } from '../shared/ipc-requests'
import type { AvatarName } from '../shared/avatars'
import type { MascotAct } from '../shared/emotions'
import type {
  FocusState,
  Todo,
  BoardCard,
  PreviewState,
  Accessory,
  AgendaItem,
  ChatEvent,
  ClipboardOffer,
  DroppedFiles,
  Gaze,
  MascotIsland,
  MascotReaction,
  MascotState,
  MascotView,
  PanelView,
  SettingsSnapshot,
  SoundName,
  SoundSettings,
  TabsState,
  VoiceCommand,
  VoiceStatus,
  WindowState,
  WispApi,
  WorkbenchState
} from '../shared/ipc'

/** Liga um listener a um canal do main e devolve a função que o desliga. */
function subscribe<T extends unknown[]>(
  channel: string,
  listener: (...args: T) => void
): () => void {
  const handler = (_: IpcRendererEvent, ...args: unknown[]): void => listener(...(args as T))
  ipcRenderer.on(channel, handler)
  return () => ipcRenderer.removeListener(channel, handler)
}

// API mínima exposta ao renderer: só funções específicas, nunca o ipcRenderer cru.
const api: WispApi = {
  area: {
    image: () => ipcRenderer.invoke(IPC.areaImage),
    done: (rect) => ipcRenderer.send(IPC.areaDone, rect)
  },
  mascot: {
    dragStart: (offsetX, offsetY) => ipcRenderer.send(IPC.mascotDragStart, offsetX, offsetY),
    dragEnd: (withCtrl) => ipcRenderer.send(IPC.mascotDragEnd, withCtrl === true),
    click: () => ipcRenderer.send(IPC.mascotClick),
    ready: () => ipcRenderer.send(IPC.mascotReady),
    onState: (listener) => subscribe<[MascotView]>(IPC.mascotState, listener),
    onPulse: (listener) => subscribe<[]>(IPC.mascotPulse, listener),
    onGaze: (listener) => subscribe<[Gaze | null]>(IPC.mascotGaze, listener),
    onReact: (listener) => subscribe<[MascotReaction]>(IPC.mascotReact, listener),
    onAct: (listener) => subscribe<[MascotAct]>(IPC.mascotAct, listener),
    onAccessory: (listener) => subscribe<[Accessory | null]>(IPC.mascotAccessory, listener),
    onAvatar: (listener) => subscribe<[AvatarName]>(IPC.mascotAvatar, listener),
    onMotion: (listener) => subscribe<[boolean]>(IPC.mascotMotion, listener),
    onIsland: (listener) => subscribe<[MascotIsland]>(IPC.mascotIsland, listener),
    island: (action) => ipcRenderer.send(IPC.islandAction, action),
    onSound: (listener) => subscribe<[SoundName, number]>(IPC.mascotSound, listener),
    // Os bytes chegam como Uint8Array (o Buffer do main); a página quer o ArrayBuffer.
    onCustomSound: (listener) =>
      subscribe<[SoundName, Uint8Array | null]>(IPC.mascotCustomSound, (name, data) =>
        listener(
          name,
          data
            ? (data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer)
            : null
        )
      ),
    hover: (inside) => ipcRenderer.send(IPC.mascotHover, inside),
    activity: () => ipcRenderer.send(IPC.mascotActivity),
    playSound: (name) => ipcRenderer.send(IPC.soundPlay, name),
    drop: (dropped) => ipcRenderer.send(IPC.mascotDrop, dropped),
    pathForFile: (file) => webUtils.getPathForFile(file),
    menu: () => ipcRenderer.send(IPC.mascotMenu),
    onVoice: (listener) => subscribe<[VoiceCommand]>(IPC.voiceCommand, listener),
    voiceEvent: (event) => ipcRenderer.send(IPC.voiceEvent, event),
    onVoiceStatus: (listener) => subscribe<[VoiceStatus]>(IPC.voiceStatus, listener)
  },
  chat: {
    ready: () => ipcRenderer.send(IPC.chatReady),
    send: (conversation, text, attachments) =>
      ipcRenderer.send(IPC.chatSend, conversation, text, attachments),
    pathForFile: (file) => webUtils.getPathForFile(file),
    savePasted: (data, type) => ipcRenderer.invoke(IPC.chatPaste, data, type),
    stop: (conversation) => ipcRenderer.send(IPC.chatStop, conversation),
    editLast: (conversation, text, attachments) =>
      ipcRenderer.invoke(IPC.chatEditLast, conversation, text, attachments),
    rewindPreview: (conversation, turn) =>
      ipcRenderer.invoke(IPC.chatRewindPreview, conversation, turn),
    rewind: (conversation, turn, files) =>
      ipcRenderer.invoke(IPC.chatRewind, conversation, turn, files),
    fork: (conversation, turn) => ipcRenderer.invoke(IPC.chatFork, conversation, turn),
    aside: (conversation, question) => ipcRenderer.invoke(IPC.chatAside, conversation, question),
    saveDraft: (conversation, text) => ipcRenderer.send(IPC.chatDraft, conversation, text),
    exportMarkdown: (conversation) => ipcRenderer.invoke(IPC.chatExport, conversation),
    newConversation: (conversation) => ipcRenderer.send(IPC.chatNew, conversation),
    hide: () => ipcRenderer.send(IPC.chatHide),
    maximize: () => ipcRenderer.send(IPC.windowMaximize),
    setWindowMode: (mode) => ipcRenderer.send(IPC.windowMode, mode),
    home: () => ipcRenderer.invoke(IPC.homeSnapshot),
    dock: () => ipcRenderer.send(IPC.windowDock),
    onWindowState: (listener) => subscribe<[WindowState]>(IPC.windowState, listener),
    setModel: (conversation, choice) => ipcRenderer.send(IPC.chatModel, conversation, choice),
    compact: (conversation, instructions) =>
      ipcRenderer.send(IPC.chatCompact, conversation, instructions ?? ''),
    setView: (conversation, view) => ipcRenderer.send(IPC.chatView, conversation, view),
    setProvider: (conversation, provider) =>
      ipcRenderer.send(IPC.chatProvider, conversation, provider),
    setMode: (conversation, mode) => ipcRenderer.send(IPC.chatMode, conversation, mode),
    answerPermission: (id, decision, plan) =>
      ipcRenderer.send(IPC.chatPermission, id, decision, plan),
    answerQuestion: (id, answers) => ipcRenderer.send(IPC.chatAnswer, id, answers),
    onEvent: (listener) => subscribe<[string, ChatEvent]>(IPC.chatEvent, listener),
    onMood: (listener) => subscribe<[MascotState]>(IPC.chatMood, listener),
    onShown: (listener) => subscribe<[]>(IPC.chatShown, listener),
    onAttach: (listener) => subscribe<[DroppedFiles]>(IPC.chatAttach, listener),
    activity: () => ipcRenderer.send(IPC.chatActivity),
    captureScreen: () => ipcRenderer.invoke(IPC.chatCapture),
    captureArea: () => ipcRenderer.invoke(IPC.chatCaptureArea),
    reviewUndo: (conversation, turn, files) =>
      ipcRenderer.invoke(IPC.chatReviewUndo, conversation, turn, files),
    changes: (conversation) => ipcRenderer.invoke(IPC.chatChanges, conversation),
    undoChanges: (conversation, files) =>
      ipcRenderer.invoke(IPC.chatChangesUndo, conversation, files),
    onClipboard: (listener) => subscribe<[ClipboardOffer | null]>(IPC.chatClipboard, listener),
    takeClipboard: (id) => ipcRenderer.invoke(IPC.chatClipboardUse, id),
    dismissClipboard: (id) => ipcRenderer.send(IPC.chatClipboardDismiss, id),
    copied: () => ipcRenderer.send(IPC.chatCopied),
    onCompose: (listener) => subscribe<[string]>(IPC.chatCompose, listener)
  },
  tui: {
    attach: (conversation) => ipcRenderer.invoke(IPC.tuiAttach, conversation),
    input: (conversation, data) => ipcRenderer.send(IPC.tuiInput, conversation, data),
    resize: (conversation, cols, rows) => ipcRenderer.send(IPC.tuiResize, conversation, cols, rows),
    onData: (listener) => subscribe<[string, string]>(IPC.tuiData, listener)
  },
  tabs: {
    onState: (listener) => subscribe<[TabsState]>(IPC.tabsState, listener),
    create: () => ipcRenderer.send(IPC.tabsNew),
    createAnonymous: () => ipcRenderer.send(IPC.tabsNewAnonymous),
    close: (id) => ipcRenderer.send(IPC.tabsClose, id),
    show: (id) => ipcRenderer.send(IPC.tabsShow, id),
    focus: (pane) => ipcRenderer.send(IPC.tabsFocus, pane),
    split: (dir) => ipcRenderer.send(IPC.tabsSplit, dir ?? 'row'),
    drop: (tab, target, zone) => ipcRenderer.send(IPC.tabsDrop, tab, target, zone),
    resize: (path, sizes) => ipcRenderer.send(IPC.tabsResize, path, sizes),
    unsplit: (pane) => ipcRenderer.send(IPC.tabsUnsplit, pane),
    openSession: (sessionId) => ipcRenderer.send(IPC.tabsOpenSession, sessionId),
    projects: () => ipcRenderer.invoke(IPC.tabsProjects),
    openFolder: (path, worktree) => ipcRenderer.invoke(IPC.tabsOpenFolder, path, worktree === true),
    reviewPr: (conversation, reference) =>
      ipcRenderer.invoke(IPC.tabsReviewPr, conversation, reference),
    worktreeStatus: (conversation) => ipcRenderer.invoke(IPC.worktreeStatus, conversation),
    worktreeJoin: (conversation) => ipcRenderer.invoke(IPC.worktreeJoin, conversation),
    worktreeDiscard: (conversation) => ipcRenderer.invoke(IPC.worktreeDiscard, conversation),
    worktreePr: (conversation) => ipcRenderer.invoke(IPC.worktreePr, conversation)
  },
  voice: {
    toggle: () => ipcRenderer.send(IPC.voiceToggle),
    cancel: () => ipcRenderer.send(IPC.voiceCancel),
    test: () => ipcRenderer.invoke(IPC.voiceTest),
    onStatus: (listener) => subscribe<[VoiceStatus]>(IPC.voiceStatus, listener),
    onLevel: (listener) => subscribe<[number]>(IPC.voiceLevel, listener)
  },
  sound: {
    get: () => ipcRenderer.invoke(IPC.soundGet),
    set: (enabled) => ipcRenderer.send(IPC.soundSet, enabled),
    onChanged: (listener) => subscribe<[SoundSettings]>(IPC.soundChanged, listener)
  },
  agenda: {
    onNext: (listener) => subscribe<[AgendaItem | null]>(IPC.agendaNext, listener)
  },
  summary: {
    get: () => ipcRenderer.invoke(IPC.summaryGet),
    saveImage: (png) => ipcRenderer.invoke(IPC.summaryImage, png),
    onShow: (listener) => subscribe<[]>(IPC.summaryShow, listener)
  },
  skills: {
    list: () => ipcRenderer.invoke(IPC.skillsList),
    pick: () => ipcRenderer.invoke(IPC.skillsPick),
    install: () => ipcRenderer.invoke(IPC.skillsInstall),
    remove: (name) => ipcRenderer.invoke(IPC.skillsRemove, name),
    openFolder: () => ipcRenderer.send(IPC.skillsOpenFolder),
    text: (name) => ipcRenderer.invoke(IPC.skillsText, name)
  },
  openrouter: {
    models: () => ipcRenderer.invoke(IPC.openrouterModels),
    setKey: (key) => ipcRenderer.invoke(IPC.openrouterSetKey, key),
    clearKey: () => ipcRenderer.invoke(IPC.openrouterClearKey)
  },
  calendar: {
    addLink: (url, name) => ipcRenderer.invoke(IPC.calendarAddLink, url, name),
    removeLink: (id) => ipcRenderer.invoke(IPC.calendarRemoveLink, id)
  },
  diagnostics: {
    run: () => ipcRenderer.invoke(IPC.diagnosticsRun),
    copy: () => ipcRenderer.send(IPC.diagnosticsCopy),
    issue: () => ipcRenderer.send(IPC.diagnosticsIssue),
    action: (action) => ipcRenderer.invoke(IPC.diagnosticsAction, action),
    onView: (listener) => subscribe<[PanelView]>(IPC.panelView, listener),
    welcomeDone: () => ipcRenderer.send(IPC.welcomeDone)
  },
  telegram: {
    status: () => ipcRenderer.invoke(IPC.telegramStatus),
    token: (token) => ipcRenderer.invoke(IPC.telegramToken, token),
    pair: () => ipcRenderer.invoke(IPC.telegramPair),
    forget: () => ipcRenderer.invoke(IPC.telegramForget)
  },
  phone: {
    pair: (server, token) => ipcRenderer.invoke(IPC.phonePair, server, token),
    link: () => ipcRenderer.invoke(IPC.phoneLink),
    confirm: () => ipcRenderer.invoke(IPC.phoneConfirm),
    cancel: () => ipcRenderer.send(IPC.phoneCancel),
    disable: () => ipcRenderer.invoke(IPC.phoneDisable),
    unpair: () => ipcRenderer.invoke(IPC.phoneUnpair)
  },
  settings: {
    get: () => ipcRenderer.invoke(IPC.settingsGet),
    set: (patch) => ipcRenderer.invoke(IPC.settingsSet, patch),
    onChanged: (listener) => subscribe<[SettingsSnapshot]>(IPC.settingsChanged, listener),
    openFile: (which) => ipcRenderer.send(IPC.settingsOpenFile, which),
    relaunch: () => ipcRenderer.send(IPC.settingsRelaunch),
    runTask: (id) => ipcRenderer.invoke(IPC.settingsRunTask, id),
    previewMascot: (preview) => ipcRenderer.send(IPC.mascotPreview, preview),
    onShow: (listener) => subscribe<[]>(IPC.settingsShow, listener)
  },
  prompts: {
    list: () => ipcRenderer.invoke(IPC.promptsList),
    expand: (conversation, name) => ipcRenderer.invoke(IPC.promptsExpand, conversation, name)
  },
  files: {
    view: (path) => ipcRenderer.invoke(IPC.filesView, path)
  },
  remoteChat: {
    state: () => ipcRenderer.invoke(IPC.remoteChatState),
    forget: () => ipcRenderer.invoke(IPC.remoteChatForget)
  },
  board: {
    list: () => ipcRenderer.invoke(IPC.boardList),
    add: (title, prompt, folder) => ipcRenderer.invoke(IPC.boardAdd, title, prompt, folder),
    action: (action, card, column) => ipcRenderer.invoke(IPC.boardAction, action, card, column),
    onChanged: (listener) => subscribe<[BoardCard[]]>(IPC.boardChanged, listener),
    issues: () => ipcRenderer.invoke(IPC.boardIssues),
    fromIssue: (url, folder) => ipcRenderer.invoke(IPC.boardFromIssue, url, folder)
  },
  home: {
    agenda: (from, to) => ipcRenderer.invoke(IPC_HOME.agenda, from, to),
    activity: (days) => ipcRenderer.invoke(IPC_HOME.activity, days),
    feed: () => ipcRenderer.invoke(IPC_HOME.feed),
    note: (text) => ipcRenderer.invoke(IPC_HOME.note, text),
    todos: () => ipcRenderer.invoke(IPC_HOME.todos),
    changeTodo: (change) => ipcRenderer.invoke(IPC_HOME.todoChange, change),
    onTodos: (listener) => subscribe<[Todo[]]>(IPC_HOME.todosChanged, listener),
    habits: () => ipcRenderer.invoke(IPC_HOME.habits),
    changeHabit: (change) => ipcRenderer.invoke(IPC_HOME.habitChange, change),
    focus: () => ipcRenderer.invoke(IPC_HOME.focus),
    focusAction: (action) => ipcRenderer.invoke(IPC_HOME.focusAction, action),
    onFocus: (listener) => subscribe<[FocusState]>(IPC_HOME.focusChanged, listener),
    music: () => ipcRenderer.invoke(IPC_HOME.music),
    musicAction: (action) => ipcRenderer.invoke(IPC_HOME.musicAction, action),
    weather: () => ipcRenderer.invoke(IPC_HOME.weather),
    weatherPlace: (name) => ipcRenderer.invoke(IPC_HOME.weatherPlace, name)
  },
  decide: {
    status: () => ipcRenderer.invoke(IPC_DECIDE.status),
    setTypesafeKey: (key) => ipcRenderer.invoke(IPC_DECIDE.setKey, key),
    clearTypesafeKey: () => ipcRenderer.invoke(IPC_DECIDE.clearKey),
    test: () => ipcRenderer.invoke(IPC_DECIDE.test),
    recent: () => ipcRenderer.invoke(IPC_DECIDE.recent)
  },
  deps: {
    state: () => ipcRenderer.invoke(IPC_DEPS.state),
    run: () => ipcRenderer.invoke(IPC_DEPS.run)
  },
  requests: {
    list: () => ipcRenderer.invoke(IPC_REQUESTS.list),
    clear: () => ipcRenderer.invoke(IPC_REQUESTS.clear),
    send: (spec) => ipcRenderer.invoke(IPC_REQUESTS.send, spec),
    scope: () => ipcRenderer.invoke(IPC_REQUESTS.scope),
    onChanged: (listener) => subscribe<[]>(IPC_REQUESTS.changed, listener)
  },
  pentest: {
    state: () => ipcRenderer.invoke(IPC_PENTEST.state),
    onChanged: (listener) => subscribe<[]>(IPC_PENTEST.changed, listener),
    saveEngagement: (engagement) => ipcRenderer.invoke(IPC_PENTEST.engagement, engagement),
    removeEngagement: (id) => ipcRenderer.invoke(IPC_PENTEST.removeEngagement, id),
    activate: (id) => ipcRenderer.invoke(IPC_PENTEST.activate, id),
    run: (id) => ipcRenderer.invoke(IPC_PENTEST.run, id),
    findings: (id) => ipcRenderer.invoke(IPC_PENTEST.findings, id),
    triage: (run, finding, triage, note) =>
      ipcRenderer.invoke(IPC_PENTEST.triage, run, finding, triage, note),
    start: (request) => ipcRenderer.invoke(IPC_PENTEST.start, request),
    stop: (run) => ipcRenderer.invoke(IPC_PENTEST.stop, run),
    evidence: (run, finding, url) => ipcRenderer.invoke(IPC_PENTEST.evidence, run, finding, url),
    openReport: (run, outside) => ipcRenderer.invoke(IPC_PENTEST.openReport, run, outside),
    openFolder: (run) => ipcRenderer.invoke(IPC_PENTEST.openFolder, run),
    lab: () => ipcRenderer.invoke(IPC_PENTEST.lab),
    labAction: (action, service) => ipcRenderer.invoke(IPC_PENTEST.labAction, action, service),
    detect: (folder) => ipcRenderer.invoke(IPC_PENTEST.detect, folder),
    pickRunbook: () => ipcRenderer.invoke(IPC_PENTEST.pickRunbook),
    cancel: (conversation, run) => ipcRenderer.invoke(IPC_PENTEST.cancel, conversation, run),
    detach: () => ipcRenderer.invoke(IPC_PENTEST.detach),
    attach: (run) => ipcRenderer.invoke(IPC_PENTEST.attach, run),
    link: (run) => ipcRenderer.invoke(IPC_PENTEST.link, run),
    runbooks: () => ipcRenderer.invoke(IPC_PENTEST.runbooks),
    runbook: (name) => ipcRenderer.invoke(IPC_PENTEST.runbook, name)
  },
  memory: {
    list: (folder) => ipcRenderer.invoke(IPC.memoryList, folder),
    preview: (id, folder, text) => ipcRenderer.invoke(IPC.memoryPreview, id, folder, text),
    save: (id, folder, text, fingerprint) =>
      ipcRenderer.invoke(IPC.memorySave, id, folder, text, fingerprint),
    notes: () => ipcRenderer.invoke(IPC.memoryNotes),
    undo: (id) => ipcRenderer.invoke(IPC.memoryUndo, id),
    model: (action) => ipcRenderer.invoke(IPC.memoryModel, action),
    cleanup: (action) => ipcRenderer.invoke(IPC.memoryCleanup, action)
  },
  agents: {
    list: (folder) => ipcRenderer.invoke(IPC.agentsList, folder),
    preview: (spec, folder) => ipcRenderer.invoke(IPC.agentsPreview, spec, folder),
    save: (spec, folder, fingerprint) =>
      ipcRenderer.invoke(IPC.agentsSave, spec, folder, fingerprint),
    remove: (scope, file, folder) => ipcRenderer.invoke(IPC.agentsRemove, scope, file, folder)
  },
  usage: {
    report: (days) => ipcRenderer.invoke(IPC.usageReport, days),
    export: (days) => ipcRenderer.invoke(IPC.usageExport, days)
  },
  preview: {
    open: (target, folder, fresh) => ipcRenderer.invoke(IPC.previewOpen, target, folder, fresh),
    capture: () => ipcRenderer.invoke(IPC.previewCapture),
    pick: () => ipcRenderer.invoke(IPC.previewPick),
    sendErrors: () => ipcRenderer.invoke(IPC.previewErrors),
    selectTab: (id) => ipcRenderer.send(IPC.previewTab, id, false),
    closeTab: (id) => ipcRenderer.send(IPC.previewTab, id, true),
    width: (px) => ipcRenderer.send(IPC.previewWidth, px),
    detach: (on) => ipcRenderer.send(IPC.previewDetach, on),
    reload: () => ipcRenderer.send(IPC.previewReload),
    close: () => ipcRenderer.send(IPC.previewClose),
    get: () => ipcRenderer.invoke(IPC.previewGet),
    onState: (listener) => subscribe<[PreviewState]>(IPC.previewState, listener),
    go: (step) => ipcRenderer.send(IPC.previewGo, step),
    external: () => ipcRenderer.send(IPC.previewExternal),
    bounds: (bounds) => ipcRenderer.send(IPC.previewBounds, bounds)
  },
  workbench: {
    get: () => ipcRenderer.invoke(IPC.workbenchGet),
    set: (change) => ipcRenderer.send(IPC.workbenchSet, change),
    onState: (listener) => subscribe<[WorkbenchState]>(IPC.workbenchState, listener)
  },
  shell: {
    create: (folder) => ipcRenderer.invoke(IPC.shellCreate, folder),
    paste: (text, folder) => ipcRenderer.invoke(IPC.shellPaste, text, folder),
    launches: (folder) => ipcRenderer.invoke(IPC.launchList, folder),
    launch: (folder, command) => ipcRenderer.invoke(IPC.launchRun, folder, command),
    close: (id) => ipcRenderer.send(IPC.shellClose, id),
    attach: (id) => ipcRenderer.invoke(IPC.shellAttach, id),
    input: (id, data) => ipcRenderer.send(IPC.shellInput, id, data),
    resize: (id, cols, rows) => ipcRenderer.send(IPC.shellResize, id, cols, rows),
    onData: (listener) => subscribe<[string, string]>(IPC.shellData, listener)
  },
  portable: {
    export: (withHistory) => ipcRenderer.invoke(IPC.portableExport, withHistory),
    pick: () => ipcRenderer.invoke(IPC.portablePick),
    import: () => ipcRenderer.invoke(IPC.portableImport)
  },
  mcp: {
    list: () => ipcRenderer.invoke(IPC.mcpList),
    preview: (change) => ipcRenderer.invoke(IPC.mcpPreview, change),
    apply: (change, fingerprint) => ipcRenderer.invoke(IPC.mcpApply, change, fingerprint)
  },
  history: {
    list: () => ipcRenderer.invoke(IPC.historyList),
    open: (id, at) => ipcRenderer.invoke(IPC.historyOpen, id, at),
    search: (query) => ipcRenderer.invoke(IPC.historySearch, query),
    remove: (id) => ipcRenderer.invoke(IPC.historyDelete, id),
    pin: (id, pinned) => ipcRenderer.invoke(IPC.historyPin, id, pinned),
    exportMarkdown: (id) => ipcRenderer.invoke(IPC.historyExport, id)
  },
  sessions: {
    get: () => ipcRenderer.invoke(IPC.sessionsGet),
    onChanged: (listener) => subscribe<[]>(IPC.sessionsChanged, listener),
    onShow: (listener) => subscribe<[]>(IPC.sessionsShow, listener),
    answer: (sessionId, requestId, answer) =>
      ipcRenderer.send(IPC.sessionsAnswer, sessionId, requestId, answer),
    focus: (sessionId) => ipcRenderer.invoke(IPC.sessionsFocus, sessionId),
    openFolder: (sessionId) => ipcRenderer.send(IPC.sessionsFolder, sessionId),
    continueInChat: (sessionId) => ipcRenderer.send(IPC.sessionsContinue, sessionId),
    forget: (sessionId) => ipcRenderer.send(IPC.sessionsForget, sessionId),
    previewHooks: (action) => ipcRenderer.invoke(IPC.hooksPreview, action),
    applyHooks: (action, fingerprint) => ipcRenderer.invoke(IPC.hooksApply, action, fingerprint)
  }
}

contextBridge.exposeInMainWorld('wisp', api)
