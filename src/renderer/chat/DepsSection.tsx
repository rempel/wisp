// O vigia das dependências nas configurações (Fase 106): ligado, a hora, o Rodar agora e o que a
// última rodada achou, por projeto. Os programas são os desta máquina (o osv-scanner, ou o npm e o
// pip-audit); o Wisp não instala nenhum.
import { useCallback, useEffect, useState } from 'react'
import type { JSX } from 'react'
import { Row, Section, Toggle } from './SettingsFields'
import type { Settings } from '../../shared/ipc'
import type { DepsState } from '../../shared/ipc-deps'
import { dateLocale, t } from '../../shared/i18n'

export function DepsSection({
  values,
  error,
  save
}: {
  values: Settings
  error?: string
  save: (patch: Partial<Settings>) => Promise<boolean>
}): JSX.Element {
  const [state, setState] = useState<DepsState | null>(null)
  const [running, setRunning] = useState(false)
  const refresh = useCallback(() => {
    void window.wisp.deps.state().then(setState)
  }, [])
  useEffect(refresh, [refresh])

  const runNow = (): void => {
    setRunning(true)
    void window.wisp.deps
      .run()
      .then(setState)
      .finally(() => setRunning(false))
  }
  const report = state?.report ?? null
  const busy = running || !!state?.running
  return (
    <Section title={t('Vigia das dependências')}>
      <p className="settings-hint">
        {t(
          'Uma vez por dia, o Wisp roda o osv-scanner (ou o npm audit e o pip-audit) nas suas pastas de projetos e avisa só o que é novo: uma notificação e, por projeto, um cartão em A fazer para o Claude corrigir numa cópia. Os programas consultam os bancos de vulnerabilidades (osv.dev, o registro do npm, o PyPI) com os nomes e as versões dos pacotes.'
        )}
      </p>
      <Toggle
        label={t('Ligado')}
        checked={values.depsWatch}
        onChange={(depsWatch) => void save({ depsWatch })}
      />
      <Row
        label={t('Hora')}
        hint={t('Se o Wisp estiver fechado, roda quando abrir.')}
        error={error}
      >
        <input
          type="time"
          value={values.depsWatchTime}
          onChange={(event) =>
            event.target.value && void save({ depsWatchTime: event.target.value })
          }
        />
      </Row>
      <p className="settings-hint deps-tools">
        {state === null
          ? t('Procurando os programas…')
          : state.tools.length
            ? t('Nesta máquina: {tools}.', { tools: state.tools.join(', ') })
            : t(
                'Nenhum programa achado: instale o osv-scanner (go install github.com/google/osv-scanner/v2/cmd/osv-scanner@latest), ou tenha o npm e o pip-audit.'
              )}
      </p>
      <div className="rewind-actions">
        <button
          type="button"
          className="settings-button"
          disabled={busy || !state?.tools.length}
          onClick={runNow}
        >
          {busy ? t('Rodando…') : t('Rodar agora')}
        </button>
      </div>
      {report && (
        <div className="deps-report" role="status">
          <p className="settings-hint">
            {t('Última rodada: {when}, {n} projetos olhados.', {
              when: new Date(report.at).toLocaleString(dateLocale()),
              n: report.scanned
            })}
          </p>
          {report.projects.length > 0 ? (
            <ul className="deps-projects">
              {report.projects.map((project) => (
                <li key={project.folder} data-folder={project.folder}>
                  <strong>{project.name}</strong>{' '}
                  {project.total
                    ? t('{total} avisos ({fresh} novos)', {
                        total: project.total,
                        fresh: project.fresh
                      })
                    : t('nenhum aviso')}
                  {project.card && ` · ${t('cartão em A fazer')}`}
                  {project.failed.length > 0 &&
                    ` · ${t('falhou: {tools}', { tools: project.failed.join(', ') })}`}
                </li>
              ))}
            </ul>
          ) : (
            <p className="settings-hint">
              {t('Nenhum projeto com package-lock.json ou requirements.txt.')}
            </p>
          )}
        </div>
      )}
    </Section>
  )
}
