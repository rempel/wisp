# Notas de versão

O que mudou em cada versão do Wisp. O detalhe de cada fase (e o que ficou de fora) está no
[histórico das fases](docs/HISTORICO.md), e o que vem depois, no [ROADMAP](ROADMAP.md); os roteiros para conferir à mão, em [docs/VALIDACAO.md](docs/VALIDACAO.md).

## Não lançado

### Novo

- **O navegador da bancada, parte 2** (Fases 59 a 62): abas (até 6), a mira que manda um elemento
  da página para a conversa com o recorte, a largura de celular e de tablet, e o aviso dos erros
  do console com um clique para a caixa. O Claude ganha `preview_tabs` e `preview_resize`.
- **Rodar no terminal** (Fase 63): os blocos de shell das respostas colam o comando num terminal
  seu da bancada, sem enviar.
- **"Perguntar ao Wisp" no gerenciador de arquivos** (Fase 64): no Nautilus, no Dolphin e no
  Explorer do Windows, e o `wisp --file`.
- **A memória à vista** (Fase 65): os `CLAUDE.md` que o Claude lê, com editar, o diff e o backup.
- **Modelos locais** (Fase 66): um Ollama ou LM Studio no lugar da OpenRouter, sem chave.
- **No Windows** (Fases 67 a 69): o comando `wisp` no PATH, o terminal da bancada dentro do WSL e
  o volume por aplicativo no mixer; os manifestos do winget estão em `build/winget/`.
- **No Linux** (Fases 70 a 72): a extensão para o GNOME com Wayland (as janelas), o Wisp na busca
  do KDE e do GNOME, e os arquivos para o AUR e o Flathub em `build/`.
- **A bancada completa** (Fases 73 a 76): a aba **Mudanças** (o que a conversa mexeu, com o diff
  e o desfazer), a aba **Plano** (o plano e os passos, marcados conforme o trabalho anda), os
  botões que sobem o projeto pelo `.claude/launch.json` ou pelo `package.json` e abrem a página
  quando a porta responde, e o aviso de erro na saída do terminal.
- **Projetos** (Fase 77): uma pasta com nome, cor e o modo de costume; as abas dela levam a cor.
- **Revisar um PR** (Fase 78): `/pr 123` abre uma conversa numa cópia do Git, no commit do PR,
  com o pedido de revisão na caixa.
- **A memória pessoal** (Fase 79): o Wisp lembra de você entre as conversas. O Claude anota sozinho
  (`memory_save`, sem card) no `EU.md`, no `MEMORIA.md` e no diário do dia, que ficam em Markdown
  na pasta de dados; toda conversa nova começa com eles. A tela Memória mostra cada anotação, com a
  conversa de origem e o desfazer. Segredos nunca entram; a **conversa anônima** não lê nem
  escreve a memória, e as **pastas fora da memória** só leem o `EU.md`.
- **A busca no que ele lembra** (Fase 80): `memory_search` acha na memória, no diário e nas
  conversas antigas, pelo texto (sem acentos) e, com o modelo `multilingual-e5-small` baixado na
  tela Memória (uns 120 MB, só com o seu clique), pelo sentido. O índice é um SQLite no cache.
- **O diário e a faxina** (Fase 81): uma conversa parada há 15 minutos (ou fechada) é destilada
  pelo Haiku, sem ferramentas: uma ou duas linhas no diário do dia e os fatos novos na memória,
  com as regras de sempre. Uma vez por semana, a faxina sugere arrumar o `MEMORIA.md`, e só grava
  com o seu OK, com o diff.
- **A Wisp, uma aba que fica** (Fase 82): a conversa principal, sempre a primeira aba e sem o
  fechar, uma sessão por dia (a de ontem fica no histórico, e os dias anteriores aparecem na
  conversa vazia), com o diário de ontem e de hoje no prompt. A voz, o `wisp --ask` e a busca do
  desktop vão para ela quando o painel não está em foco. E o `PERSONALIDADE.md`: o jeito do Wisp
  falar, que você edita na tela Memória e que ele pode sugerir mudar, pelo card com o diff.
- **A agenda que ele marca** (Fase 83): "toda segunda às 8h me manda os PRs parados" vira uma
  tarefa pela `schedule_task`, que sempre passa pelo card (até no modo Automático); `list_tasks` e
  `cancel_task` completam. Horários novos: uma vez só (num dia ou daqui a X minutos), a cada N
  horas numa janela e todo mês. O resultado de cada tarefa vai para a Wisp, a notificação, o
  mascote (e o Telegram) e entra no diário.
- **O batimento** (Fase 84): às 8h, 13h e 17h nos dias úteis (editável), o Wisp confere o
  `CHECKLIST.md` (a agenda, o GitHub, os lembretes e as tarefas, o diário, o e-mail) no Haiku,
  numa aba à parte que fecha sozinha, e só fala se houver algo: o aviso vai para a Wisp, a
  notificação, o mascote e o diário. Sem nada, só o diário fica sabendo.
