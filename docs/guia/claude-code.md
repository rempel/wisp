# O Claude Code pelo Wisp

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

## Modos de permissão

A pílula ao lado da do modelo escolhe, para aquela conversa, o quanto o Claude faz sem perguntar
(Shift+Tab na caixa passa para o próximo, como no Claude Code):

| Modo                | O que passa sem card                                                                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pedir**           | Só o que não muda nada: ler arquivos, buscar, pesquisar na web, abrir links, notificações, música                                                                 |
| **Aceitar edições** | Também criar e editar arquivos na pasta pessoal e nos projetos, menos os ocultos (`~/.bashrc`, `.env`, `.git`)                                                    |
| **Planejar**        | O Claude só lê e pesquisa, e mostra o plano num card: **Aprovar**, **Aprovar e aceitar edições**, **Aprovar no automático** ou **Continuar planejando**           |
| **Automático**      | O classificador do Claude Code decide: o pedido roda, o que parece arriscado ele barra ou pergunta. Apps, print e as outras ferramentas do Wisp continuam pedindo |

No card do plano, **Editar o plano** (Fase 125) troca o texto por uma caixa, em Markdown: mude o
que quiser e responda. Aprovar (qualquer um dos três) manda ao Claude o plano como ficou, e ele
trabalha a partir dessa versão; **Continuar planejando** a manda para ele seguir planejando a
partir dela. **Desfazer as mudanças** volta ao plano do Claude. O card e a aba Plano da bancada
passam a mostrar a versão editada.

Nos cards, **Permitir sempre nesta conversa** vale até a conversa recomeçar. Num comando, vale para o
programa (`ls`) ou para o subcomando (`git status` não libera `git push`); comandos compostos,
perigosos (`rm`, `sudo`, `curl`…) ou que mexem em arquivos de segredos valem só exatos. Ler um arquivo
de segredos (`~/.ssh`, `~/.aws`, `.env`…) sempre pede. Os botões de um card que acabou de aparecer
ignoram cliques por meio segundo, para um clique distraído não aprovar nada.

## Contexto da conversa

