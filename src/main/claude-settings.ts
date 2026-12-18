// As configurações com que o Wisp sobe o Claude Code: as ferramentas liberadas, os arquivos de
// segredos que sempre pedem aprovação, o hook que manda todo Bash para o card, o --settings do
// modo terminal e as opções de uma conversa.

import { PENTEST_ASK } from './pentest-store'
import { EDIT_MATCHER, SNAPSHOT_ARG } from './turn-snapshot'
import { homedir } from 'os'
import { PERMISSION_MODES } from '../shared/ipc'
import type { PermissionMode, Provider } from '../shared/ipc'
import { WRAPPER_PATH } from './hooks/install'
import { HOOK_EVENTS, RELAY_ARG, STATUS_ARG, TAB_ARG } from './hooks/protocol'
import { shellQuote } from './launcher'
import {
  ASK_FOR_BASH,
  ASK_FOR_PENTEST,
  MODE_FILE_ENV,
  MODE_HOOK_ARG,
  PENTEST_RUNNERS
} from './mode-hook'
import type { OpenRouterModel } from './openrouter'
import { IS_WINDOWS } from './platform'
import { selfCommandOf } from './self-command'

/** Ferramentas que o Claude usa sem pedir permissão (seção 5.4 da especificação). */
export const SAFE_TOOLS = [
  'Read',
  'Glob',
  'Grep',
  'WebSearch',
  'WebFetch',
  'mcp__desktop__open_url',
  'mcp__desktop__list_apps',
  'mcp__desktop__list_projects',
  'mcp__desktop__notify',
  // Lembretes: só mexem no próprio Wisp, como a notificação.
  'mcp__desktop__set_reminder',
  'mcp__desktop__list_reminders',
  'mcp__desktop__cancel_reminder',
  // Música: tocar, pausar e volume do player não mudam nada na máquina.
  'mcp__desktop__media_status',
  'mcp__desktop__media_control',
  'mcp__desktop__media_volume',
  // Fase 13: só leitura (os seus PRs, a agenda, o resumo da semana).
  'mcp__desktop__github_status',
  'mcp__desktop__list_events',
  'mcp__desktop__weekly_summary',
  // Fase 27: as emoções e as danças do mascote só mexem no desenho dele.
  'mcp__desktop__express',
  // Fase 79: a memória pessoal só mexe nos arquivos do próprio Wisp, à vista e com o desfazer.
  'mcp__desktop__memory_save',
  'mcp__desktop__memory_forget',
  // Fase 80: buscar no que o Wisp lembra é só leitura.
  'mcp__desktop__memory_search',
  // Fase 83: listar as tarefas é só leitura (agendar e cancelar pedem o card).
  'mcp__desktop__list_tasks',
  // Fase 95: a sua lista de tarefas é do próprio Wisp, à vista no Início e com o desfazer.
  'mcp__desktop__todo_add',
  'mcp__desktop__todo_list',
  'mcp__desktop__todo_done',
  // Fase 108: a previsão do tempo é só leitura (a Open-Meteo, sem conta).
  'mcp__desktop__weather',
  // Fase 113: ver o quadro e pôr um cartão em A fazer só mexem no quadro do Wisp, à vista
  // (começar um cartão pede o card).
  'mcp__desktop__board_list',
  'mcp__desktop__board_add',
  'mcp__desktop__board_status',
  // Fase 57: abrir, ver e ler a página do navegador da bancada (só desta máquina, à sua vista)
  // e ler o terminal do próprio Claude. Clicar, preencher e rodar passam pelo card.
  'mcp__desktop__preview_open',
  'mcp__desktop__preview_screenshot',
  'mcp__desktop__preview_read',
  'mcp__desktop__preview_console',
  'mcp__desktop__preview_tabs',
  'mcp__desktop__preview_resize',
  'mcp__desktop__terminal_read'
]

/**
 * As ferramentas que sempre pedem o card, em qualquer modo (a regra "ask" vale até no
 * Automático): agendar e cancelar uma tarefa (Fase 83), que agem no futuro sem ninguém olhando,
 * propor uma skill (Fase 86), começar um cartão do quadro (Fase 113) e classificar em lote pelo
 * Jev (Fase 118).
 */
