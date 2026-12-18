// O quadro nas mãos do Claude e as tarefas numa cópia (Fases 113 e 114), de ponta a ponta, com o
// Claude Code de mentira e um repositório de verdade: o Claude põe um cartão no quadro sem card;
// começar pede o card, que mostra o cartão como está no quadro; permitido, ele roda numa cópia.
// Uma tarefa agendada numa cópia, rodada agora, vira um cartão que roda numa cópia e cai em
// Revisar; a rodada seguinte espera a revisão.
// Uso: node e2e/quadro-claude.mjs (veja e2e/run.sh).
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { answerCard, checks, connect, startApp, stopApp, testHome, waitFor, wisp } from './lib.mjs'

const { check, failed } = checks()
const home = testHome({
  projectRoots: ['~/projetos'],
  scheduledTasks: [
    {
      id: 'deps',
      name: 'Atualizar as dependências',
      prompt: 'Atualize as dependências.',
      time: '03:00',
      days: [1],
      folder: '~/projetos/loja',
      inCopy: true,
      enabled: true
    }
  ]
})
const original = join(home.home, 'projetos', 'loja')
mkdirSync(original, { recursive: true })
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' })
git(original, 'init', '-q', '-b', 'main')
git(original, 'config', 'user.email', 'teste@exemplo.com')
git(original, 'config', 'user.name', 'Teste')
writeFileSync(join(original, 'app.ts'), 'const a = 1\n')
git(original, 'add', '.')
git(original, 'commit', '-q', '-m', 'início')

const mascot = await startApp(home)
wisp(home, '--show')
const chat = await connect('/chat/')
const ev = (expression) => chat.evaluate(expression)
await waitFor(() => ev(`!!document.querySelector('.pane .composer')`), 15000)
const board = () => ev(`window.wisp.board.list()`)
const say = async (text) => {
  await ev(`document.querySelector('.pane.focused .composer textarea').focus()`)
  await chat.send('Input.insertText', { text })
  await waitFor(
    () =>
      ev(
        `document.querySelector('.pane.focused .composer textarea')?.value.includes(${JSON.stringify(text)})`
      ),
    3000
  )
  await ev(`document.querySelector('.pane.focused .composer').requestSubmit()`)
}

console.log('== O Claude põe e pede para começar (Fase 113)')
await say(`[quadro Modo escuro|Adicione um modo escuro.|${original}]`)
// O card lê o quadro antes de mostrar o cartão ("Lendo o quadro…"): espera ele chegar.
const card = await waitFor(async () => {
  const text = await ev(`document.querySelector('.pane .permission-pending')?.innerText ?? null`)
  return text && /Modo escuro/.test(text) ? text : null
}, 10000)
check(
  'Q1 o card mostra o cartão: o título, o projeto e o pedido',
  /Começar um cartão do quadro/.test(card ?? '') &&
    /Modo escuro/.test(card ?? '') &&
    (card ?? '').includes(original) &&
    /Adicione um modo escuro\./.test(card ?? '') &&
    /Revisar/.test(card ?? ''),
  card
)
const waiting = await board()
check(
  'Q2 antes do OK, o cartão já está em A fazer, posto pelo Claude',
  waiting.length === 1 && waiting[0].column === 'todo' && waiting[0].by === 'claude',
  JSON.stringify(waiting)
)
await answerCard(ev, 'Permitir')
const started = await waitFor(async () => {
  const [item] = await board()
  return item && item.column !== 'todo' && item.copy ? item : null
}, 15000)
check('Q3 permitido, o cartão roda numa cópia', !!started, JSON.stringify(started))
const answer = await waitFor(
  () =>
    ev(
      `[...document.querySelectorAll('.pane .msg.assistant')].map(e => e.innerText).find(t => /Começou:[\\s\\S]*numa cópia[\\s\\S]*(mudou|resposta)/.test(t)) ?? null`
    ),
  10000
)
check('Q4 o Claude diz que começou e como o cartão está', /numa cópia/.test(answer ?? ''), answer)
const tabs = await ev(`[...document.querySelectorAll('.tab .tab-title')].map(e => e.textContent)`)
check('Q5 o cartão ganhou uma aba', tabs.length >= 2, JSON.stringify(tabs))
const front = await ev(`document.querySelector('.tab.active .tab-title')?.textContent ?? null`)
check('Q5b e a conversa que coordena continua à frente', front === 'Wisp', front)
const reviewed = await waitFor(async () => {
  const [item] = await board()
  return item?.column === 'review' ? item : null
}, 15000)
check('Q6 a resposta do cartão acaba e ele vai para Revisar', !!reviewed)

console.log('== A tarefa numa cópia (Fase 114)')
const ran = await ev(`window.wisp.settings.runTask('deps')`)
check('Q7 rodar agora vale', ran?.ok === true, JSON.stringify(ran))
const task = await waitFor(async () => {
  const item = (await board()).find((c) => c.task === 'deps')
  return item?.copy ? item : null
}, 15000)
check(
  'Q8 a tarefa vira um cartão numa cópia, da tarefa',
  task?.by === 'task' && task.title === 'Atualizar as dependências' && task.folder === original,
  JSON.stringify(task)
)
const done = await waitFor(async () => {
  const item = (await board()).find((c) => c.task === 'deps')
  return item?.column === 'review' ? item : null
}, 15000)
check('Q9 e cai em Revisar no fim', !!done)
const again = await ev(`window.wisp.settings.runTask('deps')`)
check(
  'Q10 a rodada seguinte espera a revisão',
  again?.ok === false && /Revisar/.test(again.message ?? ''),
  JSON.stringify(again)
)
check(
  'Q11 sem erros nas páginas',
  mascot.logs.length === 0 && chat.logs.length === 0,
  [...mascot.logs, ...chat.logs].join('\n')
)

await stopApp()
home.remove()
console.log(failed() ? `${failed()} FAIL` : 'all ok')
process.exit(failed() ? 1 : 0)