Depois da primeira resposta, a pílula com um anel, abaixo da caixa, mostra quanto da janela de
contexto do modelo a conversa ocupa: verde, âmbar a partir de 60% e vermelha a partir de 85%. É
o que o Claude tem em mente agora (as mensagens, o que as ferramentas devolveram, os arquivos
lidos), contado na última chamada ao modelo. Clique nela para ver os tokens e **Compactar
agora**: o `/compact` do Claude Code troca o que veio antes por um resumo, e a conversa segue com
bem menos contexto. No campo de cima, diga o que o resumo deve manter (por exemplo, "as decisões
sobre o banco"). O painel continua mostrando a conversa inteira; um aviso marca onde ela foi
compactada. Perto do limite, o Claude Code compacta sozinho, e o aviso diz isso também.

## Diffs e arquivos no editor do VS Code

- **O diff de uma edição:** abrir o card de um Edit ou de um Write mostra as mudanças no editor do
  VS Code (o Monaco), com o realce da linguagem do arquivo, os números das linhas do arquivo e o
  que entrou e o que saiu marcados. No painel estreito, o diff fica em linha; com o painel largo
  (maximizado), o botão **Lado a lado** põe o antes e o depois um ao lado do outro, e o painel
  lembra a escolha. As prévias das mudanças nos seus arquivos de configuração (os hooks e os
  servidores MCP) também aparecem assim.
- **O arquivo no painel:** **Abrir o arquivo no painel**, num card de Read, Edit ou Write, abre o
  arquivo inteiro como ele está agora, só para ler, na linha da mudança e com as linhas que a
  edição pôs marcadas. O Ctrl+F busca nele; o Esc ou **Fechar** voltam para a conversa. Editar
  continua com o Claude ou com o seu editor. Os arquivos de segredos (as chaves do SSH, os `.env`
  e os outros que o Claude só lê com aprovação) não aparecem, nem por um link; nem arquivos
  binários ou com mais de 2 MB.
- **Leve:** o editor só carrega na primeira vez que um diff ou um arquivo aparece, e cada
  linguagem só quando um arquivo dela aparece. O painel abre como antes.

## Modo terminal e o chat como o CLI

**Mandar com o Claude trabalhando:** a caixa de texto não trava mais. Mande mais instruções com
ele no meio de uma resposta: a mensagem aparece com o selo **na fila** e entra na próxima pausa
(entre um comando e outro), sem parar o que ele está fazendo, como no Claude Code do terminal. Se
a resposta acabar antes, ela vira a mensagem seguinte. O **Parar** continua ali, ao lado.

**Subagentes e tarefas:** quando o Claude delega uma tarefa (o Agente), o card dele mostra os
passos do subagente (o que leu, o que buscou, que comando rodou), os últimos à vista e o resto ao
abrir o card. Um comando deixado rodando em segundo plano (um servidor, por exemplo) aparece acima
da caixa até acabar.

**Comandos com barra:** digite `/` na caixa para ver os comandos: `/compact` (compactar, com o
que manter escrito depois) e `/clear` (conversa nova), do Wisp, e os do Claude Code nesta conversa,
inclusive as skills e os comandos do projeto (`.claude/commands`). As setas escolhem, o Tab
completa e o Enter manda.

**Modo terminal:** o botão **Chat | Terminal**, no começo da linha das pílulas, troca a aba para
o Claude Code de verdade, num terminal dentro do painel: a interface dele inteira, com o Shift+Tab,
os comandos e a visão dele dos agentes. A conversa é a mesma (ele retoma a sessão), então dá para
ir e voltar, com a resposta parada. No terminal continuam valendo:

- o provedor e o modelo das pílulas (inclusive a OpenRouter) e o modo; trocar qualquer um deles
  recomeça o terminal na mesma conversa (com uma resposta no meio, a troca espera ela acabar);
- a pasta, o CLAUDE.md e as skills do projeto, o card de confiança e as ferramentas do desktop;
- os cards de permissão do Wisp, por cima do terminal, junto com o diálogo dele: vale o que você
  responder primeiro (no card, por voz ou nas teclas do terminal), e o card some se a resposta
  vier do terminal;
- a voz, o `wisp --ask`, os anexos e o print: o texto entra colado no terminal (os arquivos, como
  caminhos), e o que foi ditado espera você conferir e dar Enter;
- o contexto e (pela OpenRouter) o custo, nas pílulas; e a linha de status do Wisp embaixo da
  caixa do terminal (o modelo e o contexto);
- o mascote, a ilha, as notificações e o histórico: as suas mensagens, os comandos e as respostas
  do terminal ficam na conversa, e voltando ao chat elas estão lá.

No terminal, as teclas são do Claude Code (o Esc interrompe, o Ctrl+C também), menos as das abas
e da grade do Wisp: Ctrl+T, Ctrl+Tab, Ctrl+1…9, Ctrl+\\ e Alt+Shift+setas. Ctrl+Shift+C copia o
que estiver selecionado, e Ctrl+Shift+V cola. **Ctrl+Shift+F** busca no terminal (Fase 121), aqui e
nos terminais da bancada: os achados ficam marcados em todo o histórico, Enter e Shift+Enter andam
entre eles e Esc fecha. Os endereços na saída viram links: o **Ctrl+clique** abre um localhost no
navegador da bancada e o resto no navegador do sistema. A aba volta no modo terminal quando o Wisp abre de
novo, e o Claude Code sobe quando ela aparece.

## Pastas e skills

**Abrir uma pasta:** o botão de pasta, ao lado do **+** das abas, lista os seus projetos (as
pastas com `.git` em `projectRoots`) e tem **Escolher outra pasta…**. A conversa abre numa aba
nova e roda dentro da pasta, como o `claude` no terminal: o Claude Code lê o `CLAUDE.md`, o
`.claude/settings.json` e as skills do projeto (`.claude/skills`), e os caminhos são relativos a
ela. A aba mostra o nome do projeto; Ctrl+K começa outra conversa na mesma pasta; o histórico e as
abas guardam a pasta. Os cards de permissão continuam valendo, e o **Aceitar edições** libera as
edições dentro dela (menos os arquivos ocultos).

**Confiar na pasta:** um projeto pode rodar comandos sozinho pelo `.claude` dele (hooks,
`apiKeyHelper`), liberar ferramentas sem card (`permissions.allow`, o `allowed-tools` de uma
skill) ou mudar o ambiente do Claude Code (`env`). Nesses casos, antes de o Claude Code rodar na
pasta, o Wisp mostra o que ela faz num card e só segue com **Confiar nesta pasta**. A confiança
fica em `~/.local/share/wisp/pastas-confiaveis.json` e vale até esses arquivos mudarem (um
`git pull` que mexa num hook pergunta de novo). Os servidores MCP do projeto (`.mcp.json`) não
são carregados.

**Skills:** o Claude Code usa as skills sozinho, quando uma combina com o pedido (ou quando você
pede pelo nome); o card da ferramenta mostra qual foi usada. Usar uma skill não pede permissão,
porque ela só traz instruções; o que ela fizer depois (um comando, uma edição) pede, a não ser o
que ela liberar no `allowed-tools`. Em **Configurações → Skills** aparecem as pessoais
(`~/.claude/skills`) e as dos plugins; **Instalar de uma pasta…** mostra a skill (e o que ela
libera) antes de copiar para `~/.claude/skills/<nome>`, sem nunca substituir outra, e
**Remover** manda uma pessoal para a lixeira. Plugins se instalam pelo `/plugin` do Claude Code,
no terminal. Uma skill nova vale na próxima conversa (Ctrl+K). Pela OpenRouter, as skills
pessoais também valem (por um link na pasta de configuração de lá); os plugins, não.

## Subagentes

Os subagentes do Claude Code são ajudantes que ele chama sozinho para uma parte do trabalho
(revisar código, escrever testes, pesquisar), cada um com o próprio prompt, modelo e ferramentas.
Em **Configurações → Subagentes → Ver e editar os subagentes** (ou **Subagentes**, na paleta), a
tela lista os seus (`~/.claude/agents`) e os do projeto da conversa em foco (`.claude/agents` da
pasta dela) (Fase 50):

- **Novo subagente:** o nome, quando usar (a descrição que o Claude lê para escolher), o prompt, o
  modelo (ou o da conversa), as ferramentas (vazio: todas) e onde gravar.
- **Ver o que muda:** o diff do arquivo antes de gravar. Editar deixa um backup do arquivo de antes
  ao lado (`<nome>.md.backup-wisp-<data>`), e gravar só vale se o arquivo ainda estiver como na
  prévia.
- **Apagar** manda o arquivo para a lixeira.

O Claude Code passa a usar um subagente novo nas conversas novas (Ctrl+K).

## Servidores MCP

Os servidores MCP dão ao Claude ferramentas de outros programas e serviços (um banco de dados, o
Notion, um calendário...). Em **Configurações → Servidores MCP** aparecem os do seu Claude Code
(os do usuário, no `~/.claude.json`) e os dos projetos (o `.mcp.json` de cada pasta em
`projectRoots`, só para ver). Das variáveis e dos cabeçalhos, só os nomes aparecem.

- **Adicionar um servidor…** pede o nome e o comando (com os argumentos, um por linha, e as
  variáveis, `NOME=valor`) ou o endereço HTTP (com os cabeçalhos, `Nome: valor`). **Ver a
  mudança** mostra o que muda no `mcpServers` do `~/.claude.json` (com os valores secretos
  escondidos) e onde fica o backup; **Gravar** faz o backup ao lado do arquivo e grava pelo
  próprio `claude mcp`. **Tirar** mostra a mudança do mesmo jeito. Os servidores ficam no seu
  Claude Code: valem também no terminal.
- **Nas conversas do Wisp** entram só os servidores ligados aqui (os adicionados pelo Wisp já
  entram ligados), a partir da próxima conversa (Ctrl+K). Os dos projetos nunca entram, e um
  servidor seu com o nome de um do Wisp (`desktop`, `playwright`) fica de fora.
- **Cada ferramenta pede permissão pelo card**, que diz de qual servidor ela é. Depois da primeira
  conversa com um servidor, as ferramentas dele aparecem na lista, com o estado (conectado, não
  conectou, precisa de login); marcar uma a libera sem card (ela vai para o
  `extraAllowedTools`), a partir da próxima vez que o Wisp abrir. Tirar um servidor desliga ele e
  esquece as ferramentas dele que estavam liberadas.

## Levar o Wisp junto

Em **Configurações → Levar o Wisp junto**, **Exportar…** grava um arquivo com as configurações, os
prompts salvos e as tarefas agendadas e, marcando "Incluir o histórico das conversas", as conversas
e as fixadas. O arquivo é só seu (permissão 0600) e não leva nenhuma chave: a da OpenRouter e o
pareamento do celular ficam no chaveiro do sistema (na máquina nova, é guardar de novo).

**Importar…**, na outra máquina, mostra antes o que muda: cada campo (de → para), com os que mudam
o que o Wisp roda ou lê marcados (as pastas, os comandos do editor e do terminal, as ferramentas
liberadas, os servidores MCP, o navegador e as agendas), e quantos prompts, tarefas e conversas
entram. Nada é apagado: um prompt com o mesmo nome (ou uma tarefa com o mesmo id) é trocado, o resto
se junta, e uma conversa que já está aqui fica como está. Antes de gravar, o `config.json` vai para
um backup ao lado dele. Importe só um arquivo seu.

## Sessões do Claude Code no terminal

Se você também usa o `claude` direto no terminal, o Wisp pode acompanhar essas sessões:

1. No cabeçalho do painel, o botão do terminal abre a aba **Sessões**. **Ver o que muda** mostra o
   diff do `~/.claude/settings.json` (o Wisp acrescenta os hooks dele); **Instalar** grava, com um
   backup datado do arquivo anterior ao lado.
2. Rode `claude` num terminal e peça algo: a sessão aparece na aba, com o projeto, o estado
   (trabalhando, esperando você, terminou), a última mensagem e os passos, com o diff das edições.
3. Quando ela pede permissão, o terminal mostra o diálogo dele e o Wisp mostra o card, com o mascote
   âmbar: vale o que você responder primeiro. As perguntas do Claude (AskUserQuestion) também
   aparecem no Wisp.
4. **Terminal** traz a janela da sessão para a frente (KDE, ou X11); **Continuar no Wisp** abre a
   sessão no chat, e o Claude continua de onde parou (se ela ainda estiver aberta no terminal, o Wisp
   segue numa cópia); **Abrir em aba** põe a sessão numa aba, ao lado das conversas.
5. **Tirar**, no fim da aba, mostra o diff e devolve o `settings.json` ao que era.

Com o Wisp fechado, o Claude Code do terminal segue normal: os hooks saem na hora, sem esperar nada.

No Windows, os hooks chamam o próprio `wisp.exe` (sem passar por um shell), e o Wisp os ouve por
um pipe nomeado de nome sorteado a cada abertura; **Terminal** (trazer a janela para a frente)
ainda não funciona lá.

## O que o Claude faz no desktop

| Ferramenta                                | Card?              | Observação                                                                       |
| ----------------------------------------- | ------------------ | -------------------------------------------------------------------------------- |
| Abrir um link, pesquisar na web           | Não                | Só `http` e `https`                                                              |
| Listar apps e projetos, notificar         | Não                |                                                                                  |
| Lembretes ("me lembra de… em 10 minutos") | Não                | Avisam com o Wisp aberto; os que venceram com ele fechado avisam quando ele abre |
| Mostrar uma emoção ou dançar no mascote   | Não                | Só mexe no desenho dele, por uns segundos                                        |
| Música (pausar, próxima, volume)          | Não                | Players com MPRIS (no Windows, o controle de mídia dele): Spotify, Firefox…      |
| Abrir um app                              | Sim                | Só apps instalados (do menu de apps; no Windows, do menu Iniciar)                |
| Abrir um projeto no editor                | Sim                | Só pastas dentro de `projectRoots`                                               |
| Abrir um terminal numa pasta              | Sim                | O do seu desktop, ou o de `terminalCommand`                                      |
| Listar janelas, trazer uma para a frente  | Sim                | Windows, KDE e X11                                                               |
| Print da tela                             | Sim                | O painel sai da frente durante o print                                           |
| Comandos, criar e editar arquivos         | Sim (pelo modo)    | As ferramentas do próprio Claude Code                                            |
| Navegador do Claude (opcional)            | Ao abrir cada site | Liberado o site, ler e clicar nele passam; rodar código na página sempre pede    |

O **navegador do Claude** é um Chrome ou Chromium separado, com perfil próprio, que o Claude controla
pelo [Playwright MCP](https://github.com/microsoft/playwright-mcp). Ligue com
`"browserAutomation": true` no `config.json`; vale a partir da próxima conversa. Você vê a janela e
pode entrar em sites nela; os logins ficam só nesse perfil.
