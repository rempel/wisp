// Os alertas do GitHub (Fase 13, opcional), pelo gh já logado: CI e revisões dos seus PRs, e
// pedidos de revisão. Cada um vira uma notificação (o clique abre o PR no navegador), uma linha na
// ilha e uma reação do mascote; e o Claude lê o mesmo retrato pela ferramenta github_status.
// Desde a Fase 41, o clique num CI vermelho ou num pedido de mudanças abre uma aba nova com o
// pedido de investigar na caixa (sem mandar: você revisa e manda). Desde a Fase 111, num PR que
// saiu de uma cópia do Wisp com a aba aberta, o pedido vai para a caixa daquela conversa.

import { shell } from 'electron'
import type { Chat } from './chat'
import { getConfig } from './config'
import { decider } from './decide'
import { alertDiaryLine, fallbackVerdict, gateAlerts } from './github-jev'
import type { AlertVerdict } from './github-jev'
import {
  copyFollowUp,
  describeAlert,
  describeSnapshot,
  GithubWatcher,
  investigatePrompt,
  MAX_ALERTS
} from './github'
import type { GithubAlert } from './github'
import { islandMessage, reactMascot } from './mascot'
import { personalMemory } from './personal-memory'
import type { Signals } from './notify'
import { findProgram } from './programs'
import { gitlabSnapshot, parseGitlab } from './gitlab'
import { DATA_DIR } from './paths'
import { copyInbox } from './worktrees-ipc'
import { activeBoard } from './board'
import { startCiFix } from './ci-fix'
import type { CiFixDeps } from './ci-fix'
import { listProjects } from './desktop'
import { gitRunner } from './worktrees'
import { join } from 'path'
import { t } from '../shared/i18n'

export interface GithubAlerts {
  watcher: GithubWatcher
  /** Liga ou desliga conforme o config.json. */
  update(): void
  /** O retrato dos seus PRs em texto, para o Claude. */
  describe(): Promise<string>
  /**
   * Os alertas novos, para as tarefas por evento (Fase 44), com o que o Jev decidiu de cada um
   * (Fase 117; sem o Jev, o veredito de antes).
   */
  onAlerts(listener: AlertsListener): void
}

export type AlertsListener = (alerts: GithubAlert[], verdicts: AlertVerdict[]) => void

/** O que o CI vermelho numa cópia usa: o quadro, o git e as pastas de projeto (Fase 107). */
function ciFixDeps(): CiFixDeps {
  const git = findProgram('git', ['git'])
  return {
    board: activeBoard(),
    git: git ? gitRunner(git) : null,
    folders: () => listProjects(getConfig().projectRoots).map(({ caminho }) => caminho)
  }
}

