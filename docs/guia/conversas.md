# Conversas, abas e aparência

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

## Conversas, abas e grade

- **Conversar:** o painel abre ao lado do mascote. Enquanto o Claude trabalha, o status no topo diz
  o que ele está fazendo ("lendo package.json…"), e cada ferramenta vira um card que abre para mostrar
  a entrada e a saída. As edições de arquivo mostram `+N −M` e o diff.
- **Parar:** o botão de parar (ou Esc, no modo terminal) interrompe na hora; a próxima mensagem
  continua a mesma conversa.
- **Editar a última mensagem:** com o Claude parado, passe o mouse na sua última mensagem e clique
  em **Editar** (ou aperte ↑ na caixa vazia). Mande a versão nova: a mensagem velha e a resposta
  dela saem da conversa e do contexto do Claude, que responde de novo. Por baixo, o Wisp volta a
  sessão do Claude Code até a resposta anterior, numa cópia (a sessão original continua inteira).
  Os arquivos que a resposta velha mudou continuam como ficaram.
- **Voltar a um ponto e ramificar** (Fase 46): com o Claude parado, passe o mouse numa mensagem sua
  qualquer. **Voltar aqui** tira ela e o que veio depois (da conversa e do contexto do Claude) e
  devolve o texto dela para a caixa. Antes, um card mostra os arquivos que as respostas dali em
  diante mudaram, com +N −M, e **Voltar também os arquivos** os deixa como eram antes daquela
  mensagem (das respostas desde que o Wisp abriu: as cópias de antes ficam por 30 respostas).
  **Ramificar** abre uma aba nova com a conversa até a resposta daquela mensagem, para tentar outro
  caminho; a original continua como estava.
- **Mostrar uma janela** (Fase 48): arraste o mascote com o **Ctrl** apertado e solte em cima de
  uma janela: o print dela vai como anexo para a conversa em foco, com "Na imagem, a janela
  "título" (programa)." na caixa, sem mandar, e o mascote volta para onde estava (sem o Ctrl, ele
  só muda de lugar). **Ctrl+Alt+J** (`windowShortcut`) e **Mostrar a janela da frente**, no menu do
  mascote, fazem o mesmo com a janela em foco. O print é o da própria janela, então o mascote em
  cima dela não aparece. No X11 e no Windows; no Wayland, o sistema não deixa um app ver as
  janelas dos outros (use o **Print da tela** ou o **Recortar**).
