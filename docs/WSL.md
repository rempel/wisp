# O Claude Code dentro do WSL: o desenho

> **Estado:** desenho, esperando as decisões da §8 · **Alvo:** o Wisp no Windows, com projetos
> dentro de uma distribuição do WSL · **Tamanho:** G (quatro fases)
> **Objetivo em uma frase:** numa pasta do WSL, a conversa inteira roda dentro da distribuição (o
> Claude Code, os comandos, os hooks), com os cards, as ferramentas do desktop e a bancada
> funcionando como numa pasta do Windows.

---

## 1. A dor

Quem programa no Windows costuma ter os projetos dentro do WSL (`\\wsl$\Ubuntu\home\eu\app`). Hoje
o Wisp abre essa pasta, mas o Claude Code roda no Windows: o `npm test` dele é o do Windows, o
`git` lê a pasta pela rede do `\\wsl$` (devagar, e com os finais de linha e as permissões trocados),
e as ferramentas da distribuição (o `make`, o Python do projeto, o Docker de dentro) ficam de fora.
Só o terminal da bancada já abre dentro da distribuição (Fase 68).

## 2. Como funciona hoje (os fatos do código)

| Parte                       | Onde está                                          | Como é no Windows                                                                                                                      |
| --------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Subir o Claude Code         | `claude-cli.ts` (`claudeCommand`, `windowsLaunch`) | O `claude.exe`, ou o Node com o `cli.js` do npm, com a lista de argumentos e sem shell                                                 |
| As ferramentas do desktop   | `mcp-server.ts` (`startDesktopServer`)             | HTTP em `127.0.0.1`, porta sorteada, `Authorization: Bearer <token>` novo a cada execução e o `Host` conferido (contra DNS rebinding)  |
| A config do MCP             | `mcp-server.ts`, no `runtimeDir()`                 | Um arquivo com a URL e o token, que o `--mcp-config` aponta                                                                            |
| Os hooks (o Bash, as abas)  | `hooks/protocol.ts`, `hooks/relay.ts`              | Um pipe nomeado de nome sorteado; o nome fica em `%LOCALAPPDATA%\Wisp\Run\hooks-pipe`; o relay é o próprio `Wisp.exe` com um argumento |
| O hook do modo e o snapshot | `claude-settings.ts` (`bashHook`, `snapshot`)      | O `Wisp.exe` na forma exec (comando e argumentos, sem shell), pelo `--settings`                                                        |
| Os anexos                   | `claude.ts` (`--add-dir ATTACHMENTS_DIR`)          | Uma pasta do Windows                                                                                                                   |
| O login                     | `claude auth status`                               | O do Claude Code do Windows                                                                                                            |
| O terminal da bancada       | `shells.ts` (`wslFolder`, Fase 68)                 | `wsl.exe -d <distro> --cd <caminho>` numa pasta do `\\wsl$`                                                                            |

## 3. O que muda numa pasta do WSL

O `wslFolder(pasta)` já diz a distribuição e o caminho de dentro. Com ele, a conversa:

1. **Sobe o Claude Code dentro:** `wsl.exe -d <distro> --cd <caminho> --exec <claude> <args>`. O
   `--exec` roda sem shell (a regra do projeto), mas também sem o PATH de um login: o `claude` do
   npm (no nvm, por exemplo) não está nele. Por isso o caminho é achado uma vez por distribuição,
   com um comando fixo (`bash -lc 'command -v claude; command -v node'`, sem nada vindo do usuário),
   e guardado; a pasta do `node` vai na frente do PATH pelo `/usr/bin/env PATH=… <claude>`, como o
   `claude-cli.ts` já faz no Linux. As variáveis do Wisp passam pelo mesmo `env`, e as que nunca
   passam (`ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`) ficam de fora também lá dentro.
2. **Confere o login de dentro:** o `claude auth status` roda na distribuição. O login do WSL é
   outro (o `~/.claude` de dentro); sem ele, o card de primeiros passos diz para rodar `claude` no
   terminal da bancada, que já abre na distribuição.
3. **Os caminhos do Windows viram caminhos de dentro:** o `--add-dir` dos anexos, o
   `--mcp-config` e o `--settings` apontam para arquivos do Windows, que dentro aparecem em
   `/mnt/c/...` (o `wslpath -u` dá a forma certa, e a função fica num módulo `wsl-paths.ts` com
   testes). O caminho de volta (o que o Claude Code manda: o `file_path` de um Edit, o diff, a
   pasta de um comando) vira `\\wsl$\<distro>\…` para o painel abrir, mostrar o diff e ler o
   arquivo.

### 3.1 As ferramentas do desktop (o MCP)

O Claude Code de dentro precisa chegar ao servidor do Wisp, que só atende em `127.0.0.1` do
Windows. No WSL 2 com a rede padrão (NAT), o `127.0.0.1` de dentro é o da distribuição; só o modo
de rede espelhado (`networkingMode=mirrored`, no Windows 11) faz os dois serem o mesmo. Há dois
caminhos:

- **A ponte por stdio (a recomendada):** a config do MCP de dentro não é uma URL, é um comando
  `stdio` que roda o `Wisp.exe` pela interoperação do WSL (`/mnt/c/…/Wisp.exe --wisp-mcp-bridge`).
  Esse processo é do Windows: ele lê o pedido do stdin, fala com o `127.0.0.1` do Windows com o
  token (que ele lê do arquivo do `runtimeDir`, e nunca passa pela linha de comando) e devolve a
  resposta no stdout. Nada muda no servidor, nada atende fora do `127.0.0.1` e funciona em
  qualquer WSL 2. O `boot.js` responde o `--wisp-mcp-bridge` antes de carregar o resto, como já faz
  com o hook do Bash, para a ponte subir rápido.
