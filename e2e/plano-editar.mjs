// Editar o plano antes de aceitar (Fase 125), de ponta a ponta: no card do plano, "Editar o plano"
// troca o texto por uma caixa; aprovar com o texto mudado manda o plano editado ao Claude Code (no
// lugar do apresentado, junto com o modo escolhido), e o card e a aba Plano passam a mostrar a
// versão editada; "Continuar planejando" com o texto mudado manda o plano no motivo; e "Desfazer
// as mudanças" volta ao do Claude. Uso: node e2e/plano-editar.mjs (veja e2e/run.sh).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { answerCard, checks, connect, startApp, stopApp, testHome, waitFor, wisp } from './lib.mjs'

const { check, failed } = checks()
const home = testHome()
const mascot = await startApp(home)
wisp(home, '--show')
const chat = await connect('/chat/')
const ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)
const say = async (text) => {
  await ev(`document.querySelector('.pane .composer textarea').focus()`)
  await chat.send('Input.insertText', { text })
  await waitFor(
    () =>
      ev(
        `document.querySelector('.pane .composer textarea')?.value.includes(${JSON.stringify(text)})`
      ),
    3000
  )
  await ev(`document.querySelector('.pane .composer').requestSubmit()`)
}
const card = '.pane .permission.permission-pending'
const button = (text) =>
  ev(
    `[...document.querySelectorAll(${JSON.stringify(card + ' button')})].find((b) => b.textContent.trim() === ${JSON.stringify(text)})?.click() ?? 'sem botão'`
  )
const decisions = () => {
  try {
    return readFileSync(join(home.home, '.fake-claude/approvals.log'), 'utf8')
      .trim()
      .split('\n')
      .filter((line) => line.includes('ExitPlanMode'))
      .map((line) => JSON.parse(line.slice(line.lastIndexOf(' {'))))
  } catch {
    return []
  }
}
const nextDecision = (count) =>
  waitFor(() => (decisions().length > count ? decisions().at(-1) : null), 8000)
const plan = async () => {
  await say('[plano]')
  await waitFor(() => ev(`!!document.querySelector(${JSON.stringify(card)})`), 10000)
}
const typeInEditor = async (text) => {
  await ev(`document.querySelector('.plan-editor').select()`)
  await chat.send('Input.insertText', { text })
  await waitFor(
    () => ev(`document.querySelector('.plan-editor')?.value === ${JSON.stringify(text)}`),
    3000
  )
}
const EDITED = '# Plano\n\n1. Ler o código\n2. Escrever os testes antes\n3. **Mudar** o arquivo'

console.log('== Editar e aprovar')
await plan()
await button('Editar o plano')
const original = await waitFor(
  () => ev(`document.querySelector('.plan-editor')?.value ?? null`),
  3000
)
check(
  'E1 "Editar o plano" mostra o texto do Claude numa caixa',
  /Ler o código/.test(original ?? ''),
  original
)
await typeInEditor(EDITED)
const hint = await ev(`document.querySelector('.plan-edit small')?.textContent ?? ''`)
check(
  'E2 com o texto mudado, a dica diz o que cada botão faz',
  /Aprovar manda o plano/.test(hint),
  hint
)
// Os cards ignoram os cliques no primeiro instante: o answerCard clica até valer.
await answerCard(ev, 'Aprovar e aceitar edições')
const approved = await nextDecision(0)
check(
  'E3 o Claude Code recebe o plano editado, com o modo escolhido',
  approved?.behavior === 'allow' &&
    approved.updatedInput?.plan === EDITED &&
    approved.updatedInput?.planFilePath === '/tmp/plano.md' &&
    approved.updatedPermissions?.[0]?.mode === 'acceptEdits',
  JSON.stringify(approved)
)
const result = await waitFor(
  () =>
    ev(
      `[...document.querySelectorAll('.pane .permission .permission-result')].map((e) => e.textContent).find((t) => /mudanças no plano/.test(t)) ?? null`
    ),
  5000
)
check('E4 o card diz que o plano foi aprovado com as suas mudanças', !!result, result)
check(
  'E5 e mostra a versão editada',
  await ev(
    `[...document.querySelectorAll('.pane .permission-plan')].some((e) => /Escrever os testes antes/.test(e.textContent))`
  )
)
await ev(`window.wisp.workbench.set({ open: true, tab: 'plan' })`)
const tab = await waitFor(
  () => ev(`document.querySelector('.workbench-plan-text')?.innerText ?? null`),
  5000
)
check('E6 a aba Plano da bancada também', /Escrever os testes antes/.test(tab ?? ''), tab)
await ev(`window.wisp.workbench.set({ open: false })`)
await waitFor(
  () => ev(`/Plano aprovado; modo/.test(document.querySelector('.pane').innerText)`),
  8000
)

console.log('== Editar e continuar planejando')
await plan()
await button('Editar o plano')
await typeInEditor('# Plano curto\n\n1. Só ler')
await answerCard(ev, 'Continuar planejando')
const denied = await nextDecision(1)
check(
  'E7 "Continuar planejando" manda o plano editado no motivo',
  denied?.behavior === 'deny' && /editou o plano[\s\S]*Só ler/.test(denied.message ?? ''),
  JSON.stringify(denied)
)
await waitFor(
  () => ev(`/Vou continuar planejando/.test(document.querySelector('.pane').innerText)`),
  8000
)

console.log('== Desfazer as mudanças')
await plan()
await button('Editar o plano')
await typeInEditor('# Outra coisa')
await button('Desfazer as mudanças')
check(
  'E8 desfazer volta ao plano do Claude, sem a caixa',
  await ev(
    `!document.querySelector('.plan-editor') && /Ler o código/.test(document.querySelector(${JSON.stringify(card)}).textContent)`
  )
)
await answerCard(ev, 'Aprovar')
const plain = await nextDecision(2)
check(
  'E9 e aprovar manda o plano como o Claude apresentou',
  plain?.behavior === 'allow' &&
    /2\. \*\*Mudar\*\* o arquivo$/.test(plain.updatedInput?.plan ?? ''),
  JSON.stringify(plain)
)
check(
  'E10 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)

await stopApp()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