- **Pré-visualização** (Fase 47): no **+** da caixa, **Pré-visualizar**, ou `/preview` com o
  arquivo ou o endereço: `/preview index.html` (relativo à pasta da conversa), `/preview
~/site/relatorio.pdf`, `/preview localhost:5173` ou só `/preview 5173`. HTML, PDF e imagens abrem
  no navegador da [bancada](bancada.md#a-bancada-navegador-e-terminal), ao lado da conversa; um Markdown abre
  no próprio painel. O card de uma edição de HTML (ou de Markdown, PDF, imagem) tem
  **Pré-visualizar**, e o de um comando que subiu um servidor ("Local: http://localhost:5173") tem
  **Abrir … na pré-visualização**. Um arquivo recarrega sozinho quando a pasta dele muda. Sites
  da internet abrem também (Fase 58, `previewWeb`; desligada nas configurações, só arquivos e
  endereços desta máquina, e a página não sai do servidor em que abriu). A página é isolada do
  Wisp: sem os cookies do painel, sem
  permissões (câmera, microfone, notificações) e sem baixar arquivos.
- **Pergunta lateral** (Fase 46): no **+** da caixa, **Pergunta lateral**, ou `/btw sua pergunta`.
  Uma caixinha acima da caixa de texto responde com o contexto da conversa, sem ferramentas, sem
  entrar no histórico e sem parar o Claude, mesmo com ele trabalhando.
- **Buscar:** Ctrl+F busca na conversa da aba, com os trechos marcados; Enter e Shift+Enter andam
  entre eles, Esc fecha.
- **Rascunho:** o que ficou escrito na caixa de texto de cada aba volta quando você fecha e abre o
  Wisp.
- **Nova conversa:** Ctrl+K recomeça a conversa da aba (a de antes fica no histórico).
- **Histórico:** o botão do relógio, no cabeçalho, lista as conversas por dia. Abrir uma traz as
  mensagens de volta, e o Claude continua de onde parou. No topo, o resumo da semana. O alfinete
  de cada conversa a fixa no topo, e a seta a exporta em Markdown.
- **Buscar no histórico:** a busca acha o que foi dito, não só o título: as suas mensagens e as
  respostas do Claude, sem diferenciar maiúsculas nem acentos ("acao" acha "ação"); com mais de uma
  palavra, a conversa precisa ter todas. Cada resultado mostra o trecho, e abrir leva à mensagem
  dele, com a busca na conversa (Ctrl+F) marcando a palavra. Os filtros escolhem o período (hoje,
  esta semana ou antes) e a pasta das conversas.
- **Exportar:** Ctrl+Shift+E (ou a seta no histórico) salva a conversa em Markdown, onde você
  escolher: as mensagens, as respostas, cada ferramenta numa linha e os pedidos de permissão com o
  que foi respondido.
- **Modelo:** a pílula abaixo da caixa de texto troca o modelo (Haiku, Sonnet, Opus, Fable ou o
  padrão do seu Claude Code) no meio da conversa, sem perder o contexto.
- **Uso do plano:** depois da primeira resposta, uma pílula no cabeçalho mostra quanto da sua
  assinatura já foi usado (a janela de 5 horas e a da semana).
- **Painel de uso** (Fase 49): pela paleta (**Painel de uso**) ou pelo cartão da pílula do plano,
  os tokens (entrada, saída e cache) e o custo estimado dos últimos 7, 30 ou 90 dias: os totais, um
  gráfico por dia e as tabelas por projeto e por modelo, com **Exportar CSV**. Os números vêm dos
  `.jsonl` que o próprio Claude Code grava em `~/.claude/projects` (inclusive o das conversas do
  terminal e dos subagentes), lidos na sua máquina, sem rede. O custo é o que essas respostas
  custariam pela API da Anthropic, pelos preços de novembro de 2026; numa assinatura, você não paga
  por token. Um modelo sem preço na tabela (um da OpenRouter) entra só nos tokens.
- **Anexos:** o **+** à esquerda da caixa tem **Anexar arquivos** e **Print da tela**; dá também para
  arrastar arquivos para o painel, colar uma imagem com Ctrl+V ou soltar um arquivo em cima do
  mascote. Imagens, PDFs e textos são lidos pelo Claude. Até 20 arquivos por mensagem, de até 50 MB.
- **O que você copiou:** ao abrir o painel com algo novo copiado (um texto, um link, uma imagem), um
  chip oferece usar o que foi copiado, sem mostrar o conteúdo. Senhas do KeePassXC não aparecem.
- **Abas:** Ctrl+T abre outra conversa; cada uma tem o seu Claude Code, e o pontinho da aba mostra se
  ela está trabalhando, esperando você ou com resposta nova. Ctrl+Tab e Ctrl+1…9 trocam; Ctrl+W fecha.
  Uma aba parada há 20 minutos dorme: o Claude Code dela sai, e a próxima mensagem o acorda na
  mesma conversa, com alguns segundos a mais (**Configurações → Conversas**).
- **Para todas as conversas da grade** (Fase 52): `/todas sua mensagem` manda a mesma mensagem a
  cada conversa à vista, para comparar modelos (ou pastas) lado a lado.
- **Conversas longas:** só o fim fica na página; **Mostrar anteriores**, no topo, traz o resto aos
  poucos (o Ctrl+F busca na conversa inteira). O histórico mostra 50 conversas por vez.

## Aparência e acessibilidade

Em **Configurações → Aparência e acessibilidade**:

- **Idioma:** o do sistema (padrão: português se o sistema estiver em português, inglês nos
  outros), português ou inglês. Vale para a interface, o mascote, a bandeja, as notificações e as
  respostas do Claude (o Wisp pede a ele que responda no idioma escolhido). A troca vale ao abrir o
  Wisp de novo: o botão **Abrir o Wisp de novo agora** faz isso, e as abas e as conversas voltam.
  Os comandos de voz rápidos e as gravações do modo demonstração ficam em português.
- **Tema:** o do sistema (padrão), claro ou escuro, para o painel e os menus. O terminal do modo
  terminal fica sempre escuro (o tema do Claude Code pensa num fundo escuro).
- **Alto contraste:** cores mais fortes, bordas e textos secundários na cor do texto, e um anel de
  foco grosso. Liga sozinho quando o sistema pede mais contraste (se o desktop repassa o pedido
  ao Chromium; senão, ligue aqui).
- **Reduzir animações:** o mascote, a ilha e o painel quase param de se mexer. Liga sozinho quando o
  sistema pede menos movimento.
- **Tamanho do painel:** de 70% a 200%, também com Ctrl+mais, Ctrl+menos e Ctrl+0. Fica guardado.

Para o leitor de tela (o Orca, por exemplo): os botões, as pílulas e os cards têm nome; cada pedido
de permissão é anunciado ("O Claude pede: Rodar um comando no terminal. Alt+P vai para o card."),
sem tirar o foco da caixa de texto; **Alt+P** leva o foco ao primeiro botão do card; e a resposta
pronta é anunciada pelo começo dela. Dá para conversar e aprovar só com o teclado: escreva, Enter,
Alt+P, Enter (ou Tab até o botão que quiser).

## Grade e janela

**Grade:** Ctrl+\\ (ou o botão ao lado do **+** das abas) divide o painel em foco ao lado, e
Ctrl+Shift+\\, embaixo. Arraste uma aba da barra para um painel: numa borda (esquerda, direita, em
cima, embaixo), ele se divide ali; no meio, o painel passa a mostrar a aba (e, se ela já estava em
outro painel, os dois trocam). Uma sombra mostra onde a aba vai cair. Arraste as divisórias para
ajustar os tamanhos (duplo clique numa divisória iguala), e use Alt+Shift+setas para ir ao painel
vizinho. São até 8 painéis; o **x** no topo de um painel o tira da grade, e a aba continua aberta.
A grade, as proporções e a aba de cada painel voltam quando o Wisp abre de novo.

**Janela:** o painel não usa a moldura do sistema (para ter o visual dele), então o maximizar fica
no cabeçalho, ao lado do **x**: maximizar e restaurar. Ao lado do mascote, a janela alarga
conforme os painéis lado a lado. Se você a mover, redimensionar ou maximizar, ela passa a reabrir
onde ficou, e aparece o botão **Voltar para perto do mascote**. Solta ou maximizada, dividir
reparte o espaço que ela tem.

**Caixa de texto:** o **+** à esquerda da caixa tem **Anexar arquivos** e **Print da tela**
(arrastar arquivos e colar imagens continuam valendo). A linha das pílulas (provedor, modelo,
modo) rola de lado quando o painel fica estreito.
