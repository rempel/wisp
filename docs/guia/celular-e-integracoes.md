# Notificações, celular e integrações

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

## Notificações e cards

- **O que o comando faz:** o card do Bash diz, em uma linha, o que um comando conhecido faz ("Apaga
  arquivos, sem passar pela lixeira", "Envia os commits para o servidor"), pela tabela do próprio
  Wisp, ao lado da descrição que o Claude deu. Comandos desconhecidos ficam sem a linha.
- **Responder pela notificação:** quando um card espera e você não está olhando o painel (escondido,
  ou aberto sem o foco, como ele aparece com um pedido), o card também vira uma notificação do
  sistema com **Permitir** e **Negar** (o plano: **Aprovar** e **Continuar planejando**). As regras
  são as do celular: uma vez só, nada de "sempre"; um comando com arquivos de segredos só pode ser
  negado; as perguntas só abrem o painel. Olhar o painel tira as notificações. Desliga em
  **Configurações → Atalhos e sistema → Responder pela notificação**.
- **Enquanto você estava fora:** ao desbloquear a tela, uma notificação resume o que aconteceu:
  as respostas que ficaram prontas e as que deram erro (pelos títulos das abas), os pedidos que o
  celular deixou expirar e os que ainda esperam você.
- **Não perturbe:** com o "não perturbe" do desktop ligado (o do KDE Plasma ou o do GNOME), o Wisp
  não manda notificações nem toca sons; os cards esperam no painel e, com a aprovação pelo celular
  ligada, vão para o celular como sempre. O Wisp fica sabendo na hora em que você liga ou desliga
  (sem ficar conferindo), e o menu da bandeja mostra quando ele está quieto. Dá para desligar em
  **Configurações → Atalhos e sistema → Ficar quieto no "não perturbe"**.
- **Horas de silêncio** (Fase 52, `quietHours`): no mesmo lugar, um horário de todo dia (por
  exemplo, das 22:00 às 08:00) em que o Wisp fica quieto do mesmo jeito.

## Aprovar pelo celular

Longe do computador, o card que espera por você pode ir para o celular, com **Permitir** e
**Negar**. O canal é o [ntfy](https://ntfy.sh): o app dele no celular (Play Store, F-Droid ou App
Store) e o servidor público (`https://ntfy.sh`) ou um seu.

1. Em **Configurações → Celular**, confira o servidor (e, num servidor seu com login, a ficha de
   acesso) e clique em **Parear um celular**. O Wisp sorteia dois tópicos, um para os pedidos e
   outro para as respostas, e os guarda no chaveiro do sistema.
2. Leia o QR code com o celular (ele abre o app do ntfy no tópico dos pedidos) e assine.
3. Clique em **Mandar o teste** e toque em **Confirmar** na notificação. Só aí a função liga.

Daí em diante, um card vai para o celular quando a tela está bloqueada, ou quando ele espera há
mais tempo do que o **Mandar depois de** (60 segundos, por padrão; `0` manda só com a tela
bloqueada). As regras:

- **Um pedido por vez.** Com vários cards esperando, o próximo vai quando o anterior acaba.
- **Expira em 2 minutos:** sem resposta, o card fica negado, e o Claude fica sabendo por quê.
- **Só Permitir uma vez ou Negar:** nada de "sempre" nem de trocar o modo pelo celular. O plano
  vem com **Aprovar** (segue no modo de agora) e **Continuar planejando**. Perguntas e a confiança
  numa pasta esperam você no computador, e um comando que mexe com arquivos de segredos (`~/.ssh`,
  `.env`…) só pode ser negado pelo celular.
- **Nada da conversa no canal:** vai só o resumo do pedido (o comando, o nome do arquivo, o site),
  cortado em 160 caracteres.
- **Cada botão vale uma vez, só para aquele card:** o corpo dele é uma ficha sorteada para o
  pedido. Uma ficha velha, ou de outro card, não libera nada.
- O card continua no painel: dá para responder no computador também, e o celular recebe um aviso
  de como acabou.

Quem conhece os tópicos pode ler e responder os pedidos, então eles são o segredo: ficam no
chaveiro, não aparecem no `config.json` nem no registro, e **Desparear** os apaga. No servidor
público, os pedidos passam pelo ntfy.sh; para não passarem por terceiros, use um servidor seu
(com login, a ficha de acesso também fica no chaveiro). Por enquanto, valem as conversas do
painel; os pedidos das sessões do terminal (aba Sessões) esperam o computador.

## Conversar pelo celular, na rede local

Além de aprovar (acima), dá para conversar pelo celular na rede da sua casa (Fase 54). Em
**Configurações → Celular**, ligue **Conversar pelo celular, na rede local** (`phoneChat`,
desligado por padrão) e aponte a câmera do celular para o QR: a página abre no navegador dele com
a conversa em foco no computador. Uma mensagem de lá aparece no painel como se fosse escrita nele.

- **Acompanha o computador:** a página mostra a conversa da aba em foco no PC. Continue no PC,
  troque de aba ou abra uma nova: o celular vai junto. Escolher outra conversa no menu (☰) desliga
  o acompanhar; a chave **Acompanhar a conversa do computador**, no mesmo menu, religa.
- **A conversa inteira:** as respostas em Markdown (títulos, listas, código, links), cada
  ferramenta com o que faz (o comando, o arquivo), se deu certo e o resultado (toque para abrir),
  os pedidos que esperam você no computador, os avisos e a linha do que o Claude está fazendo
  agora. Lendo mais para cima, a página não pula: o botão **Novas mensagens ↓** avisa do que chegou.
- **O que o painel faz, pelo celular:** mandar (com fotos da câmera ou da galeria, PDFs e
  arquivos de texto), **Parar**, **Editar** a última mensagem, os comandos `/compact` e `/clear`
  e os prompts salvos. Nas pílulas de baixo (ou no **⋯**): o **modelo**, o **modo** (Pedir,
  Aceitar edições, Planejar, Automático), o provedor (assinatura ou OpenRouter), compactar,
  recomeçar e fechar a aba. No menu (☰): **Nova conversa** (sem pasta ou numa pasta de projeto) e
  o **Histórico**, com a busca, para reabrir uma conversa guardada.
- **Os cards e as perguntas:** os pedidos de permissão aparecem no celular com o que está em jogo
  (o comando, o trecho editado) e os mesmos botões do PC: **Permitir**, **Negar**, **Permitir
  sempre nesta conversa**; o plano vem inteiro, com **Aprovar e aceitar edições**, **Aprovar**,
  **Aprovar no automático** e **Continuar planejando**; as perguntas do Claude, com as opções.
  Respondeu num, o card sai do outro.
- **Como um app:** dá para pôr na tela inicial (a página tem ícone e nome). A resposta aparece
  enquanto é escrita.
- **O mesmo endereço:** a porta é sorteada na primeira vez e guardada; o endereço que o celular
  guardou continua valendo depois de reiniciar o Wisp (se ela estiver ocupada, outra é sorteada, e
  é preciso parear de novo).

- **Só na rede local:** a página responde só a endereços da rede local (e pelo endereço do QR),
  numa porta própria. Nada vai para a internet, e nada passa por um servidor de fora.
- **Sem criptografia:** é HTTP na sua rede. Ligue só numa rede sua (não no Wi-Fi do café).
- **O pareamento:** o QR leva um código que vale uma vez, por 10 minutos; o celular o troca por
  uma chave só dele. **Esquecer os celulares** apaga as chaves (o Wisp guarda só o hash delas).
- **Um celular pareado faz o que o painel faz**, aprovar os pedidos inclusive. Por isso, ligue só
  numa rede sua e esqueça um celular que você não usa mais. O que fica no computador: as conversas
  no modo terminal (o celular as lê e pode voltá-las para o chat) e o resto das configurações.

## GitHub, agenda e resumo da semana

Em **Configurações → Integrações**:

- **Alertas do GitHub:** pelo `gh` já logado (o Wisp não guarda token nenhum). A cada 3 minutos, ele
  confere os seus PRs abertos e os que pedem a sua revisão e avisa o que mudou: CI que falhou ou
  passou, aprovação, pedido de mudanças, comentário, pedido de revisão. O clique na notificação abre o
  PR; num CI vermelho ou num pedido de mudanças (Fase 41), ele abre uma aba nova com o pedido de
  investigar já na caixa (o PR, o link e como ler o log pelo `gh`), para você revisar e mandar. Pergunte "como estão meus PRs?".
  Num pedido de revisão (Fase 52), o clique abre a aba com o pedido de revisar o PR pelo `gh pr
diff` e pelos comentários, sem baixar nada nem comentar no PR.
- **Corrigir o CI vermelho numa cópia** (Fase 107, desligado por padrão): com ele, o clique no
  aviso de um CI quebrado num PR de um repositório que está nas suas pastas de projetos (pelo
  `origin`) põe um cartão "CI vermelho: …" no quadro e já o começa: uma conversa numa cópia do Git,
  no modo Pedir, que traz o ramo do PR com outro nome (`gh pr checkout --branch wisp-ci-N`), lê o
  log do que falhou, corrige, roda os testes e faz o commit, sem push (no fim, ela diz o comando
  para mandar). Um segundo clique no mesmo PR com o cartão ainda aberto abre o quadro. Um PR que
  saiu de uma cópia com a aba aberta segue pela conversa dela, como antes; um repositório fora das
  pastas de projetos, ou o GitLab, abre a aba com o pedido de investigar.
- **Revisar a segurança antes do push** (Fase 107, desligado por padrão): quando o Claude pede para
  rodar um `git push`, a conversa diz "Revisando…" e o card espera uma revisão dos commits que vão
  subir (os que nenhum remoto tem): os padrões de segredo (chaves da AWS, do GitHub, do Google, do
  Stripe, da Anthropic, chaves privadas, senhas no código, um `.env`) nas linhas acrescentadas, e
  uma leitura do Claude (Haiku, sem ferramentas, até 90 s) atrás de segredos, injeção e falhas de
  autenticação. O que for achado vem no card, com o arquivo e a linha, e o "Permitir sempre" não
  vale para esse push; sem nada, a conversa diz e o card vem como sempre. A revisão não decide: o
  card continua sendo o seu clique. No modo Automático, o push só passa por ela quando o Claude Code
  pede o card.
- **Avisos do GitLab** (Fase 52, `gitlab`): o pipeline dos seus merge requests abertos, pelo
  `glab` já logado, a cada 3 minutos: falhou, ou passou depois de rodar. O clique num pipeline
  vermelho abre a aba com o pedido de investigar pelo `glab`.
- **Agenda:** as agendas do GNOME (as ligadas no app Agenda, inclusive Google, Microsoft e Nextcloud
  pelas Contas Online), arquivos `.ics` ou pastas do vdirsyncer e, desde a Fase 40, o endereço
  iCal de uma agenda do Google, do Outlook ou do iCloud (é assim que a agenda chega no Windows). O
  painel vazio mostra o próximo compromisso, e o Wisp avisa alguns minutos antes. Pergunte "o que
  eu tenho amanhã?".
  - **Pelo endereço:** em **Configurações → Integrações → Agenda**, cole o endereço secreto em
    formato iCal (no Google: Configurações da agenda → Integrar agenda; no Outlook: Agenda →
    Compartilhado → Publicar, o link ICS). O Wisp confere que ele traz uma agenda e o guarda no
    chaveiro do sistema; o `config.json` fica só com o nome. Ele baixa cada agenda de 15 em 15
    minutos no máximo, só por https.
- **Resumo da semana:** só contagens (conversas, tempo do Claude, linhas editadas, aprovações), no
  topo do histórico e numa notificação na segunda. Pergunte "como foi minha semana?". **Salvar
  como imagem** (Fase 52) grava um PNG de 1080 × 1350 para compartilhar, só com as contagens (sem
  projetos nem apps).
- **Aviso do uso do plano** (Fase 41, `usageAlerts`, ligado por padrão): uma notificação ao passar
  de 80% e de 95% da janela de 5 horas ou da semana, com a hora em que ela reinicia e a sugestão de
  um modelo que gasta menos. Uma vez por janela (fica guardado em `aviso-do-plano.json`).