export const ALWAYS_ASK = [
  'mcp__desktop__schedule_task',
  'mcp__desktop__cancel_task',
  // Fase 86: criar ou mudar uma skill mexe na sua configuração do Claude Code.
  'mcp__desktop__propose_skill',
  // Fase 113: é outro Claude rodando sozinho, com a sua cota.
  'mcp__desktop__board_start',
  // Fase 118: os itens saem da máquina, para o provedor do Jev.
  'mcp__desktop__classify'
]

/** As regras "ask" das configurações do Claude Code: os arquivos de segredos e o ALWAYS_ASK. */
const askRules = (): string[] => [
  ...SENSITIVE_PATHS.map((path) => `Read(${path})`),
  ...ALWAYS_ASK,
  // Fase 99: o começo e o ataque do pentester passam pelo Wisp, mesmo com o allow do projeto.
  ...PENTEST_ASK
]

/** Ferramenta do servidor `desktop` que mostra o card de permissão (seção 5.4). */
export const PERMISSION_TOOL = 'mcp__desktop__approve'

/**
 * Arquivos de segredos (chaves, tokens, senhas de navegador). O Read continua liberado no
 * resto da máquina, mas ler estes pede aprovação: sem isso, um texto malicioso numa página
 * lida pelo WebFetch poderia levar o Claude a ler uma chave e mandá-la para fora sem ninguém ver.
 */
const SENSITIVE_PATHS = [
  '~/.ssh/**',
  '~/.gnupg/**',
  '~/.aws/**',
  '~/.azure/**',
  '~/.config/gcloud/**',
  '~/.kube/**',
  '~/.docker/config.json',
  '~/.netrc',
  '~/.pgpass',
  '~/.git-credentials',
  '~/.config/gh/**',
  '~/.claude/.credentials.json',
  '~/.local/share/keyrings/**',
  '~/.password-store/**',
  '~/.mozilla/**',
  '~/.config/google-chrome/**',
  '~/.config/chromium/**',
  '~/.config/BraveSoftware/**',
  // No Windows (Fase 33): os perfis dos navegadores e as credenciais em %APPDATA%.
  '~/AppData/Roaming/Mozilla/**',
  '~/AppData/Local/Google/Chrome/User Data/**',
  '~/AppData/Local/Microsoft/Edge/User Data/**',
  '~/AppData/Local/BraveSoftware/**',
  '~/AppData/Roaming/gcloud/**',
  '~/AppData/Roaming/GitHub CLI/**',
  '//**/.env',
  '//**/.env.*'
]

/** Um padrão de SENSITIVE_PATHS como expressão regular (só o que eles usam: ~/, //, * e **). */
function sensitiveRegex(glob: string, home: string): RegExp {
  const anywhere = glob.startsWith('//**/')
  const rest = anywhere ? glob.slice(5) : glob.slice(2)
  const body = rest
    .split(/(\*\*\/|\*\*|\*)/)
    .map((part) =>
      part === '**/'
        ? '(?:.*/)?'
        : part === '**'
          ? '.*'
          : part === '*'
            ? '[^/]*'
            : part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    )
    .join('')
  const base = home
    .replaceAll('\\', '/')
    .replace(/\/+$/, '')
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(anywhere ? `(?:^|/)${body}$` : `^${base}/${body}$`, IS_WINDOWS ? 'i' : '')
}

/**
 * Um arquivo de segredos (Fase 34): o painel não mostra o que o Claude só lê com aprovação. As
 * barras do Windows valem como as do Linux.
 */
export function isSensitivePath(path: string, home = homedir()): boolean {
  const normal = path.replaceAll('\\', '/')
  return SENSITIVE_PATHS.some((glob) => sensitiveRegex(glob, home).test(normal))
}

export { MODE_FILE_ENV }

/**
 * Configurações extras da sessão (--settings):
 * - um hook que manda todo comando Bash para a aprovação. Sem ele o Claude Code roda sozinho
 *   comandos que considera só de leitura (ps, whoami, ls na pasta de trabalho, e também um `cat`
 *   de uma chave). No modo Automático ele fica quieto (quem decide é o classificador do Claude
 *   Code), menos para os comandos que rodam o pentester (PENTEST_RUNNERS). O modo vem de um
 *   arquivo, porque muda no meio da conversa e o --settings não.
 * - as regras "ask" dos arquivos de segredos.
 */
const BASH_HOOK =
  `if [ "$(cat "$${MODE_FILE_ENV}" 2>/dev/null)" = auto ]; then ` +
  `{ grep -qE '${PENTEST_RUNNERS}' && printf %s '${ASK_FOR_PENTEST}'; } || true; ` +
  `else printf %s '${ASK_FOR_BASH}'; fi`