- **O modo espelhado:** com ele, a URL de sempre funciona de dentro. É menos código, mas pede o
  Windows 11 e uma mudança no `.wslconfig` do usuário (que o Wisp não faz sozinho).

Abrir o servidor no IP da interface virtual do WSL (o `vEthernet`) ficou de fora: o servidor
passaria a atender numa rede, e o firewall do Windows perguntaria por ele.

### 3.2 Os hooks

Os hooks do `--settings` rodam dentro da distribuição, então o comando de cada um é o `Wisp.exe`
pelo caminho de dentro (`/mnt/c/…/Wisp.exe`), com os mesmos argumentos. Pela interoperação, ele
roda no Windows e acha o pipe nomeado como hoje. O custo é um processo do Windows por hook (o do
Bash roda a cada comando): o `boot.js` já responde o `--wisp-mode-hook` sem carregar o app, e o
roteiro mede o tempo antes de a fase ser dada como pronta (a meta: menos de 300 ms por hook).

O snapshot do fim do turno (Fase 42) copia o arquivo antes de cada edição: o caminho que chega é o
de dentro e vira o do `\\wsl$` antes de o relay ler o arquivo.

### 3.3 O que lê o `~/.claude`

O histórico de uso (Fase 49), as sessões do terminal (aba Sessões), a memória do Claude Code e as
skills leem o `~/.claude` do Windows. Numa conversa no WSL, o do Claude Code que respondeu é o de
dentro (`\\wsl$\<distro>\home\<eu>\.claude`). No começo (W1 a W3), só a conversa usa o de dentro;
o painel de uso e a aba Sessões continuam no do Windows e dizem isso. Juntar os dois é a W4.

## 4. Parar, dormir e fechar

O parar é um `control_request` pelo stdin, que passa pelo `wsl.exe` como passa pelo `claude.exe`.
Matar o `wsl.exe` não mata o processo de dentro: o Wisp fecha o stdin primeiro (o Claude Code sai
sozinho) e, se em 4 s ele não sair, roda `wsl.exe -d <distro> --exec pkill -f -- <id da sessão>`:
um comando fixo, com o id que o próprio Wisp sorteou e passou no `--session-id` ou no `--resume`. As abas que dormem (Fase 23) seguem a mesma regra.

## 5. O modo terminal

O modo terminal (node-pty) sobe o mesmo comando do item 3.1 com o `wsl.exe` na frente, como o
terminal da bancada já faz.

## 6. As fases

| Fase   | O que entra                                                                                                                                        | O aceite                                                                                                  |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **W1** | Achar o `claude` e o `node` de cada distribuição, subir a conversa dentro, o login de dentro, os caminhos dos anexos e das configs; parar e fechar | Numa pasta do `\\wsl$`, "rode `uname -a`" responde Linux, e o parar funciona                              |
| **W2** | A ponte do MCP por stdio e os hooks pela interoperação                                                                                             | O card de permissão aparece para um comando de dentro; as ferramentas do desktop (abrir um app) funcionam |
| **W3** | Os caminhos de volta: o diff, o abrir no editor, a aba Mudanças, o snapshot e o desfazer do fim do turno                                           | Uma edição dentro mostra o diff e se desfaz pelo card do fim do turno                                     |
| **W4** | O modo terminal dentro, a aba Sessões e o painel de uso lendo o `~/.claude` de dentro                                                              | O Esc Esc e a sessão aparecem como numa pasta do Windows                                                  |

Os testes de unidade cobrem o `wsl-paths.ts` e a montagem do comando (com um `wsl.exe` de
mentira). O e2e do Windows no CI (Fase 33) não tem WSL: a validação é à mão, num roteiro novo do
`docs/VALIDACAO.md`.

## 7. Fora do escopo

- O WSL 1 (sem a interoperação de rede do WSL 2, e com outro sistema de arquivos).
- Rodar o Wisp inteiro dentro do WSL (o WSLg já faz isso, como no Linux).
- Escolher a distribuição numa pasta do Windows (a conversa no WSL é para as pastas de dentro).

## 8. As decisões que faltam

1. **A ponte ou o modo espelhado?** A recomendação é a ponte por stdio (funciona em todo WSL 2,
   não abre nada na rede); o espelhado é menos código, mas só no Windows 11 e com o `.wslconfig`.
2. **Quando a conversa vai para dentro?** A recomendação é sempre que a pasta é do `\\wsl$`, com
   uma opção nas configurações (Claude Code → "Numa pasta do WSL, rodar o Claude Code dentro") para
   desligar. A outra opção é perguntar por projeto (Fase 77).
3. **Dois logins:** o Claude Code de dentro tem o login dele. Tudo bem pedir um `claude` no
   terminal da bancada na primeira vez, ou o Wisp deve tentar levar o login do Windows (copiar o
   `.credentials.json`, o que mexe num arquivo de credencial fora do Wisp)? A recomendação é o login
   à parte.
4. **A ordem:** o WSL antes ou depois do modo servidor? São independentes; o WSL é menor e atende
   quem usa o Wisp no Windows hoje.