- **O Wisp no Telegram** (Fase 85): um bot seu (a ficha no chaveiro), lido por long polling, só
  com conexões de saída, que só atende o usuário pareado por um código. As mensagens caem na Wisp
  e a resposta volta; áudios (whisper), fotos e arquivos entram; a resposta pode vir em áudio
  (Piper); `/agenda`, `/tarefas`, `/memoria`, `/lembrar` e `/novo`. Os cards chegam com Permitir
  uma vez e Negar, com as regras do ntfy. O que chegou com o Wisp fechado é respondido ao abrir
  (até 12 horas; o mais velho vira um resumo). As tarefas e o batimento também avisam por lá.
- **As skills que ele aprende** (Fase 86): "transforma isso numa skill" vira a `propose_skill`, que
  sempre passa pelo card com o SKILL.md inteiro (ou o diff, ao melhorar uma do Wisp, com o backup
  da de antes). E, na faxina da semana, o Haiku procura os pedidos que se repetem do mesmo jeito e
  sugere skills na tela Memória, para você criar com um clique.
- **O pentest pelo Claude numa aba só:** o Novo pentest pelo Claude não leva mais para uma aba de
  chat à parte. A conversa (inteira, com os cards de permissão) abre **ao lado da telemetria** na
  própria tela Pentest, com o pedido em rascunho para você conferir e mandar; a telemetria espera o
  agente criar o run e o vincula sozinha (um run novo no host pedido). Um campo de **runbook** (colar
  ou **Carregar .md**) vira um arquivo em `.wisp/runbooks/` na pasta do pentester, e o pedido de
  abertura manda o agente segui-lo. A conversa recolhe para uma faixa e, na janela compacta, fica
  embaixo da telemetria. A **bancada** (navegador, terminal, alterações e plano) abre ali mesmo, à
  direita: o "Abrir na bancada" de um achado mostra a página sem sair da tela, e o print da
  evidência sai do que você está vendo. Os atalhos (Esc, Ctrl+F, Alt+P, Ctrl+Shift+B, a paleta, o
  ditado e os arquivos soltos) vão para a conversa embutida. Sem largura para tudo lado a lado, a
  conversa vai para baixo da telemetria.
- **Transições entre telas e abas:** trocar de tela (Início, conversa, Pentest, Configurações…)
  desliza a tela nova de baixo, com a barra lateral e o cabeçalho parados, e o destaque do item
  ativo anda até o novo. Trocar de aba no workspace leva o painel de lado, com o destaque da aba
  deslizando. Na tela Pentest, o run escolhido, as abas do run (Fases, Achados, Alertas, Log) e a
  coluna da conversa (recolher, ao lado/embaixo) também se movem em vez de trocar num corte. São as
  View Transitions do Chromium (`transitions.ts`, `styles/transitions.css`); com **menos
  animações** (do sistema ou do Wisp), nada se mexe.
