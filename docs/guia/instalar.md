# Instalar e compilar

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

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
| Voz                          | Um microfone, o [whisper.cpp](https://github.com/ggml-org/whisper.cpp) (`whisper-cli`) e um modelo (veja [Voz](voz-e-tarefas.md#voz))                                                                                   |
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
- **A voz:** o whisper.cpp e o Piper do Windows (veja [Voz](voz-e-tarefas.md#voz)). Segurar o atalho de voz
  ouve enquanto ele estiver apertado (Fase 40), como no Linux; um toque rápido ouve até o silêncio
  depois da fala.
- **A agenda** (Fase 40): pelo endereço iCal do Google, do Outlook ou do iCloud (veja
  [GitHub, agenda e resumo da semana](celular-e-integracoes.md#github-agenda-e-resumo-da-semana)), ou por arquivos `.ics`.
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
