# O modo servidor: o desenho

> **Estado:** desenho, esperando as decisões da §9 · **Alvo:** um Wisp sem janela numa máquina
> sempre ligada, e o desktop como uma janela para ele · **Tamanho:** G (cinco fases)
> **Objetivo em uma frase:** a memória, a agenda, o batimento, as tarefas e o Telegram funcionam
> com o computador desligado, e o que mexe no computador continua pedindo licença nele.

---

## 1. A dor

As Fases 79 a 86 fizeram do Wisp um assistente: ele lembra de você, marca e faz tarefas, confere o
seu dia nos horários do batimento e responde pelo Telegram. Tudo isso para quando o computador
desliga. O batimento das 8h roda às 10h, quando você abre o notebook (até duas horas depois; mais
que isso, ele pula), e a mensagem do Telegram fica sem resposta a noite inteira.

## 2. Como funciona hoje (os fatos do código)

- **Quase nada do que o servidor precisa depende do Electron.** O `heartbeat.ts`, o
  `scheduler.ts`, o `personal-memory.ts`, o `agenda.ts`, o `reminders.ts`, o `telegram.ts`, o
  `distill.ts`, o `memory-setup.ts` e o `delivery.ts` não importam o `electron`; o
  `telegram-setup.ts` e o `remote-chat.ts` importam só para o IPC e o `app`. Dos 209 módulos do
  main, 53 importam o Electron (as janelas, o IPC, o mascote, a bancada).
- **A memória e os dados** ficam no `DATA_DIR` (`~/.local/share/wisp`, a memória em `memoria/`), e
  as configurações no `config.json` do `CONFIG_DIR`.
- **Os segredos** ficam no chaveiro do sistema pelo Secret Service do D-Bus (`secrets.ts`), ou no
  Gerenciador de Credenciais do Windows. Num contêiner não há chaveiro.
- **O Claude Code** roda como `claude -p` com stream-json (`claude.ts`), com a assinatura, sem
  chave de API. As tarefas e o batimento rodam numa aba que não aparece, no modo Pedir.
- **Já há um servidor que fala com outro aparelho:** a conversa pelo celular (Fase 54,
  `remote-chat.ts`), com pareamento por QR (um código de uso único que vira uma chave por
  aparelho, guardada só como hash), o `Host` conferido e só a rede local, sem TLS.
- **Os cards** chegam ao celular pelo ntfy (Fase 18) e ao Telegram (Fase 85), e expiram negados.

## 3. A divisão: o que mora onde

| No servidor (sempre ligado)                                                   | No desktop (quando ligado)                                                                   |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| A memória pessoal, o diário e a personalidade (a fonte da verdade)            | A janela: as conversas, o Início, a bancada, o mascote e a ilha                              |
| O agendador, as tarefas agendadas e o batimento                               | As conversas nas pastas do computador (o Claude Code daqui, como hoje)                       |
| O Telegram e a entrega do resultado (a Wisp, o diário, o Telegram)            | O que mexe no computador: abrir apps, a bancada, os arquivos, a voz, a área de transferência |
| A agenda (os endereços .ics), os lembretes e as tarefas do Início             | Uma cópia da memória só para ler, para a conversa daqui não esperar a rede                   |
| O Claude Code do servidor (as tarefas, o batimento, a conversa pelo Telegram) | Os cards das conversas daqui, como hoje                                                      |

A regra: **o que mexe no seu computador só roda no seu computador**, pedindo licença nele. Uma
tarefa do servidor que precisa do computador (abrir um app, ler um arquivo daqui) vira um **pedido
ao desktop**: com ele ligado, aparece como um card na Wisp; com ele desligado, a tarefa diz que
esperou e não fez, e o pedido expira (o mesmo jeito dos cards pelo celular).

## 4. O servidor

- **O mesmo código, sem janela:** um `wisp-server` em Node, montado pelo electron-vite a partir
  dos módulos que não importam o Electron, mais um `server.ts` que os liga (o agendador, o
  batimento, o Telegram, a API do desktop). Os módulos que hoje importam o `electron` só para o
  `app.getPath` ou o IPC ganham a dependência por parâmetro, um de cada vez, com os testes de
  sempre.
- **Empacotado num contêiner** (uma imagem Docker pequena, com o Node e o Claude Code) e como
  serviço do systemd para quem não usa Docker.
- **O Claude Code do servidor** tem o login dele (`claude login` uma vez, no contêiner, pelo
  terminal do Docker). Ele não recebe ferramentas que mexem na máquina do servidor além da pasta de
  dados: o modo é sempre o Pedir, e as ferramentas liberadas são as da memória, da agenda e do
  quadro.
