// A seção Mascote e sons das configurações (saiu do SettingsView.tsx, que estava no limite de
// linhas): o avatar, a dança, a galeria, a ilha, os sons, o cochilo, o acessório e as opções do
// painel que moram aqui (o chip do que você copiou, a revisão no fim da resposta, as páginas da
// internet na bancada e as integrações com o sistema).
import type { JSX } from 'react'
import { AVATAR_LABELS, AVATARS } from '../../shared/avatars'
import type { AvatarName } from '../../shared/avatars'
import { DANCES, danceLabel } from '../../shared/emotions'
import type { Dance } from '../../shared/emotions'
import type { Settings } from '../../shared/ipc'
import { IntegrationToggles } from './IntegrationToggles'
import { MascotGallery } from './MascotGallery'
import { NumberInput, Row, Section, Toggle } from './SettingsFields'
import { t } from '../../shared/i18n'

const ACCESSORIES: Record<Settings['accessory'], string> = {
  auto: t('Pelo calendário (gorro no Natal, óculos no verão)'),
  none: t('Nenhum'),
  christmas: t('Gorro de Natal'),
  summer: t('Óculos de sol')
}

export function MascotSection({
  values,
  errors,
  save
}: {
  values: Settings
  errors: Record<string, string>
  save: (patch: Partial<Settings>) => Promise<boolean>
}): JSX.Element {
  return (
    <Section title={t('Mascote e sons')}>
      <Row
        label={t('Avatar')}
        hint={t('O mascote, a ilha e o avatar do painel. Também no botão direito do mascote.')}
      >
        <select
          value={values.avatar}
          onChange={(event) => void save({ avatar: event.target.value as AvatarName })}
        >
          {AVATARS.map((avatar) => (
            <option key={avatar} value={avatar}>
              {AVATAR_LABELS[avatar]}
            </option>
          ))}
        </select>
      </Row>
      <Row
        label={t('Dança com música')}
        hint={t(
          'Quando algum player está tocando, ele dança no ritmo (as danças da galeria abaixo).'
        )}
      >
        <select
          value={values.dance}
          onChange={(event) => void save({ dance: event.target.value as Dance })}
        >
          {DANCES.map((dance) => (
            <option key={dance} value={dance}>
              {danceLabel(dance)}
            </option>
          ))}
        </select>
      </Row>
      <MascotGallery />
      <Toggle
        label={t('Ilha no topo')}
        hint={t(
          'No lugar do mascote flutuante, uma cápsula no centro do topo da tela com o Wisp em miniatura e o que ele está fazendo. Cresce com o cursor; o clique abre o painel logo abaixo.'
        )}
        checked={values.compact}
        onChange={(compact) => void save({ compact })}
      />
      <Toggle label={t('Sons')} checked={values.sound} onChange={(sound) => void save({ sound })} />
      <div className="settings-row">
        <span className="settings-label">{t('Os seus sons')}</span>
        <button
          type="button"
          className="settings-button"
          onClick={() => window.wisp.settings.openFile('sounds')}
        >
          {t('Abrir a pasta dos sons')}
        </button>
        <small className="settings-hint">
          {t(
            'Um arquivo com o nome de um som (abrir, fechar, enviar, pronto, pedido, erro, cutucada, tonto, carinho, oi, absorver, lembrete), em .ogg, .wav, .mp3…, troca o do Wisp na hora; apagar traz o de volta.'
          )}
        </small>
      </div>
      <Row label={t('Volume')}>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(values.volume * 100)}
          onChange={(event) => void save({ volume: Number(event.target.value) / 100 })}
          aria-label={t('Volume')}
        />
      </Row>
      <Row
        label={t('Cochilar depois de')}
        hint={t('Minutos sem nada acontecer (e com o cursor longe). 0: nunca.')}
        error={errors.sleepAfterMinutes}
      >
        <NumberInput
          value={values.sleepAfterMinutes}
          onCommit={(sleepAfterMinutes) => save({ sleepAfterMinutes })}
        />
      </Row>
      <Row label={t('Acessório')}>
        <select
          value={values.accessory}
          onChange={(event) =>
            void save({ accessory: event.target.value as Settings['accessory'] })
          }
        >
          {Object.entries(ACCESSORIES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Row>
      <Toggle
        label={t('Oferecer o que você copiou')}
        hint={t('O chip acima da caixa de texto, ao abrir o painel.')}
        checked={values.clipboardChip}
        onChange={(clipboardChip) => void save({ clipboardChip })}
      />
      <Toggle
        label={t('Revisar no fim da resposta')}
        hint={t(
          'Depois de cada resposta que editou arquivos, um card com o que mudou em cada um e o Desfazer (as edições pelas ferramentas de edição; os comandos do Bash não entram).'
        )}
        checked={values.turnReview}
        onChange={(turnReview) => void save({ turnReview })}
      />
      <Toggle
        label={t('Páginas da internet no navegador da bancada')}
        hint={t(
          'Desligado, o navegador da bancada só abre o que está nesta máquina (localhost e arquivos). Ligado, o Claude também pode abrir e ler sites nele; clicar e preencher continuam pedindo permissão.'
        )}
        checked={values.previewWeb}
        onChange={(previewWeb) => void save({ previewWeb })}
      />
      <IntegrationToggles
        values={values}
        save={save}
        toggle={(props) => <Toggle key={props.label} {...props} />}
      />
    </Section>
  )
}
