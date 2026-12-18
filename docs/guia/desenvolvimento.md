# Desenvolvimento e como funciona

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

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
  [docs/VALIDACAO.md](../VALIDACAO.md).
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

Veja o [guia de contribuição](../../CONTRIBUTING.md): como montar, rodar os testes, onde fica cada parte e
o que vale para toda mudança. O que mudou em cada versão está nas [notas de versão](../../CHANGELOG.md).

### Publicando uma versão

1. Atualize o `version` no `package.json` (e no `package-lock.json`, com
   `npm version <versão> --no-git-tag-version`).
2. Faça o commit e crie a tag: `git tag v<versão>` e `git push origin v<versão>`.
3. Mova o "Não lançado" do [CHANGELOG](../../CHANGELOG.md) para a versão nova.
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
escolha) está em [docs/ARQUITETURA.md](../ARQUITETURA.md).