/**
 * O hook do Bash: no Linux, a linha de shell; no Windows, a forma exec (command + args, sem shell),
 * rodando o próprio Wisp, que lê o modo e responde (mode-hook.ts). Um hook de shell no Windows
 * rodaria no Git Bash ou no PowerShell, conforme a máquina.
 */
function bashHook(): Record<string, unknown> {
  const selfCommand = selfCommandOf()
  if (IS_WINDOWS && selfCommand) {
    return {
      type: 'command',
      command: selfCommand.command,
      args: [...selfCommand.args, MODE_HOOK_ARG]
    }
  }
  return { type: 'command', command: BASH_HOOK }
}

/**
 * O hook que guarda a cópia de antes de cada edição (Fase 42, turn-snapshot.ts): o relay do Wisp
 * com --snapshot. No Windows, o próprio Wisp na forma exec; sem saber o executável, nada (o card
 * do fim do turno mostra o que mudou, sem desfazer).
 */
function snapshotHook(relay = WRAPPER_PATH): Record<string, unknown> | null {
  if (!IS_WINDOWS)
    return { type: 'command', command: `${shellQuote(relay)} ${SNAPSHOT_ARG}`, timeout: 10 }
  const self = selfCommandOf()
  return self
    ? {
        type: 'command',
        command: self.command,
        args: [...self.args, RELAY_ARG, SNAPSHOT_ARG],
        timeout: 10
      }
    : null
}

/** As configurações extras do chat (--settings). */
export function sessionSettings(): string {
  const snapshot = snapshotHook()
  return JSON.stringify({
    permissions: { ask: askRules() },
    hooks: {
      PreToolUse: [
        { matcher: 'Bash', hooks: [bashHook()] },
        ...(snapshot ? [{ matcher: EDIT_MATCHER, hooks: [snapshot] }] : [])
      ]
    }
  })
}

/**
 * As configurações do Claude Code do modo terminal (--settings): as do chat (o hook que manda
 * todo Bash para a aprovação, os arquivos de segredos), mais os hooks e a linha de status da aba,
 * pelo relay do Wisp. Valem só para aquele processo: o settings.json do usuário não muda.
 */
export function terminalSettings(tab: string, relay = WRAPPER_PATH): string {
  const command = (...parts: string[]): string => [shellQuote(relay), ...parts].join(' ')
  // No Windows (Fase 35), o relay é o próprio Wisp na forma exec (sem shell). Sem saber o
  // executável, os pedidos aparecem só no próprio terminal.
  const windows = IS_WINDOWS ? selfCommandOf() : null
  const relayHook = (...parts: string[]): Record<string, unknown> =>
    windows
      ? { command: windows.command, args: [...windows.args, RELAY_ARG, ...parts] }
      : { command: command(...parts) }
  const hooks: Record<string, unknown[]> = {
    PreToolUse: [{ matcher: 'Bash', hooks: [bashHook()] }]
  }
  if (IS_WINDOWS && !windows) {
    return JSON.stringify({
      permissions: { ask: askRules() },
      hooks
    })
  }
  for (const { event, timeout, async } of HOOK_EVENTS) {
    // A mensagem vai antes de tudo: sem esperar por ela, os hooks em segundo plano podem chegar
    // fora de ordem, e a mensagem apareceria depois das ferramentas que ela pediu.
    const background = async && event !== 'UserPromptSubmit'
    hooks[event] = [
      ...(hooks[event] ?? []),
      {
        hooks: [
          {
            type: 'command',
            ...relayHook(TAB_ARG, tab, event),
            timeout,
            ...(background ? { async: true } : {})
          }
        ]
      }
    ]
  }
  return JSON.stringify({
    permissions: { ask: askRules() },
    hooks,
    statusLine: {
      type: 'command',
      command: windows
        ? windowsStatusCommand(windows.command, windows.args, tab)
        : command(STATUS_ARG, tab),
      padding: 0
    }
  })
}

/**
 * Um pedaço que o bash e o PowerShell leem igual sem aspas: letras (com acento), algarismos e
 * `_ . : / -`, sem começar por `-`. Nada que um dos dois trate de outro jeito (o espaço, as aspas,
 * o `$`, a crase, a vírgula do PowerShell, o `&`, o `;`, os parênteses e as chaves).
 */
