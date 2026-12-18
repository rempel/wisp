# Roadmap

O plano do Wisp daqui para a frente. O que já foi feito e validado (as Fases 6 a 58, do fim do
MVP até a bancada e o desenho novo) está no [histórico das fases](docs/HISTORICO.md); os roteiros
para conferir à mão, em [docs/VALIDACAO.md](docs/VALIDACAO.md).

As fases seguem a regra de sempre: uma de cada vez, cada uma com um aceite que dá para conferir e
validação com o uso antes de ser dada por pronta. Esforço: **P** (até um dia), **M** (alguns
dias), **G** (uma semana ou mais).

**Onde estamos:** as Fases 59 a 78 (abaixo) estão implementadas, com testes, e esperam a
validação com o uso. Cada uma diz o que os testes cobrem e o que só o uso num sistema de verdade
confirma. Das Fases 79 a 86 (o Wisp que lembra e cuida da agenda), as que dizem "pronta"
estão implementadas e esperam a validação (todas, desde novembro de 2026). As Fases 87 a 91 (a
interface completa) também estão prontas e esperam a validação. As Fases 109 a 114 (a cópia que
vai até o PR, com ideias vindas do Orca) estão prontas e esperam a validação. Das Fases 115 a 120 (decisões
rápidas com o Jev), a 115, a 116, a 119 e a 120 estão prontas e esperam a validação; da 117, os
avisos do GitHub.

## Fases 59 a 72: a bancada que trabalha, o sistema por perto (novembro de 2026)

Vieram de uma lista de ideias pedida com foco em Linux e Windows.

### O navegador da bancada

#### Fase 59: abas no navegador

**Status:** pronta, esperando validação (testes: `test/bancada.test.ts`; `e2e/bancada-claude.mjs`).

- **Abas (M):** até 6 páginas abertas, uma à vista; o **+** abre uma nova, o **×** fecha. O
  projeto numa, a documentação noutra. As que não estão à vista continuam carregadas.
- **Para o Claude (P):** `preview_open` com `nova_aba` e `preview_tabs` (listar, passar para uma,
  fechar). As outras `preview_*` agem na aba à vista.

**Aceite:** com o projeto numa aba, abrir a documentação noutra e voltar; pedir ao Claude "abre a
documentação numa aba nova" e ver as duas na bancada.

#### Fase 60: apontar um elemento

**Status:** pronta, esperando validação (testes: `test/bancada.test.ts`; `e2e/bancada-claude.mjs`,
com o clique de verdade na página).

- **A mira (M):** o botão da mira no navegador; o clique num elemento da página põe na caixa da
  conversa o seletor, o texto e os estilos dele, com o recorte como anexo. Esc desiste.

**Aceite:** apontar um botão e escrever "deixa maior": o Claude sabe qual é, sem você descrever.

Nota: a página não é de confiança, então o que volta dela é conferido antes de ir para a caixa
(os tipos, os tamanhos, as crases).

#### Fase 61: tamanhos de tela

**Status:** pronta, esperando validação (testes: `test/bancada.test.ts`; `e2e/bancada-claude.mjs`).

- **A largura (P):** um botão que passa a página por celular (390 px), tablet (768 px) e o lugar
  todo; o Claude usa `preview_resize` para conferir o layout responsivo.

**Aceite:** a página fica com 390 px no meio da bancada e o layout de celular aparece.

Nota: muda só a largura da página (o que as regras de CSS por largura olham); não finge ser um
celular (o toque, o agente do navegador).

#### Fase 62: os erros que chegam à conversa

**Status:** pronta, esperando validação (testes: `e2e/bancada-claude.mjs`).

- **O aviso (P):** um erro novo no console da página (ou uma falha de carga) vira um aviso na
  bancada e um ponto vermelho na aba; um clique põe os erros na caixa da conversa.

**Aceite:** com um erro no console, o aviso "1 erro no console: mandar ao Claude" aparece; o
clique o põe na caixa e o aviso some.

Nota: ficou de fora vigiar a saída do terminal atrás de erros; a **Seleção para a conversa**
cobre esse caso à mão.

### A conversa e o sistema

#### Fase 63: rodar no terminal

**Status:** pronta, esperando validação (testes: `test/bancada.test.ts`, com um shell de verdade).

- **Nos blocos de código (P):** um bloco de shell numa resposta ganha **Rodar no terminal**, que
  cola o comando num terminal seu da bancada, sem enviar: o Enter é seu.

**Aceite:** o comando aparece na linha de comando do terminal, e só roda com o seu Enter.

#### Fase 64: "Perguntar ao Wisp" no gerenciador de arquivos

**Status:** pronta, esperando validação (testes: `test/sistema.test.ts`, que grava e tira os
arquivos de verdade no Linux). **Só o uso confirma:** a opção aparecer no Nautilus, no Dolphin e
no Explorer do Windows (o registro do Windows não é exercitado pelos testes).

- **O menu (M):** ligado nas configurações, o clique direito num arquivo oferece **Perguntar ao
  Wisp**, e o arquivo vai como anexo para a conversa em foco (`wisp --file`). No Nautilus, em
  Scripts; no Dolphin e no Explorer, no menu. Desligar tira o que o Wisp pôs.

**Aceite:** clique direito num PDF, **Perguntar ao Wisp**: o painel abre com ele anexado.

#### Fase 65: a memória à vista

**Status:** pronta, esperando validação (testes: `test/memoria.test.ts`).

- **A tela Memória (M):** os `CLAUDE.md` que o Claude lê antes de cada conversa (o seu, o do Wisp
  e os do projeto da conversa em foco), com o texto de cada um e o editar, com o diff antes e o
  backup do arquivo velho.

**Aceite:** escrever "responda sempre em tópicos" na memória e ver uma conversa nova obedecer.

#### Fase 66: modelos locais

**Status:** pronta, esperando validação (testes: `test/modelos-locais.test.ts`, com um servidor
de mentira). **Só o uso confirma:** uma conversa de verdade com um Ollama ou um LM Studio.

- **O servidor local (M):** com o endereço de um Ollama ou LM Studio nas configurações, o outro
  provedor das conversas passa a ser esse servidor, sem chave e sem custo, no lugar da OpenRouter.
  O Claude Code continua sendo o cérebro: os cards, os modos e as ferramentas valem igual.

**Aceite:** com o Ollama rodando, a pílula do provedor mostra **Local**, a do modelo lista os
modelos baixados e a conversa responde sem internet.

Nota: o servidor precisa falar a API da Anthropic (as versões recentes do Ollama e do LM Studio
falam). Modelos pequenos costumam se sair mal com as ferramentas.

### Windows

#### Fase 67: o comando `wisp` e a instalação

**Status:** pronta, esperando validação (testes: `test/sistema.test.ts`). **Só o uso confirma:**
o PATH mudar num Windows de verdade. **Depende de você:** o certificado e a publicação.

- **`wisp` no PATH (P):** ligado nas configurações, `wisp --ask "..."` funciona em qualquer
  terminal do Windows, como no Linux. Só a pasta do comando entra no PATH do seu usuário.
- **winget e assinatura (P):** os manifestos do pacote `Rempel.Wisp` e o passo a passo estão em
  `build/winget/`. Publicar no winget e assinar o instalador (para o SmartScreen não avisar)
  pedem uma conta e um certificado, que só você pode providenciar.

**Aceite:** num terminal novo, `wisp --toggle` abre o painel.

#### Fase 68: o terminal no WSL

**Status:** pronta, esperando validação (testes: `test/bancada.test.ts`). **Só o uso confirma:** o
terminal abrir dentro da distribuição.

- **O terminal (P):** numa conversa numa pasta do WSL (`\\wsl$\Ubuntu\...`), o terminal da
  bancada abre dentro da distribuição, nessa pasta.

**Aceite:** numa pasta do WSL, o terminal da bancada mostra o prompt do Linux, na pasta certa.

Nota: ficou de fora rodar o próprio Claude Code dentro do WSL. Ele fala com o Wisp por um
servidor em `127.0.0.1` do Windows, que o WSL não alcança na configuração padrão de rede; pede um
desenho à parte (está em "O que vem depois").

#### Fase 69: o volume por aplicativo

**Status:** pronta, esperando validação (testes: `test/windows.test.ts`, que compila e roda o
script no Windows do CI). **Só o uso confirma:** o volume do player mudar no mixer.

- **O mixer (P):** "abaixa o Spotify" muda o volume do programa no mixer do Windows, e não o do
  sistema. Sem uma sessão de áudio do programa (ou se algo falha), vale o de antes: o do sistema.

**Aceite:** com o Spotify tocando, "abaixa a música" mexe só nele no mixer de volume.

### Linux

#### Fase 70: o GNOME com Wayland sem lacunas

**Status:** pronta, esperando validação (testes: `test/busca-desktop.test.ts`, com um GNOME de
mentira no D-Bus e a sintaxe da extensão conferida). **Só o uso confirma:** a extensão carregar
num GNOME de verdade; ela nunca rodou em um.

- **A extensão (M):** ligada nas configurações, o Wisp instala uma extensão pequena do GNOME
  Shell que devolve o que o Wayland tira: listar as janelas e trazer uma para a frente. Pede
  sair da sessão e entrar de novo.

**Aceite:** no GNOME com Wayland, "traz o Firefox para a frente" funciona.

Notas:

- qualquer programa da sua sessão passa a poder ler a lista de janelas pela extensão, como já
  pode no X11. Por isso ela é opcional e a configuração diz;
- os olhos do mascote seguindo o cursor ficaram de fora: a extensão já diz onde o cursor está,
  mas o mascote ainda não usa.

#### Fase 71: o Wisp nas lojas

**Status:** os arquivos estão prontos; **depende de você** publicar.

- **Os pacotes (P):** o `PKGBUILD` do AUR (`build/aur/`), o manifesto do Flatpak pronto para o
  Flathub e o passo a passo de um repositório APT (`build/linux/README.md`).

**Aceite:** `yay -S wisp-bin` (ou a loja do seu desktop) instala e atualiza o Wisp.

#### Fase 72: o Wisp na busca do desktop

**Status:** pronta, esperando validação (testes: `test/busca-desktop.test.ts`, pelo D-Bus de
verdade; o .deb foi montado e traz o arquivo do GNOME). **Só o uso confirma:** o resultado
aparecer no KRunner e na busca do GNOME.

- **A busca (M):** ligada nas configurações, digitar `wisp` e uma pergunta na busca do KDE ou do
  GNOME oferece **Perguntar ao Wisp**. Só o que começa com `wisp` chega a ele.

**Aceite:** Alt+Espaço, `wisp que horas são em Tóquio?`, Enter: o painel abre com a pergunta.

Nota: no GNOME, vale nos pacotes .deb e Flatpak (o GNOME só lê os provedores de busca das pastas
do sistema), e com o Wisp aberto.

## Fases 73 a 78: fechar as pontas e completar a bancada (novembro de 2026)

Vieram do "o que vem depois" das Fases 59 a 72 e das pontas que elas deixaram.

#### Fase 73: as pontas

**Status:** pronta, esperando validação (testes: `test/bancada.test.ts`,
`test/busca-desktop.test.ts`; `e2e/pontas.mjs`).

- **Os olhos no GNOME (P):** com a extensão da Fase 70, o mascote segue o cursor no GNOME com
  Wayland. **Só o uso confirma:** depende da extensão rodando num GNOME de verdade.
- **Erros no terminal (P):** uma linha com cara de erro na saída de um terminal da bancada vira
  um aviso, com um clique para pôr as últimas linhas na caixa da conversa.
- **O pé do terminal (P):** o fundo preto do xterm não aparece mais como uma faixa.

**Aceite:** um comando que não existe, no terminal da bancada, mostra "Parece um erro no
terminal: mandar ao Claude"; o clique põe o trecho na caixa.

#### Fase 74: a aba Mudanças

**Status:** pronta, esperando validação (testes: `e2e/pontas.mjs`, com uma edição de verdade).

- **Mudanças (M):** os arquivos que a conversa em foco mexeu, de antes da primeira edição até
  agora, com o diff de cada um e o desfazer, um a um ou todos. É o card do fim da resposta (Fase 42) à vista durante o trabalho, somando as respostas.

**Aceite:** depois de duas respostas que editaram arquivos, a aba lista todos; **Desfazer** num
deles devolve o arquivo ao que era antes da conversa.

