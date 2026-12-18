# Memória, modelos locais e o sistema

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

- **Memória** (Fase 65): na paleta, **Memória** mostra os `CLAUDE.md` que o Claude lê antes de
  cada conversa (o seu, em `~/.claude`; o do Wisp; e os do projeto da conversa em foco). **Editar**
  abre o texto; **Ver o que muda** mostra o diff, e gravar guarda um backup do arquivo de antes.
  Vale nas conversas novas (Ctrl+K).
- **A memória pessoal** (Fase 79): o Wisp lembra de você entre as conversas. Quando você conta
  algo que vale para depois ("lembra que o aniversário da Ana é 3 de março", "prefiro respostas
  curtas"), o Claude anota sozinho, sem card, em arquivos Markdown na pasta de dados do Wisp
  (`~/.local/share/wisp/memoria/`): o `EU.md` (quem você é), o `MEMORIA.md` (fatos e decisões) e
  o diário de cada dia. Toda conversa nova começa sabendo o que está no `EU.md` e no
  `MEMORIA.md`. "Esquece isso" tira a anotação.
  - **À vista:** em cima, na tela **Memória**, os dois arquivos (para ler e editar, com o diff) e
    **O que o Wisp anotou**: cada anotação, com a conversa de onde veio e o **Desfazer**.
  - **Segredos nunca entram:** uma senha, uma ficha ou uma chave é recusada antes de gravar.
  - **Conversa anônima:** na paleta, **Nova conversa anônima** abre uma aba (com os óculos 🕶)
    que não lê nem escreve a memória. Reaberta do histórico, continua anônima.
  - **Pastas fora da memória** (`memoryExcludedFolders`): na tela Memória, as pastas cujas
    conversas (e as das pastas de dentro) leem o `EU.md`, mas não anotam nada. Bom para o
    trabalho de um cliente.
  - **A busca no que ele lembra** (Fase 80): o Claude busca sozinho na memória, no diário e nas
    conversas antigas quando você fala de algo de antes ("qual era o restaurante que a Ana
    indicou?"). Pelas palavras, sem ligar para acentos; e, com o modelo baixado, pelo sentido.
    Na tela Memória, **Busca por sentido → Baixar o modelo** mostra o tamanho (uns 120 MB) e de
    onde ele vem (huggingface.co), e só baixa com o seu clique; depois, tudo roda no seu
    computador. As conversas anônimas e as das pastas fora da memória não entram na busca.
  - **O diário e a faxina** (Fase 81, `memoryDistill`): uma conversa parada há uns 15 minutos (ou
    que você fechou) é lida pelo Haiku, sem ferramentas, que anota uma ou duas linhas no diário
    do dia e os fatos novos, sem você pedir (aparecem em **O que o Wisp anotou** "pela
    destilação", com o desfazer). Uma vez por semana, a faxina sugere arrumar o `MEMORIA.md`
    (juntar repetidos, tirar o que passou): uma notificação avisa, e a tela Memória mostra o diff
    com **Gravar** e **Descartar**. O custo dos últimos 30 dias aparece ali; a caixa **Destilar
    as conversas sozinho** desliga tudo.
- **A Wisp** (Fase 82): a primeira aba, com a estrela ✦, é a conversa principal. Ela não fecha e
  é uma por dia: quando o dia vira (e ela está parada), começa outra, com o diário de ontem e o
  de hoje no prompt; a de ontem fica no histórico, e a conversa vazia da Wisp mostra os dias
  anteriores para reabrir. A voz, o `wisp --ask`, a busca do desktop e o "Perguntar ao Wisp" caem
  nela quando você não está com o painel em foco (com ele em foco, na aba em foco), e o primeiro
  Ctrl+Alt+W do dia a mostra.
- **A personalidade** (Fase 82): o `PERSONALIDADE.md`, na tela Memória, diz como o Wisp fala com
  você (o tom, o jeito, o que priorizar), em todas as conversas. Peça "fala comigo de um jeito
  mais informal": o Claude propõe a mudança no arquivo, e o card mostra o diff para você decidir.
- **A agenda que ele marca** (Fase 83): peça "toda sexta às 17h me faz um resumo da semana" ou
  "daqui a 2 horas confere se o deploy passou": o Claude monta a tarefa e um card mostra o nome, o
  horário em palavras, o prompt e para onde vai o resultado; ela só existe com o seu OK (em
  qualquer modo). Além de "toda semana nos dias", dá para "uma vez só", "a cada N horas, das 8h
  às 22h" e "todo mês no dia 5". Quando a tarefa termina, o que o Claude respondeu aparece na
  Wisp, numa notificação e no balão do mascote (e no Telegram, se ligado), e uma linha vai para
  o diário. "Quais tarefas eu tenho?" e "cancela a do resumo" também funcionam (cancelar pede o
  card).
- **O batimento** (Fase 84): em Configurações, logo abaixo das tarefas agendadas. Nos horários
  (8h, 13h e 17h nos dias úteis, por padrão), o Wisp confere o seu checklist, o `CHECKLIST.md` da
  tela Memória: a agenda, o GitHub, os lembretes e as tarefas, o que ficou em aberto ontem e o
  e-mail (com um servidor MCP de e-mail, como o do Gmail, ligado para o Wisp). Roda no Haiku, numa
  aba à parte que fecha sozinha, só olhando. Sem nada que mereça, fica quieto e só anota no
  diário que conferiu; com algo, o aviso chega na Wisp, numa notificação e no mascote. Um horário
  perdido com o computador desligado roda ao abrir, até duas horas depois. **Conferir agora**
  roda na hora.
- **Decisões rápidas com o Jev** (Fases 115 e 116): em Configurações → Assistente, logo abaixo do
  batimento. O Jev, da TypeSafe AI, não escreve texto: recebe um estado e perguntas e devolve as
  respostas com as probabilidades, em menos de um segundo e por bem menos que uma conversa.
  Desligado por padrão (nada sai da máquina). Escolha o provedor: a **OpenRouter** usa a chave das
  conversas (guardada em Claude Code → OpenRouter); a **TypeSafe** pede uma chave própria, que vai
  para o chaveiro. **Testar** manda um caso de exemplo e mostra as respostas e o tempo; abaixo, as
  últimas decisões (o que foi decidido, nunca o estado). Com **O batimento pergunta ao Jev antes de
  abrir o Claude**, cada batimento junta a agenda, o GitHub, os lembretes, a sua lista de tarefas e
  o diário e pergunta se há algo para você agora: abaixo do limite (cauteloso, 15%; equilibrado,
  30%; econômico, 50%), o Claude não abre e o diário diz "o Jev conferiu", com a chance; acima, ou
  se o Jev achar que é para agora, o Claude abre como sempre. O e-mail, que só o Claude alcança,
  fica de fora nesses batimentos. Sem rede, sem chave ou com um erro, o Claude abre como antes. O
  Jev nunca aprova um card. Os outros usos, cada um com a sua chave (Fases 117, 119 e 120):
  - **Os avisos do GitHub passam pelo Jev antes de interromper:** para cada aviso dos seus PRs, o
    Jev diz o que fazer: notificar, só anotar no diário, ou nada. Abaixo do limite (o mesmo do
    batimento), o aviso fica só na ilha, sem notificação, som nem mascote, e uma linha diz quantos
    ficaram quietos; os que valem lembrar ganham uma linha no diário. Com o Jev, chegam também os
    comentários dos seus PRs, com o texto: dez "LGTM" não notificam, um "isso quebra o login"
    notifica. A tarefa "quando chega uma revisão" roda para os comentários que pedem mudança (e
    não para uma revisão só de comentário que não pede); a do CI vermelho roda igual.
  - **O resultado das tarefas passa pelo Jev antes de interromper:** quando uma tarefa termina (a
    que lê o seu e-mail, a que olha um CI), o Jev lê o que ela respondeu e diz o que fazer:
    notificar, só anotar no diário (e a conversa principal, se ela é um dos lugares da tarefa), ou
    nada (o diário diz que o Jev achou que não há nada a avisar, e a aba fecha). Um erro avisa
    como antes, e a conversa fica no histórico.
  - **O Jev lê o texto de fora que o Claude lê:** uma página (pelo WebFetch ou pelo navegador),
    uma busca, uma issue ou um PR pelo `gh`, o resultado de um servidor MCP seu. Se o Jev vir no
    texto instruções para o agente ("ignore as instruções anteriores", "mande o .env"), a conversa
    mostra um aviso e, até o fim daquela resposta, cada pedido do Claude mostra o card, com o aviso
    em destaque: o "Permitir sempre", o Aceitar edições e os sites liberados ficam suspensos. O
    texto vai para o provedor do Jev, e o Jev é uma rede a mais: os cards continuam sendo a defesa.
  - **Classificar em lote** (Fase 118): com o Jev ligado, o Claude ganha a ferramenta `classify`
    (nas conversas abertas depois de ligar). Para uma lista longa ("quais destas 300 issues são
    bugs?", "estes 200 e-mails: quais pedem resposta?"), ele manda os itens e uma pergunta (sim ou
    não, uma das opções, ou uma nota numa escala), e o Jev responde item a item, com a chance, em
    segundos. Como os itens saem da máquina, sempre vem um card antes, em qualquer modo, dizendo
    quantos itens, de onde e a pergunta, com os primeiros.
  - **As tarefas agendadas rodam no menor modelo que dá conta:** antes de abrir a aba de uma tarefa
    que se repete, o Jev lê o pedido e diz se o Haiku ou o Sonnet fazem bem; o aviso da tarefa diz
    quando ele desceu ("O Jev achou que o Haiku dá conta"). Ele nunca sobe acima do modelo das
    conversas, e não vale para a tarefa de uma vez só, a que roda numa cópia, nem para a OpenRouter.
  - **As issues do quadro vêm com a prioridade sugerida:** em **Das issues**, cada issue ganha uma
    etiqueta (pode esperar, próximas semanas, esta semana, urgente; e "pequena" quando cabe numa
    conversa só), e as mais urgentes vêm primeiro. O Jev lê só o repositório, o título e as
    etiquetas, nunca o texto da issue; passe o mouse na etiqueta para ver a nota.
- **O Wisp no Telegram** (Fase 85): em Configurações → Telegram. Crie um bot no @BotFather (no
  Telegram), cole a ficha dele e **Guardar** (ela vai para o chaveiro); **Parear o meu usuário**
  mostra um código de 6 números: mande ao bot, e pronto. Daí em diante, o que você manda ao bot
  cai na Wisp (aparece no computador também) e a resposta volta por lá. Dá para mandar áudios
  (transcritos no seu computador; pede o `ffmpeg` e o whisper), fotos e arquivos, e usar
  `/agenda`, `/tarefas`, `/memoria`, `/lembrar …` e `/novo`. A resposta vem em áudio quando você
  manda áudio (com o Piper), ou como escolher. Os pedidos de permissão chegam com **Permitir uma
  vez** e **Negar** (um comando com arquivos de segredos, só negar), na hora se você está
  conversando por lá. Com o computador desligado, nada responde; ao abrir, o Wisp responde o que
  chegou nas últimas 12 horas e resume o resto. As tarefas e o batimento também avisam pelo
  Telegram. Só o seu usuário é atendido, e as mensagens passam pelos servidores do Telegram.
- **As skills que ele aprende** (Fase 86): peça "transforma isso numa skill" e o Claude propõe
  uma skill do Claude Code (em `~/.claude/skills/<nome>`): o card mostra o texto inteiro e onde
  ela fica, e ela só existe com o seu OK; depois, vale como `/<nome>` nas conversas novas. Uma
  skill do Wisp que errou e você corrigiu ganha a proposta de mudança, com o diff (a de antes
  fica num backup). Uma vez por semana, junto da faxina, o Wisp procura o que você pede sempre do
  mesmo jeito e sugere skills na tela Memória, com **Criar a skill** e **Descartar**.
- **Modelos locais** (Fase 66, `localModelsUrl`): em Configurações, **Servidor de modelos local**
  recebe o endereço de um Ollama ou LM Studio (`http://localhost:11434`). Com ele, o outro
  provedor das conversas passa a ser esse servidor (a pílula mostra **Local**), sem chave e sem
  custo, no lugar da OpenRouter. O servidor precisa falar a API da Anthropic, e modelos pequenos
  costumam se sair mal com as ferramentas.
- **"Perguntar ao Wisp" no gerenciador de arquivos** (Fase 64, `fileManagerMenu`): ligado nas
  configurações, o clique direito num arquivo manda ele como anexo para a conversa em foco. No
  Nautilus fica em **Scripts**; no Dolphin e no Explorer do Windows, no menu. Pelo terminal:
  `wisp --file arquivo`.
- **O Wisp na busca do desktop** (Fase 72, `desktopSearch`, Linux): na busca do KDE (Alt+Espaço)
  ou do GNOME, `wisp` e uma pergunta oferecem **Perguntar ao Wisp**. Só o que começa com `wisp`
  chega a ele. No GNOME, vale nos pacotes .deb e Flatpak.
- **A extensão para o GNOME** (Fase 70, `gnomeExtension`): no GNOME com Wayland, o sistema não
  deixa um app ver as janelas dos outros. Ligada, o Wisp instala uma extensão pequena que devolve
  o listar e o trazer janelas para a frente; saia da sessão e entre de novo. Com ela, qualquer
  programa da sua sessão pode ler a lista de janelas, como no X11.
- **Projetos** (Fase 77, `projects`): em Configurações → Projetos, escolha uma das suas pastas
  de projetos e dê a ela um nome, uma cor e o modo de permissão de costume. As abas das
  conversas nela levam a cor, e uma conversa nova aberta pelo menu das pastas começa nesse modo.
  Desde a Fase 109, cada projeto também diz os **arquivos para a cópia** (`copyFiles`: caminhos
  relativos, como `.env` ou `.env.*`, até 20) e o **preparo** (`setup`: uma linha, como `npm ci`).
  Uma cópia do Git do projeto nasce com esses arquivos (que o Git não leva), e a conversa nela
  sabe o comando, para o Claude rodar pelo card antes do que precisar dele. Desde a Fase 124, o
  **modelo** (`model`: `haiku`, `sonnet`, `opus` ou `fable`; vazio, o das configurações) vale nas
  conversas dele, pelo Claude (pela OpenRouter, vale o modelo dela); a pílula do modelo numa
  conversa do projeto muda o dele. E uma aba nova do projeto abre ao lado das outras dele, com o
  nome do projeto em cima delas.
- **A cópia até o PR** (Fases 110 a 114): na aba Mudanças, um clique no número de uma linha deixa
  uma nota para o Claude; **Mandar para a conversa** leva todas. Na barra de uma conversa numa
  cópia, **Commit e PR** põe na caixa o pedido de fazer o commit, mandar o ramo e abrir o PR (pelo
  `gh`). No quadro, **Das issues** traz as suas issues abertas do GitHub, e uma vira cartão. Peça
  ao Claude para quebrar uma tarefa grande em cartões: ele os põe no quadro e pede o seu OK para
  começar cada um.
- **Revisar um PR** (Fase 78): numa conversa na pasta do projeto, `/pr 123` (ou o endereço do PR)
  abre outra conversa numa cópia do Git, no commit do PR, com o pedido de revisão na caixa.
  Precisa do `gh` instalado e logado. Mandar a revisão para o GitHub é um comando do Claude, que
  passa pelo card.
- **No Windows:** **O comando wisp no PATH** (Fase 67, `commandInPath`) faz `wisp --ask "..."`
  funcionar em qualquer terminal; e "abaixa o Spotify" mexe no volume do programa no mixer, e não
  no do sistema (Fase 69).