- **Os segredos** (a ficha do Telegram, a chave da OpenRouter, os endereços das agendas) ficam num
  arquivo cifrado com uma chave que vem de fora (um segredo do Docker, ou o arquivo do systemd com
  permissão só do usuário). É a exceção ao "segredos no chaveiro", porque não há chaveiro; o
  `config.json` continua sem segredo nenhum.

## 5. A ligação entre os dois

- **O pareamento** é o da conversa pelo celular: o servidor mostra um código de uso único (no log
  do contêiner e num QR em texto), o desktop o troca por uma chave só dele, guardada no chaveiro do
  desktop; o servidor guarda só o hash.
- **O canal** é um WebSocket do desktop para o servidor (o desktop chama, o servidor nunca abre
  conexão para o desktop), com o TLS do servidor (um certificado próprio, que o desktop fixa no
  pareamento) e a chave em cada conexão.
- **De fora de casa**, o servidor não abre porta na internet: a recomendação é uma rede privada
  (Tailscale ou WireGuard), em que o servidor só atende no endereço dela. Abrir uma porta no
  roteador ou usar um relay de fora ficam de fora deste desenho.
- **O que passa pelo canal:** as mudanças da memória e das tarefas (nos dois sentidos), os pedidos
  ao desktop e as respostas, os resultados das tarefas (que entram na Wisp do desktop) e o estado
  (o servidor está bem, a última vez que o batimento rodou).

## 6. A memória de uma máquina para a outra

A memória deixa de ser do desktop. A mudança é um botão, em Configurações → Modo servidor:

1. O desktop faz o backup da pasta `memoria/` (como o importar do "Levar o Wisp junto", Fase 31, faz
   com o `config.json` antes de gravar).
2. Manda a memória, o diário, a personalidade, o checklist, as tarefas e os lembretes ao servidor.
3. A partir daí, a memória do desktop é uma cópia só para ler, atualizada pelo canal. O que o
   Claude daqui grava na memória (o `remember` do MCP) vira um pedido ao servidor, e só aparece
   depois que o servidor confirma.
4. Voltar é o mesmo botão ao contrário: a memória volta inteira, e o servidor fica sem ela.

Sem o servidor alcançável, o desktop continua lendo a cópia e guarda as gravações numa fila, que
vai quando ele voltar (com o servidor decidindo os conflitos pela ordem de chegada; o diário só
acrescenta, então não tem conflito).

## 7. As fases

| Fase   | O que entra                                                                                         | O aceite                                                                             |
| ------ | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **S1** | O `wisp-server` com o agendador, o batimento e o Telegram, sem desktop (a memória fica no servidor) | Com o computador desligado, o batimento das 8h roda às 8h e responde pelo Telegram   |
| **S2** | O pareamento e o canal; o estado do servidor no Início do desktop                                   | O desktop mostra "servidor: bem, batimento às 8h02"                                  |
| **S3** | A memória no servidor: a mudança pelo botão, a cópia para ler e a fila                              | Um "lembra que…" no desktop aparece numa resposta do Telegram                        |
| **S4** | Os pedidos ao desktop: o card na Wisp, a expiração e o "esperou e não fez"                          | Uma tarefa que pede para abrir um app abre com o card aprovado, e espera sem desktop |
| **S5** | O contêiner e o serviço do systemd, o guia e o roteiro de validação                                 | Do zero ao batimento rodando em 15 minutos, pelo guia                                |

## 8. Fora do escopo

- Conversar com o servidor pelo painel como se fosse uma conversa daqui (a conversa do desktop
  continua no Claude Code do desktop; a do servidor é a do Telegram e a das tarefas).
- Vários desktops num servidor só, e vários usuários.
- Um relay na internet mantido pelo projeto (nada sai da sua rede sem você escolher).

## 9. As decisões que faltam

1. **Onde roda o servidor?** Um computador da casa com Docker (um NAS, um mini PC, um Raspberry
   Pi), uma VPS, ou os dois? Isso decide a imagem (ARM64 junto, ou não) e o quanto o guia explica
   da rede privada.
2. **De fora de casa:** a recomendação é a rede privada (Tailscale ou WireGuard). Tudo bem o Wisp
   depender dela para fora de casa, sem abrir porta e sem relay?
3. **O login do Claude Code no servidor:** tudo bem logar com a mesma assinatura numa segunda
   máquina sua? As tarefas e o batimento contam no mesmo limite de uso.
4. **Os segredos no servidor:** sem chaveiro, a proposta é um arquivo cifrado com a chave num
   segredo do Docker (ou num arquivo do systemd só seu). Serve, ou o servidor deve pedir a senha a
   cada início?
5. **O que vai primeiro:** a S1 (o batimento e o Telegram com o computador desligado) já resolve a
   dor principal. Começar por ela, antes da memória ir para o servidor?
