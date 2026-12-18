> Este é o guia completo, em português. O resumo, em inglês, está no [README](../README.md).

<div align="center">

<img src="img/mascote.png" width="140" alt="O Wisp: um fogo-fátuo azul dizendo oi" />

# Wisp

**Uma luzinha no seu desktop.** _A little light on your desktop._

O Claude Code fora do terminal: um mascote que flutua na tela, conversa com você<br />
e age no seu computador, sempre pedindo licença antes.

[![CI](https://github.com/rempel/wisp/actions/workflows/ci.yml/badge.svg)](https://github.com/rempel/wisp/actions/workflows/ci.yml)
![Licença: GPL-3.0-or-later](https://img.shields.io/badge/licen%C3%A7a-GPL--3.0--or--later-2ed3ee)
![Linux e Windows](https://img.shields.io/badge/roda%20em-Linux%20%C2%B7%20Windows-2ed3ee)
![Português e inglês](https://img.shields.io/badge/idiomas-pt--BR%20%C2%B7%20en-2ed3ee)

[Instalar](guia/instalar.md#instalar-pacotes-prontos) ·
[Primeiros passos](guia/instalar.md#primeiros-passos) ·
[Guia de uso](#o-guia-por-assunto) ·
[Atalhos](guia/atalhos-e-mascote.md#atalhos) ·
[Privacidade](guia/privacidade.md#privacidade-e-segurança) ·
[Roadmap](../ROADMAP.md)

<img src="img/bancada-navegador.png" width="860" alt="O painel do Wisp: a conversa à esquerda, com o card de uma edição, e a bancada à direita, com o navegador mostrando a página do projeto" />

<sub>A conversa e, ao lado, a bancada com o navegador embutido mostrando o projeto.</sub>

</div>

O Wisp é um assistente de mesa para Linux (e Windows): um fogo-fátuo que flutua na tela, conversa
com você e faz coisas no seu computador. Quem pensa e age por trás dele é o
[Claude Code](https://docs.claude.com/en/docs/claude-code), da Anthropic, o mesmo que você usa no
terminal, com a sua assinatura. O Wisp é o corpo: o mascote, o painel de conversa, os cards de
permissão, a voz e a ligação com o desktop.

> O Wisp é um projeto independente, feito pela comunidade. Ele não é um produto da Anthropic nem
> é mantido por ela.

## Em um minuto

|                                  |                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Sempre à mão**                 | Um clique no mascote, **Ctrl+Alt+W** ou a voz abrem a conversa, de qualquer lugar.                                       |
| **O Claude Code de verdade**     | O Wisp roda o seu `claude`: as ferramentas, as skills, os plugins, o `CLAUDE.md` e as sessões são os mesmos do terminal. |
| **Nada muda sem um clique seu**  | Cada comando, edição ou app vira um card com **Permitir** e **Negar**. Pular as permissões não existe.                   |
| **Navegador e terminal ao lado** | A bancada mostra a página do projeto e roda o servidor na mesma janela, e o Claude usa os dois quando você pede.         |
| **Um assistente de desktop**     | Abre apps e projetos, tira print, controla a música, marca lembretes, olha a agenda e os seus PRs.                       |
| **Seu, e só seu**                | Sem telemetria, voz transcrita na sua máquina, segredos no chaveiro do sistema.                                          |

## Um passeio

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="img/permissao.png" alt="Um card de permissão para editar um arquivo, com o diff e os botões Permitir e Negar" />
      <p align="center"><b>Você decide.</b> O card mostra o que vai mudar, com o diff, antes de qualquer coisa acontecer.</p>
    </td>
    <td width="50%" valign="top">
      <img src="img/paleta.png" alt="A paleta de comandos aberta sobre a conversa, com as ações e os atalhos" />
      <p align="center"><b>Tudo a um atalho.</b> A paleta (Ctrl+P) acha ações, conversas, modos e prompts salvos.</p>
    </td>
  </tr>
</table>

<p align="center">
  <img src="img/bancada-terminal.png" width="860" alt="A bancada com o terminal: um shell na pasta do projeto, com o atalho para abrir o localhost no navegador embutido" />
  <br />
  <sub><b>O terminal na bancada.</b> O seu shell, na pasta da conversa; um <code>localhost</code> na saída vira um atalho para o navegador ao lado.</sub>
</p>

<p align="center">
  <img src="img/grade-claro.png" width="860" alt="Duas conversas lado a lado, no tema claro" />
  <br />
  <sub><b>Várias conversas, lado a lado.</b> Até 8 numa grade, no tema claro, escuro ou de alto contraste.</sub>
</p>

<sub>Os prints são do modo demonstração (o selo <b>Demo</b> no cabeçalho): as respostas são gravadas,
para conhecer o Wisp sem o Claude Code instalado.</sub>

## Comece por aqui

1. **Instale** o pacote do seu sistema: [.deb](guia/instalar.md#deb-ubuntu-debian-e-derivados),
   [AppImage](guia/instalar.md#appimage-qualquer-distribuição), [Flatpak](guia/instalar.md#flatpak) ou o instalador do
   [Windows](guia/instalar.md#windows).
2. **Tenha o Claude Code** instalado e logado (`claude` no terminal). Sem ele, o Wisp abre no modo
   demonstração.
3. **Abra o Wisp** e siga os [primeiros passos](guia/instalar.md#primeiros-passos): ele confere o que falta, um
   item por vez.

Quer compilar? Veja [Compilar a partir do código](guia/instalar.md#compilar-a-partir-do-código).

**Neste README:**
[A ideia](#a-ideia) ·
[O que ele faz](#o-que-ele-faz) ·
[Situação do projeto](#situação-do-projeto) ·
[Requisitos](guia/instalar.md#requisitos) ·
[Instalar](guia/instalar.md#instalar-pacotes-prontos) ·
[Compilar do código](guia/instalar.md#compilar-a-partir-do-código) ·
[Primeiros passos](guia/instalar.md#primeiros-passos) ·
[Guia de uso](#o-guia-por-assunto) ·
[Atalhos](guia/atalhos-e-mascote.md#atalhos) ·
[Configuração](guia/configuracao.md#configuração) ·
[Privacidade e segurança](guia/privacidade.md#privacidade-e-segurança) ·
[Problemas comuns](guia/problemas.md#problemas-comuns) ·
[Desenvolvimento](guia/desenvolvimento.md#desenvolvimento) ·
[Como funciona](guia/desenvolvimento.md#como-funciona) ·
[Licença](#licença)

## A ideia

O Claude Code é um agente que lê, pesquisa, edita arquivos e roda comandos, mas ele mora num
terminal: é preciso abrir um, ir até a pasta, digitar e ficar de olho nas perguntas que ele faz. O
Wisp traz esse mesmo agente para a área de trabalho, como uma presença simpática e sempre à mão:

- **Sempre perto.** Um clique no mascote, um atalho global ou a voz abrem a conversa, de qualquer
  lugar. O mascote mostra o que está acontecendo (pensando, falando, esperando você, deu certo, deu
  errado) sem você precisar olhar o painel.
- **O Claude Code de verdade, não uma imitação.** O Wisp não fala com a API por conta própria: ele
  roda o próprio `claude`, com as ferramentas, os modos de permissão, as skills, os plugins, o
  `CLAUDE.md` dos projetos e as sessões dele. Tudo o que você configura no Claude Code vale no Wisp,
  e uma conversa pode ir e voltar entre o chat do Wisp e o Claude Code num terminal.
- **Um assistente de desktop, além de programador.** Pelo Wisp, o Claude também abre apps e links,
  abre projetos no seu editor, tira print da tela, controla a música, marca lembretes, olha a sua
  agenda e os seus PRs, traz janelas para a frente e, se você quiser, usa um navegador próprio.
- **Nada muda a sua máquina sem um clique seu.** Toda ação que mexe em algo (um comando, uma
  edição, abrir um app) vira um card com o que vai acontecer e os botões **Permitir** e **Negar**.
  Por voz dá para negar, nunca para aprovar. Os modos que liberam mais (**Aceitar edições**,
  **Automático**) são uma escolha sua, por conversa, à vista numa pílula; pular todas as permissões
  não existe no Wisp.
- **Seu, e só seu.** Sem telemetria. A voz é transcrita na sua máquina. Os segredos ficam no
  chaveiro do sistema. Nenhum arquivo de configuração seu muda sem você ver o diff e ter um backup.
  Parado, o Wisp não gasta CPU perceptível.

Em resumo:

```text
  você ── clique, teclado, voz ──▶  Wisp: o mascote, o painel, os cards, a voz
                                       │  (um processo do Claude Code por conversa: no chat,
                                       │   por stream-json; no modo terminal, num pseudo-terminal)
                                       ▼
                                  Claude Code ──▶ a sua assinatura do Claude
                                       │          (ou a OpenRouter, experimental)
                                       │  ferramentas do desktop, por MCP em 127.0.0.1
                                       ▼
                     abrir apps, links, projetos, print, música, lembretes, janelas…
                     (o que muda alguma coisa passa antes pelo card de permissão)
```

## O que ele faz

| Para                             | O Wisp tem                                                                                                                                          |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Conversar**                    | Abas e grade de conversas, o modo terminal (o Claude Code de verdade na aba), anexos, print e recorte da tela, histórico com busca, prompts salvos. |
| **Ver e rodar o projeto**        | A [bancada](guia/bancada.md#a-bancada-navegador-e-terminal): navegador e terminal embutidos, que você e o Claude usam.                              |
| **Revisar o que mudou**          | O diff no editor do VS Code (Monaco), o card do fim da resposta com o desfazer, voltar a um ponto e ramificar a conversa.                           |
| **Trabalhar em paralelo**        | Conversas em cópias do Git (worktrees) e um quadro de tarefas, cada cartão na sua cópia.                                                            |
| **Agir no desktop**              | Apps, links, projetos no editor, janelas, notificações, lembretes, música e print da tela.                                                          |
| **Falar**                        | Segure um atalho e fale; a transcrição roda na sua máquina (whisper.cpp) e o Wisp pode responder falando (Piper). Ditar em qualquer programa.       |
| **Acompanhar de longe**          | As sessões do Claude Code do terminal, aprovar pelo celular (ntfy) e conversar pelo celular na rede local.                                          |
| **Ficar por dentro**             | CI e revisões dos seus PRs, a agenda, o uso do plano e um resumo da semana.                                                                         |
| **Um mascote com personalidade** | 31 emoções, 12 danças, três avatares (o fogo-fátuo, a geleca e o fantasminha) ou a ilha no topo da tela.                                            |

<details>
<summary><b>Tudo o que ele faz, em detalhe</b></summary>

**Conversar com o Claude Code**

- Um painel de chat ao lado do mascote, com várias conversas em abas e até 8 à vista numa grade,
  como no Konsole ou no VS Code.
- O **modo terminal**: com um botão, a aba mostra o Claude Code de verdade, num terminal dentro do
  painel, na mesma conversa, com tudo o que o Wisp faz (os cards, a voz, o provedor, o modelo).
- A **bancada**: o navegador (o preview do que o Claude fez) e o seu terminal ao lado da
  conversa, na mesma janela, como a janela dividida do Claude Desktop.
- Mandar mais instruções com o Claude trabalhando: a mensagem entra na próxima pausa, sem parar a
  resposta. Os passos dos subagentes aparecem no card do Agente, e os comandos com barra (`/`)
  trazem as skills e os comandos do Claude Code.
- Anexos (arrastar, colar uma imagem, o **+**, soltar um arquivo no mascote), print da tela,
  **recortar uma área** (Fase 41: pelo **+** ou de qualquer lugar com **Ctrl+Alt+R**, arrastando um
  retângulo; o recorte vai para a conversa em foco), o
  "usar o que você copiou", o histórico das conversas, a troca de modelo, a pílula do contexto com o
  **Compactar agora** e o uso do seu plano.
- **Numa cópia do Git** (Fase 43): no menu das pastas, **Numa cópia (worktree do Git)** abre o
  projeto numa worktree, num ramo só da conversa (`wisp/…`), para duas tarefas no mesmo
  repositório não pisarem uma na outra. A barra da cópia mostra o que mudou nela; **Juntar na
  pasta original** leva as mudanças para lá (sem commit) e **Descartar** tira a cópia e o ramo.
  As cópias ficam em `copias/`, nos dados do Wisp; uma sem mudança e sem aba sai quando o Wisp
  abre, e uma com mudança aparece no menu das pastas para reabrir.
- **Quadro de tarefas** (Fase 51): o botão do quadro, no cabeçalho (ou **Quadro de tarefas**, na
  paleta), mostra cartões em **A fazer**, **Rodando**, **Revisar** e **Feito**. Um cartão é um
  título, um pedido e um projeto (das suas pastas de projetos). **Começar** abre uma conversa numa
  cópia do Git do projeto (como o **Numa cópia** do menu das pastas) e manda o pedido; no fim da
  resposta, o cartão vai sozinho para **Revisar**, onde **Abrir** mostra a conversa, **Juntar**
  leva as mudanças para a pasta original (sem commit) e o cartão para **Feito**, e **Descartar**
  tira a cópia e o cartão volta para **A fazer**. Vários cartões no mesmo projeto rodam ao mesmo
  tempo, cada um na sua cópia. Numa pasta sem Git, o cartão roda na própria pasta (e diz). Os
  cartões ficam em `quadro.json`, nos dados do Wisp.
- **Vigia das dependências** (Fase 106): em **Configurações → Geral → Vigia das dependências**,
  ligue e escolha a hora. Uma vez por dia (ou no **Rodar agora**), o Wisp roda o osv-scanner nas
  suas pastas de projetos (sem ele, o `npm audit` onde há `package-lock.json` e o `pip-audit` onde
  há `requirements.txt`) e avisa só o que é novo: uma notificação e, em cada projeto com aviso
  novo, um cartão em **A fazer** para o Claude corrigir numa cópia (atualizar o mínimo, rodar os
  testes, commit, sem push), que começa no modo Pedir quando você clica em **Começar**. A seção
  mostra o que a última rodada achou. O Wisp não instala os programas; eles consultam os bancos de
  vulnerabilidades (osv.dev, o registro do npm, o PyPI) com os nomes e as versões dos pacotes, e
  por isso o vigia começa desligado.
- **Revisar no fim da resposta** (Fase 42, `turnReview`): depois de cada resposta que editou
  arquivos, um card com cada arquivo (+N −M e o diff, de antes da resposta até agora), **Abrir** e
  **Desfazer**, um a um ou todos. Junto com o **Aceitar edições**, dá para deixar o Claude editar
  e revisar tudo de uma vez no fim.
- Os modos de permissão do Claude Code (**Pedir**, **Aceitar edições**, **Planejar**,
  **Automático**), por conversa, e um **Permitir sempre** que entende comandos (`git status` não
  libera `git push`).
- As edições no editor do VS Code (o Monaco): o diff com o realce da linguagem e os números das
  linhas, em linha ou lado a lado, e o arquivo aberto no painel, só para ler.

**Agir no desktop**, com o card de permissão no que muda alguma coisa: abrir apps e links, abrir
projetos no editor, abrir um terminal numa pasta, listar e trazer janelas para a frente,
notificações, lembretes, controlar a música (Spotify, Firefox, VLC…), tirar print da tela e, se
você ligar, um navegador separado que o Claude controla.

**Trabalhar em projetos:** abra uma pasta numa aba e a conversa roda dentro dela, como o `claude`
no terminal, com o `CLAUDE.md`, as configurações e as skills do projeto. Um projeto que roda
comandos sozinho pede antes que você confie nele. As skills pessoais e dos plugins aparecem nas
configurações, e dá para instalar uma de uma pasta.

**Acompanhar o Claude Code do terminal:** na aba Sessões, o Wisp mostra as sessões que você roda
no terminal, avisa quando uma precisa de você, deixa aprovar e responder pelo card e continuar uma
sessão no chat.

**Voz:** segure um atalho e fale. A transcrição roda na sua máquina, com o whisper.cpp; nenhum
áudio vai para o disco. "Pausa a música" e "aumenta o volume" funcionam sem o Claude e sem
internet. Se você quiser, o Wisp responde falando (Piper).

**Aprovar pelo celular:** longe do computador, o card que espera por você vai para o celular,
pelo [ntfy](https://ntfy.sh), com **Permitir** e **Negar**. Desligado por padrão, um pedido por vez,
e sem resposta em 2 minutos ele fica negado.

**Avisos:** CI e revisões dos seus PRs no GitHub (pelo `gh`), os próximos compromissos da agenda
(as do GNOME, inclusive Google e Microsoft, e arquivos `.ics`), lembretes e um resumo da semana,
tudo com o mascote reagindo.

**O mascote:** flutua, segue o cursor com os olhos, dança com a música, cochila sem gastar CPU,
reage a cliques e a carinho e usa gorro no Natal. Tem 31 emoções (rosto, cor, um sinal no ar e um
jeito de mexer), trocadas com um susto de desenho animado, e 12 danças, trazidas do
[ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase); o Claude mostra uma
quando combina com a conversa. Dá para escolher o avatar: o **fogo-fátuo**, a **geleca** ou o
**fantasminha**. Quem preferir pode trocá-lo pela **ilha**, uma cápsula no centro do topo da tela.

**Outros jeitos de usar:** a [OpenRouter](guia/voz-e-tarefas.md#openrouter-experimental) como provedor (experimental),
para usar outros modelos pelo Claude Code, e um **modo demonstração**, com respostas gravadas, para
conhecer o Wisp sem o Claude Code.

</details>

## Situação do projeto

A versão lançada é a **0.2.0**, com as fases 18 a 58; o que veio depois está em "Não lançado"
no [CHANGELOG](../CHANGELOG.md). O MVP (mascote, chat, ferramentas de desktop com permissão, anexos,
estados e bandeja) está completo, e as fases seguintes vieram uma a uma, cada uma com testes e um
roteiro de aceite. O que cada fase trouxe está no [histórico](HISTORICO.md) e o que vem depois, no
[ROADMAP](../ROADMAP.md); os
roteiros para conferir à mão, em [docs/VALIDACAO.md](VALIDACAO.md).

- **Onde roda:** feito para o GNOME e o KDE Plasma, no X11 e no Wayland (pelo XWayland), com o
  Claude Code 2.1 ou mais novo. O CI roda no Ubuntu 22.04 e 24.04; outras distribuições com GNOME ou
  KDE devem funcionar. No **Windows 10 e 11** (Fases 33, 35 e 36), o mascote, o painel, as
  conversas, os cards, o modo terminal e a integração com o desktop (as janelas, o terminal, os
  apps, a música, o volume e a voz), com poucas diferenças (veja [Windows](guia/instalar.md#windows)). O CI
  também roda num Windows de verdade.
- **Pacotes:** .deb e AppImage para x86-64 e ARM64, um Flatpak e o instalador do Windows (x64 e,
  desde a Fase 40, ARM64). Os de ARM64 são montados num x86-64 e conferidos pela arquitetura e
  pelo conteúdo; ainda não foram abertos numa máquina ARM.
- **Idioma:** português do Brasil e inglês (pelo idioma do sistema ou nas configurações): a
  interface, o mascote, as notificações e as respostas do Claude.
- **Validação:** as Fases 59 a 78 (as abas e a mira no navegador da bancada, as abas Mudanças e
  Plano, a memória, os projetos, os modelos locais e as integrações com o Windows e o Linux)
  estão prontas, com testes, e esperam a
  validação com o uso; o [ROADMAP](../ROADMAP.md) diz, de cada uma, o que só o uso confirma. As
  Fases 6 a 58 foram validadas com o uso (os roteiros estão em
  [docs/VALIDACAO.md](VALIDACAO.md)), menos os pacotes de ARM64 (os do Linux, Fase 25, e o
  instalador do Windows, Fase 40), que ainda não foram abertos numa máquina ARM. O Atualizar do
  AppImage (Fase 31) espera a chave de assinatura de quem publica (veja
  [Publicando uma versão](guia/desenvolvimento.md#publicando-uma-versão)).

## O guia por assunto

O guia de uso, com uma página por assunto:

- **[Instalar e compilar](guia/instalar.md)**: Requisitos; Instalar (pacotes prontos); Compilar a partir do código; Primeiros passos.
- **[Conversas, abas e aparência](guia/conversas.md)**: Conversas, abas e grade; Aparência e acessibilidade; Grade e janela.
- **[A bancada e a interface completa](guia/bancada.md)**: A bancada: navegador e terminal; A interface completa.
- **[O Início e o pentester](guia/inicio-e-pentest.md)**: O Início como painel de controle; O pentester no Wisp.
- **[Memória, modelos locais e o sistema](guia/memoria.md)**: a memória e a memória pessoal; a Wisp, a personalidade, a agenda e o batimento; as decisões rápidas com o Jev; o Telegram; as skills que ele aprende; os modelos locais; o Wisp no gerenciador de arquivos, na busca e no GNOME; os projetos, a cópia até o PR e a revisão de um PR.
- **[O Claude Code pelo Wisp](guia/claude-code.md)**: Modos de permissão; Contexto da conversa; Diffs e arquivos no editor do VS Code; Modo terminal e o chat como o CLI; Pastas e skills; Subagentes; Servidores MCP; Levar o Wisp junto; Sessões do Claude Code no terminal; O que o Claude faz no desktop.
- **[Voz, OpenRouter e tarefas](guia/voz-e-tarefas.md)**: Voz; OpenRouter (experimental); Prompts salvos e tarefas agendadas.
- **[Notificações, celular e integrações](guia/celular-e-integracoes.md)**: Notificações e cards; Aprovar pelo celular; Conversar pelo celular, na rede local; GitHub, agenda e resumo da semana.
- **[A ilha, a paleta e o comando wisp](guia/ilha-e-paleta.md)**: A ilha; Paleta de comandos; O comando `wisp`.
- **[Atalhos e o mascote](guia/atalhos-e-mascote.md)**: Atalhos; O mascote.
- **[Configuração](guia/configuracao.md)**: cada chave do `config.json`, os modos de permissão e o iniciar com o sistema.
- **[Privacidade e segurança](guia/privacidade.md)**: o que sai da máquina (nada, por conta própria), os segredos no chaveiro, a permissão antes de agir e onde fica cada arquivo.
- **[Problemas comuns](guia/problemas.md)**: o diagnóstico e o que fazer quando algo não funciona.
- **[Desenvolvimento e como funciona](guia/desenvolvimento.md)**: Desenvolvimento; Como funciona.

## Créditos

O Wisp existe por causa do [Claude Code](https://docs.claude.com/en/docs/claude-code), e usa o
[Electron](https://www.electronjs.org), o [React](https://react.dev), o
[xterm.js](https://xtermjs.org), o [node-pty](https://github.com/microsoft/node-pty), o
[SDK do MCP](https://github.com/modelcontextprotocol/typescript-sdk), o
[Playwright MCP](https://github.com/microsoft/playwright-mcp), o
[whisper.cpp](https://github.com/ggml-org/whisper.cpp) e o [Piper](https://github.com/OHF-Voice/piper1-gpl).
O mascote e a ideia de um companheiro de mesa se inspiraram no Coucou (veja o [histórico das fases](HISTORICO.md)).
As emoções, os sinais no ar, as danças e a troca atuada do mascote vêm do
[ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase), de John Heibel (licença
MIT), redesenhados em SVG e CSS para o fogo-fátuo, a geleca e o fantasminha.

## Licença

O Wisp é software livre, sob a **GNU General Public License, versão 3 ou mais nova**
(GPL-3.0-or-later). O texto completo está em [LICENSE](../LICENSE).

Na prática: você pode usar o Wisp para o que quiser, estudar o código, mudá-lo e distribuir cópias,
com ou sem mudanças, inclusive vendendo. Quem distribuir uma versão (modificada ou não) precisa
entregar junto o código-fonte dela, sob a mesma licença, e manter os avisos de licença. Não há
garantia nenhuma.

A escolha segue a ideia do projeto: um assistente que mexe no seu computador precisa ser
auditável. Com a GPL, toda versão do Wisp que chegar a alguém, inclusive uma derivada, traz o
código junto: dá sempre para conferir que ela pede licença antes de agir, que não manda nada para
fora e que guarda os segredos no chaveiro. As melhorias de quem distribui voltam para a comunidade.

As bibliotecas que vão no pacote têm licenças próprias, todas permissivas e compatíveis com a GPL
(MIT, ISC, Apache-2.0 e BSD). O Claude Code, o whisper.cpp, o Piper e o navegador do Claude são
programas à parte, que você instala e que seguem as licenças e os termos deles; usar o Claude Code
segue os termos da Anthropic.