export function setupGithub(signals: Signals, chat: () => Chat | null): GithubAlerts {
  const { notify } = signals
  const listeners: AlertsListener[] = []
  const alerted = (all: GithubAlert[]): void => {
    // Com as decisões rápidas ligadas, o Jev diz antes o que fazer com cada aviso (Fase 117); sem
    // ele, os comentários nem chegam (como antes) e o resto interrompe.
    const { decisions } = getConfig()
    const jev = !!decisions.provider && decisions.github
    const alerts = jev ? all : all.filter((alert) => alert.kind !== 'comment')
    if (!alerts.length) return
    signals.activity()
    const first = describeAlert(alerts[0])
    islandMessage(first.title, first.body, 8000)
    const decided = (verdicts: AlertVerdict[]): void => {
      for (const listener of listeners) listener(alerts, verdicts)
      const loud = alerts.filter((_, index) => verdicts[index].action === 'notify')
      const quiet = alerts.length - loud.length
      // O diário (o da memória pessoal) guarda os que o Jev achou que valem lembrar depois.
      alerts.forEach((alert, index) => {
        if (verdicts[index].action !== 'diary') return
        personalMemory().save('diario', alertDiaryLine(alert), { title: 'GitHub', auto: true })
      })
      if (quiet) {
        islandMessage(
          'GitHub',
          quiet === 1
            ? t('Um aviso ficou quieto: o Jev achou que pode esperar.')
            : t('{count} avisos ficaram quietos: o Jev achou que podem esperar.', {
                count: quiet
              }),
          8000
        )
      }
      if (loud.length) interrupt(loud)
    }
    if (!jev) return decided(alerts.map(fallbackVerdict))
    void gateAlerts(alerts, {
      threshold: decisions.heartbeatThreshold,
      decide: (purpose, request) => decider().decide(purpose, request)
    }).then(decided)
  }
  /** A notificação, o som e o mascote de cada aviso. */
  const interrupt = (alerts: GithubAlert[]): void => {
    for (const alert of alerts.slice(0, MAX_ALERTS)) {
      const { title, body, url } = describeAlert(alert)
      const prompt = investigatePrompt(alert)
      const panel = prompt ? chat() : null
      // O PR saiu de uma cópia com a aba aberta (Fase 111): o pedido vai para a conversa dela.
      const branch = 'pr' in alert ? alert.pr.branch : undefined
      const followUp = branch && copyInbox.has(branch) ? copyFollowUp(alert, branch) : null
      // O CI vermelho corrigido numa cópia, pelo quadro (Fase 107), com a opção ligada.
      const fixPr =
        alert.kind === 'ci-failed' && !followUp && getConfig().ciFixInCopy ? alert.pr : null
      if (prompt && panel) {
        const action = followUp
          ? t('Clique para levar à conversa da cópia de onde o PR saiu.')
          : fixPr
            ? t('Clique para corrigir numa cópia do projeto, pelo quadro.')
            : alert.kind === 'review-requested'
              ? t('Clique para revisar numa conversa.')
              : t('Clique para investigar numa conversa.')
        const investigate = (): void => {
          panel.newConversation()
          panel.compose(prompt)
        }
        notify(title, `${body}\n${action}`, () => {
          if (branch && followUp && copyInbox.draft(branch, followUp)) return
          if (!fixPr) return investigate()
          void startCiFix(fixPr, ciFixDeps()).then((result) => {
            if (result === 'exists') panel.showView('board')
            else if (!result) investigate()
          })
        })
      } else {
        notify(title, body, () => void shell.openExternal(url))
      }
    }
    if (alerts.length > MAX_ALERTS) {
      const more = alerts.length - MAX_ALERTS
      notify(
        'GitHub',
        t('E mais {more} {v2} nos seus PRs.', {
          more,
          v2: more === 1 ? t('novidade') : t('novidades')
        })
      )
    }
    // O mascote reage ao mais importante: CI vermelho ou pedido de mudanças, aprovação ou CI
    // verde, e o resto (pedido de revisão, comentário) com o sininho.
    const bad = alerts.some(
      (a) => a.kind === 'ci-failed' || (a.kind === 'review' && a.state === 'CHANGES_REQUESTED')
    )
    const good = alerts.some(
      (a) => a.kind === 'ci-passed' || (a.kind === 'review' && a.state === 'APPROVED')
    )
    if (bad) {
      signals.flash('error')
      signals.sound('erro')
    } else if (good) {
      signals.flash('happy')
      signals.sound('pronto')
    } else {
      reactMascot('remind')
      signals.sound('lembrete')
    }
  }
  const watcher = new GithubWatcher({
    gh: () =>
      findProgram('gh', ['gh'], ['/usr/local/bin', '/snap/bin', '/home/linuxbrew/.linuxbrew/bin']),
    onAlerts: alerted,
    onProblem: (problem) => {
      if (!problem) return chat()?.notice('info', t('Os alertas do GitHub voltaram a funcionar.'))
      chat()?.notice(
        'warning',
        problem.kind === 'missing'
          ? t(
              'Para os alertas do GitHub, instale o **gh** (GitHub CLI) e rode `gh auth login` no '
            ) + t('terminal. O Wisp pergunta de novo de tempos em tempos.')
          : t('O **gh** não está logado no GitHub: rode `gh auth login` no terminal. O Wisp ') +
              t('pergunta de novo de tempos em tempos.')
      )
    }
  })
  // O GitLab (Fase 52): o mesmo vigia, pelo glab, com a leitura dos merge requests.
  const gitlab = new GithubWatcher({
    gh: () =>
      findProgram(
        'glab',
        ['glab'],
        ['/usr/local/bin', '/snap/bin', '/home/linuxbrew/.linuxbrew/bin']
      ),
    query: (glab) => gitlabSnapshot(glab),
    parse: parseGitlab,
    snapshotPath: join(DATA_DIR, 'gitlab.json'),
    onAlerts: alerted,
    onProblem: (problem) => {
      if (!problem) return chat()?.notice('info', t('Os avisos do GitLab voltaram a funcionar.'))
      chat()?.notice(
        'warning',
        problem.kind === 'missing'
          ? t('Para os avisos do GitLab, instale o **glab** (GitLab CLI) e rode `glab auth login`.')
          : t('O **glab** não está logado no GitLab: rode `glab auth login` no terminal.')
      )
    }
  })
  return {
    watcher,
    onAlerts: (listener) => void listeners.push(listener),
    update: () => {
      if (getConfig().github) watcher.start()
      else watcher.stop()
      if (getConfig().gitlab) gitlab.start()
      else gitlab.stop()
    },
    describe: async () => {
      if (!getConfig().github) {
        return (
          t('Os alertas do GitHub estão desligados. Dá para ligar em Configurações → ') +
          t('Integrações (precisa do gh, o GitHub CLI, logado).')
        )
      }
      // Uma leitura com mais de um minuto é refeita na hora.
      const last = watcher.snapshot()
      if (!last || Date.now() - last.at > 60_000) await watcher.poll()
      const problem = watcher.currentProblem()
      if (problem === 'missing') return t('O gh (GitHub CLI) não está instalado.')
      if (problem === 'login') return t('O gh não está logado: falta rodar `gh auth login`.')
      const snapshot = watcher.snapshot()
      return snapshot ? describeSnapshot(snapshot) : t('Não consegui ler o GitHub agora.')
    }
  }
}