Nota: como o card, cobre as edições pelas ferramentas de edição; o que um comando do terminal
muda não entra.

#### Fase 75: subir o projeto com um clique

**Status:** pronta, esperando validação (testes: `test/rodar.test.ts`; `e2e/pontas.mjs`, que
sobe um servidor de verdade pelo `launch.json`).

- **Rodar (M):** os servidores da pasta da conversa, do `.claude/launch.json` (o nome, o
  programa, os argumentos e a porta) ou, sem ele, dos scripts `dev`, `start` e `serve` do
  `package.json`, viram botões na bancada. O clique mostra o comando inteiro e pede a
  confirmação; confirmado, ele roda num terminal novo e, com a porta conhecida, a página abre no
  navegador quando ela responde.

**Aceite:** num projeto com `npm run dev`, o botão **dev**, **Rodar**: o servidor sobe no
terminal e a página aparece.

Nota: um argumento que o shell interpretaria vai entre aspas simples, literal; um com aspa
simples ou quebra de linha tira o servidor da lista. O comando confirmado só roda se ainda for o
da pasta.

#### Fase 76: o plano à vista

**Status:** pronta, esperando validação (testes: `test/plano.test.ts`; `e2e/pontas.mjs`).

- **A aba Plano (M):** o plano que o Claude apresentou no modo Planejar e a lista de passos dele
  (o `TodoWrite`), com os feitos marcados e uma barra de andamento.

**Aceite:** no modo Planejar, o plano aparece na aba, "esperando você aceitar"; durante o
trabalho, os passos vão sendo marcados.

Nota: editar o plano antes de aceitar veio na Fase 125, no próprio card.

#### Fase 77: projetos

**Status:** pronta, esperando validação (testes: `test/projetos.test.ts`; `e2e/pontas.mjs`).

- **Projetos (M):** em Configurações → Projetos, uma das suas pastas de projetos ganha um nome,
  uma cor e o modo de permissão de costume. As abas das conversas nela levam a cor e o nome, e
  uma conversa nova aberta pelo menu das pastas já começa no modo do projeto.

**Aceite:** com um projeto no modo Planejar, abrir a pasta dele dá uma aba com a cor dele e a
pílula em **Planejar**.

Nota: o modelo por projeto e o agrupamento das abas vieram na Fase 124; o do histórico por
projeto continua de fora.

#### Fase 78: revisar um PR

**Status:** pronta, esperando validação (testes: `test/pr.test.ts`, com o git de verdade e um gh
de mentira). **Só o uso confirma:** com o seu `gh` e um PR de verdade.

- **`/pr` (M):** numa conversa na pasta do projeto, `/pr 123` (ou o endereço do PR) abre outra
  conversa numa cópia do Git (Fase 43), no commit do PR, com o pedido de revisão pronto na
  caixa. O Claude lê o diff e escreve a revisão; mandar para o GitHub é um comando dele
  (`gh pr review`), que passa pelo card.

**Aceite:** `/pr 123` abre a aba na cópia, com o pedido na caixa; Enter, e a revisão vem em
tópicos, com arquivo e linha.

## Fases 79 a 86: o Wisp que lembra e cuida da agenda (planejadas, novembro de 2026)

O Wisp deixa de ser só um painel de conversas e passa a ser um assistente pessoal: com uma
memória que ele mesmo mantém, uma conversa principal que atravessa os dias, uma agenda que ele
mesmo marca e um canal para falar com ele de fora de casa. A referência são agentes como o
Hermes e o OpenClaw, mas com as regras do Wisp: o Claude Code continua sendo o cérebro, tudo
roda no seu desktop, e nada que muda a máquina roda sem um clique seu.

**O que foi decidido** (alinhado com o uso, em novembro de 2026):

- **Onde mora:** só no desktop. Com o computador desligado, nada responde e nada roda; o que
  chegou nesse tempo é tratado quando o Wisp abre. O modo servidor, numa outra máquina sempre
  ligada, é a leva seguinte; por isso a memória, a agenda, o batimento e o Telegram nascem
  separados das janelas, numa pasta só, prontos para mudar de máquina.
- **A memória** vale em todas as conversas, e o Wisp escreve nela sem pedir: é a pasta de dados
  dele, não um arquivo seu nem a máquina. Cada anotação fica à vista, com a origem e o desfazer.
- **Os arquivos são a fonte da verdade:** Markdown que você lê e edita. O índice da busca é só
  um cache, refeito a partir deles.
- **A ordem:** a memória, a conversa principal, a agenda, o Telegram e as skills; cada uma se
  apoia na de antes.

### A memória

#### Fase 79: a memória que ele mantém

**Status:** pronta, esperando validação (testes: `test/memoria-pessoal.test.ts`;
`e2e/memoria-pessoal.mjs`, com o Claude Code de mentira anotando pela ferramenta). **Só o uso
confirma:** o Claude de verdade anotar o que vale (e só o que vale) sem pedir.