const PLAIN_PART = /^[\p{L}\p{N}_.:/][\p{L}\p{N}_.:/-]*$/u

/**
 * A linha de status no Windows (Fase 36). Ela só aceita uma linha de shell (sem a forma exec), e o
 * Claude Code a roda no bash do Git para Windows ou, sem ele, no PowerShell: o próprio Wisp com as
 * barras normais (que os dois entendem), e nada além da ficha da aba, que é hexadecimal. Sem
 * espaço nem símbolo no caminho (o comum), a linha vai sem aspas e roda nos dois (Fase 40); com
 * eles, entre aspas simples, que só o bash roda (no PowerShell, a linha de status fica a dele).
 */
export function windowsStatusCommand(command: string, args: string[], tab: string): string {
  const parts = [command, ...args].map((part) => part.replaceAll('\\', '/'))
  const plain = parts.every((part) => PLAIN_PART.test(part))
  const path = (part: string): string => (plain ? part : shellQuote(part))
  return [...parts.map(path), RELAY_ARG, STATUS_ARG, tab].join(' ')
}

/** Como subir o Claude Code interativo do modo terminal (num pty). */
export interface TerminalLaunch {
  file: string
  args: string[]
  env: NodeJS.ProcessEnv
  cwd: string
}

/** O modo como o CLI o informa: "manual" é o nome novo do "default". */
export function modeOf(value: unknown): PermissionMode | null {
  if (value === 'manual') return 'default'
  return PERMISSION_MODES.includes(value as PermissionMode) ? (value as PermissionMode) : null
}

export interface ClaudeOptions {
  /** Comando ou caminho do CLI (config.claudePath). */
  claudePath: string
  /**
   * Prepara e devolve a pasta de trabalho do processo (o workspace do Wisp, com o CLAUDE.md da
   * persona). É chamada a cada vez que um processo sobe, então a pasta pode ser recriada.
   */
  workspace: () => string
  allowedTools: string[]
  /**
   * O que vai no --append-system-prompt: a persona do Wisp. Uma função é chamada a cada processo
   * que sobe (a memória pessoal entra assim, Fase 79).
   */
  appendSystemPrompt: string | (() => string)
  /**
   * O arquivo do --mcp-config com o servidor `desktop` desta conversa, pedido a cada processo
   * novo. Sem ele (o servidor não subiu), a conversa funciona sem as ferramentas de desktop, e o
   * que pediria permissão é negado.
   */
  mcpConfig?: () => string | undefined
  /** O modo de permissão com que a conversa começa. */
  permissionMode: PermissionMode
  /** Onde gravar o modo atual, para o hook do Bash ler (em $XDG_RUNTIME_DIR, só do usuário). */
  modeFile?: string
  /** A pasta das cópias de antes das edições (Fase 42), que o hook delas lê. */
  snapshotDir?: string
  /** Variáveis a mais para o processo, pela pasta onde ele roda (o escopo do pentester, Fase 98). */
  extraEnv?: (cwd: string) => Record<string, string>
  /** Modelo inicial (config.model): um apelido ou nome que o --model aceita; null é o padrão. */
  model: string | null
  /** O session_id mudou (o CLI criou uma cópia com --fork-session, por exemplo). */
  onSessionId?: (id: string) => void
  /**
   * Miniatura (data URL) de uma imagem em base64 que uma ferramenta devolveu, para o card da
   * ferramenta mostrar o que o Claude viu (um print da tela, por exemplo).
   */
  thumbnail?: (base64: string) => string | undefined
  /** No modo demonstração: o Claude Code gravado e as gravações, no lugar do CLI. */
  demo?: () => DemoPlayer | null
  /** Por onde a conversa começa; o padrão é a assinatura. */
  provider?: Provider
  /**
   * Antes de subir um processo numa pasta (Fase 15): confere se a pasta é confiável (pode
   * mostrar um card). false: o processo não sobe.
   */
  folderGate?: () => Promise<boolean>
  /** A OpenRouter: a chave (do chaveiro; lança o motivo se não deu) e os preços de um modelo. */
  openrouter?: {
    key(): Promise<string | null>
    pricing(model: string): Promise<OpenRouterModel | null>
  }
}

/** O Claude Code gravado do modo demonstração (demo/player.ts), rodado pelo Electron em modo Node. */
export interface DemoPlayer {
  /** O script do reprodutor (out/main/wisp-demo.js). */
  player: string
  /** A pasta das gravações (resources/demo). */
  recordings: string
}
