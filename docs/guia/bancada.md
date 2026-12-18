# A bancada e a interface completa

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

## A bancada: navegador e terminal

A bancada (Fase 55) é uma coluna à direita das conversas, na mesma janela, com o navegador e o
terminal: para ver o que o Claude fez e rodar o projeto sem sair do Wisp, como na janela dividida
do Claude Desktop.

- **Abrir e fechar:** o botão da janela dividida no pé da barra lateral, **Ctrl+Shift+B**, ou **Bancada:
  navegador** e **Bancada: terminal** na paleta de comandos. Ao lado do mascote, a janela alarga
  para a bancada caber; solta ou maximizada, ela reparte o espaço com as conversas. A divisória se
  arrasta (duplo clique volta ao tamanho de começo). A bancada volta como estava ao abrir o Wisp.
- **Embaixo ou à direita (Fase 122):** o botão ao lado do **×** da bancada (ou **Bancada:
  embaixo** na paleta) a passa para baixo das conversas, com a largura toda; a janela não alarga,
  e a divisória de cima ajusta a altura. O mesmo botão a devolve à direita. O lado e a altura
  ficam guardados.
- **Navegador:** escreva o endereço (`localhost:5173`, ou só `5173`) ou o arquivo (HTML, PDF,
  imagem) e Enter; o `/preview` e os botões **Pré-visualizar** dos cards abrem aqui também. A
  barra tem voltar, avançar, recarregar (F5), **Mostrar ao Claude** (um print da página vai como
  anexo para a conversa em foco), abrir no navegador do sistema e fechar a página. Vazio, ele
  mostra os últimos endereços abertos. Sites da internet abrem também (`exemplo.com`); em Configurações → Conversas, **Páginas da internet no navegador da bancada** desliga isso e deixa só o que está nesta máquina.
- **Numa janela à parte (Fase 123):** o botão de janela na barra do navegador destaca a página
  numa janela só dela (para outro monitor, ou maior); as abas vão junto, e uma aba nova abre lá.
  A barra da bancada continua valendo para ela (o endereço, voltar, recarregar, Mostrar ao
  Claude), e a janela fica aberta mesmo com a bancada fechada. Fechar a janela (ou **Trazer para
  a bancada**) devolve as páginas ao lugar delas, como estavam.
- **Terminal:** o seu shell (o `$SHELL`; no Windows, o PowerShell), na pasta da conversa em foco
  (sem pasta, na sua pasta pessoal). O **+** abre outro (até 4), cada um numa abinha com o nome da
  pasta. Nos seus terminais é você quem digita: o Claude não lê nem escreve neles. **Seleção para a conversa** põe o texto marcado na caixa da conversa em
  foco, num bloco de código, para você completar e mandar. Quando a saída mostra um
  `http://localhost:porta`, aparece **Abrir … no navegador da bancada**. Fechar a bancada não
  para os terminais; fechar a abinha de um (ou o Wisp) para o que roda nele.
- **O Claude usa a bancada** (Fase 57): peça "sobe o servidor e me mostra a página" ou "abre o
  index.html e vê se tem erro no console". Ele abre a página no navegador da bancada
  (`preview_open`), olha o print, o texto e o console dela e, com a sua permissão no card, clica
  e preenche. Os comandos que você deve acompanhar (o servidor, testes demorados) rodam num
  terminal do Claude na bancada, com **Claude · pasta** na abinha, depois do card de sempre; ele
  lê a saída de lá. Os terminais que você abriu continuam só seus: o Claude não os lê.
- **Abas, a mira e a largura** (Fases 59 a 62): o navegador tem até 6 abas (o **+** abre uma
  página nova). A **mira** manda para a conversa o elemento em que você clicar na página (o
  seletor, o texto, os estilos e um recorte), para pedir "deixa esse botão maior" sem descrever
  qual. O botão do **celular** estreita a página (390 px, 768 px, o lugar todo). Um erro novo no
  console vira o aviso **N erros no console: mandar ao Claude**, que os põe na caixa.
- **Rodar no terminal** (Fase 63): os blocos de shell das respostas têm esse botão, que cola o
  comando num terminal seu da bancada sem enviar. No Windows, numa pasta do WSL, o terminal abre
  dentro da distribuição (Fase 68).
- **Rodar o projeto** (Fase 75): com a conversa numa pasta de projeto, a bancada mostra um botão
  para cada servidor dela, lido do `.claude/launch.json` ou dos scripts `dev`, `start` e `serve`
  do `package.json`. O clique mostra o comando inteiro; **Rodar** o sobe num terminal novo e, se
  a porta é conhecida, a página abre no navegador quando ela responde.
- **Mudanças** (Fase 74): a terceira aba lista os arquivos que a conversa em foco mexeu, de antes
  da primeira edição até agora, com o diff de cada um, **Abrir** e **Desfazer** (um ou todos).
- **Plano** (Fase 76): a quarta aba mostra o plano que o Claude apresentou no modo Planejar e a
  lista de passos dele, com os feitos marcados.
- **Requisições** (Fase 104): a quinta aba é o repetidor HTTP. Ela lista o que o navegador da
  bancada pediu (o método, o endereço e o status; **Só XHR e fetch** esconde o resto; as imagens,
  as fontes e os estilos nem entram), as 200 mais novas, só em memória (com os cookies e os
  tokens das páginas, que não vão para o disco). Escolha uma: o editor vem com o método, o
  endereço, os cabeçalhos (um por linha, `Nome: valor`) e o corpo; edite e **Mandar** manda pelo
  Wisp e mostra a resposta (o status, o tempo, os cabeçalhos e o corpo; um redirecionamento
  aparece, sem seguir). Mandar só vale para esta máquina (localhost) ou, com um engajamento
  ativo na tela Pentest, para um host dentro do escopo dele e dentro da validade; o resto é
  recusado, com o motivo.
- **Erro no terminal** (Fase 73): quando a saída de um terminal parece um erro, aparece **Parece
  um erro no terminal: mandar ao Claude**, que põe as últimas linhas na caixa da conversa.
- **Não é o modo terminal:** o botão **Chat | Terminal** de cada aba troca a conversa para o
  Claude Code de verdade; o terminal da bancada é um shell comum, ao lado de qualquer conversa.
- Com a paleta, um arquivo ou um Markdown abertos por cima, a página do navegador sai da frente
  e volta quando eles fecham.

## A interface completa (Fases 87 a 91)

- **Dois modos:** o botão ao lado do maximizar (ou **Alternar entre a janela completa e o painel
  compacto**, na paleta) troca o painel compacto, ao lado do mascote, por uma janela grande, e o
  Wisp lembra o modo, o lugar e o tamanho de cada um (`windowMode`).
- **A barra lateral:** no modo completo, à esquerda: **Nova conversa**, a busca (pelo título
  enquanto você digita e, com duas letras, pelo que foi dito, com o trecho), o **Início**, a
  **Wisp**, as conversas, o quadro, a memória, as sessões, o uso e a bancada; os projetos e as
  conversas recentes; embaixo, as tarefas agendadas, as configurações e o modo. O botão do topo a
  recolhe em ícones. No compacto, o primeiro ícone da faixa a abre por cima.
- **O Início:** veja "O Início como painel de controle", logo abaixo. No modo completo, é o que o
  primeiro abrir do dia mostra.
- **As configurações:** em categorias (Geral, Assistente, Aparência, Mascote e sons, Voz, Atalhos e
  sistema, Integrações, Claude Code, Fora de casa e Avançado), uma por vez, com a busca que acha em
  qualquer uma. No compacto, a categoria é um seletor no alto.
