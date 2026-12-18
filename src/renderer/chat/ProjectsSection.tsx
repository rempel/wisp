// Os projetos nas configurações (Fase 77): escolher uma das suas pastas de projetos e dar a ela
// um nome, uma cor e o modo de permissão de costume. As abas das conversas nela ganham a cor. Desde
// a Fase 109, também o que uma cópia do Git dele leva (os arquivos fora do Git) e o preparo; desde
// a Fase 124, o modelo das conversas nele.
import { useEffect, useState } from 'react'
import type { JSX } from 'react'
import { MODE_TEXT } from './modes'
import { MODEL_CHOICES, PERMISSION_MODES } from '../../shared/ipc'
import type { FolderChoice, PermissionMode } from '../../shared/ipc'
import {
  copyPatternsOf,
  defaultProjectName,
  MAX_COPY_PATTERNS,
  MAX_PROJECTS,
  MAX_SETUP,
  nextProjectColor,
  PROJECT_COLORS,
  PROJECT_TONES,
  validCopyPattern,
  validSetup
} from '../../shared/projects'
import type { Project } from '../../shared/projects'
import { t } from '../../shared/i18n'

export function ProjectsSection({
  projects,
  save
}: {
  projects: Project[]
  save: (patch: { projects: Project[] }) => unknown
}): JSX.Element {
  const [folders, setFolders] = useState<FolderChoice[]>([])
  useEffect(() => {
    let alive = true
    void window.wisp.tabs.projects().then((list) => alive && setFolders(list))
    return () => {
      alive = false
    }
  }, [])
  const change = (folder: string, patch: Partial<Project>): void =>
    void save({
      projects: projects.map((project) =>
        project.folder === folder ? { ...project, ...patch } : project
      )
    })
  const free = folders.filter((folder) => !projects.some((p) => p.folder === folder.path))

  return (
    <div className="projects-section">
      <p className="settings-hint">
        {t(
          'Uma pasta com nome, cor, o modo e o modelo de costume. As abas das conversas nela ganham a cor (e ficam juntas), uma conversa nova aberta pelo menu das pastas já começa nesse modo, e as conversas nela usam esse modelo.'
        )}
      </p>
      {projects.length > 0 && (
        <p className="settings-hint">
          {t(
            'Na segunda linha, o que uma cópia do Git do projeto precisa para rodar: os arquivos fora do Git que ela leva da pasta original (o .env) e o comando de preparo, que o Claude roda uma vez, pelo card.'
          )}
        </p>
      )}
      {projects.map((project) => (
        <div key={project.folder} className="project-item">
          <div className="project-row">
            <span
              className="project-dot"
              style={{ background: PROJECT_TONES[project.color] }}
              aria-hidden
            />
            <input
              type="text"
              defaultValue={project.name}
              aria-label={t('Nome do projeto {folder}', { folder: project.folder })}
              title={project.folder}
              onBlur={(event) => {
                const name = event.target.value.trim().slice(0, 60)
                if (name && name !== project.name) change(project.folder, { name })
                else event.target.value = project.name
              }}
            />
            <select
              value={project.color}
              aria-label={t('Cor')}
              onChange={(event) =>
                change(project.folder, { color: event.target.value as Project['color'] })
              }
            >
              {PROJECT_COLORS.map((color) => (
                <option key={color} value={color}>
                  {COLOR_NAMES[color]()}
                </option>
              ))}
            </select>
            <select
              value={project.mode ?? ''}
              aria-label={t('Modo de permissão')}
              onChange={(event) =>
                change(project.folder, {
                  mode: (event.target.value || null) as PermissionMode | null
                })
              }
            >
              <option value="">{t('O das configurações')}</option>
              {PERMISSION_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {MODE_TEXT[mode].label}
                </option>
              ))}
            </select>
            <select
              value={project.model ?? ''}
              aria-label={t('Modelo das conversas em {name}', { name: project.name })}
              title={t(
                'O modelo do Claude nas conversas deste projeto (pela OpenRouter, vale o modelo dela)'
              )}
              onChange={(event) => change(project.folder, { model: event.target.value || null })}
            >
              <option value="">{t('O modelo das configurações')}</option>
              {MODEL_CHOICES.map((model) => (
                <option key={model} value={model}>
                  {MODEL_LABELS[model]}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="link danger"
              onClick={() =>
                void save({ projects: projects.filter((item) => item.folder !== project.folder) })
              }
              aria-label={t('Tirar o projeto {name}', { name: project.name })}
            >
              {t('Tirar')}
            </button>
          </div>
          <div className="project-row project-copy">
            <input
              type="text"
              defaultValue={(project.copyFiles ?? []).join(', ')}
              placeholder={t('Arquivos para a cópia: .env, .env.*')}
              aria-label={t('Arquivos que uma cópia do Git de {name} leva', { name: project.name })}
              title={t(
                'Os arquivos fora do Git que uma cópia do projeto leva da pasta original: caminhos relativos, separados por vírgula, com * só no nome.'
              )}
              onBlur={(event) => {
                const list = copyPatternsOf(event.target.value)
                  .filter(validCopyPattern)
                  .slice(0, MAX_COPY_PATTERNS)
                event.target.value = list.join(', ')
                if (list.join('\n') !== (project.copyFiles ?? []).join('\n')) {
                  change(project.folder, { copyFiles: list })
                }
              }}
            />
            <input
              type="text"
              defaultValue={project.setup ?? ''}
              maxLength={MAX_SETUP}
              placeholder={t('Preparo: npm ci')}
              aria-label={t('O comando que prepara uma cópia de {name}', { name: project.name })}
              title={t(
                'O comando que prepara uma cópia (instalar as dependências): o Claude o roda uma vez, pelo card, antes do que precisar dele.'
              )}
              onBlur={(event) => {
                const setup = event.target.value.trim()
                if (!validSetup(setup)) event.target.value = project.setup ?? ''
                else if (setup !== (project.setup ?? '')) change(project.folder, { setup })
              }}
            />
          </div>
        </div>
      ))}
      {free.length > 0 && projects.length < MAX_PROJECTS && (
        <select
          className="project-add"
          value=""
          aria-label={t('Fazer de uma pasta um projeto')}
          onChange={(event) => {
            const folder = event.target.value
            if (!folder) return
            void save({
              projects: [
                ...projects,
                {
                  folder,
                  name: defaultProjectName(folder),
                  color: nextProjectColor(projects),
                  mode: null
                }
              ]
            })
          }}
        >
          <option value="">{t('Fazer de uma pasta um projeto…')}</option>
          {free.map((folder) => (
            <option key={folder.path} value={folder.path}>
              {folder.name}
            </option>
          ))}
        </select>
      )}
      {folders.length === 0 && (
        <p className="settings-hint">
          {t('Nenhuma pasta de projeto encontrada: confira as Pastas de projetos, acima.')}
        </p>
      )}
    </div>
  )
}

/** Os modelos, como a pílula os chama. */
const MODEL_LABELS: Record<(typeof MODEL_CHOICES)[number], string> = {
  haiku: 'Haiku',
  sonnet: 'Sonnet',
  opus: 'Opus',
  fable: 'Fable'
}

const COLOR_NAMES: Record<Project['color'], () => string> = {
  cyan: () => t('Ciano'),
  green: () => t('Verde'),
  amber: () => t('Âmbar'),
  red: () => t('Vermelho'),
  violet: () => t('Violeta'),
  pink: () => t('Rosa')
}
