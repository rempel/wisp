// As decisões rápidas nas configurações (Fases 115 e 116): o provedor do Jev (desligado por
// padrão), a chave da TypeSafe, o modelo, o Testar, o batimento que pergunta antes e as últimas
// decisões anotadas. Desde as Fases 117, 119 e 120, os avisos do GitHub, o modelo das tarefas e a
// prioridade das issues.
import { useCallback, useEffect, useRef, useState } from 'react'
import type { JSX } from 'react'
import { Row, Section, TextInput, Toggle } from './SettingsFields'
import { DEFAULT_DECIDE_MODEL, describeTest, HEARTBEAT_THRESHOLDS } from '../../shared/decide'
import type { DecideProvider, DecisionLogEntry, DecisionsConfig } from '../../shared/decide'
import type { Settings } from '../../shared/ipc'
import { dateLocale, t } from '../../shared/i18n'

type Keys = { typesafeKey: boolean | null; openrouterKey: boolean | null }

function TypesafeKey({
  present,
  onChanged
}: {
  present: boolean | null
  onChanged: () => void
}): JSX.Element {
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const run = async (action: () => Promise<{ ok: boolean; message: string }>): Promise<void> => {
    setBusy(true)
    try {
      const result = await action()
      if (result.ok) setDraft('')
      setMessage({ ok: result.ok, text: result.message })
      onChanged()
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={`settings-row${message && !message.ok ? ' invalid' : ''}`}>
      <span className="settings-label">{t('Chave da TypeSafe')}</span>
      <div className="openrouter-key">
        <input
          type="password"
          value={draft}
          placeholder={present ? t('•••••••• guardada') : ''}
          autoComplete="off"
          spellCheck={false}
          aria-label={t('Chave da TypeSafe')}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button
          type="button"
          className="settings-button"
          disabled={busy || !draft.trim()}
          onClick={() => void run(() => window.wisp.decide.setTypesafeKey(draft))}
        >
          {t('Guardar')}
        </button>
        {present && (
          <button
            type="button"
            className="settings-button"
            disabled={busy}
            onClick={() => void run(() => window.wisp.decide.clearTypesafeKey())}
          >
            {t('Apagar')}
          </button>
        )}
      </div>
      <small className="settings-hint">
        {t('Ela fica no chaveiro do sistema, nunca no config.json.')}
      </small>
      {message && (
        <small className={message.ok ? 'settings-hint' : 'settings-error'} role="status">
          {message.text}
        </small>
      )}
    </div>
  )
}

export function DecisionsSection({
  values,
  error,
  save
}: {
  values: Settings
  error?: string
  save: (patch: Partial<Settings>) => Promise<boolean>
}): JSX.Element {
  const decisions = values.decisions
  const [keys, setKeys] = useState<Keys>({ typesafeKey: null, openrouterKey: null })
  const [recent, setRecent] = useState<DecisionLogEntry[]>([])
  const [testing, setTesting] = useState(false)
  const [tested, setTested] = useState<{ ok: boolean; text: string } | null>(null)
  const refresh = useCallback(() => {
    void window.wisp.decide.status().then(setKeys)
    void window.wisp.decide.recent().then(setRecent)
  }, [])
  useEffect(refresh, [refresh])
  // O último valor pedido, para dois cliques seguidos não apagarem um ao outro (a seção só vê o
  // config.json novo depois de gravar).
  const latest = useRef(decisions)
  useEffect(() => {
    latest.current = decisions
  }, [decisions])
  const change = (patch: Partial<DecisionsConfig>): Promise<boolean> => {
    latest.current = { ...latest.current, ...patch }
    // Um valor recusado (um modelo inválido) não fica para o próximo clique.
    return save({ decisions: latest.current }).then((ok) => {
      if (!ok) latest.current = decisions
      return ok
    })
  }
  const test = async (): Promise<void> => {
    setTesting(true)
    setTested(null)
    try {
      const result = await window.wisp.decide.test()
      setTested({ ok: result.ok, text: describeTest(result) })
      refresh()
    } finally {
      setTesting(false)
    }
  }
  const provider = decisions.provider
  const threshold =
    (Object.entries(HEARTBEAT_THRESHOLDS).find(
      ([, value]) => value === decisions.heartbeatThreshold
    )?.[0] as keyof typeof HEARTBEAT_THRESHOLDS | undefined) ?? null
  return (
    <Section title={t('Decisões rápidas (Jev)')}>
      <p className="settings-hint">
        {t(
          'O Jev, da TypeSafe AI, não escreve texto: recebe um estado e perguntas e devolve as respostas com as probabilidades, em menos de um segundo e por uma fração do custo. O Wisp o usa para decidir o que hoje abre um Claude inteiro. Ligado, o estado de cada decisão sai da máquina para o provedor; ele nunca aprova um card, e sem ele tudo segue como antes.'
        )}
      </p>
      <Row label={t('Provedor')} error={error}>
        <select
          value={provider ?? ''}
          onChange={(event) =>
            void change({
              provider: (event.target.value || null) as DecideProvider | null,
              model: null
            })
          }
        >
          <option value="">{t('Desligado (nada sai da máquina)')}</option>
          <option value="openrouter">{t('OpenRouter (a chave das conversas)')}</option>
          <option value="typesafe">{t('TypeSafe (uma chave própria)')}</option>
        </select>
      </Row>
      {provider === 'openrouter' && (
        <p className={keys.openrouterKey === false ? 'settings-error' : 'settings-hint'}>
          {keys.openrouterKey === false
            ? t('Falta a chave da OpenRouter: guarde-a na seção OpenRouter, em Claude Code.')
            : t(
                'Usa a chave da OpenRouter que está no chaveiro; o custo vai para a sua conta de lá.'
              )}
        </p>
      )}
      {provider === 'typesafe' && <TypesafeKey present={keys.typesafeKey} onChanged={refresh} />}
      {provider && (
        <>
          <Row
            label={t('Modelo')}
            hint={t('Vazio: {model}, o Jev de agora.', { model: DEFAULT_DECIDE_MODEL[provider] })}
          >
            <TextInput
              value={decisions.model ?? ''}
              placeholder={DEFAULT_DECIDE_MODEL[provider]}
              onCommit={(model) => change({ model: model || null })}
            />
          </Row>
          <div className="settings-row">
            <button
              type="button"
              className="settings-button"
              disabled={testing}
              onClick={() => void test()}
            >
              {testing ? t('Perguntando…') : t('Testar')}
            </button>
            {tested && (
              <small className={tested.ok ? 'settings-hint' : 'settings-error'} role="status">
                {tested.text}
              </small>
            )}
          </div>
        </>
      )}
      {provider && (
        <Toggle
          label={t('O batimento pergunta ao Jev antes de abrir o Claude')}
          hint={t(
            'O Wisp junta a agenda, o GitHub, os lembretes, a sua lista de tarefas e o diário, e o Jev diz se há algo para você agora. Sem nada, o Claude não abre e o diário anota. O que só as ferramentas do Claude alcançam (como o e-mail) fica de fora nesses batimentos.'
          )}
          checked={decisions.heartbeat}
          onChange={(heartbeat) => void change({ heartbeat })}
        />
      )}
      {provider && (
        <Toggle
          label={t('Os avisos do GitHub passam pelo Jev antes de interromper')}
          hint={t(
            'Para cada aviso dos seus PRs (CI, revisões, pedidos de revisão e, com o Jev, os comentários), ele diz o que fazer: notificar, só anotar no diário, ou nada. Abaixo do limite, o aviso fica quieto na ilha, sem notificação nem som; o Claude continua vendo tudo. A tarefa "quando chega uma revisão" roda só para os comentários que pedem mudança.'
          )}
          checked={decisions.github}
          onChange={(github) => void change({ github })}
        />
      )}
      {provider && (
        <Toggle
          label={t('O resultado das tarefas passa pelo Jev antes de interromper')}
          hint={t(
            'Quando uma tarefa termina (a que lê o seu e-mail, a que olha um CI), o Jev lê o que ela respondeu e diz o que fazer: notificar, só anotar no diário, ou nada. Um erro avisa como antes, e a conversa fica no histórico.'
          )}
          checked={decisions.results}
          onChange={(results) => void change({ results })}
        />
      )}
      {provider && (decisions.heartbeat || decisions.github || decisions.results) && (
        <Row
          label={t('Limite')}
          hint={t(
            'Abaixo desta chance, o batimento não abre o Claude, e o aviso do GitHub e o resultado de uma tarefa não interrompem.'
          )}
        >
          <select
            value={threshold ?? 'outro'}
            onChange={(event) =>
              void change({
                heartbeatThreshold:
                  HEARTBEAT_THRESHOLDS[event.target.value as keyof typeof HEARTBEAT_THRESHOLDS]
              })
            }
          >
            <option value="cauteloso">{t('Cauteloso (abre o Claude a partir de 15%)')}</option>
            <option value="equilibrado">{t('Equilibrado (a partir de 30%)')}</option>
            <option value="economico">{t('Econômico (a partir de 50%)')}</option>
            {!threshold && (
              <option value="outro" disabled>
                {t('O do config.json ({percent}%)', {
                  percent: Math.round(decisions.heartbeatThreshold * 100)
                })}
              </option>
            )}
          </select>
        </Row>
      )}
      {provider && (
        <Toggle
          label={t('As tarefas agendadas rodam no menor modelo que dá conta')}
          hint={t(
            'Antes de abrir a aba de uma tarefa que se repete, o Jev lê o pedido e diz se o Haiku ou o Sonnet fazem bem. Ele só desce: nada roda acima do modelo das conversas. Vale para a assinatura do Claude, não para a OpenRouter.'
          )}
          checked={decisions.models}
          onChange={(models) => void change({ models })}
        />
      )}
      {provider && (
        <Toggle
          label={t('As issues do quadro vêm com a prioridade sugerida')}
          hint={t(
            'Em "Das issues", o Jev lê o título e as etiquetas de cada issue (nunca o texto) e sugere a prioridade e se ela cabe numa conversa só; as mais urgentes vêm primeiro. Nada vira cartão sozinho.'
          )}
          checked={decisions.issues}
          onChange={(issues) => void change({ issues })}
        />
      )}
      {provider && (
        <Toggle
          label={t('O Jev lê o texto de fora que o Claude lê')}
          hint={t(
            'Uma página, uma issue, um PR pelo gh, o resultado de um servidor MCP: se o Jev vir nele instruções para o agente, até o fim da resposta cada pedido mostra o card, com o aviso (o "Permitir sempre" fica suspenso). O texto vai para o provedor do Jev.'
          )}
          checked={decisions.outside}
          onChange={(outside) => void change({ outside })}
        />
      )}
      {recent.length > 0 && (
        <div className="decisions-recent">
          <span className="settings-label">{t('As últimas decisões')}</span>
          <ul>
            {recent.slice(0, 8).map((entry) => (
              <li key={`${entry.at}-${entry.purpose}`} className={entry.ok ? '' : 'failed'}>
                <time>
                  {new Date(entry.at).toLocaleString(dateLocale(), {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </time>{' '}
                <strong>{entry.purpose}</strong> · {entry.summary}
                {entry.ok ? ` · ${entry.ms} ms` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  )
}
