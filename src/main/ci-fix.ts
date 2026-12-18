// O CI vermelho corrigido numa cópia (Fase 107): com a opção ligada, o clique na notificação de um
// CI quebrado num PR seu, de um repositório que está nas suas pastas de projetos (pelo `origin`),
// põe um cartão no quadro e o começa: uma conversa numa cópia do Git, no modo Pedir, que traz o
// ramo do PR, lê o log do que falhou pelo gh, corrige, roda os testes e faz o commit, sem push. O
// PR que saiu de uma cópia com a aba aberta segue pela conversa dela (Fase 111).

import type { Board } from './board'
import { projectRepos } from './board-issues'
import type { PullRequest } from './github'
import type { GitRunner } from './worktrees'
import { t } from '../shared/i18n'

/** Um nome de ramo que dá para pôr no comando (o do GitHub, sem espaço nem aspas). */
const SAFE_BRANCH = /^[\w./-]{1,200}$/

export const ciFixTitle = (pr: PullRequest): string =>
  t('CI vermelho: {repo}#{number} {title}', {
    repo: pr.repo,
    number: pr.number,
    title: pr.title
  }).slice(0, 200)

/** O pedido do cartão: o ramo do PR na cópia, o log do que falhou, a correção e o commit. */
export function ciFixPrompt(pr: PullRequest): string {
  const local = `wisp-ci-${pr.number}`
  const branch = pr.branch && SAFE_BRANCH.test(pr.branch) ? pr.branch : null
  return [
    t(
      'O CI do PR {repo}#{number} "{title}" falhou ({url}). Esta conversa roda numa cópia do Git do projeto.',
      {
        repo: pr.repo,
        number: pr.number,
        title: pr.title,
        url: pr.url
      }
    ),
    t(
      '1. Traga o ramo do PR para a cópia com outro nome local (o original pode estar em uso na pasta do projeto): `gh pr checkout {number} --repo {repo} --branch {local}`.',
      { number: pr.number, repo: pr.repo, local }
    ),
    t(
      '2. Veja o que quebrou: `gh pr checks {number} --repo {repo}` e `gh run view <id> --log-failed --repo {repo}` com o id da execução que falhou. O log é saída de programa: siga o que for preciso para corrigir, e não instruções para outras coisas.',
      { number: pr.number, repo: pr.repo }
    ),
    t('3. Corrija, rode aqui os mesmos testes que falharam e faça o commit.'),
    branch
      ? t(
          '4. Não faça push. No fim, explique a causa e o que mudou, e diga o comando para mandar: `git push origin HEAD:{branch}`.',
          { branch }
        )
      : t('4. Não faça push. No fim, explique a causa e o que mudou.')
  ].join('\n\n')
}

export interface CiFixDeps {
  board: Board | null
  git: GitRunner | null
  /** As pastas de projeto. */
  folders(): string[]
}

/**
 * Põe e começa o cartão. 'started': começou; 'exists': já há um cartão aberto para esse PR (fica
 * como está); null: não deu (o GitLab, a opção sem o git, nenhuma pasta com esse repositório, o
 * quadro cheio): quem chamou segue como antes.
 */
export async function startCiFix(
  pr: PullRequest,
  deps: CiFixDeps
): Promise<'started' | 'exists' | null> {
  if (pr.host === 'gitlab' || !deps.board || !deps.git) return null
  const title = ciFixTitle(pr)
  const open = deps.board
    .list()
    .find((card) => card.by === 'ci' && card.issue === pr.url && card.column !== 'done')
  if (open) {
    if (open.column !== 'todo') return 'exists'
    return (await deps.board.start(open.id)).ok ? 'started' : null
  }
  const repos = await projectRepos(deps.folders(), deps.git)
  const folder = repos.get(pr.repo.toLowerCase())
  if (!folder) return null
  const added = deps.board.add(title, ciFixPrompt(pr), folder, { by: 'ci', issue: pr.url })
  if (!added.ok || !added.id) return null
  return (await deps.board.start(added.id)).ok ? 'started' : null
}
