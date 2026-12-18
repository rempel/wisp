// As skills nas configurações (Fase 15): listar, instalar de uma pasta (escolhida no diálogo do
// sistema, com uma prévia antes de copiar) e mandar para a lixeira.

import { shell } from 'electron'
import type { WebContents } from 'electron'
import { mkdirSync } from 'fs'
import { join } from 'path'
import { z } from 'zod'
import { arg, bySender, handle, listen } from './ipc-handle'
import { pickFolder } from './pick'
import { claudeConfigDir, inspectSkill, installSkill, listSkills, SKILL_NAME } from './skills'
import { currentSkill, skillFile } from './learned-skills'
import { tilde } from './folders'
import { IPC } from '../shared/ipc'
import type { SkillInfo, SkillResult } from '../shared/ipc'

export function setupSkillsIpc(isSender: (sender: WebContents) => boolean): void {
  /** A pasta escolhida no diálogo: só ela pode ser instalada. */
  let picked: string | null = null
  const from = bySender(isSender)
  handle(IPC.skillsList, from, [], [], (): SkillInfo[] => listSkills())
  // O card da propose_skill (Fase 86): o texto de agora, para mostrar o diff.
  type SkillText = { path: string; text: string | null } | null
  handle(IPC.skillsText, from, [z.string().regex(SKILL_NAME)], null, (name): SkillText => ({
    path: tilde(skillFile(name)),
    text: currentSkill(name)
  }))
  handle(IPC.skillsPick, from, [], null, async () => {
    picked = null
    const dir = await pickFolder('Escolha a pasta da skill (a que tem o SKILL.md)', undefined, null)
    if (!dir) return null
    try {
      const preview = inspectSkill(dir)
      picked = dir
      return preview
    } catch (err) {
      return { error: (err as Error).message }
    }
  })
  const pickFirst: SkillResult = { ok: false, message: 'Escolha a pasta da skill antes.' }
  handle(IPC.skillsInstall, from, [], pickFirst, (): SkillResult => {
    if (!picked) return pickFirst
    const dir = picked
    picked = null
    try {
      installSkill(dir)
    } catch (err) {
      return { ok: false, message: (err as Error).message }
    }
    return { ok: true, message: 'Instalada. Ela vale nas conversas novas (Ctrl+K).' }
  })
  const invalid: SkillResult = { ok: false, message: 'pedido inválido' }
  handle(IPC.skillsRemove, from, [arg.any], invalid, async (name): Promise<SkillResult> => {
    // Só as pessoais, pelo nome: os plugins se removem pelo /plugin do Claude Code.
    if (typeof name !== 'string' || !SKILL_NAME.test(name)) {
      return { ok: false, message: 'Nome de skill inválido.' }
    }
    const skill = listSkills().find((item) => item.origin === 'personal' && item.name === name)
    if (!skill) return { ok: false, message: 'Essa skill não está nas suas skills pessoais.' }
    try {
      await shell.trashItem(skill.path)
    } catch (err) {
      return { ok: false, message: `Não consegui mandar para a lixeira: ${(err as Error).message}` }
    }
    return { ok: true, message: `"${name}" foi para a lixeira.` }
  })
  listen(IPC.skillsOpenFolder, from, [], () => {
    const dir = join(claudeConfigDir(), 'skills')
    mkdirSync(dir, { recursive: true })
    void shell.openPath(dir)
  })
}