- **A aba Pentest, revisada:** a conversa do pentest **volta depois de reabrir o Wisp** (a sessão
  fica no disco, e o run anota a conversa dele: a lista marca os runs com conversa, e "Abrir a
  conversa" ou "Conversar sobre este run" põe uma ao lado). Com a conversa recolhida, um **card**
  a abre sozinho. O agente pode criar o run quando quiser (o Wisp espera até 6 horas) e, se ele
  testar outro host, você **vincula o run à mão**. Depois do Cancelar, a caixa fica com um **aviso
  para o agente** não retomar sozinho. Num achado, **Pedir ao agente** (confirmar, explicar, como
  corrigir) leva o pedido à conversa do run; o **Print da evidência** abre a URL do achado na
  bancada e fotografa num clique; um **alerta** ou uma **fase** levam ao log dela; o **relatório**
  abre na bancada (↗ para o navegador). A conversa se chama "Pentest · alvo", vai **embaixo** ou ao
  lado da telemetria, e o Novo pentest oferece os **runbooks recentes** e o **padrão do
  engajamento** (um campo novo).
- **Cancelar o pentest pelo Claude:** o **Parar** do run do agente e o **Cancelar pentest** da
  coluna da conversa param tudo: o turno do Claude, o Claude Code, o servidor MCP do pentester, a
  fase que ele rodava e o que ela abriu (no Docker, o container do MCP também). O run fica parado
  (o Wisp anota em `wisp-run.json`, ao lado dele), e a conversa avisa e continua: a próxima
  mensagem retoma a mesma sessão.
- **O Parar do pipeline direto vale:** um run parado não volta mais a aparecer rodando dez segundos
  depois, e dois pipelines seguidos no mesmo host não se confundem.
- **O pentester, mais redondo:** com o pentester no Docker, o servidor MCP da conversa roda na
  imagem dele (o serviço `mcp` do compose); os achados vêm do `findings.json` que ele grava a cada
  fase (sem o Python nesta máquina); e, mesmo no modo Automático, rodar o pipeline, o agente ou o
  `make run` pelo Bash pede o card. O lado do pentester (o estado no modo MCP, os alertas a cada
  fase, o Docker e as permissões) já está na main dele.
- **A cópia que vai até o PR** (Fases 109 a 114), ideias vindas do Orca: cada projeto diz os
  **arquivos que vão para a cópia** (o `.env`, que o Git não leva, até 2 MB cada) e o **comando de
  preparo** (`npm ci`), que a conversa na cópia recebe para o Claude rodar pelo card. Na aba
  Mudanças, um clique no número de uma linha deixa uma **nota** ali, e **Mandar para a conversa**
  junta as notas (o arquivo, a linha, o trecho) numa mensagem na caixa. **Commit e PR**, na barra da
  cópia, põe na caixa o pedido de conferir, fazer o commit, mandar o ramo e abrir o PR com o `gh`;
  um CI vermelho ou um pedido de mudanças nesse PR leva o pedido de investigar à **conversa da
  cópia**, e não a uma nova. No quadro, **Das issues** lista as suas issues abertas (pelo `gh`, com
  o projeto pelo `origin`), e uma vira cartão num clique. O Claude ganha o quadro: `board_list`,
  `board_add`, `board_start` (sempre com o card) e `board_status`, para quebrar uma tarefa grande
  em cartões e acompanhar cada um. E uma tarefa agendada com pasta pode rodar **numa cópia**: vira
  um cartão que cai em Revisar, com um aviso.
- **Decisões rápidas com o Jev** (Fases 115 e 116): o Jev, da TypeSafe AI, recebe um estado e
  perguntas tipadas (sim ou não, uma escolha, uma nota) e devolve as respostas com as
  probabilidades, em menos de um segundo. Desligado por padrão; em Configurações → Assistente, pela
  OpenRouter (a chave das conversas) ou pela TypeSafe (uma chave própria, no chaveiro), com o
  **Testar** e as últimas decisões (sem o estado). Ligado no batimento, o Wisp junta a agenda, o
  GitHub, os lembretes, a sua lista de tarefas e o diário e pergunta ao Jev se há algo para você
  agora: abaixo do limite (cauteloso, equilibrado ou econômico), o Claude não abre e o diário diz
  que o Jev conferiu. Qualquer falha do Jev abre o Claude como antes, e ele nunca aprova um card.
- **O Jev além do batimento** (Fases 117, 119 e 120): três usos novos, cada um ligado à parte na
  mesma seção. **Os avisos do GitHub** passam pelo Jev antes de interromper: abaixo do limite, ficam
  quietos na ilha, sem notificação nem som (o Claude continua vendo tudo). **As tarefas agendadas**
  que se repetem rodam no menor modelo que dá conta (o Haiku ou o Sonnet; nunca acima do modelo das
  conversas), e o aviso diz quando o Jev desceu. **As issues do quadro** vêm com a prioridade
  sugerida (pelo título e as etiquetas, nunca o texto) e se cabem numa conversa só, as mais urgentes
  primeiro. Sem o Jev, tudo como antes.
- **O Jev triando o que chega de fora** (Fase 117, o resto): com os avisos do GitHub ligados,
  chegam também os comentários dos seus PRs, com o texto, e cada aviso vira notificação, uma linha
  no diário ou nada (dez "LGTM" não notificam; "isso quebra o login" notifica); a tarefa "quando
  chega uma revisão" roda só para os comentários que pedem mudança. **O resultado das tarefas**
  (a que lê o seu e-mail, a que olha um CI) passa pelo mesmo crivo antes de interromper. **O texto
  de fora** que o Claude lê (uma página, uma issue, um PR, um servidor MCP) vai ao Jev: com
  instruções para o agente nele, a conversa avisa e, até o fim da resposta, cada pedido mostra o
  card com o aviso (o "Permitir sempre" fica suspenso). Cada um ligado à parte, e desligados por
  padrão.
- **Classificar em lote** (Fase 118): com o Jev ligado, o Claude ganha a ferramenta `classify`:
  uma lista longa (títulos de issues, linhas de um log, assuntos de e-mails) e uma pergunta (sim
  ou não, uma das opções, ou uma nota), respondida item a item pelo Jev, com a chance, em
  segundos. Sempre com um card antes (quantos itens, de onde, a pergunta), porque os itens saem da
  máquina.
- **O repetidor HTTP** (Fase 104): a aba Requisições da bancada lista o que o navegador dela
  pediu; escolha um pedido, edite o método, o endereço, os cabeçalhos e o corpo e mande de novo,
  com a resposta ao lado. Só para esta máquina ou para o escopo do engajamento ativo; nada vai
  para o disco.
- **Os utilitários** (Fase 105): na paleta, `jwt`, `b64`, `url`, `hex` e `hash` seguidos do texto
  decodificam, codificam (`b64enc`, `urlenc`, `hexenc`) e dão os hashes (MD5, SHA-1, SHA-256,
  SHA-512); um JWT colado sozinho já aparece lido, com a validade; o Enter copia. E o bloco
  Utilitários do Início faz tudo de uma vez. Nada sai da máquina.
- **O vigia das dependências** (Fase 106): uma vez por dia, na hora escolhida, o osv-scanner (ou o
  `npm audit` e o `pip-audit`) roda nas suas pastas de projetos; só o que é novo avisa, com uma
  notificação e um cartão em A fazer para o Claude corrigir numa cópia (sem push). Desligado por
  padrão, com o Rodar agora e o que a última rodada achou nas configurações.
- **O CI vermelho numa cópia e a revisão antes do push** (Fase 107): com a opção ligada, o clique
  no aviso de um CI quebrado num PR de um dos seus projetos põe um cartão no quadro e começa a
  correção numa cópia do Git (o log pelo gh, os testes, o commit, sem push). E, com a outra opção,
  o card de um `git push` do Claude espera uma revisão dos commits que vão subir (os padrões de
  segredo e uma leitura do Haiku atrás de segredos, injeção e falhas de autenticação), com o que
  for achado no card e sem o "Permitir sempre". As duas desligadas por padrão.
- **A busca e os links no terminal** (Fase 121): Ctrl+Shift+F num terminal (o modo terminal ou
  um da bancada) abre a busca, com os achados marcados em todo o histórico e Enter e Shift+Enter
  para andar entre eles. Os endereços na saída viram links: o Ctrl+clique abre um localhost no
  navegador da bancada e o resto no navegador do sistema.
- **A bancada embaixo** (Fase 122): um botão no cabeçalho da bancada (ou **Bancada: embaixo** na
  paleta) a passa para baixo das conversas, com a largura toda e sem alargar a janela; a divisória
  de cima ajusta a altura, e o lado fica guardado.
- **O navegador numa janela à parte** (Fase 123): um botão na barra do navegador da bancada
  leva as páginas para uma janela só delas (para outro monitor, ou maior), com a barra da bancada
  ainda valendo; fechar a janela as devolve, como estavam.
- **O modelo por projeto e as abas agrupadas** (Fase 124): cada projeto pode ter o seu modelo
  (as conversas nele usam esse, e a pílula nelas muda o do projeto); uma aba nova de um projeto
  abre ao lado das outras dele, com o nome do projeto em cima delas.
- **Editar o plano antes de aceitar** (Fase 125): no card do plano, **Editar o plano** abre o
  texto numa caixa; aprovar manda ao Claude a versão editada, e Continuar planejando o faz seguir
  a partir dela.
- **O clima para o Claude** (Fase 108): a ferramenta `weather` dá o agora e até sete dias, com a
  chance de chuva, para a sua cidade ou outra pelo nome (a Open-Meteo, sem conta). Uma tarefa
  agendada que responde só "NADA" não entrega nada, e assim "me avisa se for chover" só avisa quando
  vai chover.
- **O pentester no Wisp** (Fases 98 a 103): a tela **Pentest** acompanha o seu projeto
  [pentester](https://github.com/rempel/pentester) ao vivo, lendo o que ele grava em `output/`: as 30
  fases nos grupos delas (com a de agora pulsando), as contagens por severidade, os alertas chegando,
  o log, o relatório. Os **achados** vêm do normalizador dele, com a revisão, o que é novo e o que
  sumiu desde o run anterior, a sua **triagem** (confirmado, falso positivo, risco aceito) e o
  **print da bancada** como evidência. O **engajamento** guarda o escopo autorizado, o perfil e a
  validade, e vai ao pentester pela variável `SCOPE` (o `scope.txt` dele não muda). No Claude, o
  `init_pentest` e as fases de ataque pedem o **card**, mesmo com o allow do projeto; fora do escopo,
  o card avisa. Mais: o **pipeline direto** (no host ou no Docker), que o Wisp acompanha e para; o
  **reteste semanal**; o **laboratório** do `docker-compose.lab.yml` (aqui ou por SSH); o bloco
  Pentest no Início; e os avisos dos alertas críticos e altos (o Telegram leva só o resumo).
- **O Início como painel de controle** (Fases 92 a 97), no desenho escolhido entre quatro modelos:
  no modo completo, a barra lateral começa como um **trilho de ícones** (o botão do topo abre a
  completa), os blocos são de vidro sobre um fundo com brilho, e o alto tem a saudação, a caixa
  **Pergunte ao Wisp** (vai para a aba Wisp) e o relógio. **Editar o Início** arrasta os blocos,
  muda o tamanho pelo canto, esconde e traz de volta (também pelo teclado), guardado no
  `config.json`. Vinte blocos: a agenda de hoje, o **calendário do mês**, **a semana** em colunas, **A
  seguir**, o batimento, o uso do plano, o agendado e lembretes, as anotações (com o "+"), **Hoje no
  Wisp** (o diário), as conversas, o quadro, o **Precisa de você** (Permitir e Negar ali mesmo), o
  GitHub, a semana do Wisp, a atividade em quadradinhos e, novos no Wisp, **Minhas tarefas** (que o
  Claude também mexe, com `todo_add`, `todo_list` e `todo_done`), os **hábitos**, o **foco**, o
  **Tocando agora** e o **clima** (desligado até você dar a cidade).
- **A interface completa** (Fases 87 a 91): dois modos, o **painel compacto** de sempre e a **janela
  completa**, com uma barra lateral no estilo do Claude desktop (nova conversa, a busca pelo que foi
  dito, o Início, a Wisp, os projetos e as recentes; recolhe em ícones). O **Início** junta o seu dia:
  a agenda, as tarefas e lembretes, o GitHub, o uso do plano, o batimento e a memória. As
  **configurações** abrem uma categoria por vez, com a busca. No compacto, a barra lateral abre por
  cima. A conversa, no modo completo, fica numa coluna de leitura.

### Mudou

- O ROADMAP é novo: as Fases 6 a 58, validadas, foram para `docs/HISTORICO.md`, e o ROADMAP ficou
  com o que está em andamento (as Fases 59 a 72) e o que vem depois.
- Os sete arquivos que tinham voltado a encostar nas 1.000 linhas (`chat.ts`, `conversation.ts`,
  `ipc.ts`, `Chat.tsx`, `index.ts`, `Pane.tsx` e `SettingsView.tsx`) cederam um pedaço cada a um
  módulo novo, sem mudar o que o app faz.
- O guia de uso virou uma página por assunto em `docs/guia/`, com o `docs/GUIA.md` como índice; um
  teste confere os links e as âncoras da documentação.
- O IPC é conferido num lugar só (`ipc-handle.ts`): cada canal diz quem pode pedir e o esquema zod
  de cada argumento, e um pedido fora do esquema não chega à função.
- Os testes de ponta a ponta esperam pelo que interessa no lugar de 154 dos 266 `sleep` fixos (o
  `until` e o `answerCard` no `e2e/lib.mjs`); a lista do histórico diz `aria-busy` enquanto a busca
  não volta, o que também ajuda o leitor de tela.

### Consertado

- **A barra de tarefas do Windows** não fica mais laranja depois de abrir o Wisp: o painel que
  apareceu sem foco (um card do batimento, por exemplo) apaga o pedido de atenção ao ganhar o foco.
- **"Tarefas agendadas"** na sidebar abre as configurações já nessa seção (antes caía no topo da
  categoria Assistente, no Batimento).
- **O trilho da sidebar** tinha dois riscos seguidos acima do rodapé, que também não ia até o fim:
  agora há um risco só, e o rodapé fica no fim.
- **A aba da Wisp**, que não tem o X, ficava com o texto colado na borda direita: agora respira dos
  dois lados igual.
- **Uma pergunta pela ilha** abre uma conversa nova, em vez de cair na Wisp; uma pergunta logo
  depois (em até 10 minutos) segue na mesma conversa.
- A faixa preta no pé do terminal (o fundo do xterm aparecia no que as linhas não cobriam).
- No modo demonstração, uma ferramenta aprovada (a edição do contador, abrir o Firefox) ficava
  "executando" para sempre: o resultado dela voltava com outro id.

## 0.2.0

As fases 18 a 58, todas validadas com o uso.

### Novo

- **Aprovar pelo celular** (Fase 18): o card que espera vai para o celular pelo ntfy, com Permitir e
  Negar, pareado por um QR code; expira em 2 minutos, negado.
- **Avatares** (Fase 19): o fantasminha, escolhível no menu do mascote, na bandeja e nas
  configurações.
- **Primeiros passos e diagnóstico** (Fase 20): o que falta, um passo por vez, na primeira vez; o
  diagnóstico com o relatório para uma issue (sem nada pessoal); o aviso de versão nova (desligado
  por padrão).
- **Conversa mais fluida** (Fase 21): editar e reenviar a última mensagem (↑ na caixa vazia), buscar
  com Ctrl+F, exportar em Markdown, fixar conversas e o rascunho de cada aba.
- **Acessibilidade e aparência** (Fase 22): tema claro, escuro ou do sistema; alto contraste; menos
  animações; o tamanho do painel (Ctrl+mais e Ctrl+menos); o leitor de tela anuncia os pedidos e as
  respostas, e o Alt+P vai para o card.
- **Desempenho** (Fase 23): as abas paradas dormem (o Claude Code delas sai e volta pela sessão);
  conversas longas e históricos grandes carregam por partes; o consumo é medido no CI.
- **Notificações** (Fase 24): o card vira notificação com Permitir e Negar quando você não está
  olhando o painel; o resumo "Enquanto você estava fora" ao desbloquear a tela; o card do Bash diz o
  que o comando faz.
- **Para a comunidade** (Fase 25): a interface em inglês (pelo idioma do sistema ou nas
  configurações, e o Claude responde no mesmo idioma); pacotes para ARM64 e o Flatpak; estas notas
  e o guia de contribuição.
- **Prompts salvos e tarefas agendadas** (Fase 26): pedidos prontos no menu da barra, com a pasta, o
  que foi copiado, a data e a hora; e prompts que rodam sozinhos num horário, numa aba nova, sempre
  no modo Pedir.
- **Emoções e danças do mascote** (Fase 27): as 31 emoções, os 18 sinais no ar, as 12 danças e a
  troca atuada do [ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase), para a
  gotinha e o fantasminha; o Claude mostra uma quando combina com a conversa (a ferramenta
  `express`, sem card), e a galeria fica nas configurações.
- **O histórico que acha** (Fase 29): a busca acha o que foi dito nas conversas (as suas mensagens e
  as respostas), sem ligar para acentos, com o trecho; abrir leva à mensagem. Filtros por período e
  por pasta. A busca na conversa (Ctrl+F) também ignora os acentos.
- **Servidores MCP pelo Wisp** (Fase 30): em Configurações → Servidores MCP, os do seu Claude Code
  e os dos projetos; pôr e tirar um mostram a mudança no `~/.claude.json` antes, com backup, e
  gravam pelo `claude mcp`. Os ligados entram nas conversas do Wisp, e cada ferramenta deles pede
  permissão pelo card até você liberá-la.
- **Levar o Wisp junto** (Fase 31): exportar as configurações, os prompts, as tarefas e, se quiser,
  o histórico para um arquivo, e importar noutra máquina vendo antes o que muda (sem chaves, sem
  apagar nada, com backup do `config.json`). No AppImage, o aviso de versão nova ganha
  **Atualizar**: baixa, confere a assinatura ed25519 e troca o arquivo (depois que quem publica
  gerar a chave com `scripts/release-key.mjs`).
- **Paleta de comandos** (Fase 32): Ctrl+P no painel (Ctrl+Shift+P no modo terminal), Ctrl+Alt+P de
  qualquer lugar ou `wisp --palette`: abas, ações, modo e modelo, prompts salvos, tarefas, sessões
  do terminal, projetos e conversas numa busca só, sem acentos, pelo teclado.
- **Não perturbe** (Fase 32): com o "não perturbe" do KDE ou do GNOME ligado, o Wisp não manda
  notificações nem toca sons; os cards esperam no painel (`quietWithDnd`).
- **O Wisp no Windows** (Fase 33): um instalador para o Windows 10 e 11 (x64, por usuário, sem
  administrador). O mascote, o painel, as conversas, os cards (cada Bash pede, sem passar por um
  shell), o modo terminal, a bandeja, o atalho global, o print da tela e o início com o sistema
  funcionam; o Claude Code do instalador oficial ou do npm é achado sozinho. O resto da integração
  com o desktop chega na Fase 35, e o diagnóstico diz o que ainda não há.
- **O editor do VS Code** (Fase 34): o diff das edições nos cards (e o das prévias dos arquivos de
  configuração) no Monaco, com o realce da linguagem, os números das linhas do arquivo, em linha ou
  lado a lado, no tema do Wisp; e **Abrir o arquivo no painel**, só para ler, na linha da mudança.
  O editor carrega só quando um diff aparece, e cada linguagem só quando um arquivo dela aparece.
- **O Windows por inteiro** (Fase 35): os cards do modo terminal e a aba Sessões (os hooks pelo
  próprio `wisp.exe`, sem shell, e um pipe nomeado de nome sorteado), as notificações com
  **Permitir** e **Negar** (pelo endereço `wisp://`, que o instalador registra), o chaveiro (as
  chaves cifradas pelo Windows, DPAPI) e o desktop pelo Claude: abrir um terminal numa pasta (o
  Windows Terminal, o PowerShell ou o cmd), ver as janelas e trazer uma para a frente, abrir os
  apps do menu Iniciar (os da loja também) e os links, a música pelo controle de mídia do Windows e
  o volume do sistema. A voz acha o whisper.cpp e o Piper do Windows. Nada passa pelo cmd, e
  nenhum programa é procurado na pasta atual.

- **O que faltava no Windows** (Fase 36): na aba Sessões, **Trazer para a frente** acha a janela
  do terminal da sessão; o navegador do Claude acha o Chrome ou o Edge sozinho; a linha de status
  do Wisp no modo terminal; e o **Atualizar** com um clique, que baixa o instalador novo, confere a
  assinatura e instala ao reiniciar.

- **A ilha que abre** (Fase 37, inspirada na do [Coucou](https://github.com/Louis-CFM/coucou)): o
  clique na cápsula do topo abre a ilha. No **Início**, a conversa ou sessão do terminal em foco
  com os passos ao vivo (+N −M nas edições) e o começo da resposta, a música com a capa, a barra de
  progresso e os controles (anterior, tocar, próxima, aleatório, repetir, volume), e as pílulas do
  resto. Um pedido de permissão abre a ilha sozinho, com **Negar**, **Permitir** e **Sempre**; uma
  pergunta do Claude mostra as opções. Os **Ajustes** dela: os sons, o tempo para recolher (com a
  barrinha da contagem), abrir ao passar o mouse e, no Linux, as capas da internet. No Windows, o
  mascote volta a dançar com a música, e a ilha mostra o que toca.

- **A ilha, parte 2** (Fase 38): o **Perguntar** na ilha (no Windows, a caixa de texto; no Linux,
  falar ou escrever no painel), com a resposta aparecendo nela sem abrir o painel; arquivos soltos
  na ilha vão junto com a pergunta; um clique num passo com +N −M abre o diff dele na ilha; as
  pílulas do **Plano** (5 horas e semana), do **GitHub** (os seus PRs e as revisões pedidas), da
  **Agenda** e da versão nova, com **Atualizar**; e o atalho **Ctrl+Alt+K**, que abre a ilha no
  Perguntar (com o Esc e o Ctrl+← e → dentro dela, no Windows).

- **O fogo-fátuo** (Fase 39): o avatar padrão agora é uma chaminha azul que tremula, com uma faísca
  em cima (o _will-o'-the-wisp_ do nome); a **geleca**, um corpinho gelatinoso que respira
  amassando, entrou como mais uma escolha, ao lado do fantasminha. Os ícones do app e da bandeja
  viraram a chama.

- **O Windows sem lacunas** (Fase 40): segurar o atalho de voz ouve até soltar; a agenda pelo
  endereço iCal do Google, do Outlook ou do iCloud (guardado no chaveiro; vale no Linux também); o
  "não perturbe" do Windows deixa o Wisp quieto; a linha de status do Wisp também sem o Git Bash;
  e o instalador para Windows ARM64.

- **Recortar, o aviso do plano e o CI que vira conversa** (Fase 41): recortar uma área da tela
  para a conversa (pelo **+** ou com Ctrl+Alt+R); um aviso ao passar de 80% e de 95% das janelas
  do plano; e o clique num CI vermelho ou num pedido de mudanças abre uma aba com o pedido de
  investigar pronto.

- **Revisar no fim da resposta** (Fase 42): um card com os arquivos que a resposta mudou, o diff de
  cada um e o **Desfazer**, um a um ou todos.

- **A conversa numa cópia do Git** (Fase 43): abrir um projeto numa worktree, num ramo só da
  conversa, e no fim juntar na pasta original (sem commit) ou descartar.

- **Tarefas por evento** (Fase 44): uma tarefa pode rodar quando chega uma revisão num PR seu,
  quando um CI seu falha, quando aparece um arquivo novo numa pasta ou ao desbloquear a tela, com o
  `{evento}` no prompt.

- **Explicar a seleção e o modo foco** (Fase 45): Ctrl+Alt+E leva o texto marcado em qualquer
  programa para uma conversa; o modo foco deixa o Wisp quieto por 25 ou 50 minutos.

- **Voltar, ramificar e a pergunta lateral** (Fase 46): voltar a conversa (e, se quiser, os
  arquivos) para antes de qualquer mensagem sua; ramificar uma conversa numa aba nova a partir de
  uma resposta; e o `/btw`, uma pergunta rápida que não entra na conversa.

- **A pré-visualização** (Fase 47): um HTML, PDF, imagem ou o servidor local do projeto
  numa janela ao lado do painel (e um Markdown no próprio painel), pelo `/preview` ou pelos cards;
  recarrega sozinha, e **Mostrar ao Claude** anexa um print dela.

- **O mascote numa janela** (Fase 48): arraste o mascote com o Ctrl e solte numa janela, ou
  aperte Ctrl+Alt+J, e o print dela vai para a conversa, com o título e o programa na caixa.

- **O painel de uso** (Fase 49): os tokens e o custo estimado por dia, por projeto e por
  modelo, lidos dos arquivos que o Claude Code grava na sua máquina, com um gráfico e o CSV.

- **Os subagentes pelo Wisp** (Fase 50): listar, criar, editar e apagar os subagentes do Claude
  Code (os seus e os do projeto), com o diff antes de gravar e o backup do arquivo de antes.

- **O quadro de tarefas** (Fase 51): cartões em A fazer, Rodando, Revisar e Feito; cada um roda
  numa cópia do Git do projeto, vai sozinho para Revisar no fim da resposta, e Juntar leva a
  mudança para a pasta original.

- **Os pequenos** (Fase 52): revisar um PR pelo aviso do pedido de revisão; `/todas` manda a
  mesma mensagem às conversas da grade; horas de silêncio; busca nas configurações; o botão da
  pasta dos seus sons; o resumo da semana em imagem; as notas depois de atualizar; e os avisos de
  CI do GitLab, pelo `glab`.

- **Ditar em qualquer programa** (Fase 53): segure o atalho do ditado, fale e solte; o que você
  disse (transcrito na sua máquina) é colado no programa da frente, com as suas trocas.

- **Conversar pelo celular, na rede local** (Fase 54): uma página servida pelo Wisp só na rede
  da sua casa, pareada por um QR de uso único. Ela acompanha a conversa em foco no computador,
  mostra a conversa inteira (Markdown, ferramentas com o resultado, pedidos, avisos, o que o Claude
  está fazendo), não pula enquanto você lê lá em cima, tem Parar e conversa nova, e guarda a porta,
  para o endereço do celular continuar valendo. E faz o que o painel faz: o modelo, o modo e o
  provedor, os cards de permissão e as perguntas do Claude, fotos e arquivos, editar a última
  mensagem, os prompts salvos, compactar, recomeçar e fechar a aba, conversa nova numa pasta de
  projeto e o histórico. Desligada por padrão.
- **A bancada** (Fase 55): o navegador e o terminal ao lado da conversa, na mesma janela, como a
  janela dividida do Claude Desktop (o botão do cabeçalho ou Ctrl+Shift+B). O navegador é a
  pré-visualização, com voltar, avançar, o endereço e os últimos abertos; o terminal é o seu
  shell, na pasta da conversa, com **Seleção para a conversa** e o atalho para abrir no navegador
  o localhost que apareceu na saída.
- **O Claude usa a bancada** (Fase 57): pedir ao Wisp para abrir, ver ou testar o projeto usa o
  navegador embutido (`preview_open`, o print, o texto e o console da página, clicar e
  preencher), e pedir para rodar algo que você acompanha usa um terminal do Claude na bancada
  (`terminal_run` e `terminal_read`), em vez do navegador do sistema ou do Playwright. Abrir, ver
  e ler não pedem permissão; clicar, preencher e rodar passam pelo card.
- **Páginas da internet na bancada** (Fase 58): o navegador da bancada abre sites, além do que
  está na máquina, e o Claude os abre ali quando você pede (`previewWeb`, ligada por padrão; nas
  configurações dá para voltar a só esta máquina).

### Mudou

- **O desenho novo** (Fase 56): o painel ficou plano. Cores neutras com uma cor de destaque, formas
  preenchidas no lugar dos contornos, sem degradês nem brilhos, cantos e barras de rolagem
  padronizados. A navegação (sessões, quadro, histórico, bancada e configurações) foi para uma
  barra fina à esquerda, e o cabeçalho ficou com o título inteiro. Numa janela larga, a conversa
  fica numa coluna no meio. A ilha e a página do celular usam as mesmas cores.
- A pré-visualização (Fase 47) deixou a janela à parte e abre no navegador da bancada (Fase 55),
  dentro da janela do painel; a barra dela acima das abas saiu (os botões estão na bancada). Ela
  também deixou de baixar arquivos.
- A gotinha robô saiu: quem a usava abre no fogo-fátuo.
- O tipo de instalação no diagnóstico pode ser `flatpak`.
- Manutenção (Fase 28): o código ficou em módulos menores (nenhum arquivo do `src/` passa de 1.000
  linhas, menos o dicionário em inglês), sem mudar o que o app faz; o CSS do painel e o do mascote
  viraram folhas por assunto em `styles/`.
- O CI ganhou o job **Dependências**, que avisa quando o `npm audit`, o Electron ou o Claude Code
  pedem atualização (sem derrubar o CI).
- Dependências atualizadas pelo `npm audit fix`: o Electron 44.9.3 (era o 44.7.0) e, no servidor
  MCP e no build, body-parser, fast-uri, ip-address, qs, undici e zod.
- O `config.json` ganhou `language` (`"auto"`, `"pt"` ou `"en"`), `prompts`, `scheduledTasks`,
  `dance` (a dança de quando toca música), `enabledMcpServers`, `paletteShortcut`,
  `quietWithDnd`, `islandAutoClose`, `islandHoverOpen` e `islandCovers`.
- Na ilha, o clique abre a ilha (antes, abria o painel); o painel abre pelo botão dela.
- O mascote ganhou boca: falando, ela abre e fecha (antes, os olhos piscavam no ritmo); pedindo
  permissão, os olhos brilham.
- O CLAUDE.md do workspace pede ao Claude que responda no idioma da interface.
- O `main` do app é o `out/main/boot.js`, que responde o hook do Bash (`--wisp-mode-hook`) antes de
  carregar o resto.
- O CI ganhou o job **Windows**, num Windows de verdade (os testes, o roteiro do essencial com os
  prints e o instalador), e numa tag o instalador do Windows vai para o release.

### Consertado

- No Windows, o mascote só dançava com a música que o Claude tivesse olhado por último: agora o
  Wisp acompanha o controle de mídia do Windows.
- No Windows, um hook do Claude Code que terminava depois de o Claude Code sair podia deixar
  aberta uma caixa "Error" do Electron; agora ele só sai.
- No Windows, as skills pessoais não entravam nas conversas pela OpenRouter: o link para elas
  pedia o modo de desenvolvedor ou o administrador (EPERM). Agora é uma junction.
- Os pacotes (o instalador do Windows e, pela mesma configuração, os do Linux) levavam o projeto
  inteiro junto do app: o código-fonte, os testes, os roteiros e a documentação. Agora levam só o
  app montado, e a conferência dos pacotes reclama se voltar.
- No modo terminal, uma mensagem mandada pelo `wisp --ask` ou pela voz a um Claude Code que
  acabou de subir podia ficar na caixa sem enviar (o Enter chegava antes de ele ligar o modo cru
  do terminal, como uma quebra de linha): agora a colagem espera ele mostrar alguma coisa.
- Sem a libnotify, as notificações (lembretes, o resumo de quando você saiu, as tarefas) não
  apareciam: agora vão direto pelo D-Bus.
- O aviso de tela bloqueada não espera mais o barramento do sistema responder.
- O CI monta e confere os pacotes ARM64 e o Flatpak.
- O CI não cai mais por um espelho do apt lento: os pacotes ficam em cache, cada `apt-get` tem
  tentativas e um limite de tempo, e todo job tem o seu limite.
- Com o painel escondendo enquanto a notificação de um card ainda saía, o Wisp mostrava duas, e o
  Permitir da primeira não respondia nada.
- Editar a última mensagem logo depois da resposta não junta mais a resposta nova com a velha.

## 0.1.0

A primeira versão: o MVP e as fases 6 a 17.

- **O mascote** (Etapas 1 e 5, Fase 8): a gotinha robô que flutua, segue o cursor com os olhos,
  reage a cliques, cochila sem gastar CPU, tem sons próprios e acessórios por data.
- **O painel** (Etapas 2 a 4, Fase 6): a conversa com o Claude Code (a sua assinatura), os cards de
  permissão, os anexos, o histórico, o modelo e o uso do plano.
- **As sessões do terminal** (Fase 7): o Claude Code do terminal no Wisp, pelos hooks.
- **O desktop** (Fase 9): atalho global, o comando `wisp`, lembretes, música (MPRIS), prints, apps,
  terminais, janelas e o navegador do Claude.
- **A voz** (Fase 10): falar com o Wisp (whisper.cpp, local), comandos rápidos e respostas faladas
  (Piper).
- **Abas e modos** (Fase 11): várias conversas lado a lado e os modos de permissão (Pedir, Aceitar
  edições, Planejar, Automático).
- **Pacotes e testes** (Fase 12): o .deb e o AppImage, o CI, o modo demonstração, a tela de
  configurações e o registro em arquivo.
- **Integrações** (Fase 13): alertas do GitHub, a agenda e o resumo da semana.
- **A ilha, a voz mais robusta e a OpenRouter** (Fase 14).
- **Pastas e skills** (Fase 15), **a janela e a grade de painéis** (Fase 16) e **o modo terminal**, com
  o chat igual ao CLI (Fase 17).
