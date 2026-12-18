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

[Instalar](#instalar-pacotes-prontos) ·
[Primeiros passos](#primeiros-passos) ·
[Guia de uso](#guia-de-uso) ·
[Atalhos](#atalhos) ·
[Privacidade](#privacidade-e-segurança) ·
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

1. **Instale** o pacote do seu sistema: [.deb](#deb-ubuntu-debian-e-derivados),
   [AppImage](#appimage-qualquer-distribuição), [Flatpak](#flatpak) ou o instalador do
   [Windows](#windows).
2. **Tenha o Claude Code** instalado e logado (`claude` no terminal). Sem ele, o Wisp abre no modo
   demonstração.
3. **Abra o Wisp** e siga os [primeiros passos](#primeiros-passos): ele confere o que falta, um
   item por vez.

Quer compilar? Veja [Compilar a partir do código](#compilar-a-partir-do-código).

**Neste README:**
[A ideia](#a-ideia) ·
[O que ele faz](#o-que-ele-faz) ·
[Situação do projeto](#situação-do-projeto) ·
[Requisitos](#requisitos) ·
[Instalar](#instalar-pacotes-prontos) ·
[Compilar do código](#compilar-a-partir-do-código) ·
[Primeiros passos](#primeiros-passos) ·
[Guia de uso](#guia-de-uso) ·
[Atalhos](#atalhos) ·
[Configuração](#configuração) ·
[Privacidade e segurança](#privacidade-e-segurança) ·
[Problemas comuns](#problemas-comuns) ·
[Desenvolvimento](#desenvolvimento) ·
[Como funciona](#como-funciona) ·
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
| **Ver e rodar o projeto**        | A [bancada](#a-bancada-navegador-e-terminal): navegador e terminal embutidos, que você e o Claude usam.                                             |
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

**Outros jeitos de usar:** a [OpenRouter](#openrouter-experimental) como provedor (experimental),
para usar outros modelos pelo Claude Code, e um **modo demonstração**, com respostas gravadas, para
conhecer o Wisp sem o Claude Code.

</details>

## Situação do projeto

A versão atual é a **0.1.0**. O MVP (mascote, chat, ferramentas de desktop com permissão, anexos,
estados e bandeja) está completo, e as fases seguintes vieram uma a uma, cada uma com testes e um
roteiro de aceite. O que cada fase trouxe está no [histórico](HISTORICO.md) e o que vem depois, no
[ROADMAP](../ROADMAP.md); os
roteiros para conferir à mão, em [docs/VALIDACAO.md](VALIDACAO.md).

- **Onde roda:** feito para o GNOME e o KDE Plasma, no X11 e no Wayland (pelo XWayland), com o
  Claude Code 2.1 ou mais novo. O CI roda no Ubuntu 22.04 e 24.04; outras distribuições com GNOME ou
  KDE devem funcionar. No **Windows 10 e 11** (Fases 33, 35 e 36), o mascote, o painel, as
  conversas, os cards, o modo terminal e a integração com o desktop (as janelas, o terminal, os
  apps, a música, o volume e a voz), com poucas diferenças (veja [Windows](#windows)). O CI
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
  [Publicando uma versão](#publicando-uma-versão)).

## Requisitos

**Para usar o Wisp:**

| O quê                                                              | Para quê           | Como ter                                                                                                                                                                                              |
| ------------------------------------------------------------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Linux com GNOME ou KDE Plasma (X11 ou Wayland), ou o Windows 10/11 | Tudo               | No Wayland, o Wisp roda pelo XWayland, que o GNOME e o KDE já trazem. No Windows, veja [Windows](#windows)                                                                                            |
| [Claude Code](https://docs.claude.com/en/docs/claude-code) logado  | O cérebro          | Instale pelo [guia oficial](https://docs.claude.com/en/docs/claude-code) (o instalador ou `npm install -g @anthropic-ai/claude-code`) e rode `claude` uma vez para fazer o login com a sua assinatura |
| `gtk-launch` ou `gio`                                              | Abrir apps         | `libgtk-3-bin` ou `libglib2.0-bin` (o .deb já recomenda); no KDE, o `kioclient` também serve                                                                                                          |
| `xdg-open`                                                         | Abrir links        | `xdg-utils` (já vem na maioria dos desktops)                                                                                                                                                          |
| Extensão AppIndicator (só GNOME fora do Ubuntu)                    | O ícone na bandeja | "AppIndicator and KStatusNotifierItem Support"; o mascote e o chat funcionam sem ela                                                                                                                  |

**Opcionais, para cada recurso:**

| Recurso                      | Precisa de                                                                                                                                                                                                              |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voz                          | Um microfone, o [whisper.cpp](https://github.com/ggml-org/whisper.cpp) (`whisper-cli`) e um modelo (veja [Voz](#voz))                                                                                                   |
| Volume pela voz              | `wpctl` (PipeWire, pacote `wireplumber`) ou `pactl` (`pulseaudio-utils`)                                                                                                                                                |
| O Wisp falando               | [Piper](https://github.com/OHF-Voice/piper1-gpl) e uma voz em português                                                                                                                                                 |
| Atalho global no Wayland     | O portal `GlobalShortcuts` (GNOME 48+ ou KDE Plasma 5.27+); no X11, nada                                                                                                                                                |
| Print da tela no Wayland     | O portal de captura (o GNOME e o KDE já têm)                                                                                                                                                                            |
| Trazer janelas para a frente | KDE (X11 ou Wayland) ou qualquer desktop no X11; no GNOME com Wayland o sistema não deixa                                                                                                                               |
| Aba Sessões                  | Claude Code 2.1 ou mais novo                                                                                                                                                                                            |
| Navegador do Claude          | Google Chrome, Chromium, Brave, Edge ou Vivaldi instalado fora do Snap                                                                                                                                                  |
| Alertas do GitHub            | O [gh](https://cli.github.com) logado (`gh auth login`)                                                                                                                                                                 |
| Agenda                       | No GNOME, nada (o Evolution Data Server já vem; Google e Microsoft entram pelas Contas Online). Fora dele (e no Windows), o endereço iCal da agenda, arquivos `.ics` ou o [vdirsyncer](https://vdirsyncer.pimutils.org) |
| OpenRouter (experimental)    | Uma chave de [openrouter.ai](https://openrouter.ai) e um chaveiro com o Secret Service (GNOME Keyring, KWallet 6 ou KeePassXC com a integração ligada)                                                                  |

Para compilar do código, veja as dependências em [Compilar a partir do código](#compilar-a-partir-do-código).

## Instalar (pacotes prontos)

Os pacotes de cada versão ficam na página de
[releases](https://github.com/rempel/wisp/releases): o `.deb`, para Ubuntu, Debian e derivados, o
AppImage, para qualquer distribuição (os dois para x86-64 e ARM64), o Flatpak e o instalador do
Windows. (Cada push também gera o instalador do Windows, no artefato `instalador-windows` da
execução do CI, na aba Actions, enquanto a cota de armazenamento do GitHub deixa; os pacotes do
Linux saem como artefatos, `pacotes-linux`, `pacotes-linux-arm64` e `pacote-flatpak`, quando o CI
roda à mão, pelo **Run workflow**. Se a cota encher, o workflow **Limpar artefatos**, rodado à
mão, apaga os guardados.) Para montar os seus, veja
[Gerar o .deb](#5-gerar-o-deb-e-o-appimage).

### .deb (Ubuntu, Debian e derivados)

```sh
sudo apt install ./wisp_0.1.0_amd64.deb
```

- O app fica em `/opt/Wisp`, com o comando `wisp` e a entrada no menu de apps (o botão direito nela
  tem **Abrir ou fechar o painel** e **Nova conversa**).
- O pacote já instala o perfil do AppArmor que libera o sandbox do Chromium no Ubuntu 23.10 ou mais
  novo.
- Ele recomenda o `libgtk-3-bin` (ou o `libglib2.0-bin`), para abrir apps, e o `wireplumber` (ou o
  `pulseaudio-utils`), para o volume pela voz.
- **Atualizar:** instale o .deb novo do mesmo jeito; as configurações e as conversas continuam.
- **Remover:** `sudo apt remove wisp` tira o app e o perfil. As suas configurações e conversas ficam
  (`~/.config/wisp`, `~/.local/share/wisp`); apague essas pastas para tirar tudo.

### AppImage (qualquer distribuição)

```sh
chmod +x Wisp-0.1.0-x86_64.AppImage
./Wisp-0.1.0-x86_64.AppImage
```

- É montado no Ubuntu 22.04, então roda nele e nos mais novos, e não precisa do `libfuse2`.
- Na primeira vez, ele escreve o comando `wisp` e a entrada no menu de apps, que chamam o arquivo
  `.AppImage`, e copia o ícone para `~/.local/share/wisp`. Se você mover o arquivo, abra uma vez do
  lugar novo.
- **Atualizar:** com o aviso de versão ligado (`updateCheck`), o diagnóstico mostra **Atualizar**
  quando sai uma versão nova: o Wisp baixa o AppImage novo do release, confere a assinatura dele e
  troca o arquivo no lugar; **Reiniciar o Wisp** abre a versão nova. Sem a assinatura certa, nada
  é trocado. (Só nas versões com a chave de assinatura; antes dela, baixe o AppImage novo e troque
  o arquivo à mão.)
- No Ubuntu 23.10 ou mais novo, o AppArmor bloqueia o sandbox do Chromium de um AppImage, e ele
  fecha com `No usable sandbox!`. O AppImage roda montado numa pasta que muda a cada vez, então o
  perfil vale para o executável `wisp` de qualquer AppImage montado (pede sudo, uma vez só):

```sh
sudo tee /etc/apparmor.d/wisp-appimage >/dev/null <<'EOF'
abi <abi/4.0>,
include <tunables/global>

profile wisp-appimage /{tmp,var/tmp}/.mount_*/wisp flags=(unconfined) {
  userns,
}
EOF
sudo apparmor_parser -r /etc/apparmor.d/wisp-appimage
```

Prefira o .deb no Ubuntu: o perfil dele vale só para o `/opt/Wisp/wisp`.

### Windows

O instalador `Wisp-<versão>-Setup-x64.exe` (Windows 10 e 11, x64; ou o `-Setup-arm64.exe`, para
os computadores com Snapdragon, desde a Fase 40) põe o Wisp só para o seu usuário, sem pedir
administrador, no menu Iniciar e na área de trabalho, e abre o Wisp no fim.

- **Antes:** o Claude Code, pelo instalador oficial, no PowerShell, e o
  [Git para Windows](https://git-scm.com/download/win) (o Claude Code roda os comandos no Git
  Bash). Depois, rode `claude` uma vez no PowerShell para fazer o login.

```powershell
irm https://claude.ai/install.ps1 | iex
```

- **O aviso do SmartScreen:** o instalador ainda não é assinado, e o Windows mostra "O Windows
  protegeu o computador". Clique em **Mais informações** → **Executar assim mesmo**. (Quem publica
  pode assinar: com um certificado de assinatura de código nos segredos `WIN_CSC_LINK`, o `.pfx`
  em base64, e `WIN_CSC_KEY_PASSWORD` do repositório, o CI assina o Wisp e os instaladores.)
- **Onde ficam as coisas:** o `config.json` em `%APPDATA%\Wisp`; as conversas, o cache e o
  registro (`Logs\wisp.log`) em `%LOCALAPPDATA%\Wisp`.
- **O que já funciona:** o mascote, o painel, as conversas e as abas, os cards (cada comando do
  Bash pede, como no Linux, sem passar por um shell), os modos, o modo terminal (o Claude Code de
  verdade, no ConPTY, com os cards do Wisp), a aba Sessões (o Claude Code que você roda no
  terminal), as notificações com **Permitir** e **Negar**, o chaveiro (a chave da OpenRouter e o
  pareamento do celular cifrados pelo Windows), a bandeja, o atalho global, o print da tela, o
  início com o sistema, os prompts salvos e as tarefas, a busca no histórico, os servidores MCP,
  o editor do VS Code nos diffs, o diagnóstico e os primeiros passos.
- **O desktop pelo Claude** (Fase 35): abrir um terminal numa pasta (o Windows Terminal; sem ele,
  o PowerShell ou o cmd), ver as janelas abertas e trazer uma para a frente, abrir os apps do menu
  Iniciar (os da loja também, como a Calculadora) e os links, a música (tocar, pausar e pular pelo controle de mídia do Windows: Spotify,
  navegadores, o player do Windows) e o volume do sistema. Tudo pelas funções do próprio Windows,
  sem o cmd: nada procura programas na pasta atual. O `editorCommand` `code` abre o `Code.exe`
  do VS Code (o `code.cmd` passaria pelo cmd; o mesmo para o Cursor, o VSCodium e o Windsurf).
- **A voz:** o whisper.cpp e o Piper do Windows (veja [Voz](#voz)). Segurar o atalho de voz
  ouve enquanto ele estiver apertado (Fase 40), como no Linux; um toque rápido ouve até o silêncio
  depois da fala.
- **A agenda** (Fase 40): pelo endereço iCal do Google, do Outlook ou do iCloud (veja
  [GitHub, agenda e resumo da semana](#github-agenda-e-resumo-da-semana)), ou por arquivos `.ics`.
- **Diferenças:** os players do Windows não mostram o volume deles, e o `media_volume` muda o do
  sistema (a barrinha de volume da ilha também). Desde a Fase 37, um PowerShell fica acompanhando
  o controle de mídia do Windows (lê a lista de players a cada 4 s, ou 1,5 s com a ilha aberta, e
  recebe os botões dela): o mascote dança com a música e a ilha mostra o que toca, com a capa que
  o player dá ao Windows. Com o "Não perturbe" do Windows 11 ligado, o Wisp fica quieto como no Linux (Fase 40): sem notificações e sem sons, com os cards
  esperando no painel; o estado vem no mesmo PowerShell da música, que confere a cada 4 s. O comando `wisp` não entra no PATH: as mesmas opções valem no `Wisp.exe`
  (`& "$env:LOCALAPPDATA\Programs\Wisp\Wisp.exe" --ask "oi"`).
- **Antes de desinstalar,** se instalou os hooks na aba Sessões, tire-os por lá: as entradas no
  `settings.json` do Claude Code chamam o `wisp.exe`, e sem ele o Claude Code reclama a cada hook
  (sem travar).
- **Atualizar:** com o aviso de versão ligado (`updateCheck`), o diagnóstico mostra **Atualizar**
  quando sai uma versão nova (Fase 36): o Wisp baixa o instalador novo do release para a pasta
  de cache dele e confere a assinatura; **Reiniciar o Wisp** roda o instalador em silêncio, por
  cima, e abre a versão nova. Sem a assinatura certa, nada é instalado. As configurações e as
  conversas continuam. (Rodar o instalador novo à mão também serve.)
- **Na aba Sessões, Trazer para a frente** (Fase 36) acha a janela do terminal da sessão (o
  Windows Terminal, o VS Code, o console) pelos processos e a traz para a frente. **O navegador do
  Claude** (`browserAutomation`) acha o Chrome ou o Edge sozinho, nas pastas de instalação. **No
  modo terminal**, a linha de status é a do Wisp, no Git Bash ou no PowerShell (Fase 40; no
  PowerShell, só se o caminho do Wisp não tiver espaços, o que é o comum).
- **Remover:** Configurações do Windows → **Aplicativos** → Wisp → **Desinstalar**. As pastas
  `%APPDATA%\Wisp` e `%LOCALAPPDATA%\Wisp` ficam; apague-as para tirar tudo.
- **Do código, no Windows:** com o [Node](https://nodejs.org) 22 e o Git, `npm ci` e
  `npm run dev` abrem o Wisp; `npm run dist:win` monta o instalador em `dist\`.

### ARM64

O .deb (`wisp_<versão>_arm64.deb`) e o AppImage (`Wisp-<versão>-arm64.AppImage`) para ARM64 se
instalam igual aos de x86-64. Eles são montados num x86-64, com o Electron de ARM64 e o node-pty
compilado pelo compilador cruzado (`scripts/package-arm64.sh`), e conferidos pela arquitetura de
cada binário e pelo conteúdo; ainda não foram abertos numa máquina ARM. Se você tem uma, conte como
foi numa issue.

### Flatpak

```sh
flatpak install --user Wisp.flatpak
flatpak run io.github.rempel.Wisp
```

O Flatpak usa a base do Electron do Flathub (`org.electronjs.Electron2.BaseApp`, que o
`flatpak install` baixa). O Wisp é um app que comanda outros programas (o Claude Code, o terminal, o
editor, o gh, o whisper), então o sandbox dele é bem aberto, e vale saber o que ele libera:

| Permissão                                         | Para quê                                                                   |
| ------------------------------------------------- | -------------------------------------------------------------------------- |
| `--talk-name=org.freedesktop.Flatpak`             | Rodar o Claude Code e os programas do sistema fora do sandbox              |
| `--filesystem=home`                               | Os seus projetos, o `~/.claude` do Claude Code e os anexos                 |
| `--filesystem=host-os:ro`                         | Achar os programas do sistema (vistos em `/run/host`)                      |
| `--filesystem=xdg-config/autostart:create`        | Iniciar com o sistema                                                      |
| `--share=network`                                 | O Claude Code fala com o servidor MCP do Wisp; o celular e a OpenRouter    |
| `--socket=x11`, `--device=dri`, `--share=ipc`     | A janela (o mascote precisa do X11, pelo XWayland, para ficar no topo)     |
| `--socket=pulseaudio`                             | Os sons e o microfone                                                      |
| Notificações, chaveiro, bandeja, proteção de tela | Os cards nas notificações, as chaves, o ícone da bandeja, a tela bloqueada |
| MPRIS, agenda do GNOME, KWin, logind              | A música, os compromissos, trazer janelas para a frente, a tela bloqueada  |

- O Claude Code, o terminal, o editor e os outros programas rodam **no seu sistema**, pelo
  `flatpak-spawn --host`; instale-os como sempre (o Claude Code em `~/.local/bin`, por exemplo).
- As configurações e as conversas ficam em `~/.var/app/io.github.rempel.Wisp` (não em
  `~/.config/wisp`).
- **Limites:** trazer a janela de um terminal para a frente (aba Sessões) não funciona, porque o
  sandbox não enxerga os processos do sistema; use o botão **Pasta**. Os hooks das sessões do
  terminal rodam pelo `flatpak run`, um pouco mais devagar.

## Compilar a partir do código

O Wisp é um app [Electron](https://www.electronjs.org) em TypeScript e React, montado com o
[electron-vite](https://electron-vite.org) e empacotado com o
[electron-builder](https://www.electron.build). Os passos abaixo valem para rodar do código, para
gerar o .deb e o AppImage e para contribuir.

### 1. Dependências do sistema

| O quê                                | Para quê                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `git`                                | Baixar o código                                                                                 |
| Node.js **22.12 ou mais novo** e npm | Instalar as dependências, montar e rodar                                                        |
| `python3`, `make` e `g++`            | Compilar o [node-pty](https://github.com/microsoft/node-pty) (o terminal do modo terminal)      |
| As bibliotecas do Electron           | Abrir o app: GTK 3, NSS, ALSA, GBM, XSS e XTst (um desktop já tem todas)                        |
| Internet (só na primeira vez)        | O npm baixa os pacotes; o Electron (~120 MB) e as ferramentas do electron-builder vêm do GitHub |

**Ubuntu e Debian:**

```sh
sudo apt install git curl build-essential python3
```

**Fedora:**

```sh
sudo dnf install git curl gcc-c++ make python3
```

**Arch Linux:**

```sh
sudo pacman -S --needed git curl base-devel python
```

**Node.js:** os repositórios de muitas distribuições trazem uma versão mais antiga que a 22.12. O
jeito mais simples é o [nvm](https://github.com/nvm-sh/nvm), que instala na sua pasta, sem sudo:

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# Abra um terminal novo (ou rode `source ~/.bashrc`) e:
nvm install 22
node --version   # v22.12.0 ou mais novo
```

(No Fedora e no Arch, o `nodejs` do sistema costuma já ser novo o bastante: confira com
`dnf info nodejs` ou `pacman -Si nodejs` e, se for 22.12 ou mais novo, `sudo dnf install nodejs` ou
`sudo pacman -S nodejs npm` bastam.)

Para rodar os testes de ponta a ponta, também (no Ubuntu e no Debian):

```sh
sudo apt install xvfb xauth dbus dbus-x11 xdotool openbox
```

### 2. O código e as dependências do npm

```sh
git clone https://github.com/rempel/wisp.git
cd wisp
npm ci
```

O `npm ci` instala exatamente as versões do `package-lock.json` e compila o node-pty (é aqui que o
`g++` e o `python3` são usados). O que vem:

- **Para o app rodar** (vão no pacote): o [SDK do MCP](https://github.com/modelcontextprotocol/typescript-sdk)
  (o servidor das ferramentas do desktop), o [Playwright MCP](https://github.com/microsoft/playwright-mcp)
  (o navegador do Claude), o [zod](https://zod.dev) (a conferência dos dados) e o node-pty (o
  modo terminal).
- **Para montar e testar:** Electron, electron-vite, electron-builder, React, xterm.js, TypeScript,
  esbuild, ESLint e Prettier.

O binário do Electron não vem no `npm ci` (desde o Electron 42): ele é baixado na primeira vez que
você roda o app ou gera os pacotes (o `npm run dev`, o `npm start` e o `npm run dist*` fazem isso
sozinhos). Para baixar antes: `npx install-electron`.

### 3. Rodar do código

```sh
npm run dev     # abre o app com recarga automática (o código muda, o app acompanha)
npm start       # monta a versão de produção e abre
```

O app roda sempre pelo XWayland (`--ozone-platform=x11`, já incluído nos dois comandos): no GNOME
Wayland, um app Wayland nativo não pode escolher a própria posição nem ficar sempre no topo. Os
argumentos depois de `--` vão direto para o Electron (`npm run dev -- --disable-gpu`).

### 4. Ubuntu 24.04 ou mais novo: o AppArmor

O AppArmor do Ubuntu bloqueia o sandbox do Chromium para binários que não são do sistema, como o
Electron dentro de `node_modules`. Sem ajuste, o app fecha logo ao abrir com `No usable sandbox!`.
Rode uma vez (pede sudo):

```sh
npm run setup:apparmor
```

O script cria um perfil do AppArmor só para o `node_modules/electron/dist/electron` deste projeto.
Se você mover a pasta do projeto, rode de novo. (Os pacotes não precisam disso: o .deb traz o perfil
dele.)

### 5. Gerar o .deb e o AppImage

```sh
npm run dist:deb        # só o .deb
npm run dist:appimage   # só o AppImage
npm run dist            # os dois
```

Os pacotes saem em `dist/`: `dist/wisp_<versão>_amd64.deb` e `dist/Wisp-<versão>-x86_64.AppImage`. O
que acontece em cada um:

1. o Electron é baixado, se ainda não estiver no `node_modules`;
2. os tipos são conferidos e o app é montado em `out/` (`npm run build`);
3. o electron-builder junta o app, o Electron e as dependências de produção (do node-pty, só o
   binário do Linux) e monta o pacote. Na primeira vez, ele baixa do GitHub as ferramentas de que
   precisa (o `fpm` para o .deb, o runtime para o AppImage), e depois usa a cópia guardada em
   `~/.cache/electron-builder`.

Para instalar e conferir o .deb que você gerou:

```sh
sudo apt install ./dist/wisp_0.1.0_amd64.deb
wisp --show
```

Para conferir os dois pacotes como o CI confere (o conteúdo do .deb e o AppImage aberto de verdade
num HOME vazio), com o `xvfb-run` e o `dbus-run-session` instalados:

```sh
dbus-run-session -- xvfb-run -a scripts/smoke-packages.sh
```

Dicas:

- **Compatibilidade:** o pacote roda nas distribuições com a mesma glibc da máquina que o montou, ou
  mais nova. Os do CI saem do Ubuntu 22.04, para rodar dali em diante; monte numa distribuição antiga
  se quiser o mesmo alcance.
- **Versão:** o número vem do `version` do `package.json`.
- **Outras distribuições:** o .deb se monta em qualquer Linux (o `fpm` vem pronto), mas só instala
  nas baseadas em Debian. Para as outras, use o AppImage.

### 6. Problemas ao compilar

| Sintoma                                                     | O que fazer                                                                                                          |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `npm ci` falha no `node-pty` (`gyp ERR!`, `g++: not found`) | Instale o `build-essential` (ou `gcc-c++` e `make`) e o `python3`, e rode `npm ci` de novo                           |
| `npm WARN EBADENGINE` ou erros de sintaxe ao montar         | O Node é mais velho que a 22.12: `node --version`; use o nvm (acima)                                                 |
| O download do Electron falha                                | Atrás de um proxy, defina `HTTPS_PROXY` e `ELECTRON_GET_USE_PROXY=1`; ou use um espelho (`ELECTRON_MIRROR`)          |
| O electron-builder não baixa o `fpm` ou o AppImage          | Ele busca no GitHub: confira a rede (ou o proxy, por `HTTPS_PROXY`) e rode de novo                                   |
| `No usable sandbox!` ao rodar do código                     | `npm run setup:apparmor` (acima)                                                                                     |
| Rodando como root, o app recusa abrir                       | O Chromium não roda como root com o sandbox: use o seu usuário (para um teste rápido: `npm run dev -- --no-sandbox`) |
| `dpkg: dependency problems` ao instalar o .deb              | Use `sudo apt install ./arquivo.deb` (com o `./`), que resolve as dependências, e não o `dpkg -i`                    |

## Primeiros passos

Na primeira vez que abre, o Wisp mostra os **primeiros passos** no painel: confere, um de cada
vez, se o Claude Code está instalado (e diz como instalar, se não estiver), se ele está logado, o
atalho global, o ícone na bandeja, o chaveiro e a voz, com o que fazer em cada um. Dá para pular,
e eles voltam em **Configurações → Avançado → Primeiros passos**.

1. **Faça o login no Claude Code** (só na primeira vez): rode `claude` num terminal e siga o login
   com a sua assinatura. O Wisp usa esse mesmo login.
2. **Abra o Wisp** pelo menu de apps (ou `wisp`, ou `npm run dev`). O mascote aparece no canto
   inferior direito da tela, com um "oi!". Dá para arrastá-lo para onde quiser; ele lembra.
3. **Clique no mascote** para abrir o painel e pergunte qualquer coisa. Enter envia; Shift+Enter
   quebra a linha.
4. **Peça uma ação**, como "abre o Firefox" ou "roda `ls` na minha pasta pessoal": aparece um card com
   o que vai acontecer. **Permitir** faz; **Negar** não faz.
5. **Use de qualquer lugar:** Ctrl+Alt+W abre e fecha o painel (no Wayland, o sistema pergunta uma vez
   se o Wisp pode ter o atalho). Com a voz instalada, segure Ctrl+Alt+Espaço e fale.
6. **Ajuste o que quiser** no botão de ajustes, no topo do painel: o editor, a pasta dos seus
   projetos, os sons, os atalhos, a voz, as integrações e a ilha.

Ainda sem o Claude Code? Ligue o **modo demonstração** (no botão direito do mascote, ou em
Configurações → Avançado): respostas gravadas mostram como o Wisp funciona, sem rodar nada.

## Guia de uso

### Conversas, abas e grade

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
  no navegador da [bancada](#a-bancada-navegador-e-terminal), ao lado da conversa; um Markdown abre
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

### Aparência e acessibilidade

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

### Grade e janela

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

### A bancada: navegador e terminal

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

### A interface completa (Fases 87 a 91)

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

### O Início como painel de controle (Fases 92 a 97)

- **O trilho:** no modo completo, a barra lateral começa como uma faixa de ícones flutuante; o
  botão do topo dela abre a barra completa (com a busca, os projetos e as recentes), e o Wisp lembra.
- **O alto:** a saudação, o resumo do dia (os compromissos, as tarefas do Wisp e o que espera
  você), a caixa **Pergunte ao Wisp** (a pergunta vai para a aba Wisp, que se abre) e o relógio.
- **Editar o Início:** o botão abre a edição. Arraste um bloco pela alça (uma barra mostra onde ele
  cai), mude o tamanho pelo canto de baixo e esconda pelo olho. A lista **Blocos**, à direita, traz
  de volta os escondidos; **Restaurar o padrão** volta ao desenho do modelo. Pelo teclado, com o
  foco na alça: as setas mudam de lugar e, com Shift, o tamanho. Fica no `config.json`
  (`homeLayout`); numa janela estreita, os blocos se ajustam às colunas que cabem.
- **Os blocos:** a agenda de hoje, o calendário do mês (um ponto nos dias com compromisso; o clique
  mostra o dia), a semana em colunas, A seguir, o batimento (quanto falta para o próximo), o uso do
  plano, o agendado e lembretes, as anotações (o "+" anota na memória), Hoje no Wisp (as linhas do
  diário de hoje), as conversas, o quadro de tarefas, o Precisa de você (os pedidos esperando nas
  abas, com Permitir e Negar ali mesmo; sem nenhum, as conversas trabalhando), o GitHub, a semana do
  Wisp, a atividade (os quadradinhos de nove semanas), as suas tarefas, os hábitos, o foco, o
  Tocando agora e o clima.
- **Minhas tarefas:** a sua lista, com o prazo, a estrela e os filtros (Todas, Hoje, Importantes,
  Feitas); as feitas somem depois de 30 dias. O Wisp também mexe nela: "põe na minha lista renovar o
  domínio até sexta" vira uma tarefa (`todo_add`), e ele marca como feita (`todo_done`). Fica em
  `tarefas.json`, nos dados do Wisp.
- **Hábitos:** o "+" cria um; os círculos marcam os dias da semana, e o número com o 🔥 é a
  sequência de dias seguidos. Ficam em `habitos.json`.
- **Foco:** os blocos de 25 e 50 minutos são o modo foco do menu do mascote: os avisos ficam quietos
  enquanto conta, e no fim o mascote comemora.
- **Clima pelo Claude (Fase 108):** pergunte "como vai estar o tempo amanhã?" ou "e em Campinas?":
  ele usa a ferramenta `weather` (a sua cidade do bloco Clima, ou a que você disser). Para um aviso
  só quando acontecer, peça "todo dia às 7h me avisa se for chover": a tarefa responde NADA nos dias
  secos e não entrega nada (fica uma linha no diário).
- **Clima:** desligado de início. Dê a cidade no bloco e ele mostra o agora e os próximos três dias
  pela Open-Meteo (sem conta), no máximo uma consulta a cada 30 minutos. **Trocar** muda a cidade ou
  desliga.
- **Utilitários (Fase 105):** escondido de início (a lista de Editar o Início o traz). Cole um
  texto e ele mostra o que o texto pode ser: um JWT lido (o cabeçalho, o conteúdo, quando foi
  emitido e quando vence; a assinatura não é conferida), um base64, uma URL ou um hex
  decodificados, o texto em base64, URL e hex, e os hashes MD5, SHA-1, SHA-256 e SHA-512. Cada
  linha tem o botão de copiar. Nada sai da máquina.

### O pentester no Wisp (Fases 98 a 103)

- **Ligar:** em Configurações → Pentest, a pasta do seu projeto pentester (o Wisp confere pelo
  `scripts/mcp_server.py`). Ela entra nas pastas fora da memória pessoal. Ali também: como o pipeline
  direto roda (no host, o `run-pipeline.sh`; no Docker, o `make run`), quando pedir o card (só no
  começo, no começo e nas fases de ataque, ou em toda fase), o que vai pelo Telegram (nada, o resumo
  sem o alvo, o resumo com o alvo) e o Docker do laboratório (vazio, o desta máquina;
  `ssh://usuario@servidor`, o de outra).
- **O engajamento:** na tela Pentest, **Novo engajamento**: o nome, o cliente, o escopo autorizado
  (um padrão por linha, como no `scope.txt`: `alvo.com`, `*.alvo.com`, `10.0.0.*`), o perfil (dev,
  staging, prod), até quando vale e uma nota. Sem um engajamento ativo e dentro da validade, nada
  roda. O Wisp passa o escopo ao pentester pela variável `SCOPE`, na conversa, no servidor MCP e no
  pipeline, e o pentester recusa o que estiver fora.
- **Começar:** **Novo pentest**, com o alvo, as fases e a confirmação da autorização. **Pelo Claude**
  abre uma conversa na pasta do pentester com o `/pentest-run` pronto na caixa (o servidor MCP dele
  entra na conversa; o `init_pentest` e as fases de ataque pedem o card). **O pipeline direto** roda
  sem o modelo, e o **Parar** o encerra.
- **Ao vivo:** os runs de `output/`, inclusive os começados pela conversa ou pelo terminal. O run
  aberto mostra o andamento, a fase de agora, as contagens por severidade e, nas abas, as 30 fases
  nos grupos (⚡ marca as de ataque), os achados, os alertas e o log. Um alerta crítico ou alto avisa
  na hora; o fim avisa com as contagens.
- **Os achados:** pelo normalizador do pentester (precisa do `python3`), com o filtro por
  severidade, os sem triagem e os novos desde o run anterior. O clique abre o detalhe (a URL, o
  parâmetro, o payload, a evidência, o CWE, o CVSS, a correção): marque como confirmado, falso
  positivo ou risco aceito, escreva uma nota, abra a URL na bancada e **guarde o print** dela no
  achado. Isso fica em `wisp-triagem.json` e `wisp-evidencias/`, ao lado do run; os artefatos do
  pentester não mudam.
- **O pentester no Docker:** com "no Docker", a conversa usa o servidor MCP na imagem do pentester
  (`docker compose --profile mcp run --rm -i mcp`), e esta máquina não precisa do Python. Isso pede a
  versão do pentester com o serviço `mcp` (a main de novembro de 2026); o pipeline direto usa o
  `make run`, que agora leva o escopo ao container.
- **No modo Automático:** um comando do Bash que rode o pentester (`run-pipeline.sh`,
  `run-agent.sh`, `run-propagation.sh`, `run-phase.sh`, `agent.py`, `make run`, `make phase`) ainda
  pede o card.
- **Reteste e laboratório:** no engajamento, **Retestar toda semana** (o dia, a hora, o alvo e as
  fases) roda o pipeline direto sozinho. **Laboratório** mostra os serviços do
  `docker-compose.lab.yml`, para subir e parar.

### Memória, modelos locais e o sistema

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

### Modos de permissão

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

### Contexto da conversa

Depois da primeira resposta, a pílula com um anel, abaixo da caixa, mostra quanto da janela de
contexto do modelo a conversa ocupa: verde, âmbar a partir de 60% e vermelha a partir de 85%. É
o que o Claude tem em mente agora (as mensagens, o que as ferramentas devolveram, os arquivos
lidos), contado na última chamada ao modelo. Clique nela para ver os tokens e **Compactar
agora**: o `/compact` do Claude Code troca o que veio antes por um resumo, e a conversa segue com
bem menos contexto. No campo de cima, diga o que o resumo deve manter (por exemplo, "as decisões
sobre o banco"). O painel continua mostrando a conversa inteira; um aviso marca onde ela foi
compactada. Perto do limite, o Claude Code compacta sozinho, e o aviso diz isso também.

### Diffs e arquivos no editor do VS Code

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

### Modo terminal e o chat como o CLI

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

### Pastas e skills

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

### Subagentes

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

### Servidores MCP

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

### Levar o Wisp junto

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

### Sessões do Claude Code no terminal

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

### O que o Claude faz no desktop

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

### Voz

A transcrição roda na sua máquina, com o whisper.cpp. Para instalar e baixar o modelo `small`
(uns 470 MB, bom para português; o `base`, de 140 MB, é mais rápido e erra mais):

```sh
git clone https://github.com/ggml-org/whisper.cpp ~/whisper.cpp
cd ~/whisper.cpp
cmake -B build && cmake --build build -j --config Release
sh ./models/download-ggml-model.sh small
mkdir -p ~/.local/share/wisp/voz
mv models/ggml-small.bin ~/.local/share/wisp/voz/
```

O Wisp acha o `whisper-cli` no `PATH`, em `~/.local/bin` e em `~/whisper.cpp/build/bin`. Outro
lugar ou outro modelo: `whisperPath` e `whisperModel` no `config.json`. O Arch e o Fedora têm o
whisper.cpp nos repositórios; o pacote pode chamar o programa de `whisper-cpp`, que também
serve. Versões antigas do whisper.cpp também funcionam (o Wisp se ajusta ao que elas aceitam).

Para conferir se está tudo certo: **Configurações → Voz → Testar voz** grava 3 s e mostra o que
o whisper.cpp entendeu, quão alto o som chegou e quanto a transcrição demorou, com uma dica
quando algo parece errado (o microfone quase mudo, um modelo lento demais). Num computador mais
fraco, o modelo `base` (troque `small` por `base` nos comandos acima e em `whisperModel`)
responde bem mais rápido.

Para o Wisp falar as respostas (opcional), instale o Piper (`pipx install piper-tts`) e uma voz
em português, como a `pt_BR-faber-medium` (o `.onnx` e o `.onnx.json`), em
`~/.local/share/wisp/voz/`. Depois, ponha `"voiceReplies": true` no `config.json`. As vozes estão
em [huggingface.co/rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR).

**No Windows,** a pasta da voz é `%LOCALAPPDATA%\Wisp\Voz`. Baixe o `whisper-bin-x64.zip` das
[versões do whisper.cpp](https://github.com/ggml-org/whisper.cpp/releases) e extraia em
`%LOCALAPPDATA%\Wisp\Voz\whisper`, e o modelo
[`ggml-small.bin`](https://huggingface.co/ggerganov/whisper.cpp/tree/main) em
`%LOCALAPPDATA%\Wisp\Voz`:

```powershell
$voz = "$env:LOCALAPPDATA\Wisp\Voz"
New-Item -ItemType Directory -Force $voz | Out-Null
Expand-Archive "$HOME\Downloads\whisper-bin-x64.zip" "$voz\whisper"
Invoke-WebRequest https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin -OutFile "$voz\ggml-small.bin"
```

O Wisp acha o `whisper-cli.exe` no `PATH` e nessa pasta (e em `whisper\Release`, como o zip o
traz). Para o Piper, o `piper.exe` vai em `%LOCALAPPDATA%\Wisp\Voz\piper` (ou no `PATH`, pelo
`pip install piper-tts`), e a voz (o `.onnx` e o `.onnx.json`) em `%LOCALAPPDATA%\Wisp\Voz`. O
Windows precisa deixar os apps usarem o microfone (Configurações → Privacidade → Microfone →
**Permitir que aplicativos da área de trabalho acessem o microfone**).

#### Ditar em qualquer programa (Fase 53)

Com a voz instalada, em **Configurações → Atalhos e sistema → Ditar em qualquer programa**,
escolha um atalho (por exemplo, Ctrl+Alt+D; vem desligado). Segure o atalho, fale e solte: o que
você disse, transcrito na sua máquina, é colado no programa da frente (o editor, o navegador, o
chat), sem passar pela conversa. **Trocas do ditado**, logo abaixo, corrige o que o whisper erra
sempre: uma por linha, `dito = escrito` (por exemplo, `uisp = Wisp`), como palavra inteira.

O Wisp cola pela área de transferência e aperta o Ctrl+V: no X11 pelo `xdotool`, no Wayland pelo
`wtype` (ou o `ydotool`) e no Windows pelo próprio Windows; logo depois, a área de transferência
volta a ser a de antes. Sem nenhum deles instalado, o texto fica copiado e uma notificação diz para
colar. Num terminal, onde colar é Ctrl+Shift+V, cole à mão.

### OpenRouter (experimental)

Em vez da assinatura do Claude, uma conversa pode ir pela [OpenRouter](https://openrouter.ai),
com a sua chave e qualquer modelo de lá. O cérebro continua sendo o Claude Code: as ferramentas,
os cards de permissão e os modos funcionam igual, mas ele fala com a OpenRouter (pelo endereço
compatível com a API da Anthropic) e o custo é por uso, na sua conta de lá.

1. Crie uma chave em [openrouter.ai/keys](https://openrouter.ai/keys) e ponha créditos na conta.
2. Em **Configurações → OpenRouter (experimental)**, cole a chave e clique em **Guardar**. O Wisp
   confere a chave na OpenRouter e a guarda no chaveiro do sistema; ela nunca vai para o
   `config.json`, para os argumentos de um processo nem para o registro.
3. Na pílula **Assinatura**, abaixo da caixa de texto, escolha **OpenRouter**. A conversa
   recomeça (a de antes fica no histórico). Para que as conversas novas já comecem por lá, use
   **Conversas novas vão por** nas configurações.
4. Na pílula do modelo, busque um modelo (a lista mostra o preço por milhão de tokens, de
   entrada e de saída) ou digite o id dele, como aparece no site (`provedor/modelo`).

O modelo precisa aceitar ferramentas (a OpenRouter mostra isso na página de cada um), e modelos
de outras empresas costumam se sair pior com as ferramentas do Claude Code do que o Claude. No
cabeçalho, a pílula do uso do plano vira a do custo estimado da conversa, pelos preços que a
OpenRouter publica; o valor cobrado de verdade fica no painel dela. As conversas pela OpenRouter
usam uma pasta de configuração do Claude Code só delas (`~/.local/share/wisp/openrouter-claude`),
então o login da assinatura nunca é tocado.

### Prompts salvos e tarefas agendadas

- **Prompts salvos:** pedidos prontos no menu da barra. Digite `/` na caixa e o nome (`/diff`,
  `/commit`, `/explica` vêm de exemplo): o texto vai para a caixa com as variáveis preenchidas, para
  você revisar e mandar com Enter; nada sai sem você mandar. As variáveis são `{pasta}` (a pasta da
  conversa; sem uma, a pessoal), `{copiado}` (o que você copiou; a área de transferência só é lida
  nessa hora), `{data}` e `{hora}`; em inglês, `{folder}`, `{clipboard}`, `{date}` e `{time}` (as
  duas formas valem sempre). Um prompt com o nome de um comando do Claude Code passa na frente dele
  no menu do Wisp. A lista fica em **Configurações → Prompts salvos**.
- **Explicar a seleção** (Fase 45, **Ctrl+Alt+E**, `selectionShortcut`): marque um texto em
  qualquer programa e aperte o atalho: ele vai para uma conversa nova, com o pedido de explicar na
  caixa (troque por "traduza", "corrija"… e mande). No Linux, vem da seleção primária (sem
  copiar); no Windows, o Wisp aperta Ctrl+C por você e devolve a área de transferência como estava.
- **Modo foco** (Fase 45): no menu do mascote ou da bandeja, **Modo foco** → 25 ou 50 minutos: o
  Wisp fica quieto (sem notificações nem sons; os cards esperam no painel) e, no fim, comemora.
- **Tarefas por evento** (Fase 44): no lugar do horário, o **Quando** da tarefa pode ser uma
  revisão num PR seu ou um CI seu que falhou (com os alertas do GitHub ligados), um arquivo novo
  numa pasta (os que já estavam lá não contam, e os que ainda baixam esperam) ou a tela
  desbloqueada. O `{evento}` do prompt diz o que aconteceu (o PR com o link, os arquivos novos).
  Cada tarefa por evento roda no máximo uma vez a cada 5 minutos, também no modo Pedir.
- **Tarefas agendadas:** um prompt que roda sozinho num horário e em dias da semana ("todo dia útil
  às 9h, o resumo dos PRs"), em **Configurações → Tarefas agendadas**. Na hora, ela abre uma aba
  com o nome dela, **sempre no modo Pedir** (mesmo que o padrão seja outro): o que mexer no
  computador vira card e espera o seu clique, ou vai para a notificação e para o celular, se
  ligados, como qualquer card. Com você olhando o painel, a aba nova abre sem tirar a que está à
  vista. Uma pasta (opcional) faz a conversa rodar nela, como **Abrir uma pasta numa conversa**.
  Com o Wisp fechado (ou o computador desligado) na hora, a tarefa roda quando ele abrir, até 2
  horas depois; mais tarde, fica para a próxima. **Rodar agora** testa a tarefa na hora. Valem
  `{pasta}`, `{data}` e `{hora}`; `{copiado}` não (a área de transferência não é lida sem você).

### Notificações e cards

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

### Aprovar pelo celular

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

### Conversar pelo celular, na rede local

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

### GitHub, agenda e resumo da semana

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

### A ilha

Em **Configurações → Mascote e sons** (ou no botão direito do mascote), **Ilha no topo** troca o
mascote flutuante por uma cápsula no centro do topo da tela, com o Wisp em miniatura, uma linha de
estado e uma bolinha para cada coisa ativa (o que trabalha, o que espera você, a música tocando).
Com o cursor em cima, ela espia: a linha de estado cresce. Ela também espia sozinha numa resposta
pronta, num lembrete ou num alerta.

**O clique abre a ilha** (Fase 37, inspirada na ilha do [Coucou](https://github.com/Louis-CFM/coucou)):

- **Início:** à esquerda, o cartão do que está em foco; à direita, as pílulas do resto (um clique
  troca o foco).
  - Uma **conversa** do Wisp ou uma **sessão** do Claude Code no terminal mostra o estado e os
    últimos passos ao vivo ("Editar app.ts +12 −3", "Rodar npm test"); quando acaba, o começo da
    resposta. O **↗** abre a conversa no painel, ou traz o terminal da sessão para a frente.
  - A **música** mostra a capa, a faixa, o artista e o player, a barra de progresso (um clique ou
    arraste pula para o ponto), anterior, tocar e pausar, próxima, aleatório, repetir (a lista ou a
    música) e o volume. A pílula da música tem tocar e próxima.
- **Um pedido de permissão** abre a ilha sozinho (com o painel fora da frente; com ele à vista, o
  card já está lá e a ilha só espia), com o comando ou o arquivo em jogo e **Negar**, **Permitir**
  e **Sempre** (o mesmo "sempre" do card). Os botões valem um instante depois do cartão aparecer.
  O pedido segura a ilha aberta até a resposta. **Uma pergunta** do Claude mostra as opções (uma ou
  várias) e **Responder**. O plano e a confiança numa pasta vão para o painel (**Ver no painel**).
- **⌃** recolhe a ilha sem responder: o pedido continua esperando (no painel e na cápsula), e abrir
  a ilha de novo o mostra.
- **Ajustes:** os sons e o volume deles, depois de quanto tempo ela recolhe (10, 15 ou 30 s sem o
  cursor, com uma barrinha da contagem), **Abrir ao passar o mouse** (o cursor abre a ilha inteira,
  e ela recolhe logo que ele sai, a não ser que você clique dentro) e, no Linux, **Capas das
  músicas pela internet** (desligado: o Wisp não acessa a rede para isso; as capas locais e as do
  Windows aparecem sempre).
- No cabeçalho, **Abrir o painel** abre o painel logo abaixo da ilha, e o alto-falante liga e
  desliga os sons.

**A ilha, parte 2** (Fase 38):

- **Perguntar:** a terceira tela da ilha. No Windows (e no macOS), uma caixa de texto: o **Enter**
  manda (o Shift+Enter quebra a linha) para a conversa da aba em foco do painel, ou para uma nova se
  ela estiver ocupada, sem abrir o painel; a resposta aparece embaixo, com os passos ao vivo e o
  texto chegando. O microfone fala com o Wisp pela ilha (a voz vai como pergunta, do mesmo jeito).
  No Linux, a janela da ilha não recebe o teclado: o Perguntar oferece **Falar** e **Escrever no
  painel**.
- **Soltar arquivos:** um arquivo solto na ilha aberta abre o Perguntar com ele, para ir junto com a
  próxima pergunta (o × tira); **Escrever no painel** leva os soltos para a caixa do painel. Com a
  ilha recolhida, soltar no mascote anexa no painel, como antes.
- **O diff na ilha:** um clique num passo com +N −M ("Editar app.ts +2 −1") abre o diff dele na
  própria ilha, com as linhas que entraram e saíram; o **‹** volta.
- **Mais pílulas:** **Plano** (o uso do plano do Claude, na janela de 5 horas e na da semana, com
  quando volta; vem das respostas do Claude Code), **GitHub** (com os alertas do GitHub ligados: os
  seus PRs abertos com o CI e a revisão, e os que pedem a sua; um clique abre no navegador),
  **Agenda** (com a agenda ligada: os compromissos das próximas 24 horas) e a **versão nova** do
  Wisp (com o aviso de versão ligado), com **Atualizar** e **Reiniciar o Wisp** onde o Wisp se
  atualiza sozinho, ou o link do release.
- **Atalhos:** **Ctrl+Alt+K** abre a ilha no Perguntar de qualquer lugar e recolhe de novo
  (`islandShortcut`; um pedido esperando aparece primeiro). Com a ilha com o teclado (no Windows,
  depois do Perguntar), **Esc** fecha o diff ou recolhe, e **Ctrl+←** e **Ctrl+→** trocam de
  pílula (na caixa de texto, elas andam pelas palavras).

### Paleta de comandos

**Ctrl+P** no painel (no modo terminal, **Ctrl+Shift+P**) ou **Ctrl+Alt+P** de qualquer lugar abre
uma busca só para tudo: as abas, as ações do Wisp (nova conversa, abrir uma pasta, buscar ou
exportar a conversa, compactar, o modo e o modelo da conversa, dividir o painel, as telas, os sons
e o idioma), os prompts salvos, as tarefas agendadas, as sessões do terminal, os projetos e as
conversas do histórico. A busca não liga para acentos e quer todas as palavras ("modo plan",
"tubaroes"); com 3 letras ou mais, ela também olha o que foi dito nas conversas e mostra o trecho.
As setas escolhem, o **Enter** faz e o **Esc** fecha só a paleta. Um prompt salvo vai preenchido
para a caixa, para revisar e mandar com mais um Enter; uma tarefa roda na hora, numa aba nova. O
atalho global troca em **Configurações → Atalhos e sistema → Paleta de comandos**, e o
`wisp --palette` faz o mesmo (para ligar a um atalho do sistema).

**Os utilitários (Fase 105):** na paleta, `jwt <token>`, `b64 <texto>`, `url <texto>` ou
`hex <texto>` decodificam; `b64enc`, `urlenc` e `hexenc` codificam; `hash <texto>` dá os quatro
hashes (ou só um: `md5`, `sha1`, `sha256`, `sha512`). Um JWT colado sozinho já aparece lido, com a
validade. O resultado vem no alto da lista, e o **Enter** copia.

### O comando `wisp`

O comando `wisp` abre o Wisp ou fala com o que já está aberto. O .deb o põe em `/usr/bin`; em todo
caso, o Wisp escreve um em `~/.local/share/wisp/bin/wisp` a cada abertura (é o que o menu de apps e o
início com o sistema usam):

```sh
wisp --toggle                      # abre ou fecha o painel
wisp --show                        # mostra o painel
wisp --new                         # começa uma conversa nova
wisp --palette                     # abre o painel na paleta de comandos
wisp --ask "que horas são em Tóquio?"   # manda uma pergunta
```

Dá para ligar esses comandos a atalhos nas configurações do sistema. **Iniciar com o sistema** fica
na bandeja e no botão direito do mascote.

## Atalhos

| Onde           | Atalho                          | O que faz                                                     |
| -------------- | ------------------------------- | ------------------------------------------------------------- |
| Qualquer lugar | Ctrl+Alt+W                      | Abre e fecha o painel (`shortcut` no `config.json`)           |
| Qualquer lugar | Ctrl+Alt+Espaço                 | Segure e fale; um toque ouve até você parar (`voiceShortcut`) |
| Qualquer lugar | Ctrl+Alt+P                      | Abre a paleta de comandos (`paletteShortcut`)                 |
| Qualquer lugar | Ctrl+Alt+K                      | Abre a ilha no Perguntar, e recolhe (`islandShortcut`)        |
| Qualquer lugar | Ctrl+Alt+R                      | Recorta uma área da tela para a conversa (`areaShortcut`)     |
| Qualquer lugar | Ctrl+Alt+E                      | Explica o texto selecionado (`selectionShortcut`)             |
| Qualquer lugar | Ctrl+Alt+J                      | Mostra a janela da frente ao Claude (`windowShortcut`)        |
| Ilha aberta    | Esc / Ctrl+← e Ctrl+→           | Recolhe (ou fecha o diff) / troca de pílula (Windows)         |
| Caixa de texto | Enter / Shift+Enter             | Envia / quebra a linha                                        |
| Caixa de texto | Shift+Tab                       | Passa para o próximo modo de permissão                        |
| Caixa de texto | `/`                             | Os comandos com barra (setas escolhem, Tab completa)          |
| Caixa de texto | Ctrl+V                          | Cola texto, ou uma imagem como anexo                          |
| Caixa de texto | ↑ (com a caixa vazia)           | Edita a última mensagem (Esc desiste)                         |
| Painel         | Ctrl+P (terminal: Ctrl+Shift+P) | Abre a paleta de comandos                                     |
| Painel         | Esc                             | Fecha o painel (ou volta do histórico, ou desiste da voz)     |
| Painel         | Ctrl+K                          | Conversa nova na aba                                          |
| Painel         | Ctrl+F                          | Busca na conversa (Enter: o próximo; Esc: fecha)              |
| Painel         | Ctrl+Shift+E                    | Exporta a conversa em Markdown                                |
| Painel         | Alt+P                           | Vai para o card que espera resposta                           |
| Painel         | Ctrl+mais / Ctrl+menos / 0      | Aumenta / diminui / volta ao normal o tamanho do painel       |
| Painel         | Ctrl+T / Ctrl+W                 | Abre / fecha uma aba                                          |
| Painel         | Ctrl+Tab, Ctrl+1…9              | Troca de aba                                                  |
| Painel         | Ctrl+\\ / Ctrl+Shift+\\         | Divide o painel em foco ao lado / embaixo                     |
| Painel         | Alt+Shift+setas                 | Vai para o painel vizinho                                     |
| Painel         | Ctrl+M                          | Liga e desliga os sons                                        |
| Painel         | Ctrl+Shift+B                    | Abre e fecha a bancada (navegador e terminal)                 |
| Bancada        | F5, Ctrl+R (no navegador)       | Recarrega a página                                            |
| Modo terminal  | Esc, Ctrl+C                     | Interrompe o Claude Code (as teclas são dele)                 |
| Modo terminal  | Ctrl+Shift+C / Ctrl+Shift+V     | Copia a seleção / cola                                        |
| Terminais      | Ctrl+Shift+F                    | Busca no terminal (Enter, Shift+Enter, Esc)                   |
| Terminais      | Ctrl+clique num endereço        | Abre o localhost na bancada; o resto, no navegador            |

## O mascote

O Wisp é um **fogo-fátuo** (o _will-o'-the-wisp_ do nome): uma chaminha azul de três pontas
(`#67E8F9` → `#06B6D4`), com o miolo claro onde ficam os olhos escuros, uma faísca flutuando acima
da ponta e "bits" em órbita, tudo com um glow suave. A chama tremula de leve (mais depressa quando
ele trabalha). Ele acompanha a conversa:

| Estado            | Como fica                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Ocioso            | Flutua, a chama tremula, a faísca respira, os olhos piscam e olham em volta                           |
| Falando           | O brilho pulsa no ritmo do texto e a boca abre e fecha                                                |
| Trabalhando       | A chama tremula mais rápido, os bits orbitam mais rápido e a faísca pisca                             |
| Pedindo permissão | Âmbar (`#FBBF24`), olhos brilhando virados para o painel, boquinha de gato e um "?" do lado do painel |
| Feliz             | Dá dois pulinhos, os olhos viram `^ ^` e solta bits (por uns 2 s, no fim de uma resposta)             |
| Erro              | Fica coral (`#F87171`), treme e os olhos viram `x x` (por uns 5 s)                                    |
| Cochilando        | A cabeça pende, a faísca apaga, os olhos viram traços e uns "z" sobem; depois, tudo para              |

E reage a quem mexe com ele:

| Reação        | Quando                                        | Como fica                                                        |
| ------------- | --------------------------------------------- | ---------------------------------------------------------------- |
| Cutucada      | Um clique (o mesmo que abre e fecha o painel) | Amassa e aperta os olhos (`> <`)                                 |
| Bravo         | Segundo clique rápido                         | Olhos vermelhos e inclinados, bufa e mostra uma veia de bravo    |
| Tonto         | Terceiro clique rápido em diante              | Olhos em espiral, estrelinhas rodando e um balanço               |
| Carinho       | Cursor parado em cima dele por 2 s            | Olhos `^ ^`, bochechas rosadas, coraçõezinhos e um aconchego     |
| Saudação      | O app abriu                                   | Aparece num pulo, acena com a faísca, sorri e diz "oi!"          |
| Susto         | Acordou                                       | Pula, os olhos abrem de uma vez e a faísca volta com uma molinha |
| Olhos atentos | Um arquivo arrastado por cima                 | Arregala os olhos e estica, com a faísca em pé                   |
| Gole          | Soltou o arquivo                              | O arquivo voa para dentro dele, que engole e brilha              |
| Lembrete      | Chegou a hora de um lembrete                  | Faísca âmbar, um sininho tocando ao lado e um chacoalhão         |
| Dança         | Um player de música está tocando              | Dança no ritmo (a escolhida nas configurações), com notas        |
| Recado        | Arrastado com o Ctrl e solto numa janela      | Leva o print da janela para a conversa e volta para o lugar      |
| Novidade      | Há versão nova, ou o Wisp acabou de atualizar | Fica animado (Fase 52); a notificação leva ao que mudou          |

As cores ficam em variáveis no topo de `src/renderer/mascot/styles/body.css`, então cada estado só
precisa trocá-las. O desenho dos olhos vem do atributo `data-eyes`, que junta o estado e a reação
do momento.

**Emoções e danças.** As ações do [ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase)
(o kit de animação do Clawd, de John Heibel, licença MIT) valem para os três avatares. São **31
emoções** (feliz, animado, rindo, apaixonado, tímido, orgulhoso, convencido, aliviado, triste,
chorando, bravo, furioso, com medo, surpreso, confuso, pensando, com uma ideia, decidido, com sono,
entediado, nervoso, desconfiado, com nojo, tonto, descolado, deslumbrado, nocauteado, brincalhão,
aprontando, esperançoso e o neutro), cada uma com:

- **rosto:** 24 desenhos de olhos (de coração, de estrela, em espiral, chorando, de óculos
  escuros…) e 16 bocas (sorriso, gargalhada, dentes cerrados, língua de fora, bocejo…), escuros
  no corpo claro;
- **cor:** o casco puxa para a cor da emoção (azulado na tristeza, vermelho na fúria, dourado no
  orgulho, verde no nojo), com sombra na testa nas tristes e bochechas acesas nas fofas;
- **sinal no ar:** 18 deles, pintados (um "!", um "?", gota de suor, reticências, uma lâmpada que
  acende no lugar da luz de cima, uma nuvem de chuva, vapor saindo da cabeça, notas, corações…);
- **corpo:** uma pose e um jeito de mexer no ritmo (quica de alegria, pende de tristeza, treme de
  raiva, pula de um lado para o outro brincando), com os bracinhos do fantasminha e a luz de cima
  do fogo e da geleca fazendo as vezes dos braços do Clawd.

A troca é atuada, como no kit: os olhos apertam e o corpo encolhe um instante antes, o rosto troca
com os olhos fechados, e vem um susto do tamanho da emoção nova, que balança e assenta. As **12
danças** são quicar, pular, mãos para o alto, balançar, girar (fica de lado, de costas e volta),
acenar, andar, correr, de leve, pisar forte, requebrar e "de tudo um pouco", que troca a cada
dois compassos.

O Claude mostra uma emoção (ou dança, se você pedir) pela ferramenta `express`, sem card: ela só
mexe no desenho. Em **Configurações → Mascote e sons** fica a galeria, para ver cada uma, e a
dança de quando toca música. A reação a um clique ganha da emoção, e um pedido de permissão, um
erro ou o cochilo também: esses são avisos. Os estados ganharam rosto: falando, a boca mexe;
trabalhando, a boca fica reta; feliz, sorri; no erro, a boca treme.

Tudo isso é SVG e CSS, como o resto do mascote: o que se mexe sem parar usa só `transform` e
`opacity`, e nada dele roda no cochilo. Com **Menos movimento**, o rosto e a cor mudam, mas o
corpo e os sinais ficam parados.

**Avatares.** No botão direito do mascote (ou na bandeja), **Avatar** troca o fogo-fátuo pela
**geleca**, um corpinho gelatinoso verde-água que respira amassando, com bolhas presas dentro, uma
pocinha embaixo e uma bolha de luz flutuando em cima; ou pelo **fantasminha**, um fantasma
branco-lavanda, com bracinhos e uma chama flutuando em cima da cabeça. Todos têm os mesmos estados e
reações (ficam âmbar pedindo permissão, coral no erro, cochilam, dançam, usam o gorro), e a ilha e o
avatar do painel acompanham. A troca vale na hora e também fica em **Configurações → Mascote e
sons**. A gotinha robô, o avatar até a versão anterior, saiu: quem a usava abre no fogo-fátuo.

Para criar outro avatar: o corpo vai em `src/renderer/mascot/Bodies.tsx` (no mesmo espaço de
128 × 128, com os olhos no lugar dos outros), as cores de repouso em `styles/avatars.css`, num
`:where(.avatar-nome)` (para os estados continuarem pintando por cima), e o nome e o contorno em
`src/shared/avatars.ts`.

## Configuração

Fica em `~/.config/wisp/config.json` e é criada com os padrões na primeira execução:

```json
{
  "claudePath": "claude",
  "editorCommand": "code",
  "projectRoots": ["~/projetos"],
  "mascotPosition": null,
  "extraAllowedTools": [],
  "enabledMcpServers": [],
  "model": null,
  "permissionMode": "default",
  "sound": true,
  "volume": 0.5,
  "sleepAfterMinutes": 3,
  "accessory": "auto",
  "avatar": "fogo",
  "dance": "mix",
  "shortcut": "Ctrl+Alt+W",
  "paletteShortcut": "Ctrl+Alt+P",
  "clipboardChip": true,
  "terminalCommand": null,
  "browserAutomation": false,
  "browserExecutable": null,
  "voiceShortcut": "Ctrl+Alt+Space",
  "voiceReview": false,
  "whisperPath": "whisper-cli",
  "whisperModel": "~/.local/share/wisp/voz/ggml-small.bin",
  "voiceLanguage": "pt",
  "quickCommands": true,
  "voiceReplies": false,
  "piperPath": "piper",
  "piperModel": "~/.local/share/wisp/voz/pt_BR-faber-medium.onnx",
  "demo": false,
  "compact": false,
  "islandAutoClose": 15,
  "islandHoverOpen": false,
  "islandCovers": false,
  "islandShortcut": "Ctrl+Alt+K",
  "github": false,
  "calendar": false,
  "calendarFiles": [],
  "calendarLinks": [],
  "calendarAlertMinutes": 10,
  "weeklySummary": true,
  "usageAlerts": true,
  "provider": "subscription",
  "openrouterModel": null,
  "decisions": { "provider": null, "model": null, "heartbeat": false, "heartbeatThreshold": 0.3 },
  "phoneApprovals": false,
  "phoneServer": "https://ntfy.sh",
  "phoneAfterSeconds": 60,
  "updateCheck": false,
  "theme": "system",
  "highContrast": false,
  "reduceMotion": false,
  "panelZoom": 1,
  "tabSleepMinutes": 20,
  "notifyApprovals": true,
  "quietWithDnd": true,
  "language": "auto",
  "prompts": [{ "name": "diff", "text": "Revise as mudanças ainda não commitadas em {pasta}…" }],
  "scheduledTasks": []
}
```

A tela de configurações (o botão de ajustes no topo do painel, ou **Configurações…** no menu do
mascote) muda quase tudo daqui, campo a campo: o que estiver errado ela recusa, com o motivo, e
o que passar vai para o arquivo na hora, sem mexer no resto dele. Os caminhos de programas
(`claudePath`, `browserExecutable`, `whisperPath`, `whisperModel`, `piperPath` e `piperModel`)
ficam só no arquivo.

`mascotPosition` é atualizada sempre que você solta o mascote. Para ele voltar ao canto
padrão, troque por `null`. Se um campo tiver um valor inválido, o Wisp avisa no chat (e no
terminal) e usa o padrão daquele campo, sem apagar o que você escreveu. Se o arquivo não for um JSON válido,
ele continua com a configuração anterior (ou com os padrões, se acabou de abrir) e não
sobrescreve o arquivo até você corrigir.

Dá para editar o arquivo com o Wisp aberto:

- `projectRoots`, `editorCommand`, `sound`, `volume`, `sleepAfterMinutes`, `accessory`,
  `avatar`, `dance`, `shortcut`, `clipboardChip`, `terminalCommand`, as opções de voz e as de
  aparência valem na hora;
- `model`, na próxima mensagem;
- `browserAutomation`, `browserExecutable` e `enabledMcpServers`, na próxima conversa (Ctrl+K);
- `claudePath` e `extraAllowedTools`, na próxima vez que o app abrir.

`model` é o modelo do Claude: `null` usa o padrão do seu Claude Code, e a pílula acima da caixa
de texto troca entre `"haiku"`, `"sonnet"`, `"opus"` e `"fable"`. No arquivo, também vale o nome
completo de um modelo (`"claude-sonnet-5-5"`).

`permissionMode` é o modo com que as conversas novas começam: `"default"` (Pedir),
`"acceptEdits"` (Aceitar edições), `"plan"` (Planejar) ou `"auto"` (Automático). A pílula ao
lado da do modelo troca o modo de cada conversa na hora (Shift+Tab na caixa de texto passa para o
próximo), e as abas guardam o seu ao fechar o Wisp. O modo que pula todas as permissões
(`bypassPermissions`) não existe no Wisp.

- **Pedir:** todo comando, edição e app passa pelo card.
- **Aceitar edições:** criar e editar arquivos na pasta pessoal e nas `projectRoots` passa sem
  card, menos os ocultos e o que fica dentro de pastas ocultas (`~/.bashrc`, `~/.config`,
  `.git`, `.env`). Comandos e apps continuam pedindo.
- **Planejar:** o Claude só lê e pesquisa, e mostra o plano num card para você aprovar.
- **Automático:** o classificador do Claude Code decide: o que você pediu roda sem card, e o
  que parece arriscado ou fora do pedido ele barra ou pergunta. Os apps (`open_app`), o print
  da tela e as outras ferramentas do Wisp continuam pedindo.

`claudePath` é o comando do Claude Code. Um app aberto pelo menu do sistema recebe um `PATH` curto,
então um nome simples é procurado em vários lugares:

- no `PATH`;
- em `~/.local/bin` e `~/.claude/local`, onde fica o instalador oficial;
- nas pastas do npm global, Volta, Bun, pnpm, Yarn, asdf e mise;
- nas versões do nvm e do fnm, da mais nova para a mais antiga.

Se o `config.json` for um link simbólico (comum em quem versiona os dotfiles), o Wisp grava no
arquivo de destino e mantém as permissões dele.

`projectRoots` são as pastas onde o Wisp procura projetos: pastas com `.git` até dois níveis
abaixo delas (pulando pastas ocultas, `node_modules`, `build` etc.). Só projetos dentro delas
podem ser abertos. `editorCommand` é o comando do editor, com argumentos se precisar (`code -n`,
`codium`, `flatpak run com.visualstudio.code`); a pasta do projeto vai como último argumento.

Ferramentas em `extraAllowedTools` passam a rodar sem o card, além das já liberadas. Por
exemplo, `"mcp__desktop__open_app"` para abrir apps sem perguntar (vale também para o "abre o X"
falado). Comandos `Bash` são a exceção: pedem permissão mesmo listados aqui, menos no modo
Automático, em que quem decide é o Claude Code.

`enabledMcpServers` são os nomes dos servidores MCP do seu Claude Code (os do `~/.claude.json`)
que entram nas conversas do Wisp; os outros ficam de fora (veja
[Servidores MCP](#servidores-mcp)).

`sound` liga e desliga os sons; o botão de mudo do painel, o Ctrl+M e o item **Sons** dos menus
mudam esse campo. `volume` vai de 0 a 1. `sleepAfterMinutes` são os minutos sem nada acontecer
(e com o cursor longe) até o mascote cochilar; `0` desliga o cochilo. `accessory` é `"auto"`
(gorro de 1º de dezembro a 6 de janeiro, óculos no verão), `"none"`, `"christmas"` ou `"summer"`.
`avatar` é `"fogo"` (o fogo-fátuo, o padrão), `"geleca"` ou `"fantasma"` (o fantasminha); o
`"robo"` de antes (a gotinha) vira `"fogo"`. `dance` é a dança de quando toca
música: `"mix"` (de tudo um pouco, o padrão), `"bounce"`, `"hop"`, `"roof"`, `"sway"`, `"spin"`,
`"wave"`, `"walk"`, `"run"`, `"idle"`, `"stomp"` ou `"shimmy"`.

`language` é `"auto"` (o idioma do sistema, pelo `LC_ALL`, `LC_MESSAGES` ou `LANG`: português
para `pt*`, inglês para os outros), `"pt"` ou `"en"`. Vale ao abrir o Wisp de novo.

`theme` é `"system"` (o tema do sistema), `"light"` ou `"dark"`. `highContrast` e `reduceMotion`
ligam o alto contraste e o reduzir animações além do que o sistema pede (com o sistema pedindo,
eles valem mesmo desligados aqui). `panelZoom` é o tamanho do painel, de `0.7` a `2`.

`tabSleepMinutes` são os minutos sem uso até uma aba dormir: o Claude Code dela sai (a memória
volta para o sistema) e a próxima mensagem o sobe de novo, na mesma conversa. `0`: nunca. Uma aba
trabalhando, com um card esperando, com uma tarefa em segundo plano (um servidor que o Claude
subiu) ou no modo terminal não dorme.

`prompts` são os prompts salvos (`name`: letras minúsculas, números e hífens; `text`: até 4.000
caracteres; até 50). `scheduledTasks` são as tarefas agendadas, cada uma com `id`, `name`,
`prompt`, `time` (`"HH:MM"`), `days` (de `0`, domingo, a `6`, sábado), `folder` (ou `null`) e
`enabled`; até 20. Com `"inCopy": true` e a pasta de um repositório do Git, a tarefa roda numa
cópia, como um cartão do quadro que cai em Revisar (Fase 114). A última vez que cada uma rodou fica em `~/.local/share/wisp/tarefas.json`.

`notifyApprovals` faz o card que espera, com você longe do painel, virar também uma notificação
do sistema com Permitir e Negar (veja [Notificações e cards](#notificações-e-cards)).

Para trocar um som, ponha em `~/.config/wisp/sounds/` um arquivo com o nome dele: `abrir`,
`fechar`, `enviar`, `pronto`, `pedido`, `erro`, `cutucada`, `tonto`, `carinho`, `oi`,
`absorver` ou `lembrete`. Valem `.ogg`, `.oga`, `.opus`, `.wav`, `.mp3`, `.flac`, `.m4a` e `.webm`, até 2 MB.
O Wisp acompanha a pasta, então vale na hora. Apagar o arquivo traz o som do Wisp de volta.

`shortcut` é o atalho global que abre e fecha o painel, no formato do Electron (`"Ctrl+Alt+W"`,
`"Super+Space"`); `null` desliga. No Wayland, quem liga o atalho é o sistema, pelo portal
`GlobalShortcuts`: o GNOME e o KDE mostram uma janela pedindo permissão, onde dá para escolher
outra tecla. O KDE lembra da resposta; o GNOME, por enquanto, pergunta de novo a cada abertura do
Wisp. Se isso incomodar, ponha `"shortcut": null` e ligue um atalho do sistema
(**Configurações → Teclado → Atalhos personalizados** no GNOME) ao comando
`~/.local/share/wisp/bin/wisp --toggle`. `paletteShortcut` é o atalho global da paleta de comandos,
do mesmo jeito (o comando do sistema, nesse caso, é o `wisp --palette`).

`quietWithDnd` (ligado por padrão) deixa o Wisp quieto com o "não perturbe" do desktop: nada de
notificações nem de sons. O estado vem do KDE (a propriedade `Inhibited` do servidor de
notificações) ou do GNOME (a chave `show-banners` de `org.gnome.desktop.notifications`, pelo portal
de configurações), e as mudanças chegam por sinal do D-Bus.

`clipboardChip` liga o chip "usar o que você copiou" do painel. O Wisp só olha a área de
transferência quando o painel ganha o foco, e nada sai do computador até você clicar no chip e
enviar a mensagem. `terminalCommand` é o terminal que o Claude abre: `null` escolhe pelo desktop
(Ptyxis, Console ou GNOME Terminal no GNOME; Konsole no KDE; o do `$TERMINAL`, se houver; no
Windows, o Windows Terminal, o PowerShell ou o cmd) ou um comando com argumentos, como `"kitty"`
ou `"konsole --workdir {dir}"` (`{dir}` vira a pasta). No Windows, o comando é um programa com
janela (`"wt -d {dir}"`, `"wezterm-gui start --cwd {dir}"`), nunca um `.cmd` ou `.bat`.

`browserAutomation` liga o navegador do Claude: um Chrome ou Chromium separado, com perfil
próprio em `~/.local/share/wisp/navegador`, que o Claude controla pelo
[Playwright MCP](https://github.com/microsoft/playwright-mcp). Você vê a janela e pode entrar em
sites nela; os logins ficam só nesse perfil. `browserExecutable` é o caminho do navegador; com
`null`, o Wisp procura o Chrome, o Chromium, o Brave, o Edge ou o Vivaldi no `PATH` (os do Snap
não servem: o confinamento não deixa usar o perfil); no Windows, nas pastas onde os instaladores
os põem (Program Files e `%LOCALAPPDATA%`).

`voiceShortcut` é o atalho de voz (segure enquanto fala; um toque ouve até você parar), no mesmo
formato do `shortcut`; `null` desliga. No Wayland, os dois atalhos aparecem na mesma janela do
sistema. O que for dito pelo atalho vai direto para o Claude; com `"voiceReview": true`, vai para
a caixa de mensagem, para você revisar. Pelo botão do microfone do painel, sempre vai para a
caixa. `whisperPath` e `whisperModel` são o programa e o modelo do whisper.cpp, e
`voiceLanguage`, o idioma da fala (`"pt"`, `"en"`… ou `"auto"`). `quickCommands` liga os comandos
rápidos (música, volume, abrir apps), que o Wisp resolve sem o Claude. `voiceReplies` faz o Wisp
falar a resposta do que foi pedido por voz, com o Piper de `piperPath` e a voz de `piperModel`.

O comando `~/.local/share/wisp/bin/wisp` abre o Wisp ou fala com o que já está aberto:
`--toggle` abre e fecha o painel, `--show` mostra, `--new` começa uma conversa nova (numa aba
nova, se a da frente já tiver uma), `--palette` abre a paleta de comandos e `--ask "texto"` manda uma pergunta. Ele é reescrito a cada abertura do app, assim como o
`~/.local/share/applications/io.github.rempel.Wisp.desktop` (a entrada no menu de apps). O
**Iniciar com o sistema** grava `~/.config/autostart/io.github.rempel.Wisp.desktop`. O Wisp nunca
sobrescreve um desses arquivos se ele não for dele (eles levam a linha `X-Wisp-Generated=true`).

`compact` liga a ilha: no lugar do mascote flutuante, uma cápsula no centro do topo do monitor
principal, com o Wisp em miniatura e uma linha de estado. Ela espia com o cursor, com a voz e por
alguns segundos numa resposta pronta, num lembrete ou num alerta; abre com o clique ou sozinha com
um pedido de permissão (veja [A ilha](#a-ilha)). Desligada, o mascote volta para o
`mascotPosition`. `islandAutoClose` é quantos segundos a ilha aberta espera, com o cursor fora,
para recolher (10, 15 ou 30); `islandHoverOpen` faz o cursor abrir a ilha inteira; e
`islandCovers` deixa a ilha mostrar as capas que os players dão pela internet (como as do Spotify
no Linux; desligado por padrão). `islandShortcut` é o atalho global que abre a ilha no Perguntar
(`null` desliga; só vale com a ilha ligada).

`provider` é por onde as conversas novas vão: `"subscription"` (o seu Claude Code, com a
assinatura) ou `"openrouter"` (experimental; veja [OpenRouter](#openrouter-experimental)). Cada
aba troca o seu na pílula do provedor. `openrouterModel` é o modelo da OpenRouter, como no site
(`"provedor/modelo"`); a pílula do modelo, numa conversa pela OpenRouter, grava aqui. A chave
nunca fica no arquivo: ela vai para o chaveiro do sistema pela tela de configurações.

`decisions` são as decisões rápidas com o Jev (Fases 115 e 116): `provider` é `null` (desligado,
o padrão), `"openrouter"` ou `"typesafe"`; `model` é o id do modelo (`null`: `typesafe/jev-1.14`
pela OpenRouter, `jev-1.14` pela TypeSafe); `heartbeat` faz o batimento perguntar ao Jev antes de
abrir o Claude; e `heartbeatThreshold` é a chance de haver algo abaixo da qual o Claude não abre,
de 0,05 a 0,95 (as configurações oferecem 0,15, 0,3 e 0,5). Os usos das Fases 117 a 120, cada um
`true` ou `false` (desligados por padrão): `github` (os avisos do GitHub), `results` (o resultado
das tarefas), `outside` (o texto de fora que o Claude lê), `models` (o modelo das tarefas) e
`issues` (a prioridade das issues). As chaves ficam no chaveiro; as
últimas 200 decisões, sem o estado, em `~/.local/share/wisp/decisoes.json`.

`updateCheck` liga o aviso de versão nova: uma vez por dia, o Wisp pergunta ao GitHub qual é a
última versão publicada e, se for mais nova, avisa numa notificação (uma vez por versão), com o
link da página dela. No AppImage, o diagnóstico ganha **Atualizar** (baixa, confere a assinatura e
troca o arquivo); no Windows, também (baixa o instalador, confere a assinatura e instala ao
reiniciar). Nada é baixado nem instalado sem o seu clique. Desligado, o Wisp não faz essa
consulta.

`phoneApprovals` é a aprovação pelo celular (veja [Aprovar pelo celular](#aprovar-pelo-celular)).
Ela liga pela tela de configurações, depois de o celular responder ao teste do pareamento; aqui,
dá para desligar. `phoneServer` é o servidor do ntfy do pareamento (trocar à mão pede parear de
novo) e `phoneAfterSeconds`, os segundos que um card espera antes de ir para o celular (`0`: só
com a tela bloqueada). Os tópicos e a ficha de acesso nunca ficam no arquivo: vão para o chaveiro
do sistema.

`github` liga os alertas do GitHub, pelo `gh` (GitHub CLI) já logado: o Wisp não guarda token
nenhum. A cada 3 minutos ele lê os seus PRs abertos e os que pedem a sua revisão (uma consulta
GraphQL) e avisa o que mudou: CI que falhou ou passou, aprovação, pedido de mudanças, comentário
e pedido de revisão. A última leitura fica em `~/.local/share/wisp/github.json`, para o que mudou
com o app fechado (até 12 horas) avisar quando ele abre. Para o GitHub Enterprise, vale o que o
`gh` usa (`GH_HOST`).

`calendar` liga a agenda, só leitura: as agendas do GNOME (pelo Evolution Data Server, as que
estão ligadas e visíveis no app Agenda) e os arquivos de `calendarFiles`: arquivos `.ics` ou
pastas com eles, como as do vdirsyncer (cada subpasta é uma agenda, com o nome do arquivo
`displayname`). `calendarLinks` são as agendas por endereço iCal (Fase 40), cada uma com `id` e
`name`: o endereço fica no chaveiro do sistema e entra pela tela de configurações (no Windows, que
não tem as agendas do GNOME, é o caminho para o Google e o Outlook). `calendarAlertMinutes` são os
minutos de antecedência do aviso (`0` não avisa).
Os compromissos de dia inteiro aparecem na lista, mas não avisam.

`weeklySummary` guarda as contagens da semana em `~/.local/share/wisp/atividade.jsonl` (9
semanas) e mostra o resumo no topo do histórico e numa notificação na segunda, depois das 9h.
Guarda só números e nomes: de ferramentas (`Edit`, `Bash`), de apps abertos (`firefox`) e de
pastas de projetos das sessões do terminal; nada do que foi escrito, nem comandos, nem caminhos.
Desligado, nada é registrado.

`demo` liga o modo demonstração: no lugar do Claude Code, respostas gravadas (em
`resources/demo/`) a algumas perguntas, com os cards de permissão de verdade, mas sem rodar nada.
Serve para ver o Wisp antes de instalar o Claude Code ou de fazer login. Ligar ou desligar
recomeça as conversas abertas, e nada da demonstração vai para o histórico.

O registro fica em `~/.local/state/wisp/wisp.log` (ou em `$XDG_STATE_HOME/wisp`): o que o Wisp
escreve no terminal, sem endereços, comandos, chaves ou tokens, e com `~` no lugar da sua pasta.
Passando de 512 KB, ele vira `wisp.log.1` e começa outro; os dois juntos nunca passam de 1 MB.

Os lembretes ficam em `~/.local/share/wisp/lembretes.json`. Os que venceram com o app fechado
aparecem quando ele abre, com a hora em que deviam ter avisado.

Os dados internos do Chromium (cache etc.) ficam em `~/.cache/wisp/electron`, fora da pasta
de configuração. O Claude Code roda em `~/.local/share/wisp/workspace/`, cujo `CLAUDE.md` define
a persona do Wisp. Ele é criado na primeira vez e depois você pode editá-lo à vontade.

Os anexos são copiados para `~/.cache/wisp/anexos/<id da conversa>/`. Quando o app abre, ele
apaga as pastas de conversas com mais de 7 dias. Imagens coladas com Ctrl+V, prints e textos do
chip esperam o envio em `~/.cache/wisp/anexos/colados/`; os que nunca foram enviados somem depois
de um dia.

As sessões do terminal usam:

- os hooks no `~/.claude/settings.json` (ou no `$CLAUDE_CONFIG_DIR`, se você o usa), que só
  entram e saem pela aba Sessões, com prévia e backup;
- o relay `~/.local/share/wisp/bin/wisp-hook`, que o Wisp reescreve sempre que abre;
- o socket `$XDG_RUNTIME_DIR/wisp/hooks.sock`, numa pasta só do seu usuário;
- a lista das sessões recentes, em `~/.local/share/wisp/sessoes.json`.

Uma sessão que já estava aberta quando os hooks foram instalados aparece a partir da próxima
mensagem dela.

O histórico fica em `~/.local/share/wisp/conversas/`, um arquivo por conversa, que só o seu
usuário lê. Ele guarda o que o painel mostrou; o contexto do Claude volta pelo próprio Claude
Code, que apaga as conversas antigas depois de um tempo (30 dias, por padrão, pelo
`cleanupPeriodDays` dele). Apagar uma conversa no Wisp tira ela do histórico do Wisp; a cópia
do Claude Code segue a regra dele.

A busca do histórico usa um índice do que foi dito em cada conversa, em `~/.cache/wisp/busca.json`
(só o seu usuário lê). Ele é refeito pelas conversas se sumir, só relê as que mudaram e perde na
hora uma conversa apagada.

## Privacidade e segurança

- **Sem telemetria.** O Wisp não manda nada para lugar nenhum por conta própria. A rede é só a do
  Claude Code (para a Anthropic, ou para a OpenRouter, se você escolheu) e a do que você ligou: o
  `gh`, as agendas, o navegador do Claude, o ntfy da aprovação pelo celular e, com o aviso de
  versão ligado, uma consulta por dia às versões do Wisp no GitHub. Com a conversa pelo celular
  ligada (Fase 54), o Wisp abre uma porta só para a rede local, sem criptografia; desligada, a
  porta fecha.
- **A sua assinatura, não uma chave de API.** O Claude Code roda sem `ANTHROPIC_API_KEY` no ambiente,
  para não cobrar por uso sem você saber. Se mesmo assim ele usar uma chave, a conversa avisa.
- **Permissão antes de mudar qualquer coisa** (veja [Modos de permissão](#modos-de-permissão)). O
  modo que pula todas as permissões (`--dangerously-skip-permissions`) nunca é usado.
- **As ferramentas do desktop** atendem só em `127.0.0.1`, numa porta aleatória, com um token novo a
  cada abertura. Nada passa por um shell: os programas rodam com uma lista de argumentos.
- **A voz fica na máquina:** o áudio só passa pela memória, a transcrição é local, e com a tela
  bloqueada o Wisp não escuta.
- **Segredos no chaveiro:** a chave da OpenRouter e os tópicos da aprovação pelo celular ficam no
  chaveiro do sistema (Secret Service), nunca no `config.json`, nos argumentos de um processo ou no
  registro.
- **Pelo celular, só uma vez:** sem "sempre", sem trocar o modo, um pedido por vez, negado em 2
  minutos sem resposta, e só o resumo do pedido no canal (veja
  [Aprovar pelo celular](#aprovar-pelo-celular)).
- **Os seus arquivos de configuração:** o `~/.claude/settings.json` só muda pela aba Sessões, e o
  `mcpServers` do `~/.claude.json` só pelas configurações dos servidores MCP, sempre com o diff à
  vista e um backup ao lado do arquivo. O modo terminal leva as configurações dele só no
  processo, sem gravar nada.
- **Servidores MCP:** nas conversas do Wisp entram só os seus que você ligou; os dos projetos
  nunca. Cada ferramenta deles pede permissão pelo card até você liberá-la.
- **Atualizar só com o clique e com a assinatura:** o AppImage novo (ou, no Windows, o instalador)
  é baixado só quando você clica em **Atualizar**, e só troca o arquivo (ou instala) se a
  assinatura ed25519 conferir com a chave que veio no Wisp (a assinatura cobre o nome, com a
  versão, e o sha256 do arquivo).
- **Exportar:** o arquivo exportado é só seu e não tem chaves; importar mostra o que muda antes,
  marca o que muda o que roda na sua máquina e faz o backup do `config.json`.
- **O arquivo no painel** é lido pelo próprio Wisp, só para mostrar: nada sai da máquina, e os
  arquivos de segredos não aparecem.
- **Pastas de projetos:** um projeto que roda comandos sozinho (hooks, permissões, skills com
  `allowed-tools`) só é aberto depois de você confiar nele, e a confiança vale até esses arquivos
  mudarem.

Onde fica cada coisa:

| Caminho                                      | O que é                                                               |
| -------------------------------------------- | --------------------------------------------------------------------- |
| `~/.config/wisp/config.json`                 | As configurações                                                      |
| `~/.config/wisp/sounds/`                     | Os seus sons, se quiser trocar os do Wisp                             |
| `~/.local/share/wisp/conversas/`             | O histórico (um arquivo por conversa, só seu)                         |
| `~/.local/share/wisp/abas.json`              | As abas, a grade, a janela e os rascunhos, para voltarem igual        |
| `~/.local/share/wisp/fixadas.json`           | As conversas fixadas no topo do histórico (só os ids)                 |
| `~/.local/share/wisp/workspace/CLAUDE.md`    | A persona do Wisp (edite à vontade)                                   |
| `~/.local/share/wisp/voz/`                   | Os modelos de voz (whisper.cpp e Piper)                               |
| `~/.local/share/wisp/lembretes.json`         | Os lembretes                                                          |
| `~/.local/share/wisp/atividade.jsonl`        | As contagens do resumo da semana (sem conteúdo)                       |
| `~/.local/share/wisp/pastas-confiaveis.json` | As pastas em que você confiou                                         |
| `~/.local/share/wisp/navegador/`             | O perfil do navegador do Claude                                       |
| `~/.local/share/wisp/openrouter-claude/`     | A configuração do Claude Code das conversas pela OpenRouter           |
| `~/.local/share/wisp/bin/`                   | O comando `wisp` e o relay dos hooks (reescritos a cada abertura)     |
| `~/.cache/wisp/anexos/`                      | As cópias dos anexos (apagadas depois de 7 dias)                      |
| `~/.cache/wisp/busca.json`                   | O índice da busca do histórico (refeito pelas conversas, só seu)      |
| `~/.local/share/wisp/mcp.json`               | As ferramentas que cada servidor MCP ofereceu (só os nomes)           |
| `~/.local/state/wisp/wisp.log`               | O registro (até 1 MB, sem comandos, endereços, chaves ou tokens)      |
| `$XDG_RUNTIME_DIR/wisp/`                     | O socket dos hooks e os arquivos de cada execução (só do seu usuário) |
| Chaveiro do sistema                          | A chave da OpenRouter e os tópicos do celular (ntfy)                  |

## Problemas comuns

Antes de tudo, abra o **Diagnóstico** (no botão direito do mascote, ou em **Configurações →
Avançado**): ele confere o Claude Code (instalado, versão e login), o atalho, a bandeja, o
chaveiro, a voz, o terminal e o `config.json`, e diz o que fazer em cada um. Para pedir ajuda,
**Copiar o relatório** ou **Abrir uma issue** levam um resumo com as versões, o desktop e o
resultado de cada conferência, sem caminhos, comandos, nomes ou conversas (dá para ver o que vai,
em **O que vai no relatório**).

| Sintoma                                      | O que fazer                                                                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha na hora com `No usable sandbox!`       | Do código: `npm run setup:apparmor` (veja [Compilar](#4-ubuntu-2404-ou-mais-novo-o-apparmor)); o AppImage: o perfil de [AppImage](#appimage-qualquer-distribuição)              |
| O mascote virou uma cápsula no topo          | É a ilha: o cursor a faz espiar e o clique a abre; para desligar, **Ilha no topo** no menu do mascote ou nas configurações                                                      |
| Não tem o botão de maximizar do KDE          | O painel não usa a moldura do sistema: o maximizar fica no cabeçalho, ao lado do **x**                                                                                          |
| O painel não volta para perto do mascote     | Você o moveu ou redimensionou: ele reabre onde ficou. Use **Voltar para perto do mascote** no cabeçalho                                                                         |
| Não consigo dividir mais                     | São até 8 painéis; tire um (o **x** no topo dele) ou feche uma aba                                                                                                              |
| Alt+Shift+setas não muda de painel           | Algum atalho do sistema pode estar usando a combinação; clicar no painel também o põe em foco                                                                                   |
| "Confiar nesta pasta?" ao abrir um projeto   | O `.claude` dele roda comandos ou libera ferramentas sozinho: confie só se você conhece o projeto                                                                               |
| O projeto não aparece no botão de pasta      | Ele precisa ter `.git` e estar em `projectRoots`; outra pasta, por **Escolher outra pasta…**                                                                                    |
| A skill não foi usada                        | Ela vale numa conversa nova (Ctrl+K); peça pelo nome dela ou confira a descrição no `SKILL.md`                                                                                  |
| "Já existe uma skill …"                      | O Wisp não substitui uma skill: remova a outra em Configurações → Skills e instale de novo                                                                                      |
| A voz "fica pensando" e não entende          | Use **Configurações → Voz → Testar voz**: ele diz se o som chega baixo (microfone errado) ou se o modelo é lento                                                                |
| "A transcrição passou de … s"                | O modelo é pesado demais para o computador: use o `ggml-base` (ou o `small`) em `whisperModel`                                                                                  |
| "Quase não chegou som"                       | O sistema está gravando de outro microfone, ou ele está mudo: confira a entrada nas configurações de som                                                                        |
| "Não achei um chaveiro do sistema"           | A OpenRouter guarda a chave no Secret Service: instale e abra o GNOME Keyring, o KWallet 6 ou o KeePassXC                                                                       |
| O celular não recebe os pedidos              | No app do ntfy, confira se assinou o tópico do QR code (Configurações → Celular → Mostrar o QR code) e se o servidor é o mesmo; no Android, libere o app da economia de bateria |
| "O celular não respondeu a tempo" no teste   | O botão Confirmar publica no servidor pelo celular: confira se o celular alcança o servidor (num servidor seu, na mesma rede ou pela internet)                                  |
| "A OpenRouter recusou a chave"               | A chave foi apagada ou está errada: crie outra em openrouter.ai/keys e guarde em Configurações → OpenRouter                                                                     |
| "Acabaram os créditos … na OpenRouter"       | Ponha créditos na sua conta da OpenRouter (ou aumente o limite da chave)                                                                                                        |
| "A OpenRouter não achou o modelo"            | Confira o id na página do modelo (`provedor/modelo`) e se ele aceita ferramentas; troque na pílula                                                                              |
| O custo aparece "sem preço"                  | A OpenRouter não publicou o preço desse modelo (ou a lista não carregou); os tokens continuam contando                                                                          |
| "Para os alertas do GitHub, instale o gh"    | Instale o GitHub CLI e rode `gh auth login`; o Wisp tenta de novo a cada 15 minutos                                                                                             |
| Os alertas do GitHub não chegam              | Rode `gh auth status`; os alertas comparam com a leitura anterior, a cada 3 minutos                                                                                             |
| A agenda do Google não aparece               | Adicione a conta em **Configurações → Contas Online** do GNOME, com a agenda ligada, e abra o app Agenda                                                                        |
| O compromisso aparece no horário errado      | Confira o fuso do sistema; o evento leva o fuso dele (TZID), e um fuso desconhecido vira o seu                                                                                  |
| O AppImage fecha com `No usable sandbox!`    | No Ubuntu 23.10+, crie o perfil do AppImage (veja [AppImage](#appimage-qualquer-distribuição)) ou use o .deb                                                                    |
| Quero saber o que deu errado                 | Veja `~/.local/state/wisp/wisp.log` (Configurações → Avançado → **Abrir o registro**)                                                                                           |
| As respostas são sempre as mesmas            | É o modo demonstração: desligue na pílula **Demo** do topo ou em Configurações → Avançado                                                                                       |
| A tela de configurações não grava            | O `config.json` tem um erro de JSON (a tela mostra qual, no topo): corrija ou apague o arquivo                                                                                  |
| Rodando como root, recusa abrir              | `npm run dev -- --no-sandbox` (só para teste)                                                                                                                                   |
| Quadrado preto em vez de transparência       | Confira se a composição está ligada (no KDE X11: Alt+Shift+F12) ou tente `npm run dev -- --disable-gpu`                                                                         |
| Não fica no topo ou não se move              | Confira se o processo recebeu `--ozone-platform=x11`; o terminal avisa quando ele roda como app Wayland nativo                                                                  |
| "Não encontrei o Claude Code"                | Informe o caminho completo do `claude` em `claudePath` no `config.json`                                                                                                         |
| Aviso de "chave de API, cobrada por uso"     | Tire o `ANTHROPIC_API_KEY`/`apiKeyHelper` da configuração do Claude Code e faça login com a assinatura                                                                          |
| "Não achei um lançador de apps"              | Instale o `libgtk-3-bin` (gtk-launch) ou o `libglib2.0-bin` (gio)                                                                                                               |
| "Não achei o editor"                         | Ajuste `editorCommand` no `config.json` para um comando que exista no `PATH`                                                                                                    |
| O projeto não aparece ou não abre            | Confira `projectRoots`: o projeto precisa ter `.git` e estar até dois níveis dentro de uma dessas pastas                                                                        |
| "As ferramentas do desktop não conectaram"   | Veja o erro no terminal onde o app roda; sem o servidor, o chat funciona, mas sem abrir apps, links e projetos                                                                  |
| "… não veio de uma pasta do computador"      | O arraste veio de um app que não entrega um arquivo (ex.: imagem de uma página). Salve o arquivo e anexe-o                                                                      |
| Sem ícone na bandeja                         | Em GNOME fora do Ubuntu, instale a extensão "AppIndicator and KStatusNotifierItem Support"                                                                                      |
| O mascote sumiu                              | Se você o escondeu pela bandeja, use **Mostrar mascote**; ao abrir o app de novo, ele volta                                                                                     |
| "Você chegou ao limite de uso do seu plano"  | É o limite da sua assinatura do Claude; o aviso diz a que horas ele libera                                                                                                      |
| "O modelo escolhido não existe…"             | O modelo não está liberado no seu plano (ou o `model` do `config.json` tem um nome errado): troque na pílula                                                                    |
| O terminal não abriu e a aba voltou ao chat  | O aviso diz o motivo: o Claude Code não foi achado, a pasta não é confiável ou falta a chave da OpenRouter                                                                      |
| No terminal, os cards do Wisp não aparecem   | Outro Wisp aberto está com o socket dos hooks; o diálogo do próprio terminal continua valendo                                                                                   |
| O Esc no terminal não fecha o painel         | No terminal, o Esc é do Claude Code (interrompe). Feche pelo **x** ou pelo atalho global                                                                                        |
| A pílula do contexto não aparece             | Ela surge depois da primeira resposta da conversa (e não aparece na demonstração)                                                                                               |
| "O Claude Code não tem mais esta conversa"   | Ele já apagou a sessão antiga; o Wisp continua numa sessão nova, sem o contexto de antes                                                                                        |
| "O Claude Code começou no modo …"            | Uma política do `settings.json` (ou da empresa) escolheu outro modo, ou a sua conta não tem o Automático                                                                        |
| O modo voltou para Pedir sozinho             | Um plano aprovado com **Aprovar** volta para o Pedir, como no Claude Code. Use **Aprovar e aceitar edições**                                                                    |
| O "Permitir sempre" não pegou                | Comandos compostos (`;`, `&&`, `\|`), perigosos (`rm`, `sudo`, `curl`…) ou com segredos valem só exatos                                                                         |
| A pílula de uso não aparece                  | Ela surge depois da primeira resposta; versões antigas do Claude Code não mandam o uso do plano                                                                                 |
| "O Wisp não está ouvindo as sessões"         | Outro Wisp já está aberto, ou `$XDG_RUNTIME_DIR` não é uma pasta só sua. O motivo aparece na aba Sessões                                                                        |
| A sessão do terminal não aparece             | Confira se os hooks estão instalados na aba Sessões; uma sessão já aberta aparece na próxima mensagem                                                                           |
| O botão Terminal não traz a janela           | Funciona no KDE e no X11. No GNOME com Wayland não há como: use o botão **Pasta**                                                                                               |
| Um card ficou parado na aba Sessões          | **Responder no terminal** devolve a decisão para lá; ele também some sozinho quando o prazo do hook acaba                                                                       |
| Os olhos não seguem o cursor                 | No Wayland, eles só o seguem quando o cursor passa pelo mascote ou pelo painel (limite do XWayland)                                                                             |
| Sem som                                      | Confira o alto-falante ao lado da pílula do modelo (ou `sound` no `config.json`) e o `volume`, de 0 a 1                                                                         |
| Ele cochila enquanto eu leio                 | Aumente `sleepAfterMinutes` no `config.json`, ou ponha `0` para ele nunca cochilar                                                                                              |
| O menu do mascote não fecha com Esc          | Clique fora dele: o mascote não recebe o foco do teclado, para não roubar o de quem está trabalhando                                                                            |
| O GNOME pede o atalho toda vez que abro      | É o GNOME que não lembra; use `"shortcut": null` e um atalho do sistema para `wisp --toggle` (veja acima)                                                                       |
| "Ctrl+Alt+W já é usado por outro programa"   | Troque `shortcut` no `config.json` (por exemplo, `"Super+Space"`); vale na hora                                                                                                 |
| "Este desktop não tem o portal de atalhos"   | O Wayland do seu desktop não tem o `GlobalShortcuts`: ligue um atalho do sistema a `wisp --toggle`                                                                              |
| O lembrete não avisou                        | O Wisp precisa estar aberto na hora; os que venceram com ele fechado avisam quando ele abre                                                                                     |
| "Nenhum player de música aberto"             | O player precisa falar MPRIS (Spotify, Firefox, Chrome, VLC, Rhythmbox…); no navegador, a aba precisa tocar                                                                     |
| "O sistema não deixou tirar o print"         | O print foi negado antes, e o desktop lembra. Para perguntar de novo, rode o comando abaixo da tabela                                                                           |
| O chip do que copiei não aparece             | Ele aparece ao abrir o painel com algo novo copiado; senhas do KeePassXC não aparecem; veja `clipboardChip`                                                                     |
| O terminal não abre, ou abre o errado        | Diga qual usar em `terminalCommand` (por exemplo, `"kitty"` ou `"konsole --workdir {dir}"`)                                                                                     |
| "Não achei um Chrome, Chromium…"             | O navegador do Claude precisa de um Chromium fora do Snap; instale um ou diga o caminho em `browserExecutable`                                                                  |
| A janela do navegador do Claude não abre     | Ligou o `browserAutomation` com uma conversa aberta? Ele vale a partir da próxima conversa (Ctrl+K)                                                                             |
| "Para eu entender a sua voz, instale…"       | Instale o whisper.cpp (veja [Voz](#voz)) ou diga onde está o `whisper-cli` em `whisperPath`                                                                                     |
| "Falta o modelo de voz do whisper.cpp"       | Baixe o modelo (veja [Voz](#voz)) ou aponte `whisperModel` para o `ggml-*.bin` que você já tem                                                                                  |
| "O acesso ao microfone foi negado"           | O sistema bloqueou o microfone (no GNOME: Configurações → Privacidade → Microfone)                                                                                              |
| "Não achei um microfone"                     | Confira se o microfone aparece nas configurações de som do sistema                                                                                                              |
| A transcrição erra muito                     | Use um modelo maior (`small` ou `medium`) e fale mais perto do microfone; confira `voiceLanguage`                                                                               |
| Segurei o atalho e ele parou antes de soltar | Ele também para depois de 3 s de silêncio e no máximo em 30 s, caso o soltar da tecla se perca                                                                                  |
| "Abre o X" foi para o Claude                 | O nome não bateu com o de um app instalado; o Claude procura melhor. Veja o nome com "quais apps eu tenho?"                                                                     |
| O volume não muda                            | Instale o `wireplumber` (`wpctl`) ou o `pulseaudio-utils` (`pactl`); sem eles, muda só o volume do player                                                                       |

Para o GNOME perguntar de novo se o Wisp pode tirar prints (ele guarda o "Negar"):

```sh
busctl --user call org.freedesktop.impl.portal.PermissionStore \
  /org/freedesktop/impl/portal/PermissionStore org.freedesktop.impl.portal.PermissionStore \
  DeletePermission sss screenshot screenshot io.github.rempel.Wisp
```

Argumentos depois de `--` em `npm run dev -- ...` vão direto para o Electron.

## Desenvolvimento

### Scripts

| Comando                       | O que faz                                                            |
| ----------------------------- | -------------------------------------------------------------------- |
| `npm run dev`                 | Abre o app com recarga automática                                    |
| `npm start`                   | Monta a versão de produção e abre                                    |
| `npm run build`               | Confere os tipos e monta em `out/`                                   |
| `npm run typecheck`           | Confere os tipos do main/preload e da página                         |
| `npm run lint`                | ESLint                                                               |
| `npm run format`              | Prettier                                                             |
| `npm test`                    | Testes de unidade (`test/`, com `node --test`)                       |
| `e2e/run.sh`                  | Testes de ponta a ponta (`e2e/`), num X virtual e num D-Bus só deles |
| `npm run dist`                | Pacotes .deb e AppImage em `dist/`                                   |
| `npm run dist:deb`            | Só o .deb                                                            |
| `npm run dist:appimage`       | Só o AppImage                                                        |
| `npm run setup:apparmor`      | Libera o sandbox do Electron no Ubuntu 24.04+                        |
| `npm run icons`               | Gera os ícones de `build/icons` a partir do `resources/icon.svg`     |
| `scripts/smoke-packages.sh`   | Confere os pacotes de `dist/` e abre o AppImage de verdade           |
| `scripts/package-arm64.sh`    | Monta o .deb e o AppImage para ARM64 num x86-64                      |
| `scripts/smoke-arm64.sh`      | Confere a arquitetura e o conteúdo dos pacotes ARM64                 |
| `scripts/smoke-flatpak.sh`    | Confere o Flatpak instalado e o abre de verdade                      |
| `node scripts/deps-check.mjs` | O que pede atualização: `npm audit`, o Electron e o Claude Code      |

### Testes

- **Unidade:** `npm test` monta cada `test/*.test.ts` com o esbuild e roda com `node --test`, cada
  arquivo num processo com um HOME temporário. O Claude Code é um de mentira
  (`test/fixtures/fake-claude`), que fala stream-json e tem um modo interativo para o modo terminal.
  `npm test -- stream terminal` roda só esses arquivos. O `test/idiomas.test.ts` confere que todo
  texto da interface tem tradução para o inglês (`npm run i18n` lista os que faltam).
- **Ponta a ponta:** `npm run build` e depois `e2e/run.sh` (ou `e2e/run.sh e2e/terminal.mjs`, um só).
  Cada roteiro abre o app montado num HOME temporário, com o Claude Code de mentira, num X virtual
  (Xvfb) e num D-Bus só dele, e controla a página pelo protocolo do DevTools. Precisa do `xvfb-run`,
  do `dbus-run-session`, do `xdotool` e do `openbox` (veja as dependências acima).
- **À mão:** os roteiros de aceite de cada fase, com o Claude Code de verdade, estão em
  [docs/VALIDACAO.md](VALIDACAO.md).
- **CI:** a cada push, o GitHub Actions confere tipos, lint e formatação, roda os testes de unidade e
  os de ponta a ponta e monta os pacotes no Ubuntu 22.04, conferindo o .deb e abrindo o AppImage;
  monta os de ARM64 e confere a arquitetura; e monta, instala e abre o Flatpak. O job
  **Dependências** avisa (sem derrubar o CI) quando o `npm audit`, o Electron ou o Claude Code
  pedem atualização. Os pacotes do apt passam pelo `scripts/ci-apt.sh` (cache, tentativas e um
  limite de tempo), e todo job tem o seu limite.
- **Tamanho dos arquivos:** nenhum arquivo do `src/` passa de 1.000 linhas (menos o dicionário em
  inglês); o `test/manutencao.test.ts` confere. Um arquivo que cresce demais vira módulos por
  assunto, e o CSS, folhas em `styles/`, ligadas na ordem pelo `chat.css` e pelo `mascot.css`.

### Contribuindo

Veja o [guia de contribuição](../CONTRIBUTING.md): como montar, rodar os testes, onde fica cada parte e
o que vale para toda mudança. O que mudou em cada versão está nas [notas de versão](../CHANGELOG.md).

### Publicando uma versão

1. Atualize o `version` no `package.json` (e no `package-lock.json`, com
   `npm version <versão> --no-git-tag-version`).
2. Faça o commit e crie a tag: `git tag v<versão>` e `git push origin v<versão>`.
3. Mova o "Não lançado" do [CHANGELOG](../CHANGELOG.md) para a versão nova.
4. O CI monta os pacotes, confere e cria o release da tag, com o .deb e o AppImage (x86-64 e ARM64),
   o Flatpak, o instalador do Windows e as notas geradas dos commits. Com o segredo
   `WISP_RELEASE_KEY`, cada AppImage e o instalador do Windows saem com um `.sig` ao lado, que o
   **Atualizar** do Wisp confere.

A chave de assinatura dos AppImage se gera uma vez, na sua máquina:

```sh
node scripts/release-key.mjs                           # a pública vai para src/main/release-key.ts
gh secret set WISP_RELEASE_KEY < wisp-release-key.pem  # a privada, para o segredo do CI
```

Guarde uma cópia do `wisp-release-key.pem` fora do repositório (ele está no `.gitignore`) e faça o
commit do `src/main/release-key.ts`. Trocar a chave depois faz os AppImage já instalados pararem de
se atualizar sozinhos; o script não troca uma que já existe.

## Como funciona

Cada conversa é um processo do Claude Code. No chat, é um `claude -p` de longa duração, que recebe as
mensagens pela entrada padrão e responde em eventos (stream-json) pela saída; o Wisp transforma esses
eventos no que o painel mostra (texto, ferramentas, cards, contexto, uso do plano). No modo terminal, é
o `claude` interativo, num pseudo-terminal (node-pty) mostrado pelo xterm.js, e o Wisp acompanha o
que acontece pelos hooks do próprio Claude Code.

As ferramentas do desktop são um servidor [MCP](https://modelcontextprotocol.io) dentro do app, só em
`127.0.0.1` e com um token por execução. Os pedidos de permissão passam por uma ferramenta desse
servidor (no chat) ou pelo hook `PermissionRequest` (no terminal e nas sessões do terminal), e viram o
mesmo card. O mascote é uma janela transparente e sem moldura, sempre no topo, cujas animações usam
só `transform` e `opacity`, e que dorme sem pedir quadros ao compositor.

O detalhe de cada parte (os protocolos, os arquivos, as decisões de segurança e o porquê de cada
escolha) está em [docs/ARQUITETURA.md](ARQUITETURA.md).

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