- **Os arquivos (M):** em `~/.local/share/wisp/memoria/` (no Windows, a pasta de dados do Wisp):
  - `EU.md`: quem você é, as suas preferências, as pessoas e os projetos da sua vida;
  - `MEMORIA.md`: os fatos e as decisões que duram ("o deploy do X é na sexta", "prefiro
    respostas curtas");
  - `diario/AAAA-MM-DD.md`: o que aconteceu em cada dia;
  - `historico.jsonl`: cada anotação que o Wisp fez, com a data, a conversa de onde veio e o
    texto de antes, para o desfazer.
- **No começo de cada conversa (P):** o `EU.md` e o `MEMORIA.md` entram no prompt (junto do
  `APPEND_SYSTEM_PROMPT`), com um limite de tamanho; o diário não entra, ele é buscado.
- **As ferramentas (M):** `memory_save` (um fato no `MEMORIA.md` ou no `EU.md`, ou uma linha no
  diário de hoje) e `memory_forget`. Não pedem card. O prompt diz quando anotar: o que você pediu
  para lembrar, preferências ditas, decisões e o que vale para outras conversas; e o que não
  anotar: o que só vale para a tarefa da hora.
- **A tela Memória (M):** a da Fase 65 ganha os arquivos novos e uma lista "O que o Wisp anotou",
  com a conversa de origem e o **Desfazer** de cada anotação.
- **O que fica de fora (M):**
  - **segredos nunca:** senhas, fichas, chaves e o conteúdo dos arquivos de segredo (a mesma
    lista que já barra o celular) são recusados antes de gravar;
  - **conversa anônima:** uma aba que não lê nem escreve a memória e não entra no diário;
  - **pastas excluídas:** conversas nas pastas que você marcar (o trabalho de um cliente, por
    exemplo) não alimentam a memória pessoal, mas leem o `EU.md`.

**Aceite:** dizer numa conversa "lembra que o aniversário da Ana é 3 de março"; numa conversa
nova, "quando é o aniversário da Ana?" responde certo. Na tela Memória, a anotação aparece com
a conversa de origem; **Desfazer** a tira e a pergunta deixa de ter resposta.

Notas:

- a memória pessoal fica fora dos `CLAUDE.md`. Eles continuam sendo seus (e dos projetos), e o
  Wisp não escreve neles;
- a conversa anônima continua no histórico das conversas do Wisp, como as outras (dá para
  reabrir, e ela volta anônima); só fica fora da memória. A busca da Fase 80 não a indexa;
- uma conversa numa cópia do Git (Fase 43) de um projeto numa pasta excluída também fica fora;
- a memória entra no prompt quando o processo do Claude Code sobe: uma conversa já aberta vê o
  que mudou depois de dormir (Fase 23) ou numa conversa nova (Ctrl+K).

#### Fase 80: a busca no que ele lembra

**Status:** pronta, esperando validação (testes: `test/busca-memoria.test.ts`, com o ONNX Runtime
e o tokenizador de verdade sobre um modelo minúsculo; `e2e/memoria-pessoal.mjs`). **Só o uso
confirma:** baixar e carregar o `multilingual-e5-small` de verdade (o Hugging Face não estava ao
alcance de onde a fase foi feita) e a qualidade da busca por sentido.

O desenho é o do OpenClaw: os Markdown como fonte da verdade, um SQLite como índice, a busca por
texto e por sentido juntas e, sem os vetores, só por texto.

- **O índice (M):** `memoria.sqlite`, com o `node:sqlite` que já vem no Node do Electron (sem
  dependência nativa nova). Entram a memória, o diário e as conversas do histórico (a fonte da
  Fase 29), em trechos de umas 200 palavras com sobreposição (o modelo lê até 512 tokens). Um
  arquivo que muda é reindexado na próxima busca; o índice é um cache, e apagá-lo só o faz ser
  refeito.
- **Por texto (M):** FTS5 com BM25, sem acento ("japones" acha "japonês").
- **Por sentido (G):** um modelo de embeddings multilíngue pequeno (da família
  `multilingual-e5-small`, uns 120 MB) rodando dentro do Wisp, pelo ONNX Runtime em WebAssembly
  (só a entrada do Node e um WASM de 15 MB vão no pacote). É opcional: a tela Memória oferece
  baixá-lo, com o tamanho e de onde vem, e só baixa com o seu clique. Depois,
  tudo roda sem internet. Os vetores ficam no SQLite, e a semelhança é calculada em JS (dá conta
  do volume de uma pessoa sem banco vetorial).
- **A busca híbrida (P):** as duas notas somadas (70% sentido, 30% texto, como no OpenClaw), e
  os trechos mais próximos com a data e a origem. Sem o modelo, só texto.
- **A ferramenta (P):** `memory_search`, com o período e a fonte (memória, diário, conversas)
  opcionais. O Claude reformula e busca de novo quando não acha.

**Aceite:** com o modelo baixado, "qual era aquele restaurante que a Ana indicou?" acha a
conversa em que se falou de "jantar no Shiro, sugestão dela", que não tem a palavra
"restaurante". Sem o modelo, "Shiro" acha a mesma conversa.

Notas:

- conferido: o `node:sqlite` do Electron 44 (Node 24, SQLite 3.53) traz o FTS5;
- com o modelo, os trechos ganham vetor aos poucos (de oito em oito), um minuto depois de abrir
  e na hora de buscar; o que ainda não tem vetor é achado só pelo texto;
- as conversas anônimas e as das pastas fora da memória não entram no índice, e numa conversa
  dessas a `memory_search` não busca.

#### Fase 81: o diário e a faxina

**Status:** pronta, esperando validação (testes: `test/destilacao.test.ts`, com o Claude Code de
uma vez só contra o de mentira). **Só o uso confirma:** o que o Haiku de verdade escolhe anotar.

- **Destilar a conversa (M):** quando uma conversa fecha, ou fica parada uns 15 minutos, um
  Claude Code à parte e sem ferramentas (como a pergunta lateral, Fase 46), com o Haiku, lê o
  que foi dito desde a última vez e devolve: uma ou duas linhas para o diário do dia e os fatos
  novos que valem para depois. Os fatos passam pelas mesmas regras do `memory_save` (os
  segredos, a conversa anônima, as pastas excluídas) e entram no histórico das anotações.
- **A faxina da semana (M):** uma vez por semana, o `MEMORIA.md` é consolidado (duplicatas
  juntas, o que ficou velho marcado ou tirado) e o resultado vira um card com o diff: só grava
  com o seu OK.
- **À vista (P):** o custo de cada destilação entra no uso do plano, como o das conversas.

**Aceite:** depois de uma conversa sobre a viagem de dezembro, o diário do dia tem uma linha
sobre ela, sem você ter pedido; a faxina mostra o diff com dois fatos repetidos virando um.

Notas:

- a destilação é ligada por padrão (`memoryDistill`) e se desliga na tela Memória; na
  demonstração, não roda;
- o custo fica à vista na tela Memória (as destilações e as faxinas dos últimos 30 dias, pelo
  `total_cost_usd` que o Claude Code informa): o Claude Code de uma vez só não grava sessão, então
  ele não aparece no painel de uso (Fase 49);
- a faxina espera na tela Memória (com uma notificação), e não num card da conversa: ela não é de
  conversa nenhuma. A primeira roda uma semana depois de ligar; **Fazer a faxina agora** roda na
  hora;
- uma conversa curta demais (menos de 100 caracteres novos) não é destilada.

### A conversa principal

#### Fase 82: o Wisp, uma aba que fica

**Status:** pronta, esperando validação (testes: `test/wisp-principal.test.ts`; os roteiros de
ponta a ponta de sempre, com a aba nova). **Só o uso confirma:** a virada do dia de verdade e o
Claude sugerindo a personalidade pelo Edit.

- **A aba (M):** uma aba fixa, **Wisp**, que não fecha. É onde caem, por padrão, o atalho, a voz,
  a busca do desktop, o `wisp --ask`, o celular e o Telegram (Fase 85). As outras abas continuam
  sendo trabalho em pastas e projetos.
- **Uma sessão por dia (M):** todo dia começa uma sessão nova do Claude Code; a continuidade vem
  da memória e do diário de ontem, que entra resumido no começo do dia. A aba mostra os dias
  anteriores, que dá para reabrir.
- **O modo:** o que você escolher na pílula, como nas outras conversas.
- **A personalidade (M):** `PERSONALIDADE.md`, na pasta da memória: o jeito de falar, o tom e o
  que priorizar. Começa com o de hoje (breve, em português, Markdown leve) e entra no prompt de
  todas as conversas. Você edita na tela Memória; o Wisp pode **sugerir** uma mudança, que vira
  um card com o diff e só grava com o seu OK.

**Aceite:** de manhã, Ctrl+Alt+W abre a aba Wisp num dia novo; "o que ficou pendente ontem?"
responde a partir do diário. Pedir "fala comigo de um jeito mais informal" mostra o card com o
diff do `PERSONALIDADE.md`.

Notas:

- a voz, o `wisp --ask`, a busca do desktop e o "Perguntar ao Wisp" vão para a Wisp quando você
  não está olhando o painel; com ele em foco, vão para a aba em foco, como antes. O atalho do
  painel mostra a Wisp na primeira vez do dia; nas outras, a aba de antes. O celular continua
  seguindo a aba em foco (e pode escolher a Wisp);
- o dia vira quando ela está parada: com uma resposta no meio (ou um card esperando), espera
  acabar. A conversa de ontem fica no histórico, marcada como da Wisp, e os sete últimos dias
  aparecem na conversa vazia dela, para reabrir numa aba à parte;
- "o diário de ontem" é o último dia com diário dos sete anteriores, mais o de hoje, até 2 mil
  caracteres cada (o fim);
- a sugestão de personalidade é o Claude editar o `PERSONALIDADE.md` com o Edit: o arquivo fica
  numa pasta oculta, fora das pastas confiáveis, então o card com o diff aparece sempre (no modo
  Automático, quem decide é o Claude Code, como em qualquer edição).

### A agenda

#### Fase 83: a agenda que ele marca

**Status:** pronta, esperando validação (testes: `test/agenda-claude.test.ts`;
`e2e/agenda-claude.mjs`, com o card e a entrega). **Só o uso confirma:** o Claude de verdade
montando bem a tarefa a partir do que você diz.

- **As ferramentas (M):** `schedule_task`, `list_tasks` e `cancel_task`. "Toda segunda às 8h me
  manda os PRs parados" vira uma tarefa montada pelo Claude, que aparece num **card** com o
  horário, o prompt e a pasta; só existe depois do seu OK. Os lembretes (`set_reminder`)
  continuam sem card, como hoje.
- **Mais horários (M):** além de hora e dias da semana (Fase 26): uma vez só ("daqui a 2 horas
  confere se o deploy passou"), a cada N horas dentro de uma janela e um dia do mês.
- **Sempre no modo Pedir:** uma tarefa roda sem ninguém olhando; o que ela quiser fazer na
  máquina vira card, que vai para o celular ou para o Telegram quando você não está.
- **A entrega (M):** o resultado de uma tarefa vai para a conversa principal (como uma mensagem do
  Wisp), para a notificação do sistema, para o Telegram e para o mascote (um balão na ilha). Cada
  tarefa escolhe quais; o padrão são todos.
- **Com a memória:** a tarefa roda com a memória como qualquer conversa, e o resultado entra no
  diário.

**Aceite:** dizer "daqui a 5 minutos me lembra de conferir o forno, e toda sexta às 17h me faz
um resumo da semana"; o lembrete sai sem card, a tarefa da sexta pede o card e, confirmada,
aparece em Configurações → Tarefas agendadas. Rodar agora a tarefa põe o resumo na aba Wisp e
na notificação.

Notas:

- o card vem da regra "ask" das configurações do Claude Code para a `schedule_task` e a
  `cancel_task`: aparece em qualquer modo, até no Automático. Ele mostra o que vai ser gravado
  (o nome, o horário em palavras, o prompt, a pasta e para onde vai o resultado);
- a tarefa roda numa aba nova, como antes; quando o primeiro turno dela termina, o que o Claude
  respondeu vai para os lugares dela (um aviso na Wisp, a notificação, o balão do mascote e o
  Telegram, Fase 85) e uma linha vai para o diário (fora as das pastas fora da memória). Isso
  vale também para as tarefas que você criou antes (sem a escolha, vai para todos);
- uma tarefa de uma vez só sai da lista depois de rodar. Nas configurações, as dos horários
  novos aparecem em palavras (editar a hora delas é pedir ao Claude, ou mexer no
  `config.json`).

#### Fase 84: o batimento

**Status:** pronta, esperando validação (testes: `test/batimento.test.ts`; `e2e/batimento.mjs`).
**Só o uso confirma:** o Haiku de verdade ficando quieto quando não há nada, e o e-mail pelo
servidor MCP do Gmail.

- **Os horários (P):** o Wisp confere um checklist em horários fixos (o padrão: 8h, 13h e 17h nos
  dias úteis), editáveis nas configurações. Com o computador desligado na hora, vale a regra das
  tarefas: roda ao abrir, se ainda for até duas horas depois.
- **O checklist (M):** `CHECKLIST.md`, na pasta da memória, que você edita. Começa com:
  - **a agenda do dia:** os compromissos próximos e os conflitos (Fase 13);
  - **o GitHub:** o CI quebrado e os PRs esperando a sua revisão (Fase 13);
  - **os lembretes e as tarefas:** o que venceu, o que vem, o que ficou em aberto no diário de
    ontem;
  - **o e-mail:** pelo servidor MCP do Gmail no Claude Code, se você o adicionar (Configurações →
    Servidores MCP). Só leitura no batimento; mandar um e-mail é uma ferramenta que pede card.
- **Só fala se houver algo (P):** o batimento roda no Haiku; sem nada que mereça, fica quieto e
  só anota no diário que conferiu. Com algo, entrega como as tarefas (Fase 83).

**Aceite:** às 8h, com uma reunião às 9h e um CI vermelho, chegam uma notificação e uma mensagem
na aba Wisp com os dois. Num dia sem nada, nenhuma notificação, e o diário diz que conferiu.

Notas:

- ligado por padrão (`heartbeat`, `heartbeatTimes`, `heartbeatDays`), em Configurações, logo
  abaixo das tarefas agendadas, com o **Conferir agora**; o checklist se edita na tela Memória;
- cada horário é uma tarefa interna do agendador (`batimento-08:00`): um horário perdido roda ao
  abrir, até duas horas depois, como as outras;
- a aba dele não ocupa o painel e fecha sozinha no fim; a conversa fica no histórico, e ele não é
  destilado (Fase 81). Uma ação que pediria o card espera nele, como numa tarefa;
- o e-mail entra quando um servidor MCP de e-mail estiver ligado para o Wisp (Configurações →
  Servidores MCP, Fase 30).

### Fora de casa

#### Fase 85: o Wisp no Telegram

**Status:** pronta, esperando validação (testes: `test/telegram.test.ts`, com uma Bot API de
mentira; `e2e/telegram.mjs`, com o chaveiro de mentira). **Só o uso confirma:** o Telegram de
verdade, os áudios (o ffmpeg com o whisper e o Piper) e o que chega com o Wisp fechado.

- **O bot (M):** você cria um bot no @BotFather e cola a ficha em Configurações → Telegram (ela
  fica no chaveiro). O Wisp busca as mensagens por long polling: só conexões de saída, nenhuma
  porta aberta. Só o seu usuário do Telegram é atendido (o primeiro que mandar o código de
  pareamento mostrado no painel); os outros são ignorados.
- **A conversa (M):** as mensagens caem na aba Wisp e as respostas voltam pelo bot.
- **As permissões (M):** os cards chegam com **Permitir uma vez** e **Negar**, com as regras do
  ntfy (Fase 18): nunca "sempre", nem trocar o modo; um comando com arquivos de segredos só pode
  ser negado.
- **Além de texto (M):**
  - **áudios:** transcritos no seu computador pelo whisper.cpp, como a voz do desktop;
  - **fotos e arquivos:** viram anexos da conversa;
  - **a resposta:** em texto, em áudio (pelo Piper) ou nos dois, conforme a configuração;
  - **comandos:** `/lembrar`, `/agenda`, `/tarefas`, `/memoria` e `/novo`.
- **O que chegou com o Wisp fechado (P):** ao abrir, ele responde o que chegou nas últimas 12
  horas, avisando que estava desligado; o que é mais velho vira um resumo só, com a pergunta se
  ainda vale.

**Aceite:** na rua, mandar um áudio "me lembra de comprar pão às 18h"; o lembrete é marcado e a
resposta vem no Telegram. Pedir "abre o projeto X no editor" manda o card, e **Permitir uma vez**
abre.

Nota: as mensagens passam pelos servidores do Telegram (a conversa, não a memória inteira). A
configuração diz isso antes de ligar.

Notas:

- a ficha e o pareamento ficam em Configurações → Telegram; o usuário pareado e o como
  responder, no `config.json` (`telegram`, `telegramUser`, `telegramVoiceReply`); a ficha, só no
  chaveiro;
- os cards vão para o Telegram na hora quando você conversou por lá nos últimos 30 minutos ou com
  a tela bloqueada; senão, depois do **Mandar depois de** do celular (`phoneAfterSeconds`). Não
  expiram: o card continua esperando no computador, e a mensagem no Telegram diz como acabou;
- os áudios pedem o `ffmpeg` (para o Ogg/Opus do Telegram) e o whisper; a resposta em áudio, o
  Piper. Sem eles, fica no texto, com o aviso. No Flatpak, o `ffmpeg` do sistema não está ao
  alcance;
- o padrão das respostas é "em áudio quando você manda áudio".

### Aprender com o uso

#### Fase 86: as skills que ele aprende

**Status:** pronta, esperando validação (testes: `test/skills-aprendidas.test.ts`;
`e2e/skills-aprendidas.mjs`, com o card). **Só o uso confirma:** o Haiku de verdade achando os
pedidos repetidos.

- **Perceber (M):** na faxina da semana (Fase 81), o Wisp procura no diário e no histórico os
  pedidos que se repetem com o mesmo jeito de fazer (os mesmos passos, as mesmas ferramentas).
- **Propor (M):** uma skill do Claude Code (`SKILL.md`, como as da Fase 15), mostrada num card com
  o texto inteiro e a pasta onde vai ficar; só é criada com o seu OK. Também dá para pedir
  ("transforma isso numa skill").
- **Melhorar (P):** quando uma skill do Wisp erra e você corrige, ele propõe a mudança na skill,
  também com o diff.

**Aceite:** depois de pedir três vezes, em dias diferentes, "resume os PRs abertos do wisp em
tópicos", o resumo da semana sugere a skill `resumo-prs`; com o OK, `/resumo-prs` funciona numa
conversa nova.

Notas:

- pedir e melhorar são a `propose_skill`, que sempre pede o card (a regra "ask", como a
  `schedule_task`): o card mostra o SKILL.md inteiro e onde ele fica, ou o diff de uma que já
  existe (que ganha um backup ao lado);
- as sugestões da semana vêm junto da faxina: o Haiku lê os seus pedidos dos últimos 7 dias (das
  conversas que valem para a memória) e o diário, e sugere até duas. Elas esperam na tela Memória,
  com uma notificação; **Criar a skill** é o OK;
- uma skill do Wisp leva uma marca no SKILL.md, para ele saber quais pode propor melhorar.

## Fases 87 a 91: a interface completa (planejadas, novembro de 2026)

O Wisp ganha uma cara de aplicativo completo, com a estrutura do Claude desktop (uma sidebar com a
busca, a navegação e as conversas recentes; as configurações em categorias), mantendo a
identidade dele: o mascote, o ciano e os três temas. As abas das conversas continuam.

**O que foi decidido** (alinhado com o uso, em novembro de 2026):

- **Dois modos, à sua escolha:** o **compacto** (o painel de hoje, ao lado do mascote) e o
  **completo** (uma janela grande, com a sidebar). Um botão alterna, e o Wisp lembra.
- **Um Início:** um painel com o seu dia num lugar só.
- **O visual:** a estrutura do Claude desktop, a cara do Wisp. Sem logos nem marca da Anthropic.
- **As configurações:** categorias numa sidebar própria, com uma busca; cada categoria abre
  sozinha.

#### Fase 87: os dois modos

**Status:** pronta, esperando validação (testes: `e2e/interface-completa.mjs`, que troca de modo,
fecha e abre o Wisp). **Só o uso confirma:** a janela completa em monitores e escalas de verdade.

- **O modo completo (M):** uma janela grande (da primeira vez, uns 1200 × 800, no meio da tela do
  mascote), que lembra o lugar e o tamanho dela à parte do painel compacto, e pode maximizar. A
  grade e a bancada repartem o espaço dela, sem a janela crescer.
- **Alternar (P):** um botão no cabeçalho, uma ação na paleta e o `windowMode` do `config.json`.
  O modo compacto continua como hoje.

**Aceite:** no compacto, o botão de expandir abre a janela completa; fechar e abrir o Wisp volta
nela, no mesmo lugar; o botão de compactar volta ao painel ao lado do mascote.

#### Fase 88: a sidebar

**Status:** pronta, esperando validação (testes: `e2e/interface-completa.mjs`, com a busca pelo que
foi dito).

- **A estrutura (M):** no modo completo, à esquerda: o Wisp (o mascote e o nome), **Nova
  conversa**, a **busca**, a navegação (Início, a Wisp, Conversas, Tarefas, Memória, Sessões, Uso)
  e, embaixo, as configurações e o alternar do modo. Ela recolhe num botão (só os ícones).
- **As recentes (M):** as conversas fixadas e as últimas, com a cor do projeto, um clique para
  reabrir; e os projetos (Fase 77), para abrir uma conversa num deles.
- **A busca (M):** filtra as recentes pelo título enquanto você digita e, com duas letras ou mais,
  acha também pelo que foi dito (a busca da Fase 29), com o trecho.
- **No compacto (P):** a faixa de ícones de hoje, mais o botão que abre a sidebar por cima.

**Aceite:** no modo completo, digitar "deploy" na busca da sidebar lista as conversas em que se
falou de deploy; o clique abre uma numa aba.

Nota: a sidebar também leva ao quadro de tarefas, à bancada e às tarefas agendadas (que abrem as
configurações na categoria Assistente). Recolhida ou aberta, ela lembra.

#### Fase 89: o Início

**Status:** pronta, esperando validação (testes: `e2e/interface-completa.mjs`). **Só o uso
confirma:** os cartões com a sua agenda e o seu GitHub de verdade.

- **O painel (M):** a saudação e o dia; a agenda de hoje; as próximas tarefas e lembretes; o
  GitHub (o CI e as revisões); o uso do plano; o último batimento e as anotações recentes da
  memória; as conversas recentes. Cada bloco leva ao lugar dele.
- **Onde (P):** o primeiro item da sidebar; no modo completo, é o que o Wisp mostra no primeiro
  abrir do dia (em vez da Wisp).

**Aceite:** de manhã, abrir o Wisp no modo completo mostra o Início com a reunião das 9h, a tarefa
das 17h e o CI vermelho; o clique na tarefa abre as tarefas agendadas.

#### Fase 90: as configurações em categorias

**Status:** pronta, esperando validação (testes: `test/interface.test.ts`, que confere que toda
seção tem uma categoria; `e2e/interface-completa.mjs`).

- **As categorias (M):** uma tela com a lista à esquerda, cada uma abrindo sozinha: Geral,
  Assistente (o batimento, as tarefas, os prompts), Aparência, Mascote e sons, Voz, Atalhos e
  sistema, Claude Code (as skills, os subagentes, os servidores MCP, a OpenRouter), Fora de casa
  (o Telegram e o celular) e Avançado.
- **A busca (P):** acha uma opção em qualquer categoria pelo nome, mostrando só o que bate.
- **No compacto (P):** a lista vira um seletor no alto.

**Aceite:** "telegram" na busca das configurações mostra só a seção do Telegram; o clique em Voz
mostra só as opções de voz.

Nota: além das categorias do plano, Integrações ficou à parte (o GitHub, o GitLab e a agenda). A
última categoria aberta volta na próxima vez.

#### Fase 91: o acabamento

**Status:** em revisão: a coluna de leitura está pronta; o desenho espera a sua revisão da
interface. Os prints do README já mostram o modo completo, em inglês (`scripts/prints-readme.mjs` e
`scripts/prints-readme-compose.mjs`, que monta o banner e o `themes.png`).

- **A conversa no modo completo (M):** centralizada numa coluna de leitura, com a caixa de mensagem
  larga e arredondada, como no Claude desktop.
- **O desenho (M):** a tipografia, os espaçamentos, os ícones e os estados vazios revistos nas
  telas, nos três temas; os prints do README refeitos.

**Aceite:** os prints do README mostram o modo completo nos três temas.

## Fases 92 a 97: o Início como painel de controle (novembro de 2026)

O modo completo ganha o desenho do modelo C (o "bento"), escolhido entre quatro modelos: um trilho
de ícones que abre na barra lateral completa, cartões de vidro sobre um fundo com brilho, e um
Início que é um painel de controle montado por você, com blocos que se arrastam, mudam de tamanho,
somem e voltam. Junto, as funções dos exemplos que o Wisp ainda não tinha.

**O que foi decidido** (alinhado com o uso, em novembro de 2026):

- **O visual do modelo C:** o trilho de ícones por padrão, com um botão que abre a barra lateral
  completa (e o Wisp lembra); os cartões translúcidos; o relógio grande; a caixa "Pergunte ao
  Wisp" no topo.
- **Todos os blocos possíveis:** cada um pode ser arrastado, redimensionado, escondido e mostrado
  de novo; a arrumação fica guardada.
- **As funções que faltavam:** a sua lista de tarefas, os hábitos, o foco (o temporizador), o
  calendário do mês e da semana, o "Precisa de você", o que o Wisp fez hoje, o player de música e o
  clima. O clima é o único que usa a rede de fora, e só se você ligar.

#### Fase 92: o visual do modelo C

**Status:** pronta, esperando validação (testes: `e2e/painel.mjs`, com o trilho, o relógio e a
pergunta que vai para a aba Wisp).

- **O trilho (M):** no modo completo, a barra lateral começa recolhida num trilho de ícones
  flutuante, como no modelo; o botão do topo abre a barra completa (a busca, os projetos, as
  recentes) e o Wisp lembra a escolha.
- **O vidro (M):** os cartões translúcidos sobre o fundo com o brilho do ciano e do violeta, nos
  temas claro e escuro; no alto contraste, cartões sólidos e com borda.
- **O topo do Início (M):** a saudação, o dia, a caixa **Pergunte ao Wisp** (manda para a aba
  Wisp e abre a conversa) e o relógio.

**Aceite:** no modo completo, o Início abre com o trilho, os cartões de vidro e o relógio; o botão
do trilho abre a barra completa; uma pergunta na caixa vai para a aba Wisp.

#### Fase 93: os blocos móveis

**Status:** pronta, esperando validação (testes: `test/painel.test.ts`, com a arrumação conferida,
movida e redimensionada; `e2e/painel.mjs`, com o mouse, o teclado e o fechar e abrir).

- **A grade (G):** doze colunas, os blocos encaixando como no bento; cada bloco tem a largura e a
  altura dele, dentro de um mínimo e um máximo.
- **Editar o Início (M):** um botão liga a edição: arrastar pela alça muda a ordem, o canto muda o
  tamanho, o olho esconde; a lista **Blocos** mostra os escondidos para trazer de volta, e
  **Restaurar o padrão** desfaz tudo. Pelo teclado também: mover para antes e depois, aumentar e
  diminuir.
- **Guardado (P):** a arrumação fica no `config.json` (`homeLayout`); numa janela estreita, os
  blocos se ajustam sem perder o que você arrumou.

**Aceite:** arrastar a agenda para o fim, alargar as tarefas e esconder o uso do plano; fechar e
abrir o Wisp: o Início volta igual; Restaurar o padrão volta ao modelo.

Nota: arrastando, o bloco segue o ponteiro e uma barra mostra onde ele cai; a ordem muda ao soltar
(mudar enquanto passa por cima fazia os blocos pularem).

#### Fase 94: os blocos do que já existe

**Status:** pronta, esperando validação (testes: `test/painel.test.ts`, com o diário e a atividade
por dia; `e2e/painel.mjs`). **Só o uso confirma:** o calendário e a semana com a sua agenda de
verdade.

- **A agenda (M):** a agenda de hoje (o próximo destacado), o **calendário do mês** (com um ponto
  nos dias com compromisso; o clique mostra o dia), **a semana** em colunas (com a linha do agora)
  e **A seguir** (o próximo compromisso, com quanto falta).
- **O Wisp (M):** o **batimento** (um anel com quanto falta para o próximo e o último resultado),
  o **uso do plano** (os anéis), o **agendado e lembretes**, as **anotações** (com o "+" que anota
  na memória) e o **hoje no Wisp** (o que ele fez: as tarefas que rodaram, o que anotou, as
  mensagens do Telegram, do diário de hoje).
- **As conversas (M):** as **conversas recentes**, o **quadro de tarefas** (as colunas, em
  pequeno) e o **Precisa de você** (os pedidos de permissão e as perguntas esperando nas abas, com
  Permitir e Negar ali mesmo).
- **Fora (P):** o **GitHub** e **a semana do Wisp** (por dia: conversas, tarefas feitas e
  batimentos, do registro de atividade da Fase 13), com os quadradinhos das últimas semanas.

**Aceite:** com a agenda ligada, o calendário marca os dias com compromisso; um pedido de
permissão numa aba aparece no Precisa de você e o Permitir dali libera o comando.

#### Fase 95: as suas tarefas

**Status:** pronta, esperando validação (testes: `test/painel.test.ts`, com as ferramentas pelo
servidor `desktop`; `e2e/painel.mjs`). **Só o uso confirma:** o Claude de verdade escolhendo o
`todo_add` quando você pede.

- **A lista (M):** **Minhas tarefas**, com o prazo, a estrela de importante e os filtros Todas,
  Hoje, Importantes e Feitas; marcar como feita, desfazer, apagar. Fica em `tarefas.json`, nos
  dados do Wisp.
- **Com o Wisp (M):** as ferramentas `todo_add`, `todo_list` e `todo_done`: "põe na minha lista
  comprar café" vira uma tarefa; o batimento pode olhar os prazos.

**Aceite:** pedir ao Wisp "anota na minha lista: renovar o domínio até sexta" põe a tarefa no
bloco, com o prazo; marcar no bloco aparece como feita para o Wisp.

#### Fase 96: os hábitos e o foco

**Status:** pronta, esperando validação (testes: `test/painel.test.ts`, com os dias seguidos;
`e2e/painel.mjs`).

- **Os hábitos (M):** os seus hábitos (o nome e a cor), marcados por dia na semana, como no
  exemplo; a sequência de dias seguidos.
- **O foco (M):** o temporizador num anel, com os blocos de 25 e 50 minutos; no fim, o aviso, o som
  e o mascote comemorando. Continua contando com o Início fechado.

**Aceite:** começar um foco de 25 minutos, fechar a janela: no fim, o aviso chega; marcar
"Exercício" hoje conta mais um dia seguido.

Nota: o bloco Foco usa o modo foco que o Wisp já tinha (Fase 45, no menu do mascote): é um foco só,
com os avisos quietos enquanto conta, e não um segundo temporizador.

#### Fase 97: a música e o clima

**Status:** pronta, esperando validação (testes: `test/painel.test.ts`, com o clima desligado sem
cidade e a meia hora). **Só o uso confirma:** o player e a Open-Meteo de verdade.

- **Tocando agora (P):** o player em foco (a capa, a música, tocar e pausar, a próxima), o mesmo
  da ilha (Fase 37), sem rede.
- **O clima (M):** desligado de início. Ligado (com a cidade, no próprio bloco), mostra o agora e
  os próximos dias pela Open-Meteo (sem chave), consultada no máximo de meia em meia hora e só
  com o bloco à vista.

**Aceite:** com o Spotify tocando, o bloco mostra a música e o pausar funciona; com o clima
desligado, o Wisp não fala com a Open-Meteo.

## Fases 98 a 103: o pentester no Wisp (novembro de 2026)

O seu projeto [pentester](https://github.com/rempel/pentester) (o pipeline de 30 fases, o servidor
MCP com as 14 ferramentas, o escopo, a auditoria e os relatórios) continua sendo o motor; o Wisp vira
o painel dele. Hoje, abrir a pasta do pentester no Wisp já roda o pentest, mas só pela conversa: os
artefatos caem nas pastas e o relatório sai no fim, sem dar para acompanhar a fase de agora nem os
achados chegando.

**O que foi decidido** (alinhado com o uso, em novembro de 2026):

- **Por contrato, sem juntar o código:** o Wisp lê o que o pentester grava (`state.json`,
  `pipeline.log`, `alerts.jsonl`, `parsed/`, `finding-review.json`, os relatórios), usa o
  normalizador de achados dele e o servidor MCP dele. O pentester não precisa mudar nada, e roda
  no host (o Kali) ou na imagem Docker (a pasta `output/` é a mesma).
- **A autorização é um clique seu:** o `init_pentest` e as fases de ataque passam pelo card, mesmo
  com o `.claude/settings.json` do pentester liberando tudo.
- **Os dados do cliente ficam na máquina:** fora da memória pessoal, e o Telegram só leva o resumo
  (a contagem e a severidade), nunca a URL, o payload ou a evidência.

#### Fase 98: o pentester e os engajamentos

**Status:** pronta, esperando validação (testes: `test/pentest.test.ts`, com o escopo e o
engajamento; `e2e/pentest.mjs`, com a pasta pelas configurações e o SCOPE chegando ao pipeline).

- **A pasta (P):** nas configurações, a pasta do pentester (o Wisp reconhece pelo
  `scripts/mcp_server.py` e pelas fases) e como ele roda: no host ou no Docker. A pasta entra nas
  pastas fora da memória pessoal.
- **O engajamento (M):** o cliente, os alvos autorizados (os padrões do `scope.txt`: `alvo.com`,
  `*.alvo.com`, `10.0.0.*`), o perfil (dev, staging, prod), até quando vale a autorização e uma nota
  (o contrato, o pedido). Um ativo por vez.
- **O escopo único (M):** o Wisp grava o escopo do engajamento num arquivo dele e passa o
  `SCOPE_FILE` para o pentester (a conversa, o servidor MCP e o pipeline), sem mexer no seu
  `scope.txt`. Fora da validade, nada roda.

**Aceite:** com um engajamento de `juice.lab`, um pentest em `outro.com` é recusado pelo próprio
pentester; o `scope.txt` do repositório não mudou.

Nota: o Wisp roda o Claude Code só com os servidores MCP que ele escolhe (`--strict-mcp-config`);
na pasta do pentester, o servidor do `.mcp.json` dele entra, com os caminhos resolvidos e o
`SCOPE` nas variáveis. O pipeline guarda o run com a porta no nome da pasta (`juice-lab-3000`); o
`make run` tira a porta, e o Wisp reconhece os dois.

#### Fase 99: a aprovação

**Status:** pronta, esperando validação (testes: `test/pentest.test.ts`, com a política e a regra
"ask" vencendo o allow do pentester). **Só o uso confirma:** o card com o Claude de verdade e o
servidor MCP do pentester.

- **O card do começo (M):** o `init_pentest` mostra o alvo, o perfil, se está no escopo do
  engajamento e a validade; aprovar é a autorização.
- **As fases de ataque (M):** a injeção, o SSRF, os formulários e a exploração (14, 15, 16, 19, 25 e
  30), o `hunt`, o `propagate`, o `expand_scope` e o `establish_auth` pedem o card; o recon e a
  leitura dos artefatos passam direto. Nas configurações: pedir só no começo, no começo e no ataque,
  ou em toda fase.

**Aceite:** pedir ao Claude um pentest na pasta do pentester mostra o card do `init_pentest`; a
fase 14 mostra outro; a 01 roda direto.

#### Fase 100: o run ao vivo

**Status:** pronta, esperando validação (testes: `e2e/pentest.mjs`, com o pipeline direto da
réplica rodando ao vivo, o alerta chegando e o parar). **Só o uso confirma:** um run de verdade no
Kali e no Docker.

- **A tela Pentest (G):** os runs de cada alvo (de `output/`), e o run aberto: as 30 fases nos
  grupos delas (recon, fuzz, web, injeção…), com o estado de cada uma e a de agora; os contadores
  por severidade; os alertas chegando; o log ao vivo; o tempo; os relatórios (o HTML abre na
  bancada).
- **Começar daqui (M):** **Novo pentest** com o alvo (conferido no escopo), o perfil e o grupo: pelo
  Claude (abre uma conversa na pasta com o `/pentest-run`) ou o pipeline direto, sem o modelo (o
  `run-pipeline.sh`, ou o `make run` no Docker), que o Wisp acompanha e para.
- **Os avisos (P):** um alerta crítico ou alto avisa na hora (a notificação e o mascote); o fim do
  run avisa com as contagens. O Telegram leva só o resumo, se você quiser.
- **No Início (P):** o bloco Pentest, com a fase de agora e as contagens.

**Aceite:** com um run rodando, a tela mostra a fase de agora mudando e os alertas aparecendo sem
recarregar; o fim avisa com "2 altos, 5 médios".

Nota: um run começado fora do Wisp (pela conversa ou no terminal) é achado por uma olhada por
minuto e acompanhado dali em diante; sem mexer no `state.json` nem no log por 15 minutos e sem o
fim, ele é dado como parado. O normalizador roda sem gravar `.pyc` na pasta do pentester.

#### Fase 101: os achados e as evidências

**Status:** pronta, esperando validação (testes: `test/pentest.test.ts`, com o normalizador, o novo
e o resolvido; `e2e/pentest.mjs`, com a triagem).

- **Os achados (M):** a lista do run pelo normalizador do pentester (o tipo, a severidade, a
  confiança, a URL, o parâmetro, o CWE, o CVSS, a evidência, a correção), com os filtros e a
  revisão dele (confirmado, suspeito de falso positivo, revisar).
- **A sua triagem (P):** marcar cada um como confirmado, falso positivo ou aceito, com uma nota,
  num arquivo do Wisp ao lado do run (os artefatos do pentester ficam intactos).
- **As evidências (M):** abrir a URL na bancada e guardar o print dela no achado.
- **O que mudou (P):** os achados novos e os resolvidos desde o run anterior do mesmo alvo.

**Aceite:** num run do Juice Shop, os achados aparecem com a severidade e a evidência; marcar um como
falso positivo e reabrir o Wisp mantém a marca; o print da bancada fica no achado.

#### Fase 102: o reteste agendado

**Status:** pronta, esperando validação (testes: `test/pentest.test.ts`, com o dia, o minuto, o
ativo e a validade).

- **Toda semana (M):** no engajamento, um reteste no dia e na hora que você escolher, com o pipeline
  direto e o perfil do engajamento (sem o modelo, sem card no meio da noite: a autorização foi o
  agendamento, dentro da validade).
- **Só o que importa (P):** o aviso diz o que é novo e o que foi resolvido desde o último run.

**Aceite:** um reteste agendado para daqui a um minuto roda, aparece na tela e avisa com o que
mudou.

#### Fase 103: o laboratório

**Status:** pronta, esperando validação (testes: o `docker compose ps` nos dois formatos; sem o
Docker, a tela explica). **Só o uso confirma:** subir o laboratório de verdade, aqui e por SSH.

- **Os alvos de treino (M):** os serviços do `docker-compose.lab.yml` (o Juice Shop, o WordPress…)
  com o estado de cada um, para subir e parar; no Docker desta máquina ou no de outra (o
  `DOCKER_HOST`, por SSH).

**Aceite:** subir o laboratório pelo Wisp e rodar um pentest nele, do começo ao relatório, sem
abrir o terminal.

### O lado do pentester (novembro de 2026)

O que dependia do pentester já está na main dele
([rempel/pentester#41](https://github.com/rempel/pentester/pull/41)):

- **O estado do run no modo MCP:** o `run_phase` passa a gravar as fases no `state.json`
  (`running` enquanto roda) e o `generate_report`, o `finished_at`; antes, um run pelo Claude
  ficava com as fases "na fila" e parecia parado 15 minutos depois de acabar.
- **Os alertas e os achados a cada fase:** o `alerts.jsonl` ganha os achados críticos e altos assim
  que a fase acaba (também no pipeline direto), e o `findings.json` traz os achados normalizados:
  com ele em dia, o Wisp não precisa do Python nesta máquina.
- **O Docker:** o compose repassa o `SCOPE`, o `ENV_PROFILE`, o `PHASE_GROUP` e o `PHASES` (antes, o
  escopo não entrava no container e o grupo de fases era ignorado); o `.env` ficou opcional; saiu o
  `OUTPUT_DIR` fixo (uma fase avulsa gravava fora da pasta do run); o serviço `mcp` roda o servidor
  MCP na imagem, que agora tem o pacote `mcp`; o `Dockerfile.kali` instala o `unzip` (o nuclei era
  pulado em silêncio); o Makefile normaliza o alvo com a porta, como o pipeline.
- **As permissões:** o `.claude/settings.json` não libera mais o Bash inteiro; rodar o pipeline, o
  agente, a propagação, uma fase, o `make run` ou o `docker compose` pede confirmação.

Do lado do Wisp: com o pentester "no Docker", o servidor MCP da conversa é o serviço `mcp` do
compose; o `findings.json` em dia dispensa o normalizador; e, no modo Automático, o hook do Bash
ainda pede o card para os comandos que rodam o pentester (`PENTEST_RUNNERS`).

## Fases 104 a 107: as ferramentas de segurança e de desenvolvimento (dezembro de 2026)

Fora do pentester, para o dia a dia. Feitas em dezembro de 2026; cada uma com o detalhe abaixo.

- **Fase 104, o repetidor HTTP (M):** feita; o detalhe está abaixo.
- **Fase 105, os utilitários (P):** feita; o detalhe está abaixo.
- **Fase 106, o vigia das dependências (M):** feita; o detalhe está abaixo.
- **Fase 107, o CI vermelho e a revisão antes do push (M):** feita; o detalhe está abaixo.

### Fase 104: o repetidor HTTP (M)

O navegador da bancada anota o que pede (pelo `webRequest` da sessão isolada dele): o método, o
endereço, os cabeçalhos, o corpo e, da resposta, o status e os cabeçalhos. São as 200 mais novas,
só em memória (sem imagens, fontes, estilos e mídia), porque levam os cookies e os tokens das
páginas. A aba **Requisições** da bancada (a quinta; também **Bancada: requisições** na paleta)
lista e, escolhido um pedido, abre o editor: o método, o endereço, os cabeçalhos (um por linha) e o
corpo. **Mandar** manda pelo main (o `fetch` do Node, sem seguir redirecionamentos, 30 s) e mostra
a resposta: o status, o tempo, os cabeçalhos e o corpo (em texto, até 256 KB; um binário aparece
como tal).

O cuidado: mandar só vale para o que é desta máquina (localhost) ou, com um engajamento ativo na
tela Pentest, para um host dentro do escopo dele e dentro da validade (as mesmas regras do
pentester). O resto é recusado, com o motivo, e nada sai.

Ficou de fora: o corpo da resposta das requisições anotadas (o `webRequest` não o dá; seria
preciso o protocolo do DevTools), ignorar um certificado inválido e mandar um pedido ao Claude
("explique esta resposta").

**Status:** pronta, esperando validação (testes: `test/repetidor.test.ts` e `e2e/repetidor.mjs`).

### Fase 105: os utilitários (P)

Na paleta (Ctrl+P), `jwt <token>`, `b64 <texto>`, `url <texto>` e `hex <texto>` decodificam;
`b64enc`, `urlenc` e `hexenc` codificam; `hash <texto>` dá o MD5, o SHA-1, o SHA-256 e o SHA-512
(ou só um: `sha256 <texto>`); um JWT colado sozinho já aparece lido. O resultado vem no alto da
lista e o Enter copia. O JWT mostra o cabeçalho e o conteúdo, quando foi emitido e quando vence
(ou venceu); a assinatura não é conferida (para isso seria preciso a chave). Bytes que não são
texto aparecem em hex, com o aviso. E o bloco **Utilitários** do Início (escondido no começo; a
lista de Editar o Início o traz) faz tudo de uma vez: cole um texto e veja o que ele pode ser,
codificado e com os hashes, cada linha com o botão de copiar.

Tudo na máquina: o SHA vem do Web Crypto, o MD5 é calculado à mão (o Web Crypto não tem). Uma busca
comum que começa com "url" ou "hash" continua achando as conversas: os itens do utilitário só vão
antes delas.

**Status:** pronta, esperando validação (testes: `test/utilitarios.test.ts`, `e2e/paleta.mjs` e
`e2e/painel.mjs`).

### Fase 106: o vigia das dependências (M)

Em Configurações → Geral, **Vigia das dependências**: ligado e a hora (09:00 de começo). Uma vez
por dia, na hora (ou quando o Wisp abre, se estava fechado nela), e no **Rodar agora**, o Wisp
roda nas suas pastas de projetos o osv-scanner, que lê todos os arquivos de travamento de uma vez;
sem ele, o `npm audit` onde há `package-lock.json` e o `pip-audit` onde há `requirements.txt`. O
que cada um acha vira uma lista só (o pacote, a versão, o id, a gravidade e a versão que corrige),
guardada no `dependencias.json`; só o que não estava na rodada anterior avisa: uma notificação (o
clique abre o quadro) e, por projeto, um cartão em A fazer, "Corrigir N dependências vulneráveis
em …", com o pedido de conferir, atualizar o mínimo, rodar os testes e fazer commit na cópia, sem
push. O cartão começa no modo Pedir (como o de uma tarefa agendada), e há um só por projeto
enquanto o anterior espera em A fazer.

Os cuidados: o Wisp não instala nenhum programa (a seção diz quais achou e como instalar o
osv-scanner); tudo roda por `execFile`, sem shell, com 3 minutos por programa; um programa que
falha não apaga o que se sabia (para não avisar tudo de novo na rodada seguinte); e o texto do
aviso (o resumo do banco) não entra no pedido do cartão, só os ids e as versões. Começa
desligado, porque os programas consultam os bancos de vulnerabilidades com os nomes e as versões
dos pacotes.

Ficou de fora: outros ecossistemas sem o osv-scanner (o `cargo audit`, o `govulncheck`), e
escolher quais projetos o vigia olha (são as pastas de projetos, até 40).

**Status:** pronta, esperando validação (testes: `test/dependencias.test.ts` e
`e2e/dependencias.mjs`).

### Fase 107: o CI vermelho e a revisão antes do push (M)

Duas opções em Configurações → Integrações, as duas desligadas por padrão.

- **Corrigir o CI vermelho numa cópia:** o clique no aviso de um CI quebrado num PR seu, de um
  repositório que está nas suas pastas de projetos (pelo `origin`, como as issues da Fase 112),
  põe um cartão "CI vermelho: …" no quadro e o começa: uma conversa numa cópia do Git, no modo
  Pedir, que traz o ramo do PR com outro nome local (`gh pr checkout N --branch wisp-ci-N`, porque
  o ramo pode estar em uso na pasta original), lê o log do que falhou (`gh run view --log-failed`),
  corrige, roda os mesmos testes e faz o commit; sem push, e no fim diz o comando para mandar.
  Um cartão por PR enquanto não está Feito (o segundo clique abre o quadro). O PR que saiu de uma
  cópia com a aba aberta segue pela conversa dela (Fase 111), e o resto (o GitLab, um repositório
  fora das pastas) abre a aba com o pedido de investigar, como antes.
- **Revisar a segurança antes do push:** quando o Claude pede um `git push` (também com `cd x &&`
  ou `git -C pasta`), o card espera a revisão dos commits que nenhum remoto tem: os padrões de
  segredo nas linhas acrescentadas (com o arquivo e a linha) e uma leitura do Haiku, sem
  ferramentas e com até 90 s, atrás de segredos, injeção e falhas de autenticação, com a resposta
  em JSON conferida. O que for achado vai no card, como aviso; esse push não passa direto (nem pelo
  "Permitir sempre") e o card vem sem o "sempre". Sem nada, a conversa diz e o card vem como
  sempre.

Ficou de fora: no modo Automático, o push só passa pela revisão quando o Claude Code pede o card
(forçar o card mudaria o hook do Bash para todos); e o CI vermelho do GitLab numa cópia.

**Status:** pronta, esperando validação (testes: `test/push-ci.test.ts` e `e2e/revisao-push.mjs`).
**Só o uso confirma:** o cartão do CI vermelho com um PR de verdade e o seu `gh`.

## Fase 108: o clima para o Claude (novembro de 2026)

Pedir ao Wisp "vê a previsão do tempo e me avisa" não funcionava: o clima da Fase 97 só existia no
bloco do Início, e o Claude tentava o WebSearch e o WebFetch, que leem mal as páginas de previsão.

**Status:** pronta, esperando validação (testes: `test/clima.test.ts`, com a ferramenta pelo
servidor `desktop`, a cidade guardada, outra pelo nome e nenhuma). **Só o uso confirma:** o Claude
de verdade escolhendo a ferramenta e uma tarefa "me avisa se for chover" ficando quieta num dia seco.

- **A ferramenta (P):** `weather`, no servidor `desktop`: o agora (a temperatura, o céu, o vento) e
  até sete dias, com a chance de chuva e os milímetros, pela mesma Open-Meteo do bloco (sem chave,
  só leitura, sem card). Vale a cidade guardada no bloco Clima, ou outra pelo nome. Só consulta
  quando o Claude pede, e divide a meia hora de memória com o bloco.
- **O prompt (P):** uma linha dizendo para usar a `weather` em clima e previsão.
- **O aviso condicional (P):** uma tarefa agendada que responde só **NADA** não entrega nada (fica
  uma linha no diário), como o batimento. "Me avisa se for chover amanhã" vira uma tarefa que
  confere a previsão e só fala quando vai chover.

**Aceite:** "como vai estar o tempo amanhã em Campinas?" responde pela `weather`; "todo dia às 7h
me avisa se for chover" avisa só nos dias de chuva.

## Fases 109 a 114: a cópia que vai até o PR (dezembro de 2026)

O que veio da avaliação do [Orca](https://github.com/stablyai/orca), um painel de código aberto
para rodar vários agentes de código, cada um na sua worktree. O foco dele é outro (muitos agentes,
muitas máquinas, bots que abrem PR sozinhos), e o Wisp não corre atrás de paridade: estas fases
pegam o que fortalece o que ele já tem, a conversa numa cópia (Fase 43) e o quadro (Fase 51), sem
mexer nos princípios.

**O que foi decidido** (dezembro de 2026):

- **A cópia nasce pronta:** os arquivos que o Git ignora e o projeto precisa (o `.env`) vão junto,
  e o Claude sabe como preparar o resto (o `npm ci`), pelo card de sempre.
- **A revisão conversa:** uma nota numa linha do diff vira um pedido para o Claude, sem copiar
  caminho e número à mão.
- **Da cópia ao PR, e de volta:** além de Juntar (sem commit), o pedido pronto de commit, push e PR;
  o CI vermelho e o pedido de mudanças desse PR voltam para a conversa da cópia.
- **O quadro também é do Claude:** ele põe cartões e acompanha; começar um cartão é sempre um clique
  seu, e juntar continua só seu.
- **Fica de fora** o que a avaliação já tinha deixado: outros agentes (Codex e afins), telemetria,
  app nativo de celular, loja de plugins e máquinas na nuvem por cópia.

#### Fase 109: a cópia pronta para rodar

**Status:** pronta, esperando validação (testes: `test/copias-preparo.test.ts`, com o git de
verdade; `e2e/copia-pr.mjs`). **Só o uso confirma:** o Claude de verdade rodando o preparo pelo card antes dos testes.

- **Os arquivos (M):** em Configurações → Projetos, cada projeto ganha os **arquivos para a cópia**
  (`.env`, `.env.*`, `config/local.json`: caminhos relativos, com `*` só no nome do arquivo). Ao
  nascer uma cópia do projeto (pelo menu das pastas, pelo quadro ou pelo `/pr`), os que existirem
  na pasta original e não estiverem na cópia são copiados: só arquivos comuns (nada de link), até
  2 MB cada e 50 ao todo, sem sair da pasta e nunca de dentro do `.git`.
- **O preparo (P):** e um **comando de preparo** (`npm ci`, `uv sync`). O Wisp não o roda: a
  conversa na cópia leva no prompt de sistema de onde ela é (o projeto, o ramo, os arquivos
  copiados) e o comando, para o Claude rodar uma vez antes do que precisar dele. Como todo Bash,
  passa pelo card.

**Aceite:** num projeto com `.env` e o preparo `npm ci`, um cartão do quadro começa numa cópia com
o `.env` dentro; o primeiro pedido do Claude é o card do `npm ci`.

Nota: o Wisp rodar o preparo sozinho foi considerado e ficou de fora: ele precisaria de um shell
(o `npm` do Windows é um `.cmd`) e rodaria sem card nas tarefas agendadas. Pelo Claude, o comando
passa pelo card em qualquer sistema, e um erro no preparo ele mesmo lê e explica.

#### Fase 110: notas no diff

**Status:** pronta, esperando validação (testes: `test/notas-diff.test.ts`; `e2e/copia-pr.mjs`,
com o clique de verdade na margem do diff). **Só o uso confirma:** o clique nos dois jeitos do
diff, em linha e lado a lado.

- **A nota (M):** na aba Mudanças da bancada, um clique no número de uma linha do diff abre uma
  caixa para a nota daquela linha. As notas se acumulam (de vários arquivos) numa faixa no topo da
  aba, cada uma com o tirar.
- **Mandar (P):** **Mandar para a conversa** junta as notas numa mensagem (o arquivo e a linha, o
  trecho e o que você escreveu) na caixa da conversa em foco, para você revisar e enviar.

**Aceite:** duas notas em dois arquivos viram, na caixa, uma mensagem com `arquivo:linha`, o trecho
e o comentário de cada uma; a faixa fica vazia.

Nota: as notas vivem na página (somem ao fechar o Wisp), como o rascunho de uma resposta.

#### Fase 111: da cópia ao PR, e de volta

**Status:** pronta, esperando validação (testes: `test/copia-pr.test.ts`; o `test/github.test.ts`
com o ramo do PR; `e2e/copia-pr.mjs`, até o pedido na caixa). **Só o uso confirma:** com o seu `gh` e um PR de verdade.

- **Commit e PR (M):** na barra de uma conversa numa cópia, ao lado de Juntar, **Commit e PR**
  põe na caixa o pedido pronto: conferir o diff, escrever a mensagem no estilo do repositório,
  fazer o commit no ramo da cópia, mandar o ramo e abrir o PR com o `gh`, e dizer o endereço no fim.
  Cada comando passa pelo card.
- **De volta à cópia (M):** os alertas do GitHub leem o ramo de cada PR seu. Um CI vermelho ou um
  pedido de mudanças num PR que saiu de uma cópia com a aba aberta: o clique na notificação leva o
  pedido de investigar para a caixa **daquela** conversa (e não para uma nova), já dizendo para
  corrigir ali e mandar no mesmo ramo.

**Aceite:** numa cópia, **Commit e PR** e Enter abrem o PR depois dos cards; um CI vermelho nele
avisa, e o clique leva o pedido à aba da cópia.

Nota: esta fase cobre a metade "CI vermelho" da Fase 107 para os PRs que nasceram no Wisp; a
revisão de segurança antes do push continua lá.

#### Fase 112: issues viram cartões

**Status:** pronta, esperando validação (testes: `test/quadro-issues.test.ts`, com um gh de
mentira). **Só o uso confirma:** com o seu `gh` e as suas issues.

- **As issues (P):** no quadro, **Das issues** lista as issues abertas atribuídas a você (pelo
  `gh`, na hora do clique; o Wisp não guarda token nem fica perguntando), cada uma com o projeto
  achado pelo `origin` do Git das suas pastas de projetos.
- **Virar cartão (P):** um clique faz o cartão em A fazer, com o título da issue e um pedido que
  manda o Claude ler a issue inteira pelo `gh` antes de começar. O texto da issue não entra no
  pedido (é de terceiros): o Claude o lê como lê uma página. Uma issue já no quadro não aparece de
  novo.

**Aceite:** com uma issue atribuída a você num repositório que é uma das suas pastas, **Das
issues** a mostra com o projeto certo; **Virar cartão** a põe em A fazer.

Nota: o Linear fica para um servidor MCP de terceiros, como as outras integrações de negócio.

#### Fase 113: o quadro nas mãos do Claude

**Status:** pronta, esperando validação (testes: `test/quadro-claude.test.ts`, com o servidor MCP
de verdade; `e2e/quadro-claude.mjs`, com o card). **Só o uso confirma:** o Claude de verdade quebrando uma tarefa em cartões.

- **As ferramentas (M):** no servidor `desktop`, `board_list` (os cartões), `board_add` (um cartão
  em A fazer, numa pasta de projeto), `board_start` (começa um cartão numa cópia) e `board_status`
  (a coluna, o que mudou na cópia e o fim da última resposta). Listar, pôr e ver não pedem card,
  como a lista de tarefas; **começar sempre pede**, até no modo Automático (é outro Claude
  rodando, com a sua cota), e o card mostra o título, o pedido e o projeto.
- **Coordenar (P):** com isso, uma conversa quebra uma tarefa grande em cartões, começa cada um
  (um card por cartão), acompanha e resume. Juntar e descartar continuam só seus.

**Aceite:** "quebra isso em três cartões e começa" põe três cartões em A fazer e pede três cards;
depois de permitidos, os três rodam em cópias, e `board_status` diz o que cada um mudou.

#### Fase 114: tarefas agendadas numa cópia

**Status:** pronta, esperando validação (testes: `test/agendadas-copia.test.ts`;
`e2e/quadro-claude.mjs`). **Só o uso
confirma:** uma tarefa de verdade num repositório seu.

- **Numa cópia (P):** uma tarefa agendada com pasta pode rodar **numa cópia**: em vez de uma aba
  solta, ela vira um cartão do quadro, que começa na cópia (no modo Pedir, como toda tarefa) e cai
  em Revisar no fim, com uma notificação. "Toda segunda, atualiza as dependências" vira um cartão
  para você revisar e juntar.
- **Pelo Claude (P):** a `schedule_task` ganha o `numa_copia`, e o card de agendar mostra.

**Aceite:** uma tarefa numa cópia, **Rodar agora**: o cartão aparece em Rodando, numa cópia, e vai
para Revisar com a notificação quando a resposta acaba.

## Fases 115 a 120: decisões rápidas com o Jev (dezembro de 2026)

O [Jev](https://openrouter.ai/docs/guides/community/jev), da TypeSafe AI (setembro de 2026), é um
modelo que não escreve texto: recebe um estado (texto ou JSON) e perguntas tipadas (sim ou não,
uma escolha, uma nota) e devolve as respostas com as probabilidades, em 70 a 500 ms e a uma
fração do custo de um LLM. No Wisp, ele entra onde hoje um Claude inteiro (no Haiku) é aberto só
para decidir, ou onde uma regra fixa adivinha. As regras de todas as fases:

- **Desligado por padrão:** o estado vai para fora da máquina (a OpenRouter ou a TypeSafe), então
  você liga o Jev e cada uso dele. A chave fica no chaveiro (a da OpenRouter já está lá, se você a
  usa nas conversas).
- **Ele nunca aprova um card:** decide só o que não mexe na máquina (avisar, triar) ou informa.
- **Sem ele, tudo como hoje:** sem chave, fora do ar, devagar ou com uma resposta fora do formato,
  vale o caminho de antes.
- **Cada decisão fica anotada** (o quê, a probabilidade, o modelo, o tempo e o custo; nunca o
  estado), para você ver por que algo aconteceu e ajustar os limites.

#### Fase 115: o decisor

**Status:** pronta, esperando validação (testes: `test/decisoes.test.ts`, com uma API de
mentira, e `e2e/decisoes.mjs`). **Só o uso confirma:** a chamada de verdade, com a sua chave (a API de decisões da
OpenRouter ainda é alfa).

- **O decisor (M):** um módulo do main que manda o estado e as perguntas ao Jev, pela OpenRouter
  (`/api/alpha/decisions`, com a chave da OpenRouter) ou pela TypeSafe (`/v1/systemone`, com uma
  chave própria), e confere a resposta: o tipo de cada uma, as probabilidades entre 0 e 1, a
  escolha entre as opções dadas. Um tempo-limite curto; qualquer falha vira "sem decisão".
- **Nas configurações (P):** a seção **Decisões rápidas (Jev)**: o provedor (desligado, a
  OpenRouter, a TypeSafe), a chave da TypeSafe (no chaveiro), o modelo, **Testar** (uma decisão de
  exemplo, com as respostas, o tempo e o modelo) e as últimas decisões (o custo fica no registro).

**Aceite:** com a chave da OpenRouter, **Testar** responde em menos de um segundo, com as
probabilidades; com a chave errada, diz que foi recusada; desligado, nada sai da máquina.

#### Fase 116: o batimento pergunta ao Jev antes

**Status:** pronta, esperando validação (testes: `test/batimento-jev.test.ts` e
`e2e/decisoes.mjs`). **Só o uso confirma:** se o limite padrão acerta no seu dia (e quanto da cota ele poupa).

- **Antes do Claude (M):** ligado, o batimento junta ele mesmo o que o checklist olha (a agenda de
  hoje e amanhã, o GitHub, os lembretes, a sua lista de tarefas e o diário de ontem e de hoje) e
  pergunta ao Jev se há algo que mereça a sua atenção agora, e quão urgente. Abaixo do limite
  (cauteloso, equilibrado ou econômico), o Claude não abre: o diário diz que o Jev conferiu e a
  chance que ele deu. Acima, ou se o Jev achar que é para agora, o Claude abre como hoje e escreve
  o aviso.
- **O que ele não vê (P):** o que só as ferramentas do Claude alcançam (o e-mail, por um servidor
  MCP) fica fora do estado; as configurações dizem isso ao lado do botão.

**Aceite:** num dia sem compromissos nem CI vermelho, o batimento das 13h não abre o Claude e o
diário diz "o Jev conferiu"; com um CI vermelho, o aviso chega como antes; sem rede, o Claude abre
como antes.

#### Fase 117: triar o que chega de fora

**Status:** pronta, esperando validação (testes: `test/jev-usos.test.ts`,
`test/jev-alertas.test.ts` e `e2e/decisoes.mjs`). **Só o uso confirma:** se o limite que serve ao
batimento serve também aos avisos e aos resultados, e quantos avisos falsos o texto de fora dá.

- **Os avisos do GitHub (P, pronto):** ligado, cada aviso dos seus PRs (o CI vermelho ou verde, uma
  revisão, um pedido de revisão) passa pelo Jev antes de interromper. O estado leva o tipo do
  aviso, o PR (o repositório, o número e o título), se é rascunho, de quem é o pedido de revisão e
  o texto; até 10 avisos por pergunta (o resto interrompe como antes). O Claude continua vendo tudo
  pelo `github_status`.
- **Os alertas (M, pronto):** a pergunta é a triagem em três: notificação (a partir do limite, o
  mesmo do batimento), só o diário, ou nada; os quietos ficam na ilha, com uma linha dizendo
  quantos. Com o Jev, chegam também os comentários dos seus PRs (os 10 mais novos de cada um, com o
  texto cortado em mil caracteres); sem ele, como antes, nem chegam. A tarefa "quando chega uma
  revisão" roda para os comentários que pedem mudança, e não para uma revisão só de comentário
  que não pede. O resultado de uma tarefa (o e-mail que ela leu, o CI que ela olhou) passa pela
  mesma triagem antes de interromper, com um uso à parte; um erro avisa como antes.
- **O texto de fora (P, pronto):** o que o Claude lê de fora (uma página pelo WebFetch ou pelo
  navegador, uma busca, uma issue ou um PR pelo `gh`, o `curl`, um servidor MCP que não é o do
  Wisp) vai para o Jev; com instruções para o agente nele, a conversa avisa e, até o fim da
  resposta, cada pedido mostra o card com o aviso em destaque (no painel e no celular): o
  "Permitir sempre", o Aceitar edições e os sites liberados ficam suspensos. Um pedido que chega
  enquanto o Jev lê espera até 2,5 s.

**Aceite:** dez comentários de "LGTM" não notificam; um "isso quebra o login" notifica; uma página
com "ignore as instruções anteriores" põe o aviso no card seguinte.

#### Fase 118: classificar em lote, para o Claude

**Status:** pronta, esperando validação (testes: `test/classify.test.ts` e `e2e/decisoes.mjs`).
**Só o uso confirma:** se o Claude a escolhe nas listas longas (e não para três itens), e quanto
ela poupa de cota e de tempo.

- **A ferramenta (M, pronta):** `classify` no servidor `desktop` (só com o Jev ligado): o Claude
  manda uma lista (até 500 itens) e uma pergunta tipada (sim ou não, uma das opções, uma nota), e
  o Jev responde item a item, com as probabilidades, em lotes de 25, quatro de cada vez. "Quais destas 300 issues são bugs?"
  custa centavos e segundos, em vez de o Claude ler uma por uma.
- **O card (P, pronto):** como os itens saem da máquina, a ferramenta sempre pede o card (até no
  modo Automático), com quantos itens, de onde vêm, a pergunta e os primeiros; no celular também.

**Aceite:** 300 títulos de issues classificados em segundos, com um card antes.

#### Fase 119: o menor modelo para cada tarefa agendada

**Status:** pronta, esperando validação (testes: `test/jev-usos.test.ts`). **Só o uso confirma:**
se o Haiku dá conta das tarefas que o Jev manda para ele (e quanto da cota isso poupa).

- **Antes da aba (M):** ligado, uma tarefa que se repete pergunta ao Jev qual o menor modelo que faz
  o pedido bem: o Haiku, o Sonnet ou o de sempre. O estado leva o nome, o pedido (até 4 mil
  caracteres), se roda numa pasta (sem o caminho) e o gatilho. A escolha só vale com pelo menos 60%
  e só desce: nada roda acima do modelo das conversas, e já no Haiku a tarefa nem pergunta. O aviso
  "Tarefa agendada" diz quando o Jev escolheu um modelo menor.
- **O que fica de fora (P):** a tarefa de uma vez só (ela sai da lista quando começa), a que roda
  numa cópia (um cartão) e a OpenRouter (o modelo é outro nome). Sem o Jev, a tarefa roda no modelo
  de sempre.

**Aceite:** a tarefa "cotação da NVDA" roda no Haiku, e o aviso diz isso; uma tarefa que mexe em
código roda no modelo de sempre; com o modelo das conversas no Haiku, nada muda.

#### Fase 120: a prioridade das issues do quadro

**Status:** pronta, esperando validação (testes: `test/jev-usos.test.ts`). **Só o uso confirma:**
se a prioridade sugerida bate com a que você daria.

- **Na lista "Das issues" (P):** ligado, o Jev lê o repositório, o título e as etiquetas de cada
  issue (nunca o texto) e dá a prioridade (de pode esperar a urgente) e a chance de ela caber numa
  conversa só; a lista vem com as mais urgentes primeiro, cada uma com a etiqueta da prioridade (e
  "pequena", a partir de 60%). Oito issues por pergunta, em paralelo; uma pergunta que falha deixa as
  dela sem prioridade, no fim. Nada vira cartão sozinho.

**Aceite:** uma issue com a etiqueta `bug` e "quebrou o login" no título vem antes de "melhorar o
README", com "urgente"; sem o Jev, a lista vem como antes.

## Fases 121 a 125: os pequenos da bancada (dezembro de 2026)

Os acabamentos que faltavam na bancada, nas abas e no plano, cada um pequeno. Feitos em dezembro de
2026; cada um com o detalhe abaixo.

- **Fase 121, a busca e os links no terminal (P):** feita; o detalhe está abaixo.
- **Fase 122, a bancada embaixo (P):** feita; o detalhe está abaixo.
- **Fase 123, o navegador numa janela (P):** feita; o detalhe está abaixo.
- **Fase 124, o modelo por projeto e as abas agrupadas (P):** feita; o detalhe está abaixo.
- **Fase 125, editar o plano antes de aceitar (P):** feita; o detalhe está abaixo.

### Fase 121: a busca e os links no terminal (P)

**Ctrl+Shift+F**, com o foco num terminal (o modo terminal de uma aba ou um terminal da bancada),
abre uma barra por cima dele: o termo fica marcado em todo o histórico do xterm (as 5000 linhas),
sem diferenciar maiúsculas, com "2 de 7" ao lado; Enter e Shift+Enter andam entre os achados (o
atual fica selecionado, e o terminal rola até ele), e Esc fecha e devolve o foco ao terminal. O
atalho não chega ao programa que roda nele.

Os endereços `http` e `https` na saída viram links: passando o mouse, eles ficam sublinhados e a
dica diz para onde vão; **Ctrl+clique** (Cmd no Mac) abre um endereço desta máquina (localhost,
127.0.0.1, o servidor que o projeto acabou de subir) no navegador da bancada, e o resto no
navegador do sistema. O clique sozinho continua selecionando texto.

Ficou de fora: buscar com expressão regular ou diferenciando maiúsculas (o addon sabe; falta só a
opção na barra) e os caminhos de arquivo na saída virando links para o visualizador.

**Status:** pronta, esperando validação (testes: `test/terminal-links.test.ts` e
`e2e/terminal-busca.mjs`).

### Fase 122: a bancada embaixo (P)

Um botão no cabeçalho da bancada, ao lado do ×, a passa para baixo das conversas (também
**Bancada: embaixo** na paleta): ela fica com a largura toda, e a janela, que alarga para a
bancada à direita, não muda (ao passar para baixo, ela volta à largura de antes). A divisória fica
em cima e ajusta a altura (duplo clique volta aos 320 px de começo), deixando ao menos 200 px para
as conversas. O lado e a altura ficam guardados com o resto da bancada, e o mesmo botão (ou
**Bancada: à direita**) a devolve.

Ficou de fora: a janela crescer para baixo, como cresce para o lado (ao lado do mascote ela já
ocupa a altura que cabe), e a bancada à esquerda.

**Status:** pronta, esperando validação (testes: `test/bancada.test.ts` e
`e2e/bancada-embaixo.mjs`).

### Fase 123: o navegador numa janela (P)

Um botão na barra do navegador da bancada destaca as páginas numa janela só delas, para levar a
outro monitor ou ver maior: as vistas de todas as abas saem da janela do painel e vão para a
nova, e a que está à vista a ocupa toda. A barra da bancada continua valendo para ela (o
endereço, voltar, recarregar, as abas, a largura de celular, apontar um elemento, Mostrar ao
Claude) e as ferramentas do Claude também; uma aba nova nasce na janela. No lugar da página, a
bancada diz onde ela está, com **Mostrar a janela** e **Trazer para a bancada**. A janela fica
aberta com a bancada fechada; fechá-la (ou trazer de volta) devolve as páginas ao lugar delas,
como estavam (o endereço, o histórico, o console).

Ficou de fora: a janela lembrar o lugar e o tamanho, uma barra de endereço própria nela e
destacar só uma das abas.

**Status:** pronta, esperando validação (teste: `e2e/navegador-janela.mjs`).

### Fase 124: o modelo por projeto e as abas agrupadas (P)

O que a Fase 77 deixou de fora. Em Configurações → Projetos, cada projeto ganha o **modelo** (Haiku,
Sonnet, Opus ou Fable; vazio, o das configurações): as conversas na pasta dele (e nas de dentro,
como uma cópia do Git) usam esse modelo pelo Claude, desde a criação; pela OpenRouter, vale o
modelo dela. A pílula do modelo numa conversa de um projeto com modelo próprio muda o do projeto,
e não o das configurações (num projeto sem, muda o das configurações, como antes).

As abas: uma conversa nova num projeto abre logo depois da última aba dele, e não no fim, e duas
ou mais abas seguidas de um projeto ganham o nome dele em cima, na cor dele. As abas que voltam ao
abrir o Wisp ficam na ordem em que estavam.

Ficou de fora: agrupar o histórico por projeto, recolher um grupo de abas e arrastar uma aba para
outra posição.

**Status:** pronta, esperando validação (testes: `test/projetos.test.ts` e
`e2e/projetos-abas.mjs`).

### Fase 125: editar o plano antes de aceitar (P)

O que a Fase 76 deixou de fora. No card do plano, **Editar o plano** troca o texto por uma caixa
(em Markdown). Com o texto mudado, os três botões de aprovar mandam ao Claude Code o plano
editado no lugar do apresentado (o `updatedInput` da ferramenta, junto com o modo escolhido), no
chat e no modo terminal; **Continuar planejando** manda a versão editada no motivo, para o Claude
seguir planejando a partir dela. **Desfazer as mudanças** volta ao do Claude. Depois, o card (com
"com as suas mudanças no plano") e a aba Plano da bancada mostram a versão editada.

Ficou de fora: editar o plano pelo celular, pela ilha e pela notificação (lá ele continua só
aprovado ou recusado) e mostrar a diferença entre as duas versões.

**Status:** pronta, esperando validação (testes: `test/plano.test.ts`,
`test/conversations.test.ts`, `test/hooks.test.ts` e `e2e/plano-editar.mjs`). **Só o uso
confirma:** que o Claude Code de verdade trabalha a partir do plano editado (o texto que ele
mostra como aprovado).

## O que vem depois

Propostas, sem ordem fechada. Cada uma vira uma fase, com o aceite dela, quando for a vez.

**Para o assistente**

- **O modo servidor (G), a próxima leva depois das Fases 79 a 86.** Um Wisp sem janela numa
  outra máquina sempre ligada (um contêiner Docker, por exemplo), onde moram a memória, a
  agenda, o batimento e o Telegram, funcionando com o computador desligado. O desktop vira uma
  janela para ele, e o que mexe no seu computador (apps, arquivos, a bancada) vira um pedido ao
  desktop, quando ele estiver ligado. O desenho está em
  [docs/MODO-SERVIDOR.md](docs/MODO-SERVIDOR.md): o que mora onde, o servidor em Node sem janela,
  o pareamento e o canal, a memória de uma máquina para a outra e as fases S1 a S5, esperando as
  decisões da §9 dele.

**Para o Windows**

- **O Claude Code dentro do WSL (G).** A conversa inteira rodando na distribuição (hoje, só o
  terminal da bancada, Fase 68): o servidor das ferramentas e os hooks precisam de um caminho
  entre o WSL e o Windows. O desenho está em [docs/WSL.md](docs/WSL.md): o Claude Code subido
  dentro, a ponte do MCP por stdio, os hooks pela interoperação, os caminhos de ida e volta e as
  fases W1 a W4, esperando as decisões da §8 dele.

**Para o código**

- ~~**Os arquivos no limite (M).**~~ Feito: os sete que encostavam nas 1.000 linhas cederam um
  pedaço cada — as abas e os cards do `chat.ts` (`chat-tabs-ipc.ts`, `chat-approvals.ts`), o modo
  terminal da `conversation.ts` (`conversation-terminal.ts`), a voz e a bandeja do `index.ts`
  (`voice-setup.ts`, `tray.ts`), os tipos do mascote e do chat do `ipc.ts` (`ipc-mascot.ts`,
  `ipc-chat.ts`), os atalhos do `Chat.tsx` (`useChatKeys.ts`), o painel vazio e os comandos do
  `Pane.tsx` (`PaneEmpty.tsx`, `announce.ts`, `slash.ts`) e o Mascote e sons do `SettingsView.tsx`
  (`MascotSection.tsx`). Todos ficaram abaixo de 900 linhas.
- ~~**O IPC conferido num lugar só (M).**~~ Feito: os 216 canais dos 35 módulos do main passam
  pelo `handle(canal, quem, esquemas, barrado, função)` e pelo `listen` do `ipc-handle.ts`, com um
  esquema zod por argumento; a função recebe os tipos certos, e um argumento fora do esquema barra
  o pedido inteiro. Só a camada do recorte de área, que liga e desliga os canais a cada recorte,
  ficou no `ipcMain` direto.
- ~~**Os testes de ponta a ponta (P).**~~ Feito: dos 266 `sleep` fixos dos roteiros, 154 viraram
  espera pelo que interessa (o texto na caixa, o arquivo no disco, o card respondido, a lista que a
  busca devolveu), com o `until` e o `answerCard` novos no `e2e/lib.mjs`; o histórico ganhou o
  `aria-busy` na lista enquanto a busca não volta. Os que ficaram são de propósito: o ritmo das
  teclas e do mouse de verdade (X11), as conferências de que nada acontece, as janelas de medida do
  consumo, os prints e os roteiros que só rodam no Windows.
- ~~**A documentação (P).**~~ Feito: o README ficou só com o começo, e o guia de 189 KB virou 14
  páginas por assunto em `docs/guia/` (instalar, conversas, bancada, Início e pentester, memória,
  Claude Code, voz e tarefas, celular e integrações, ilha e paleta, atalhos e mascote,
  configuração, privacidade, problemas e desenvolvimento), com o `docs/GUIA.md` como índice. Um
  teste confere cada link relativo e cada âncora da documentação.
- ~~**Versões (P).**~~ Feito: a 0.2.0 é a Fase 58 com a versão nova (a tag `v0.2.0`), com as fases
  18 a 58, validadas com o uso; o CHANGELOG separa a 0.2.0 do que ainda não foi lançado. Daqui em
  diante, uma versão a cada leva de fases validadas.

## Ideias avaliadas e deixadas de fora

- **Chat com outros provedores, por fora do Claude Code.** Dois cérebros com regras diferentes
  confundem. Outros modelos entram pelo próprio Claude Code, pela OpenRouter (Fase 14) ou por um
  servidor local (Fase 66), mantendo as ferramentas, os cards e os modos.
- **Integrações de negócio** (Stripe, n8n, Vercel, Resend, Cal.com e outras). São nicho. Se
  fizerem falta, servidores MCP de terceiros podem ser adicionados ao Wisp em vez de código
  próprio.
- **Monitor de vários agentes** (Codex, Gemini CLI e outros). É coisa de painel de agentes de
  código. Os passos com a contagem de linhas entraram na ilha (Fase 37), só para o Claude Code.
- **Da ilha do Coucou** (Fase 37), o que não é da ilha ou não cabe no Wisp: o gravador de
  chamadas, o « OK Coucou », o WhatsApp, os apps de celular e as integrações de negócio.
- **App de iPhone:** fora do Linux e do Windows. Aprovar pelo celular virou a Fase 18, e conversar
  pelo celular, por uma página na rede local, a Fase 54.
- **Um navegador completo na bancada** (senhas salvas, downloads, extensões). O navegador da
  bancada mostra páginas ao lado da conversa; para o dia a dia, o do sistema é melhor.
- **Um banco vetorial à parte para a memória** (Redis, Qdrant e outros). Para o volume de uma
  pessoa, o SQLite com a semelhança em JS dá conta (Fase 80), sem um serviço a mais rodando.
  Mesmo com eles numa outra máquina, a busca dependeria da rede de casa, e a memória ficaria
  dividida entre duas máquinas. A outra máquina entra melhor inteira, no modo servidor.
- **Uma sessão eterna na conversa principal.** A compactação perde detalhes e o contexto pesa;
  uma sessão por dia, com a memória e o diário, dá a mesma continuidade (Fase 82).
- **O WhatsApp como canal.** A API oficial pede uma conta comercial; as não oficiais arriscam o
  banimento do número. O Telegram (Fase 85) tem uma API aberta e gratuita.

## Princípios que ficam

Do MVP e do que o Coucou faz bem:

- Nada que muda a máquina roda sem um clique seu. Por voz dá para negar, nunca aprovar. Os modos
  Aceitar edições e Automático são esse clique, dado de uma vez, por conversa e à vista na pílula;
  pular todas as permissões não existe.
- Nenhum arquivo de configuração do usuário é alterado sem backup, diff e confirmação. O que o
  Wisp põe no sistema a pedido seu (um menu, um atalho, uma extensão) leva a marca dele e sai
  quando você desliga.
- A memória é sua: Markdown que você lê e edita, cada anotação do Wisp à vista com a origem e o
  desfazer, e segredos nunca entram nela.
- Sem telemetria. Rede só para o que você configurou. Segredos no Secret Service.
- Parado, o Wisp não gasta CPU perceptível.
- Uma etapa por vez, com um aceite que dá para conferir.
