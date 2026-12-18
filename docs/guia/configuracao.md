# Configuração

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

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
[Servidores MCP](claude-code.md#servidores-mcp)).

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
do sistema com Permitir e Negar (veja [Notificações e cards](celular-e-integracoes.md#notificações-e-cards)).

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
um pedido de permissão (veja [A ilha](ilha-e-paleta.md#a-ilha)). Desligada, o mascote volta para o
`mascotPosition`. `islandAutoClose` é quantos segundos a ilha aberta espera, com o cursor fora,
para recolher (10, 15 ou 30); `islandHoverOpen` faz o cursor abrir a ilha inteira; e
`islandCovers` deixa a ilha mostrar as capas que os players dão pela internet (como as do Spotify
no Linux; desligado por padrão). `islandShortcut` é o atalho global que abre a ilha no Perguntar
(`null` desliga; só vale com a ilha ligada).

`provider` é por onde as conversas novas vão: `"subscription"` (o seu Claude Code, com a
assinatura) ou `"openrouter"` (experimental; veja [OpenRouter](voz-e-tarefas.md#openrouter-experimental)). Cada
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

`phoneApprovals` é a aprovação pelo celular (veja [Aprovar pelo celular](celular-e-integracoes.md#aprovar-pelo-celular)).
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
