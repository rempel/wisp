# Como o Wisp funciona por dentro

O detalhe técnico de cada parte do Wisp: os processos, os protocolos, as decisões de segurança e
o porquê de cada escolha. A visão geral está no [README](guia/desenvolvimento.md#como-funciona); o que cada
fase trouxe, no [histórico das fases](HISTORICO.md); o que vem depois, no [ROADMAP](../ROADMAP.md).

## Os arquivos

```text
src/
├─ main/
│  ├─ index.ts       # ciclo de vida do app, instância única, os pedidos do comando `wisp` e a
│  │                 # ligação de cada recurso (o mascote, o chat, a voz, os atalhos...)
│  ├─ notify.ts      # as notificações do sistema (Electron ou, sem a libnotify, o D-Bus)
│  ├─ weekly.ts      # o resumo da semana: o registro, a ferramenta, o aviso de segunda
│  ├─ github-alerts.ts # os alertas do GitHub: notificações, ilha, mascote e a ferramenta
│  ├─ agenda-alerts.ts # a agenda: o aviso antes, o próximo compromisso e a ferramenta
│  ├─ openrouter-ipc.ts # a OpenRouter nas configurações: os modelos e a chave no chaveiro
│  ├─ skills-ipc.ts  # as skills nas configurações: listar, instalar, mandar para a lixeira
│  ├─ mcp-servers.ts # os servidores MCP do Claude Code: ler, a prévia, gravar e o catálogo
│  ├─ mcp-ipc.ts     # os servidores MCP nas configurações (a lista, a prévia e a gravação)
│  ├─ backup.ts      # o backup datado de um arquivo de configuração, ao lado dele
│  ├─ voice-quick.ts # os comandos rápidos de voz (música, volume, abrir um app)
│  ├─ launcher.ts    # o comando ~/.local/share/wisp/bin/wisp e a entrada no menu de apps
│  ├─ autostart.ts   # Iniciar com o sistema (~/.config/autostart)
│  ├─ dbus.ts        # cliente D-Bus em Node puro (chamadas, sinais, objetos exportados)
│  ├─ dbus-wire.ts   # o formato das mensagens do D-Bus: tipos, assinaturas, leitura e escrita
│  ├─ portal.ts      # pedidos aos portais do desktop (xdg-desktop-portal)
│  ├─ shortcut.ts    # atalho global: Electron no X11, portal GlobalShortcuts no Wayland
│  ├─ keys-win.ts    # no Windows: o PowerShell que diz quando a tecla do atalho de voz é solta
│  ├─ reminders.ts   # lembretes: arquivo, horários e o temporizador
│  ├─ media.ts       # players de música pelo MPRIS (e quem está tocando, para a dança)
│  ├─ screenshot.ts  # print da tela (portal no Wayland, Electron no X11) e miniaturas
│  ├─ area-capture.ts # recortar uma área: a camada em tela cheia e o recorte (Fase 41)
│  ├─ usage-alerts.ts # o aviso de 80% e 95% das janelas do plano (Fase 41)
│  ├─ turn-snapshot.ts # o hook que guarda a cópia de antes de cada edição (Fase 42)
│  ├─ turn-review.ts # o card do fim do turno: o que mudou e o desfazer (Fase 42)
│  ├─ worktrees.ts   # a conversa numa cópia do Git: criar, mudanças, juntar e descartar (Fase 43)
│  ├─ worktrees-ipc.ts # a cópia pelo painel: a barra, o menu das pastas e a arrumação (Fase 43)
│  ├─ tasks-setup.ts # as tarefas: o agendador, os gatilhos por evento e o rodar (Fases 26 e 44)
│  ├─ selection.ts   # explicar a seleção: o texto marcado para uma conversa (Fase 45)
│  ├─ focus.ts       # o modo foco: o bloco quieto e o fim dele (Fase 45); o bloco Foco do Início acompanha (Fase 96)
│  ├─ chat-points.ts # voltar a um ponto, ramificar e a pergunta lateral, pelo painel (Fase 46)
│  ├─ aside.ts       # a pergunta lateral: um Claude Code à parte, sem ferramentas (Fase 46)
│  ├─ conversation-types.ts # o que uma conversa recebe de quem a cria (Fase 46)
│  ├─ preview.ts     # a pré-visualização: o que abrir e a vista isolada, no navegador da bancada (Fases 47 e 55)
│  ├─ workbench.ts   # a bancada: o que ela guarda (aberta, a aba, a largura, os últimos) e o IPC (Fase 55)
│  ├─ preview-window.ts # a janela à parte do navegador da bancada (Fase 123)
│  ├─ http-repeater.ts # o repetidor HTTP: as requisições do navegador da bancada, o escopo e o reenvio (Fase 104)
│  ├─ shells.ts      # os terminais da bancada: os seus e o do Claude, num pseudo-terminal (Fases 55 e 57)
│  ├─ mcp-workbench.ts # as ferramentas do Claude para a bancada: preview_* e terminal_* (Fase 57)
│  ├─ preview-target.ts # o que a pré-visualização abre e para onde navega (puro; Fases 47 e 58)
│  ├─ preview-pick.ts # apontar um elemento da página: a mira e o texto para a conversa (Fase 60)
│  ├─ memory.ts      # a memória à vista: os CLAUDE.md, a prévia com o diff e o gravar (Fase 65)
│  ├─ personal-memory.ts # a memória pessoal: EU.md, MEMORIA.md, o diário, o registro e os segredos (Fase 79)
│  ├─ mcp-memory.ts  # as ferramentas do Claude para a memória pessoal: memory_save, memory_forget e memory_search (Fases 79 e 80)
│  ├─ memory-index.ts # a busca no que ele lembra: o SQLite com o FTS5 e os vetores, e a nota somada (Fase 80)
│  ├─ mcp-schedule.ts # a agenda que o Claude marca: schedule_task, list_tasks e cancel_task (Fase 83)
│  ├─ mcp-board.ts   # o quadro nas mãos do Claude: board_list, board_add, board_start e board_status (Fase 113)
│  ├─ mcp-classify.ts # classificar em lote pelo Jev: a classify, os lotes e as respostas item a item (Fase 118)
│  ├─ heartbeat.ts   # o batimento: o CHECKLIST.md, o pedido, a resposta quieta e as tarefas internas (Fase 84)
│  ├─ heartbeat-jev.ts # o batimento pergunta ao Jev antes: o estado, as perguntas e o veredito (Fase 116)
│  ├─ decide.ts      # o decisor: o Jev pela OpenRouter ou pela TypeSafe, a resposta conferida e o registro (Fase 115)
│  ├─ decide-ipc.ts  # as decisões rápidas nas configurações: a chave da TypeSafe, o Testar e as últimas (Fase 115)
│  ├─ github-jev.ts  # os avisos do GitHub com o Jev na frente: o estado, as perguntas e o veredito de cada um (Fase 117)
│  ├─ triage-jev.ts  # a triagem em três (notificar, o diário ou nada): a pergunta e o limite (Fase 117)
│  ├─ task-result-jev.ts # o resultado de uma tarefa pelo Jev antes de interromper (Fase 117)
│  ├─ outside-jev.ts # o texto de fora que o Claude lê, pelo Jev: de onde veio, a pergunta e o aviso dos cards (Fase 117)
│  ├─ push-review.ts # a revisão antes do push: o git push, os segredos, a leitura do Claude e o aviso do card (Fase 107)
│  ├─ ci-fix.ts      # o CI vermelho corrigido numa cópia: o projeto pelo origin, o cartão e o pedido (Fase 107)
│  ├─ task-model-jev.ts # o menor modelo de uma tarefa agendada: quem pergunta, a escolha que só desce (Fase 119)
│  ├─ board-issues-jev.ts # a prioridade das issues do quadro: os lotes, as perguntas e a ordem (Fase 120)
│  ├─ chat-runs.ts   # o que o painel acompanha: as tarefas que rodam, o fim dos turnos e o dia da Wisp (Fases 82 a 85)
│  ├─ telegram.ts    # o bot do Telegram: a Bot API, o pareamento, as mensagens, os áudios e os cards (Fase 85)
│  ├─ telegram-setup.ts # o Telegram no app: a ficha no chaveiro, a Wisp, o ffmpeg, o IPC (Fase 85)
│  ├─ learned-skills.ts # as skills que ele aprende: gravar o SKILL.md (com o backup) e a propose_skill (Fase 86)
│  ├─ home-ipc.ts    # o Início: o resumo do dia (Fase 89) e o que cada bloco pede (a agenda de um período, a atividade, o diário, a música, o clima; Fases 94 a 97)
│  ├─ home-store.ts  # as suas tarefas (tarefas.json) e os hábitos (habitos.json) (Fases 95 e 96)
│  ├─ mcp-todos.ts   # a sua lista pelo Claude: todo_add, todo_list e todo_done (Fase 95)
│  ├─ weather.ts     # o clima pela Open-Meteo: desligado sem cidade, de meia em meia hora (Fase 97)
│  ├─ mcp-weather.ts # a previsão para o Claude: a ferramenta weather, com a chance de chuva (Fase 108)
│  ├─ pentest.ts     # o pentester no Wisp: o IPC da tela, o acompanhamento ao vivo, os avisos, o reteste e a política (Fases 98 a 103)
│  ├─ pentest-runs.ts # o que o pentester grava: os runs, as fases, os alertas, o log e os achados pelo normalizador dele (Fases 100 e 101)
│  ├─ pentest-store.ts # os engajamentos, o escopo (a SCOPE) e a política de aprovação (Fases 98, 99 e 102)
│  ├─ pentest-runner.ts # o pipeline direto (host ou Docker) e o docker compose do laboratório (Fases 100 e 103)
│  ├─ delivery.ts    # a entrega do resultado de uma tarefa: a Wisp, a notificação, o mascote, o Telegram e o diário (Fase 83)
│  ├─ distill.ts     # o diário e a faxina: destilar as conversas paradas e arrumar o MEMORIA.md (Fase 81)
│  ├─ memory-setup.ts # a destilação no app: o Haiku, o relógio de minuto em minuto e o aviso da faxina (Fase 81)
│  ├─ claude-once.ts # o Claude Code de uma vez só: sem ferramentas, uma resposta em JSON e o custo (Fase 81)
│  ├─ embeddings.ts  # o modelo da busca por sentido: baixar, carregar (ONNX Runtime em WASM) e os vetores (Fase 80)
│  ├─ file-menu.ts   # o "Perguntar ao Wisp" do gerenciador de arquivos e o wisp no PATH do Windows (Fases 64 e 67)
│  ├─ search-provider.ts # o Wisp na busca do desktop: o KRunner e o GNOME, pelo D-Bus (Fase 72)
│  ├─ gnome-shell.ts # a extensão do GNOME Shell e o que o Wisp pede a ela (Fase 70)
│  ├─ integrations.ts # as integrações com o sistema, ligadas e desligadas pelo config (Fases 64 a 72)
│  ├─ volume-app-win.ts # no Windows: o volume de um programa no mixer (Fase 69)
│  ├─ chat-ipc.ts    # o que a página pede de uma conversa (saiu do chat.ts): mandar, parar, o modelo, o modo
│  ├─ ipc-handle.ts  # o IPC conferido num lugar só: quem pode pedir e um esquema zod por argumento
│  ├─ launch.ts      # subir o projeto: os servidores do launch.json e do package.json, e a espera pela porta (Fase 75)
│  ├─ pr-review.ts   # revisar um PR: o gh, a cópia do Git no commit do PR e o pedido de revisão (Fase 78)
│  ├─ window-context.ts # o mascote numa janela: a janela sob o ponto e o print dela (Fase 48)
│  ├─ shortcuts-setup.ts # os atalhos globais, religados quando o config muda (Fase 48)
│  ├─ usage-report.ts # o painel de uso: os .jsonl do Claude Code, os preços e o CSV (Fase 49)
│  ├─ agents.ts      # os subagentes do Claude Code: listar, a prévia, gravar e apagar (Fase 50)
│  ├─ board.ts       # o quadro de tarefas: os cartões, cada um numa cópia do Git (Fase 51)
│  ├─ deps-scan.ts   # o vigia das dependências, a parte pura: o que rodar, o osv-scanner, o npm audit e o pip-audit lidos, o novo e o pedido (Fase 106)
│  ├─ deps-watch.ts  # o vigia das dependências: a rodada do dia, o dependencias.json, o cartão e a notificação (Fase 106)
│  ├─ board-issues.ts # as suas issues do GitHub viram cartões, pelo gh (Fase 112)
│  ├─ tasks-copy.ts  # a tarefa agendada numa cópia: um cartão do quadro que cai em Revisar (Fase 114)
│  ├─ gitlab.ts      # os avisos de CI do GitLab, pelo glab, no mesmo vigia do GitHub (Fase 52)
│  ├─ dictation.ts   # ditar em qualquer programa: as trocas, o Ctrl+V e a volta da área de transferência (Fase 53)
│  ├─ remote-chat.ts # conversar pelo celular na rede local: o servidor, o pareamento e a API (Fase 54)
│  ├─ remote-page.ts # a página do celular: o HTML, o CSS, o ícone e os textos (Fase 54)
│  ├─ remote-api.ts  # o que o celular pode fazer: mandar, os cards, o modelo, o modo (Fase 54)
│  ├─ remote-app.ts  # o JS da página do celular: o Markdown seguro, os itens e os cards (Fase 54)
│  ├─ remote-app-ui.ts # o JS da página do celular: as folhas, os anexos e a caixa (Fase 54)
│  ├─ remote-view.ts # o que o celular mostra de uma conversa: os itens e a atividade (Fase 54)
│  ├─ clipboard.ts   # o chip "usar o que você copiou"
│  ├─ windows.ts     # listar e trazer janelas para a frente
│  ├─ ewmh.ts        # janelas no X11, pelo EWMH, numa conexão própria com o servidor X
│  ├─ kwin.ts        # scripts do KWin (KDE), com o resultado de volta pelo D-Bus
│  ├─ browser.ts     # o servidor do Playwright MCP e o navegador que ele usa
│  ├─ browser-policy.ts # permissões do navegador por site
│  ├─ voice.ts       # a voz: quando ouvir, o que fazer com o que foi dito, quando falar
│  ├─ voice-commands.ts # comandos rápidos (música, volume, abrir apps) e o "não" dos cards
│  ├─ whisper.ts     # transcrição com o whisper.cpp, pela entrada padrão (e o prazo)
│  ├─ piper.ts       # a fala das respostas, com o Piper
│  ├─ volume.ts      # volume do sistema (wpctl, pactl)
│  ├─ screenlock.ts  # tela bloqueada (logind e proteção de tela, pelo D-Bus)
│  ├─ programs.ts    # achar programas instalados à parte (whisper-cli, piper)
│  ├─ mascot.ts      # janela do mascote, arraste, estado mostrado e o que vem da página
│  ├─ mood.ts        # estado do mascote a partir dos eventos da conversa
│  ├─ presence.ts    # olhos seguindo o cursor, cochilar e acordar
│  ├─ xpointer.ts    # posição do cursor direto do servidor X (QueryPointer)
│  ├─ sounds.ts      # quem decide os sons, e a pasta de sons do usuário
│  ├─ accessory.ts   # acessório do dia (gorro, óculos)
│  ├─ tray.ts        # menu da bandeja (o mesmo do botão direito no mascote) e o que ele liga
│  ├─ voice-setup.ts # a voz no app: o whisper, o Piper, o Testar voz e o que liga a voz (saiu do index.ts)
│  ├─ chat.ts        # janela do chat e o IPC das conversas
│  ├─ chat-tabs-ipc.ts # o IPC das abas, dos painéis e das respostas aos cards (saiu do chat.ts)
│  ├─ chat-approvals.ts # os cards que esperam, de todas as conversas, e o começo de uma sessão retomada
│  ├─ chat-tabs.ts   # as abas e os painéis da grade: abrir, fechar, dividir, guardar e reabrir
│  ├─ chat-window.ts # onde a janela aparece (ao lado do mascote ou onde você a deixou)
│  ├─ chat-conversation.ts # o workspace e como nasce cada conversa (o processo dela)
│  ├─ chat-library.ts # o histórico, exportar, abrir uma pasta e expandir um prompt salvo
│  ├─ chat-types.ts  # o que o chat oferece ao resto do main
│  ├─ conversation.ts # uma conversa (aba): processo, histórico, cards, "sempre" e modo
│  ├─ conversation-terminal.ts # o modo terminal de uma conversa: o pseudo-terminal, o relay e os cards
│  ├─ permission-scope.ts # até onde vai o "Permitir sempre" e o que o Aceitar edições libera
│  ├─ claude.ts      # processo `claude -p`: mandar, parar, retomar e os pedidos de controle
│  ├─ claude-stream.ts # a leitura do stream-json, evento por evento
│  ├─ claude-state.ts # o estado de uma sessão: modo, modelo, contexto, custo e a fila
│  ├─ claude-settings.ts # as ferramentas seguras, o hook do Bash e como subir o Claude Code
│  │                 # interativo do modo terminal
│  ├─ claude-cli.ts  # achar o `claude`, o ambiente dele (sem a chave da API) e o login
│  ├─ tui.ts         # o modo terminal: o Claude Code de verdade num pseudo-terminal (node-pty)
│  ├─ history.ts     # histórico das conversas em ~/.local/share/wisp/conversas
│  ├─ history-search.ts # a busca do histórico: o índice no cache, o trecho e onde abrir
│  ├─ hooks/
│  │  ├─ protocol.ts # contrato relay ↔ app: socket, eventos, respostas
│  │  ├─ relay.ts    # o wisp-hook que o Claude Code roda a cada hook (Electron em modo Node)
│  │  ├─ server.ts   # o socket que recebe os hooks no app
│  │  ├─ status-line.ts # a linha de status do modo terminal (o que ela mostra e o que o Wisp lê)
│  │  └─ install.ts  # hooks no ~/.claude/settings.json: prévia, backup, gravação
│  ├─ sessions.ts    # as sessões do terminal: estado, passos, pedidos
│  ├─ sessions-ipc.ts # IPC da aba Sessões
│  ├─ terminal.ts    # trazer o terminal de uma sessão para a frente (KWin, EWMH, tmux)
│  ├─ mcp-server.ts  # servidor MCP `desktop` (127.0.0.1 + token) e a ferramenta approve
│  ├─ questions.ts   # perguntas do Claude (AskUserQuestion): leitura e conferência das respostas
│  ├─ desktop.ts     # apps (.desktop), links, projetos, terminal: o que as ferramentas fazem
│  ├─ attachments.ts # cópia dos anexos, imagens coladas e limpeza das antigas
│  ├─ config.ts      # ~/.config/wisp/config.json
│  ├─ settings-ipc.ts # a tela de configurações: ler, conferir e gravar
│  ├─ menu.ts        # o menu da bandeja e do botão direito do mascote (o mesmo)
│  ├─ log.ts         # o registro em ~/.local/state/wisp (1 MB, sem comandos nem endereços)
│  ├─ boot.ts        # a porta de entrada: responde o hook do Bash (--wisp-mode-hook) ou abre o app
│  ├─ mode-hook.ts   # a resposta do hook do Bash: pedir, ou nada no modo Automático
│  ├─ platform.ts    # IS_WINDOWS e IS_LINUX
│  ├─ win.ts         # no Windows: achar o claude, o atalho .cmd do npm sem shell, o taskkill
│  ├─ file-view.ts   # ler um arquivo para o visualizador do painel (limites, sem segredos)
│  ├─ island.ts      # a ilha: onde a janela fica e a cápsula (recolhida, espiando ou aberta)
│  ├─ island-state.ts # quando a ilha espia, abre e recolhe, e os botões que vêm da página
│  ├─ island-feed.ts # o que a ilha mostra: as conversas, as sessões, os pedidos, o diff e o uso
│  ├─ island-wiring.ts # a ilha ligada ao resto: o conteúdo, a música e o que os botões fazem
│  ├─ now-playing.ts # a música da ilha: o player do MPRIS, a capa como data URL
│  ├─ media-win-watch.ts # no Windows: o PowerShell que acompanha a música e recebe os botões
│  ├─ folders.ts     # conversas numa pasta: o que o .claude dela faz sozinho e a confiança
│  ├─ skills.ts      # as skills: listar (pessoais e de plugins), instalar de uma pasta
│  ├─ pick.ts        # escolher uma pasta pelo diálogo do sistema
│  ├─ openrouter.ts  # a OpenRouter: o ambiente do Claude Code, os modelos, a chave e o custo
│  ├─ secrets.ts     # o chaveiro do sistema (Secret Service, pelo D-Bus)
│  ├─ export.ts      # exportar uma conversa em Markdown
│  ├─ diagnostics.ts # as conferências (Claude Code, atalho, bandeja, voz...) e o relatório
│  ├─ diagnostics-ipc.ts # junta os fatos, a tela de diagnóstico e os primeiros passos
│  ├─ updates.ts     # o aviso de versão nova (as versões do Wisp no GitHub, uma vez por dia)
│  ├─ updates-setup.ts # o aviso e o Atualizar ligados ao resto (o painel, a ilha, o reinício)
│  ├─ self-update.ts # o Atualizar do AppImage: baixar, conferir a assinatura e trocar o arquivo
│  ├─ release-key.ts # a chave pública que confere os AppImage (gerada por scripts/release-key.mjs)
│  ├─ portable.ts    # levar o Wisp junto: exportar, ler, a prévia e importar
│  ├─ portable-ipc.ts # exportar e importar nas configurações (os diálogos e o backup)
│  ├─ dnd.ts         # o "não perturbe" do desktop (KDE e GNOME pelo D-Bus; o Windows pela música)
│  ├─ phone.ts       # aprovar pelo celular: o ntfy, o resumo do pedido e um pedido por vez
│  ├─ phone-ipc.ts   # o pareamento pela tela de configurações e o canal lido do chaveiro
│  ├─ desktop-approvals.ts # os cards respondidos pela notificação do sistema (D-Bus)
│  ├─ away.ts        # o resumo de "enquanto você estava fora", ao desbloquear a tela
│  ├─ host.ts        # no Flatpak: os programas do sistema pelo flatpak-spawn --host
│  ├─ locale-init.ts # o idioma do main, decidido antes de qualquer outro módulo (o 1º import)
│  ├─ scheduler.ts   # as tarefas agendadas: a hora de cada uma, o que já rodou e o atraso
│  ├─ github.ts      # alertas do GitHub pelo gh: a consulta, o que mudou e o vigia
│  ├─ eds.ts         # as agendas do GNOME pelo Evolution Data Server (D-Bus)
│  ├─ ical.ts        # leitura de iCalendar: fusos, dia inteiro e repetições (RRULE)
│  ├─ agenda.ts      # a agenda: as fontes juntas, o aviso antes e o próximo compromisso
│  ├─ calendar-links.ts # as agendas por endereço iCal (Google, Outlook): baixar e guardar
│  ├─ calendar-links-ipc.ts # guardar e apagar um endereço (no chaveiro) pela tela
│  ├─ activity.ts    # o registro da semana (só contagens) e o resumo
│  ├─ demo/
│  │  ├─ player.ts   # o Claude Code gravado do modo demonstração (stream-json)
│  │  └─ recordings.ts # qual gravação responde a qual mensagem
│  ├─ page.ts        # carregar as páginas e recarregá-las se caírem
│  └─ paths.ts       # pastas XDG (~/.config, ~/.local/share, ~/.cache) ou as do Windows
├─ preload/          # expõe window.wisp (só funções específicas)
├─ shared/
│  ├─ ipc.ts         # canais de IPC e o tipo da API do preload
│  ├─ ipc-chat.ts    # a conversa: eventos, anexos, permissões, modelos, abas e a janela
│  ├─ ipc-mascot.ts  # o mascote e a voz: estado, sons, captura do microfone
│  ├─ ipc-island.ts  # a ilha: o que ela mostra (tarefas, pedidos, música, ajustes) e os botões
│  ├─ steps.ts       # os passos numa linha ("Editar app.ts"), do painel e da ilha
│  ├─ classify.ts    # o pedido da classify lido para o card: no painel, no celular e no ntfy (Fase 118)
│  ├─ decoders.ts    # os utilitários: JWT, base64, URL, hex, os hashes (o MD5 à mão) e o pedido da paleta (Fase 105)
│  ├─ ipc-sessions.ts # as sessões do terminal e os hooks
│  ├─ ipc-settings.ts # as configurações, o diagnóstico, o celular, as skills e a agenda
│  ├─ diff.ts        # diff das edições (do Claude Code ou calculado) e contagem +N −M
│  ├─ fold.ts        # buscar sem acentos nem maiúsculas (e onde cada letra estava)
│  ├─ layout.ts      # a grade dos painéis: dividir, tirar, arrastar uma aba, proporções
│  ├─ vad.ts         # detector de voz por energia, com 500 ms de folga antes da fala
│  ├─ avatars.ts     # os avatares: os nomes e os contornos (o fogo-fátuo, a geleca, o fantasminha)
│  ├─ emotions.ts    # as emoções, os sinais e as danças do kit (a tabela) e o susto da troca
│  ├─ commands.ts    # o que um comando do terminal faz, em uma linha (o card e a notificação)
│  ├─ prompts.ts     # prompts salvos e tarefas: as variáveis e os horários (os próximos e os passados)
│  ├─ i18n.ts        # os idiomas: o t() (o português é a chave), o idioma de agora e o do sistema
│  ├─ i18n-en.ts     # o dicionário do inglês
│  └─ format.ts      # datas, horários, custos e tokens, no idioma de agora
└─ renderer/
   ├─ area/          # a camada de recortar uma área (Fase 41): o print e o retângulo arrastado
   ├─ mascot/        # Mascot.tsx (SVG e reações), Bodies.tsx (o corpo de cada avatar), face.ts
   │                 # (o rosto de cada momento), FaceArt.tsx (olhos e bocas do kit), Emotes.tsx
   │                 # (os sinais no ar), sounds.ts (WebAudio), voice.ts e voice-worklet.ts
   │                 # (microfone e fala); o mascot.css liga as folhas de styles/, na ordem:
   │                 # body, states, reactions e extras (as animações), island e island-cards
   │                 # (a ilha), avatars (as cores de cada avatar) e as emotions-* (rostos,
   │                 # sinais, corpo e danças); Island.tsx desenha a ilha (a cápsula, as abas e
   │                 # as pílulas) e island/ os cartões (cards.tsx), os ícones e as contas
   ├─ chat/          # Chat.tsx (abas e painéis), Grid.tsx (a grade), Pane.tsx (uma conversa,
   │                 # com a edição da última mensagem e o rascunho), FindBar.tsx (o Ctrl+F),
   │                 # TerminalView.tsx (o xterm.js do modo terminal, com a TerminalSearch.tsx
   │                 # do Ctrl+Shift+F e os links do terminal-links.ts), Markdown, cards, anexos,
   │                 # pílulas do provedor, do modelo, do modo, do contexto e do custo, o menu da
   │                 # barra, histórico, aba Sessões, configurações (com o QR code do
   │                 # pareamento do celular), o Testar voz, o diagnóstico e os primeiros passos;
   │                 # describe-request.tsx diz o que cada pedido quer (o card e o leitor de tela);
   │                 # a paleta de comandos: palette.ts (achar e ordenar), palette-actions.ts (as
   │                 # ações), palette-tools.ts (os utilitários) e CommandPalette.tsx (a tela); o editor do VS Code: DiffView.tsx (o
   │                 # diff dos cards), FileViewer.tsx e fileView.ts (o arquivo aberto no painel) e
   │                 # monaco/ (load.ts carrega, monaco.ts é o editor, num pedaço à parte); o
   │                 # que saiu do Chat.tsx, do Pane.tsx e do SettingsView.tsx por causa do limite
   │                 # de linhas: useChatKeys.ts (os atalhos), PaneEmpty.tsx (o painel vazio),
   │                 # announce.ts (o que o leitor de tela diz no fim), slash.ts (os comandos que
   │                 # o Wisp atende sozinho) e MascotSection.tsx (Mascote e sons); o
   │                 # chat.css liga as folhas de styles/ (base, mensagens, caixa de texto, cards,
   │                 # telas, abas, configurações, o resto e a paleta, nessa ordem)
   └─ common/        # miniaturas das imagens e appearance.ts (as classes reduce-motion e
                     # contrast no <html>), do painel e do mascote
resources/
├─ icon.png, tray.png  # ícones do app e da bandeja (gerados de icon.svg)
├─ demo/               # as gravações do modo demonstração (JSONL) e o índice delas
└─ workspace/CLAUDE.md # persona, copiada para o workspace na 1ª vez
test/                  # testes de unidade (node --test), com um Claude Code de mentira (que também
                       # tem um modo interativo, para o modo terminal)
e2e/                   # testes de ponta a ponta: o app num HOME temporário, pelo DevTools
docs/                  # este arquivo, o índice do guia (GUIA.md), os roteiros de validação e os desenhos
docs/guia/             # o guia de uso, uma página por assunto (o GUIA.md é o índice)
build/                 # ícones dos pacotes, o afterPack do electron-builder e o Flatpak
electron-builder.yml   # os pacotes .deb e AppImage e o instalador do Windows
CHANGELOG.md           # as notas de versão
CONTRIBUTING.md        # o guia de contribuição
.github/workflows/     # o CI
```

## As partes, uma a uma

- **Janela do mascote:** 128×128, transparente, sem moldura e sempre no topo. O Electron
  ignora `skipTaskbar` no Linux, então o mascote usa `focusable: false`: no X11 isso cria uma
  janela _override-redirect_, que o gerenciador de janelas não controla. Ela fica acima das
  outras, aparece em todos os workspaces, fica fora da barra de tarefas e do Alt+Tab e não
  rouba o foco quando é clicada.
- **Arrastar × clicar:** o renderer decide pelo limiar de 5 px. Durante o arraste, o main
  move a janela seguindo a posição global do cursor. Usar as coordenadas dos eventos da página
  faria o mascote tremer, porque elas são relativas a uma janela que está se movendo.
- **Animações:** tudo é `transform` e `opacity` em camadas HTML, que o compositor anima sem
  redesenhar o SVG. O corpo é desenhado uma vez só; a luz de cima e os olhos são camadas
  separadas que se movem por cima dele. A chama do fogo-fátuo tremula e a geleca respira com um
  `transform` na camada inteira do corpo (Fase 39), pausado no cochilo.
- **O IPC conferido num lugar só:** cada canal que a página chama passa pelo `handle` (um
  pedido com resposta) ou pelo `listen` (um aviso sem resposta) do `ipc-handle.ts`, com três
  coisas: quem pode pedir (um `From`: a página do painel, a do mascote; o `bySender` faz um a
  partir do `isSender` dos módulos), um esquema zod por argumento, na ordem (os de sempre ficam no
  `arg`: o id, o texto, o caminho, a pasta, o sim-ou-não, o número inteiro) e, no `handle`, a
  resposta para um pedido barrado (um valor ou uma função que a dá na hora). O pedido de outra
  página, ou com um argumento fora do esquema, não chega à função, que recebe os tipos certos sem
  os `typeof` à mão. A camada do recorte de área (`area-capture.ts`) é a exceção: ela liga e
  desliga os dois canais dela a cada recorte, e confere a janela dela direto no `ipcMain`.
- **Claude Code:** cada conversa é um processo `claude -p` de longa duração, com
  `--input-format stream-json --output-format stream-json --verbose --include-partial-messages`.
  As mensagens entram pelo stdin, uma linha JSON cada, e a resposta chega em eventos pelo
  stdout. O `claude-stream.ts` transforma esses eventos em poucos eventos de conversa (texto,
  ferramenta, fim do turno, aviso), e o chat só conhece esses.
- **Assinatura, não API:** o processo roda sem `ANTHROPIC_API_KEY` no ambiente. Antes de
  começar, o Wisp confere a instalação e o login com `claude auth status`. Se mesmo assim o
  Claude Code usar uma chave de API, a conversa avisa.
- **Parar e nova conversa:** o id da conversa é gerado pelo Wisp e passado no primeiro processo
  com `--session-id`. Parar manda ao processo, pelo stdin, um `control_request` de `interrupt`:
  o turno acaba na hora e o mesmo processo segue para a próxima mensagem. Se ele não obedecer em
  4 s, é encerrado, e a próxima mensagem sobe outro com `--resume <session_id>`. Nova conversa
  encerra o processo e começa outra, com outro id.
- **Modelo:** o processo sobe com `--model=<escolha>` (com `=`, o valor nunca vira outra opção).
  Trocar na pílula com o processo vivo manda um `control_request` de `set_model` logo antes da
  próxima mensagem, que já sai no modelo novo, com o contexto inteiro. Sem modelo, o CLI volta ao
  padrão. O nome do modelo que respondeu vem do evento `init` de cada turno. Se o CLI recusar a
  troca, a conversa avisa e a pílula volta ao modelo de antes.
- **Mandar com o Claude trabalhando:** o processo sobe com `--replay-user-messages`: o CLI devolve
  cada mensagem quando a pega. Uma mensagem mandada no meio de um turno vai direto para o stdin;
  o Claude Code a entrega na próxima pausa entre ferramentas ("o usuário mandou uma mensagem
  enquanto você trabalhava") ou como o turno seguinte, e o eco dela tira o selo **na fila**. Se o
  turno acabar com mensagens que ele ainda não pegou, a conversa continua ocupada até o turno
  delas; se em 3 s ele não as pegar, elas ficam marcadas como não entregues.
- **Subagentes, tarefas e comandos:** os eventos de um subagente vêm com o
  `parent_tool_use_id` do card dele e viram os passos desse card. Os `task_started` e
  `task_notification` dizem o que roda em segundo plano. Os comandos com barra vêm no `init`
  (`slash_commands`), e os do projeto e as skills se expandem no próprio CLI.
- **Modo terminal:** o Claude Code interativo roda num pseudo-terminal (node-pty, com a lista de
  argumentos, sem shell), com o mesmo ambiente do chat (sem `ANTHROPIC_API_KEY` nem
  `ANTHROPIC_AUTH_TOKEN`, a OpenRouter só se a aba a escolheu), sempre com `--permission-mode` (o
  padrão de uma instalação nova pode ser o Automático), o `--mcp-config` do Wisp e a sessão da
  conversa (`--session-id` ou `--resume`). Um `--settings` só daquele processo junta o hook que
  manda todo Bash para a aprovação, os hooks da aba (o relay com `--tab <ficha>`) e a linha de
  status (`--status <ficha>`); o `~/.claude/settings.json` não muda. A ficha é nova a cada
  processo, e os eventos com ela vão para a aba, não para a aba Sessões. O `UserPromptSubmit`
  roda sem `async`, para a mensagem chegar antes das ferramentas que ela pede. O
  `PermissionRequest` mostra o card do Wisp enquanto o próprio Claude Code mostra o diálogo dele:
  respondido no card, o relay devolve a decisão; respondido no terminal, o Claude Code encerra o
  relay (e um relay órfão sai sozinho), e o card some. O Esc com uma resposta no meio não dispara
  hook nenhum: o Wisp vê a tecla passar e, sem outro evento em 0,6 s, dá a resposta por parada. A
  linha de status traz o contexto (`context_window`) e os tokens; pela OpenRouter, o custo sai
  dos preços dela. A pasta de configuração da OpenRouter, que é do Wisp, já começa sem as
  boas-vindas e com a pasta da conversa confiável; a do Claude Code da assinatura não é tocada.
- **A busca e os links no terminal (Fase 121):** o `TerminalView.tsx` (o do modo terminal e o dos
  terminais da bancada) carrega, além do `FitAddon`, o `SearchAddon` e o `WebLinksAddon` do
  xterm. O Ctrl+Shift+F fica no `attachCustomKeyEventHandler` (não chega ao processo) e abre o
  `TerminalSearch.tsx` por cima, numa `.terminal-box` em volta do xterm; as marcas dos achados
  são decorações do xterm, uma API ainda "proposta" (daí o `allowProposedApi`), e o
  `onDidChangeResults` dá o "2 de 7". O `terminal-links.ts` decide o clique: só com Ctrl ou Cmd,
  só `http` e `https`; um host local vai ao `openPreview` (o navegador da bancada) e o resto ao
  `window.open`, que o main manda para o navegador do sistema.
- **Contexto:** cada mensagem do assistente no stream traz o `usage` da chamada ao modelo; o que
  entrou (com o cache lido e o criado) mais o que saiu é o tamanho do contexto agora. O tamanho
  da janela vem do `modelUsage[modelo].contextWindow` do `result`. As mensagens dos subagentes
  não contam (eles têm o contexto deles). Compactar manda `/compact <instruções>` (numa linha, até
  500 caracteres) como uma mensagem comum pelo stdin; o CLI responde com um `status`
  `compacting`, um `compact_boundary` com os tokens antes e depois (e se foi manual ou
  automático) e um `result` sem texto. O resumo que ele devolve não vai para o painel; o
  `compacted` vai para o histórico, e o aviso volta com a conversa.
- **Uso do plano:** o stream do Claude Code manda um `rate_limit_event` a cada resposta, com o uso
  das janelas de 5 horas e de 7 dias e o horário em que cada uma reinicia. A pílula mostra a
  maior das duas. Não é preciso instalar nada no Claude Code do usuário.
- **Histórico:** cada conversa vira um JSONL em `~/.local/share/wisp/conversas/` (pasta 0700,
  arquivos 0600). A primeira linha tem o título (a primeira mensagem) e a data; as outras são os
  eventos que o painel recebeu, com o texto juntado por bloco e as miniaturas dos anexos. Reabrir
  manda esses eventos de volta ao painel e prepara a sessão: a próxima mensagem sobe o processo com
  `--resume`. Se o Claude Code já tiver apagado a sessão, o processo cai na largada com "No
  conversation found"; o Wisp manda a mesma mensagem de novo numa sessão nova, com o mesmo id, e
  avisa que o contexto se perdeu. O formato interno das sessões do Claude Code não é lido.
- **Diff das edições:** junto com o resultado do `Edit` e do `Write`, o Claude Code manda o
  `structuredPatch` do arquivo, com os números das linhas. Antes do resultado (ou se ele não vier),
  o diff sai dos argumentos da chamada, linha a linha. O card mostra até 400 linhas.
- **Colar imagem:** uma imagem copiada não tem arquivo; o painel manda os bytes ao main
  (`ipcRenderer.invoke`), que grava um PNG em `~/.cache/wisp/anexos/colados/`. No envio, ela é
  copiada para a pasta da conversa como qualquer anexo, e o arquivo de espera sai.
- **Servidor MCP `desktop`:** roda dentro do app, em HTTP (Streamable HTTP, sem sessões),
  só em `127.0.0.1` e numa porta aleatória. Cada execução gera um token novo, exigido no header
  `Authorization`; o `Host` também é conferido, contra DNS rebinding. O endereço e o token vão
  para `$XDG_RUNTIME_DIR/wisp/mcp-<pid>.json` (ou `~/.cache/wisp`, sem essa variável), com
  permissão 0600. Esse arquivo é passado ao Claude Code com `--mcp-config` e apagado quando o
  app fecha. Com `--strict-mcp-config`, os servidores MCP que você configurou no seu Claude Code
  ficam de fora da conversa do Wisp.
- **Ferramentas:** `list_apps`, `open_app`, `open_url`, `list_projects`, `open_project`,
  `notify` e, desde a Fase 9, `set_reminder`, `list_reminders`, `cancel_reminder`,
  `media_status`, `media_control`, `media_volume`, `screenshot`, `open_terminal`, `list_windows`
  e `focus_window`. Nenhuma passa por shell: os programas rodam com `spawn` e uma lista de
  argumentos.
  `open_app` só aceita ids que estão na lista de apps, `open_url` só aceita http e https, e
  `open_project` só abre pastas dentro de `projectRoots` (depois de resolver links simbólicos).
  As ferramentas vão direto no prompt (`_meta` `anthropic/alwaysLoad`), em vez de ficarem atrás
  do ToolSearch, o que economiza uma ida ao modelo por pedido.
- **Permissões:** `Read`, `Glob`, `Grep`, `WebSearch`, `WebFetch`, `open_url`, `list_apps`,
  `list_projects` e `notify` rodam direto (`--allowedTools`). Na Fase 9, entraram nessa lista
  as ferramentas de lembrete e de música: como a notificação, elas só mexem no próprio Wisp e no
  player, sem mudar nada na máquina. Todo o resto (`Bash`, `Write`, `Edit`, `open_app`,
  `open_project`, `screenshot`, `open_terminal`, `list_windows`, `focus_window`…) passa pela
  ferramenta `approve` do servidor
  (`--permission-prompt-tool mcp__desktop__approve`), que mostra o card e espera o clique:
  **Permitir** responde `{"behavior":"allow","updatedInput":…}` e **Negar** responde
  `{"behavior":"deny","message":"Usuário negou"}`. **Permitir sempre nesta conversa** fica só
  na memória do app e vale até a conversa recomeçar (`permission-scope.ts`):
  - nas ferramentas, vale para a ferramenta;
  - no `Bash`, para o programa (`ls`, `cat`) ou, nos que têm subcomandos (`git`, `npm`,
    `docker`, `systemctl`…), para o programa com o subcomando (`git status` não libera
    `git push`);
  - só o comando exato quando ele é composto ou redireciona (`;`, `&&`, `|`, `>`, `$(…)`,
    crases), quando o programa apaga, sobe privilégio, roda outro código ou manda dados para
    fora (`rm`, `sudo`, `curl`, `bash`, `python`, `npx`, `find`, `sed`…), quando o programa
    não é um nome simples (`./x.sh`, `VAR=1 x`) e quando o comando menciona arquivos de
    segredos.

  Três detalhes fecham as brechas:
  - `--permission-mode` com o modo da aba (`default` se você não escolheu outro): numa
    instalação nova, o Claude Code pode começar no modo `auto`, e o `settings.json` do usuário
    pode definir outro modo. Se mesmo assim o Claude Code informar outro modo, a conversa avisa.
  - Um hook `PreToolUse` (via `--settings`) manda todo `Bash` para o card; sem ele, o Claude
    Code roda sozinho comandos que considera só de leitura, como `ls` e `whoami`. No modo
    Automático, o hook fica quieto e quem decide é o classificador do Claude Code. Como o modo
    muda no meio da conversa e o `--settings` não, o hook lê o modo de um arquivo
    (`$XDG_RUNTIME_DIR/wisp/modo-<pid>-<conversa>`, 0600), cujo caminho vai na variável
    `WISP_PERMISSION_MODE_FILE`.
  - Regras `ask` para `Read` em arquivos de segredos (`~/.ssh`, `~/.gnupg`, `~/.aws`,
    `~/.kube`, chaveiros, perfis de navegador, `.env`…): sem elas, um texto malicioso numa
    página lida pelo `WebFetch` poderia levar o Claude a ler uma chave sem ninguém ver.
  - A memória automática do Claude Code fica desligada (`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`):
    ela grava arquivos em `~/.claude/projects/…/memory/` sem passar pelo card e os carrega em
    toda conversa. Para o Wisp lembrar de algo entre conversas, o Claude pede para editar o
    `CLAUDE.md` do workspace, com card.

- **Painel e pedidos:** um pedido que chega com o painel escondido faz ele reaparecer sem
  roubar o foco, com a aba do pedido à vista. Parar a resposta ou começar outra conversa cancela
  os pedidos abertos.
- **Modos de permissão:** a pílula manda ao processo da conversa um pedido de controle
  `set_permission_mode`, que vale na hora, mesmo com uma resposta em andamento; sem processo, o
  modo vai no `--permission-mode` do próximo. O Claude Code confirma com um evento `status`, e é
  ele que a pílula mostra. No modo Planejar, o plano chega como pedido da ferramenta
  `ExitPlanMode`. **Aprovar** volta para o Pedir (o Claude Code faz isso sozinho); **Aprovar e
  aceitar edições** e **Aprovar no automático** respondem com
  `updatedPermissions: [{"type":"setMode","mode":…,"destination":"session"}]`; **Continuar
  planejando** nega, e o Claude pergunta o que mudar. Editado no card (Fase 125), o plano volta
  no `updatedInput` (`{ ...input, plan }`, junto com o `updatedPermissions`; no modo terminal, pelo
  `plan` do `RelayReply` até o hook) ou, em Continuar planejando, no motivo (`planDenial`); o
  `editedPlan` só aceita um texto que mudou de fato, e o `permission-resolved` leva o plano novo
  para o card e a aba Plano. No Aceitar edições, o Claude Code só
  libera sozinho as edições na pasta de trabalho dele (o workspace); as da pasta pessoal chegam
  ao `approve`, e o Wisp libera as que não são ocultas.
- **Abas e painéis:** cada aba é uma `Conversation` (`conversation.ts`) com o seu processo do
  Claude Code, o seu histórico, os seus cards e o seu "sempre". O servidor MCP atende em
  `/mcp/<conversa>`, e cada conversa recebe o seu `--mcp-config`
  (`mcp-<pid>-<conversa>.json`, com o mesmo token): assim o `approve` sabe de que aba é o
  pedido. Quem decide as abas e os painéis é o main; a página só mostra e pede. A janela fica
  com a largura de um painel vezes quantos estão à vista. O `--ask`, a voz e os arquivos soltos
  no mascote vão para a conversa do painel em foco; se ela estiver respondendo, o `--ask` e a voz
  abrem uma aba nova. As abas (com o histórico de cada conversa e
  o modo) ficam em `~/.local/share/wisp/abas.json`; ao abrir, elas voltam sem subir nenhum
  processo. Os arquivos de config e de modo de um Wisp que caiu são apagados no próximo início.
- **Os projetos nas abas (Fases 77 e 124):** o `projectOf` (`shared/projects.ts`) diz de que
  projeto é uma pasta (o mais específico ganha). O `ChatTabs.addChat` põe a aba nova logo depois
  da última do mesmo projeto (`groupedIndex`); as abas que voltam do `abas.json` ficam na ordem
  guardada. A `TabBar` escreve o nome do projeto antes de cada sequência de duas ou mais abas
  dele (`tabGroups`). O modelo: o `modelFor(provedor, pasta)` da conversa dá, pelo Claude, o do
  projeto da pasta (`modelForFolder`) ou o das configurações, na criação, ao mudar de pasta, ao
  trocar de provedor e no `syncModel`; pela OpenRouter, sempre o dela. A pílula, numa conversa de
  um projeto com modelo próprio, muda o `model` do projeto (`modelChange`), e não o global.
- **Anexos:** o preload descobre o caminho de cada arquivo escolhido ou arrastado
  (`webUtils.getPathForFile`), e o renderer gera as miniaturas num canvas, como data URLs
  pequenos (o CSP do chat só aceita imagens `data:`). Ao enviar, o main copia os arquivos para
  `~/.cache/wisp/anexos/<session_id>/`, sem sobrescrever nada e com os nomes limpos de caracteres
  de controle e de `<` `>`, e acrescenta à mensagem um bloco `<anexos>` com os caminhos das
  cópias. O Claude lê com o `Read`, que também lê imagens e PDFs; a pasta dos anexos entra no
  espaço de trabalho dele com `--add-dir`. Os limites são 20 arquivos por mensagem e 50 MB por
  arquivo, conferidos ao anexar e de novo ao copiar. Como o id da conversa já existe antes da
  primeira resposta, a pasta dos anexos tem o mesmo id da sessão do Claude Code.
- **Estados do mascote:** o `mood.ts` acompanha os eventos das conversas (de todas as abas: basta
  uma trabalhando, ou um card esperando em qualquer uma) e escolhe o estado, nesta ordem de
  prioridade:
  1. pedindo permissão, enquanto há um card esperando;
  2. feliz (uns 2 s) ou erro (uns 5 s) quando o turno acaba;
  3. falando, enquanto o texto chega, ou trabalhando, no resto do turno;
  4. cochilando, quando a presença (abaixo) diz que ele dormiu;
  5. ocioso.

  O mascote recebe o estado por IPC e troca uma classe CSS. O brilho pulsa a cada pedaço de texto,
  no máximo umas 7 vezes por segundo, e as animações continuam em `transform` e `opacity`.

- **Bandeja:** o ícone usa o protocolo StatusNotifierItem pelo D-Bus (a extensão AppIndicator no
  GNOME, nativo no KDE). Todas as ações ficam no menu, porque muitos painéis não repassam o clique
  no ícone. Esconder o mascote vale só até o app fechar: sem a bandeja, não haveria como trazê-lo
  de volta.
- **Perguntas do Claude:** quando o Claude usa o `AskUserQuestion`, o pedido chega ao `approve`, e
  o chat mostra um card com um botão por opção.
  - **Responder:** a resposta volta como `allow` com `updatedInput.answers`, um mapa do texto da
    pergunta para a resposta, conferido no main contra as perguntas feitas. Opções de múltipla
    escolha vão juntas, separadas por vírgula, o formato que todas as versões do CLI aceitam.
  - **Pular:** nega o pedido com "O usuário preferiu não responder.".
- **Cards seguros:**
  - os botões ignoram cliques nos primeiros 600 ms, porque o card pode surgir embaixo do cursor;
  - se o Claude Code desistir do pedido (o SDK do MCP avisa a ferramenta), o card vira
    **Cancelado**.
- **Erros:**
  - limite do plano, servidores sobrecarregados e falta de rede viram avisos em português. No
    limite, o horário vem do `rate_limit_event`;
  - se o processo cai, o aviso mostra o fim do stderr;
  - a mensagem de erro crua do CLI não aparece como resposta, porque o aviso já cobre o erro;
  - problemas no `config.json` aparecem no chat;
  - se a página do painel ou do mascote cair, ela recarrega sozinha. Se cair de novo logo depois,
    o Wisp desiste, para não entrar num laço. No painel, a conversa volta do histórico, com a
    resposta em andamento e os cards pendentes.
- **Tema:** o painel segue o tema do sistema na hora (`prefers-color-scheme`), e o fundo da janela
  acompanha pelo `nativeTheme`.
- **Sessões do terminal, escutar:** o Wisp põe no `settings.json` do Claude Code um hook por
  evento (início e fim da sessão, mensagem, antes e depois de cada ferramenta, pedido de
  permissão, fim do turno). Todos chamam o relay `wisp-hook`, que lê o JSON do hook e o passa ao
  app por um socket Unix em `$XDG_RUNTIME_DIR/wisp/hooks.sock` (pasta 0700, socket 0600; o relay
  confere a pasta e o dono do socket antes de conectar).
  - O relay roda com o próprio Electron em modo Node (`ELECTRON_RUN_AS_NODE=1`), então não
    depende de nada instalado.
  - O Claude Code nunca trava por causa do Wisp. Só o pedido de permissão espera o relay; os
    outros hooks rodam em segundo plano (`async`). Sem o Wisp aberto, o relay sai na hora, sem
    imprimir nada. Ele também tem prazo para conectar (300 ms) e para mandar (2 s).
  - Nada é liberado sem um clique: sem decisão, o relay não imprime nada, e quem decide é o
    diálogo do terminal, que o Claude Code mostra junto com o card.
  - Os processos do próprio Wisp levam `WISP_INTERNAL=1`, e os hooks deles são ignorados.
  - Os hooks em segundo plano podem chegar fora de ordem. Cada evento leva a hora em que o hook
    disparou, e um evento mais velho não muda o estado da sessão.
- **Sessões do terminal, agir:**
  - **Card:** um pedido vira o mesmo card do chat. **Permitir** e **Negar** voltam pelo socket, e
    o relay imprime a decisão no formato do hook `PermissionRequest`. **Permitir sempre nesta
    sessão** fica na memória do Wisp, enquanto o mesmo processo do Claude Code estiver aberto. A
    resposta de uma pergunta volta como `updatedInput.answers`, conferida no app e no relay.
  - **Resposta dada no terminal:** o Claude Code não avisa o hook, então o Wisp percebe sozinho.
    - O resultado da mesma chamada chega (o relay manda um hash da entrada para casar os dois).
    - Ou o transcript da sessão cresce. Enquanto o diálogo espera, ele fica parado, e o Wisp só
      olha o tamanho do arquivo, sem ler o formato interno dele.
    - Ou o turno acaba, ou o processo some.
  - **Trazer o terminal para a frente:** o Wisp acha os processos pais do Claude Code pelo
    `/proc`, e numa sessão no tmux, os clientes conectados. No KDE, um script do KWin carregado
    pelo D-Bus ativa a janela do primeiro processo com janela (vale no X11 e no Wayland). No
    X11, o EWMH (abaixo) ativa a janela anunciada pelo terminal (`WINDOWID`) ou a do processo.
- **Continuar no Wisp:** o chat retoma a sessão na pasta dela, com `--resume`. Se ela ainda
  estiver aberta no terminal, o chat usa `--fork-session` e segue numa cópia. Sem isso, os dois
  processos escreveriam na mesma sessão (testado no 2.1.296: o CLI não copia sozinho). A
  conversa guarda a pasta no histórico, para reabrir no lugar certo.
- **Presença:** o `presence.ts` lê o cursor de tempos em tempos: a cada 50 ms com ele se mexendo,
  cada vez mais devagar com ele parado, até 400 ms, e a cada 500 ms com o mascote dormindo.
  - **Olhos:** a direção do cursor vira um olhar de -1 a 1 em cada eixo, em passos de 0,05. Só
    as mudanças vão para a página, que move os olhos com uma transição curta. Com o cursor parado
    por 6 s, o olhar volta ao centro.
  - **Cochilo:** depois de `sleepAfterMinutes` sem atividade, ele cochila. Contam como atividade
    os eventos da conversa, abrir e fechar o painel, mexer no painel, cliques, carinho, arquivos
    arrastados e o cursor se mexendo a menos de 200 px dos olhos. Conta o movimento, e não a
    posição: no Wayland, a última posição conhecida pode ficar parada ao lado do mascote para
    sempre. Com o cursor em cima dele, um pedido esperando ou uma resposta em andamento, ele não
    dorme.
  - **Cursor:** o `screen.getCursorScreenPoint()` do Electron 44 guarda a última posição vista
    nos eventos das janelas do app, e fora delas ela fica parada. Por isso o `xpointer.ts` abre
    a própria conexão com o servidor X: o display de `DISPLAY`, o cookie do `Xauthority` e um
    `QueryPointer` por leitura, uns 0,1 ms. Sem X11, ou se a conexão cair, volta ao do Electron.
- **Cochilo sem CPU:** no cochilo, as animações contínuas (flutuar, brilho, antena) ficam
  pausadas onde estavam, e os bits somem com `display: none`. A pose de sono é feita por
  transições e animações que terminam. Os "z" sobem num número fixo de voltas (um minuto) e
  depois fica um parado. Animação pausada não pede quadros ao compositor, e a CPU vai a zero.
  Ao acordar, tudo continua de onde parou.
- **Reações:** ficam na página do mascote. O primeiro clique de uma sequência abre ou fecha o
  painel; os seguintes (com menos de 600 ms entre eles) são cutucadas, que só avisam o main para
  contar como atividade. O carinho começa 2 s depois de o cursor entrar e acaba quando ele sai.
- **Emoções (Fase 27):** a tabela do ClaudeAnimationBase fica em `shared/emotions.ts` (31
  emoções, cada uma com olhos, boca, cor e quanto dela, bochechas, sombra, sinal no ar, olhar e o
  tamanho do susto). O `face.ts` junta o estado, a reação e a emoção pedida num rosto (a reação
  ganha, depois a emoção, depois o estado; pedindo permissão, no erro e no cochilo a emoção espera)
  e o palco o mostra em atributos (`data-eyes`, `data-mouth`, `data-tint`, `data-feel`,
  `data-emote`, `data-dance`) e variáveis (`--tk`, `--blush`, `--gloom`, `--lx`, `--ly`). Todos os
  olhos e bocas ficam desenhados e apagados; trocar é só opacidade. A cor entra nos degradês do
  casco por `color-mix()`, com transição de 0,3 s, sem tocar nas variáveis dos estados (o âmbar e o
  coral continuam por baixo). O corpo ganhou três camadas entre a dança e as reações: `.pose` (a
  pose, que assenta com uma molinha), `.feel` (o movimento no ritmo) e `.act` (o susto). A troca
  atuada é uma animação da página: o `takeFrames()` amostra o `take()` do kit (o amassado de 100 ms
  antes, o esticar que balança e assenta depois) e o rosto troca no fim da antecipação, com os
  olhos fechados por outra animação. Os sinais são camadas HTML pequenas; os que as reações já
  tinham (estrelinhas, "z", corações, a veia) são ligados por classe. O Claude pede pela
  ferramenta `express` do servidor MCP (liberada, como a notificação), e a galeria das
  configurações por IPC; o main manda `mascot:act` com quanto tempo a emoção ou dança fica. No
  cochilo não há emoção nem dança, então nada disso pede quadros.
- **Sons:** são sintetizados no WebAudio da página do mascote: notas de seno e triângulo com
  envelope, vibrato, tremolo e um sopro de ruído filtrado. Quem decide se tocam é o main, que
  confere `sound` e `volume` a cada som. As reações da página também pedem o som ao main. O mesmo
  som não toca de novo em menos de 400 ms. O contexto de áudio nasce no primeiro som, suspende 2 s
  depois do último e fecha depois de um minuto. A janela do mascote tem
  `autoplayPolicy: 'no-user-gesture-required'`, porque quase nenhum som vem de um clique nela.
- **Sons próprios:** o main lê `~/.config/wisp/sounds/` e acompanha a pasta com `fs.watch`. Manda
  à página só os arquivos que mudaram, como bytes; a página decodifica cada um uma vez, e um
  arquivo que não decodifica volta ao som sintetizado.
- **Arquivo solto no mascote:** a página do mascote pega os caminhos (`webUtils.getPathForFile`)
  e as miniaturas durante o gole. O main confere cada arquivo (caminho absoluto, arquivo comum,
  até 50 MB) e os entrega ao painel, que os junta aos anexos.
- **Menu do mascote:** o botão direito abre o mesmo menu da bandeja (`Menu.popup`), montado na
  hora, com **Sons** marcado ou não.
- **Acessórios:** o país vem do idioma do sistema (`app.getLocaleCountryCode()`) e diz o
  hemisfério. O acessório é calculado ao abrir o app, à meia-noite, quando o `config.json` muda
  e quando o painel abre.
- **Painel vivo:** o humor do mascote também vai para o painel (`chat:mood`): o avatar do
  cabeçalho muda os olhos e a antena, e o alto do painel ganha um degradê na cor do estado (uma
  propriedade CSS registrada com `@property`, para a cor poder animar). O status traduz a
  ferramenta em andamento ("lendo package.json…", "pesquisando “…”…"). O system prompt pede
  Markdown leve, porque o painel é estreito.
- **Instância única e o comando `wisp`:** o app pega a trava de instância única do Electron.
  Abrir de novo (o comando, o menu de apps, um atalho do sistema) entrega o pedido da linha de
  comando ao Wisp já aberto (`--toggle`, `--show`, `--new`, `--ask`) e sai. O comando é um script
  em `~/.local/share/wisp/bin/wisp`, que chama o Electron do projeto com `--ozone-platform=x11`.
- **D-Bus:** o `dbus.ts` fala o protocolo do D-Bus direto pelo socket do barramento de sessão
  (autenticação EXTERNAL, sinais, objetos exportados; a serialização fica no `dbus-wire.ts`), sem
  dependência nativa. É o que conversa com os portais, os players de música e o KWin.
- **Atalho global:** no X11, o `globalShortcut` do Electron. No Wayland, ele só veria as teclas
  digitadas em janelas X11, então o Wisp usa o portal `GlobalShortcuts`:
  1. registra o próprio id (`io.github.rempel.Wisp`) no `org.freedesktop.host.portal.Registry`,
     o que os portais exigem de apps fora do Flatpak, e por isso a entrada no menu de apps;
  2. cria uma sessão e pergunta (`ListShortcuts`) se o atalho já está ligado, para o KDE não
     perguntar de novo;
  3. se não estiver, pede o `BindShortcuts` com a tecla preferida (`CTRL+ALT+w`), e o desktop
     mostra a janela de permissão;
  4. o sinal `Activated` abre e fecha o painel.
- **Iniciar com o sistema:** um `.desktop` em `~/.config/autostart`, que chama o comando `wisp`.
- **Lembretes:** o `set_reminder` grava em `lembretes.json` (0600, escrita atômica) e o app avisa
  na hora: notificação, som `lembrete` e o sininho no mascote. O temporizador nunca espera mais
  que um minuto, então um lembrete sai no máximo um minuto atrasado depois de suspender o
  computador ou de o relógio mudar; ao voltar da suspensão, ele confere na hora. O Claude
  Code headless não tem como acordar sozinho depois; o app tem.
- **Música:** o `media.ts` lista os players pelo nome `org.mpris.MediaPlayer2.*` e chama `Play`,
  `Pause`, `Next`, `Previous`, a propriedade `Volume`… Pausar sem dizer qual pausa todos que estão
  tocando. A dança vem dos sinais `PropertiesChanged` e `NameOwnerChanged`, sem consultar os
  players de tempos em tempos.
- **Print da tela:** no Wayland, o portal `Screenshot` (sem modo interativo). Na primeira vez, o
  GNOME e o KDE perguntam se o Wisp pode tirar prints e guardam a resposta. O portal grava o
  print num arquivo (o GNOME, na pasta de imagens), que o Wisp lê e apaga, só se ele acabou de
  ser criado. No X11, o `desktopCapturer` do Electron, uma imagem por monitor. O painel some
  350 ms antes do print e volta depois, sem os sons de fechar e abrir. Para o Claude, a imagem é
  reduzida ao que a visão aproveita (até 1568 px e 1,2 megapixel) e vai em PNG ou, se ficar
  pesado, em JPEG. Imagens que voltam de ferramentas viram miniaturas no card.
- **O que você copiou:** quando o painel ganha o foco (no máximo uma vez por segundo), o main lê
  a área de transferência pela API nova do Electron 44 (`clipboard.read()`). O que vai ao painel
  é só o tipo e o tamanho; o conteúdo fica no main até o clique. Itens marcados como segredo pelo
  gerenciador de senhas (`x-kde-passwordManagerHint`) são ignorados. Um conteúdo usado,
  dispensado ou copiado do próprio painel não é oferecido de novo (o Wisp guarda só o hash dele).
- **Terminal:** uma tabela de terminais conhecidos diz como pedir que cada um abra numa pasta
  (`--working-directory`, `--workdir`, `--directory`…), e o processo também começa nela. Um
  terminal que sai com erro passa a vez ao próximo. A pasta precisa estar na pasta pessoal ou nas
  `projectRoots`, com os links resolvidos.
- **Janelas:** no X11, o `ewmh.ts` abre a própria conexão com o servidor X e lê o que o
  gerenciador de janelas publica (`_NET_CLIENT_LIST_STACKING`, `_NET_WM_NAME`, `WM_CLASS`,
  `_NET_WM_PID`, `_NET_WM_STATE`). Para trazer uma janela, manda `_NET_ACTIVE_WINDOW` como um
  pager (trocando de área de trabalho se for preciso). No KDE, um script do KWin lista ou ativa a
  janela e devolve o resultado chamando, pelo D-Bus, um objeto que o Wisp exporta. O script é
  ES5, para valer no KWin 5 e no 6, e os dados entram nele só como JSON. As janelas do próprio
  Wisp ficam de fora.
- **Navegador do Claude:** com `browserAutomation`, o `--mcp-config` ganha o servidor
  `playwright`, que o próprio Claude Code roda: o `@playwright/mcp` com o Electron em modo Node,
  apontando para o Chromium achado, com perfil próprio, sem as ferramentas que as páginas podem
  registrar (`--no-webmcp`) e com o upload de arquivos limitado às pastas de trabalho (o padrão
  dele). O Claude Code sobe sem `CHROME_DESKTOP` e sem as variáveis do Electron: sem isso, o
  navegador se apresentaria como o Wisp na barra de tarefas. As ferramentas do navegador passam
  todas pelo `approve`, e o `browser-policy.ts` decide:
  - ler a página (snapshot, print, console, rede, abas) passa direto;
  - abrir um endereço pede, e o card oferece liberar o site (e os subdomínios) nesta conversa;
  - clicar, digitar, preencher e afins passam direto se a página aberta é de um site liberado.
    A página aberta vem da seção `### Page` das respostas do Playwright (`- Page URL: …` na
    primeira linha). A página consegue escrever em partes da resposta: o texto de um `alert()`
    sai cru, com quebras de linha, na seção `### Modal state`, logo depois da `### Page`. Por
    isso vale só uma seção `### Page`, antes da `### Modal state` e fora dos blocos de código, e
    só das ferramentas em que a página não escreve antes dela. Duas seções, um `### Error`, um
    código rodado na página ou uma resposta cortada sem essa seção deixam a página desconhecida,
    e a próxima ação pede;
  - rodar código na página (`browser_evaluate`, `browser_run_code_unsafe`) e mandar arquivos
    (`browser_file_upload`, `browser_drop`) pedem sempre, sem o "sempre";
  - ferramentas que o Wisp não conhece pedem, também sem o "sempre".
- **Voz:** o microfone, a transcrição e a fala ficam todos na máquina, e o áudio só passa pela
  memória.
  - **Captura:** roda na página do mascote, que está sempre carregada. Ao ouvir, ela abre o
    microfone (`getUserMedia`, com cancelamento de eco e de ruído) num `AudioContext` a 16 kHz,
    e um `AudioWorklet` entrega quadros de 20 ms. O detector de voz (`shared/vad.ts`) mede o
    ruído de fundo nos primeiros 200 ms e o acompanha devagar; a fala começa 12 dB acima dele
    por três quadros seguidos e continua enquanto fica 6 dB acima. Vão para o main os quadros de
    500 ms antes da fala até 300 ms depois dela, como PCM de 16 bits, pelo IPC. Depois, o
    microfone fecha (o indicador de gravação do desktop apaga).
  - **Quando parar:** segurando o atalho, quando ele é solto (com 3 s de silêncio e 30 s de
    escuta como garantias); num toque ou pelo botão do painel, 1,2 s depois da fala; sem fala,
    em 6 s.
  - **Permissões do Chromium:** um `setPermissionRequestHandler` só dá o microfone à página do
    mascote, e só o áudio. As outras permissões (câmera, captura de tela, ler a área de
    transferência, notificações, localização) são negadas; o painel só pode escrever na área de
    transferência, pelo botão de copiar.
  - **Transcrição:** o `whisper.ts` monta o WAV na memória e roda
    `whisper-cli -m <modelo> -l pt -t <núcleos> -nt -np -sns -f -`, com o WAV na entrada
    padrão. A saída sai sem as marcas de silêncio (`[BLANK_AUDIO]`, `(música)`) e sem os
    créditos de legenda que o modelo às vezes inventa no silêncio. O prazo é de 4 s por segundo
    de áudio, mais 10 s, entre 30 s e 2 min. Uma versão antiga do whisper-cli responde a uma
    opção que não conhece com `error: unknown argument` e sai com 0: o Wisp tira a opção (o
    `-sns`) e tenta de novo; uma que não lê a entrada padrão (`failed to read … '-'`) recebe o
    WAV num arquivo 0600 em `$XDG_RUNTIME_DIR/wisp` (um tmpfs, na memória), apagado logo depois.
    O que cada programa não aceita fica lembrado até o app fechar. Uma linha `error:` com a saída
    vazia vira erro, e não um "não entendi". O registro ganha uma linha por transcrição (segundos
    de áudio, pico, tempo e o tamanho do texto, nunca o texto) e as linhas de erro do stderr.
  - **Diagnóstico:** sem texto e com o pico abaixo de -40 dBFS, o aviso aponta o microfone, não a
    dicção. O **Testar voz** usa a mesma captura num modo de 3 s fixos, com todo o áudio (com
    fala ou sem), e devolve o texto, os segundos, o pico e o tempo; nada vai para a conversa.
  - **O que fazer com o texto:** com um card de permissão esperando, um "não" nega e um "sim" só
    gera um aviso. Depois vêm os comandos rápidos, e o resto vai para o chat (direto, ou para a
    caixa). Um "abre o X" usa a mesma lista de apps do `list_apps` e o mesmo card do
    `open_app`.
  - **Tela bloqueada:** o `screenlock.ts` ouve o `LockedHint` da sessão no logind (barramento do
    sistema) e o `ActiveChanged` das proteções de tela no barramento de sessão. Bloqueou, a
    escuta e a fala param, e uma transcrição em andamento é descartada.
  - **Atalho de voz:** no X11, o `globalShortcut` avisa o aperto (e repete, com a repetição do
    teclado); o soltar vem de um `QueryKeymap` na conexão própria com o servidor X, a cada 30 ms
    enquanto a tecla está apertada. No Wayland, os sinais `Activated` e `Deactivated` do portal.
  - **Fala:** o `piper.ts` roda `piper --model <voz> --output-raw`, com o texto na entrada padrão,
    e manda o PCM para a página do mascote tocar.
- **Modo demonstração:** com `demo` ligado, o `claude.ts` sobe o `out/main/wisp-demo.js` com o
  próprio Electron em modo Node (`ELECTRON_RUN_AS_NODE`), no lugar do CLI e com os mesmos
  argumentos. Ele fala stream-json pela entrada e pela saída padrão, como o `claude -p`: escolhe
  a gravação pelas palavras da mensagem (`resources/demo/index.json`) e a toca, com pausas e o
  texto palavra por palavra. Os pedidos de permissão vão à ferramenta `approve` do servidor MCP
  do Wisp, pelo `--mcp-config` que a conversa recebeu, então o card é o de verdade; a gravação
  segue pelo ramo do **Permitir** ou do **Negar**, mas a ferramenta nunca roda. As mesmas
  gravações são o roteiro do `e2e/demo.mjs`.
- **Tela de configurações:** a página pede o estado ao main (`settings:get`) e manda cada
  mudança (`settings:set`). O main confere campo a campo com o mesmo formato que lê o arquivo
  (`FIELDS`, em `config.ts`), grava só aquele campo e avisa quem acompanha a config, como numa
  edição feita no arquivo: atalhos, sons, acessório, demonstração. Com o `config.json` quebrado,
  ela não grava. O campo de atalho ouve as teclas e monta o atalho pelo código físico de cada uma
  (`accelerator.ts`); sem Ctrl, Alt ou Super, só as teclas F valem.
- **Registro:** o `log.ts` põe uma cópia por cima do `console.log`, `warn` e `error` do main.
  O terminal recebe tudo, como antes; o arquivo, cada linha com a hora e o nível, depois do
  `redact()`. O arquivo é 0600, numa pasta 0700, e um erro de disco só desliga o arquivo.
- **Pacotes:** o electron-builder usa o Electron do `node_modules` e deixa o app sem asar, para o
  relay dos hooks, o player da demonstração e o navegador do Claude rodarem de arquivos de
  verdade com o Electron em modo Node. Por isso o fuse `RunAsNode` fica ligado; o
  `NODE_OPTIONS` e o inspetor, desligados. O .deb leva o perfil do AppArmor (modelo do
  electron-builder) e o `.desktop` com as ações. O AppImage usa o runtime estático (sem
  `libfuse2`). Empacotado e aberto no Wayland sem `--ozone-platform=x11` (pelo `/usr/bin/wisp` ou
  um clique no AppImage), o Wisp se abre de novo com a opção. No AppImage, o comando `wisp`, o
  menu de apps e o início com o sistema chamam o arquivo `.AppImage` (`$APPIMAGE`), e o ícone é
  copiado para fora da montagem, que muda a cada vez.
- **Testes e CI:** os testes de unidade (`test/`) são montados com o esbuild (o código do app
  junto) e rodam com `node --test`, cada arquivo num processo com um HOME temporário. Os de ponta
  a ponta (`e2e/`) abrem o app montado num HOME temporário, com o Claude Code de mentira, e o
  controlam pelo protocolo do DevTools. O CI (`.github/workflows/ci.yml`) roda tipos, lint,
  formatação, build e unidade; os de ponta a ponta num X virtual; e monta os pacotes no Ubuntu
  22.04, confere o .deb e abre o AppImage (`scripts/smoke-packages.sh`). Numa tag `v*`, os
  pacotes vão para um release.
- **Ilha:** a janela do mascote (680×340) vai para o centro do topo da área útil do monitor
  principal, e o main recorta a forma dela (`setShape`, a extensão XShape do X11) na cápsula:
  236×38 recolhida, 340×84 espiando, 640 de largura aberta (188 de altura, ou mais com perguntas,
  até 320). Fora da cápsula, a janela não desenha nem pega cliques. Para crescer, a forma muda
  antes da animação (220 ms); para encolher, depois. O `island-state.ts` decide o modo: os motivos
  para espiar (o cursor, um pedido de permissão ou um erro, a voz, um momento como "pronto!" ou um
  lembrete); aberta (o clique, um pedido novo com o painel fora da frente, ou o cursor com "abrir
  ao passar o mouse"), ela fica enquanto o cursor está nela e recolhe depois do tempo dos ajustes
  (o `closesAt` vai para a página, que desenha a barrinha); um pedido esperando a segura aberta,
  a não ser que você a recolha. O texto (título, detalhe e tom) sai do main, do estado do mascote,
  da voz e do próximo compromisso. O que ela mostra aberta (Fase 37) vem do `island-feed.ts`, que
  acompanha os eventos das conversas (os passos com o diff, o começo da resposta, os pedidos) e lê
  as sessões dos hooks, e da música (`MediaPlayers.nowPlaying()`, lida de novo a cada aviso do
  player). Os botões voltam por um canal só (`island:action`), conferidos pelo
  `parseIslandAction`; responder um pedido vai pelo mesmo caminho do painel (o `answer` da
  conversa, ou o `answer` das sessões), com o aviso "Permitido pela ilha." na conversa. O painel,
  com a âncora na cápsula espiando, abre logo abaixo dela, centralizado. A entrada e a saída do
  cursor vêm dos eventos do navegador (o `onPointerLeave` do React se perde depois que a barra da
  música captura o ponteiro). Na Fase 38, o Perguntar manda pelo `askQuiet` do chat (a conversa da
  aba em foco, ou uma aba nova se ela estiver ocupada), sem mostrar o painel; o `island-feed.ts`
  guarda o diff de cada passo (até 400 linhas), o fim do texto que está chegando (mandado de 400 em
  400 ms, só com a ilha aberta) e o último `rate_limit_event` (o uso do plano). O GitHub vem do
  vigia dos alertas, a agenda das próximas 24 horas é relida a cada pouco com a ilha aberta, e a
  versão nova vem do `updates-setup.ts`. O teclado: a janela da ilha não é focável; no Perguntar
  (no Windows e no macOS, onde o `setFocusable` existe), o main a torna focável e dá o foco, e ela
  fica com ele até recolher (o `blur` devolve). Com o foco nela (`focus`/`blur` da janela), ela
  não recolhe sozinha. No Linux o `setFocusable` não existe, e o Perguntar oferece a voz e o
  painel. Um arquivo solto com a ilha aberta vai para ela (`takeDrop`), não para o painel.
- **Grade e janela:** a grade é uma árvore (`shared/layout.ts`): cada folha é um painel e guarda o
  id da aba que mostra; cada divisão põe os filhos em linha ou em coluna, com as proporções (que
  somam 1, com um mínimo de 8%). O main guarda a árvore, muda-a com funções puras (dividir, tirar,
  soltar uma aba, ajustar) e manda para a página, que desenha e mostra as zonas de soltar. O
  arraste de uma aba usa o arrastar e soltar do HTML, com um tipo próprio
  (`application/x-wisp-tab`), separado do de arquivos. As divisórias mudam as proporções na
  página enquanto se arrastam e mandam o resultado ao soltar. O `abas.json` (versão 2) guarda a
  árvore com o índice de cada aba e a janela; a versão 1, só com a fileira de painéis, ainda é
  lida. A janela percebe que foi você que a mexeu porque os limites dela diferem dos últimos que
  o Wisp deu (depois de um intervalo, já que um arraste manda muitos eventos); maximizar e
  restaurar chegam pelos eventos da janela.
- **Pastas:** uma conversa numa pasta guarda a pasta na sessão (`ClaudeSession.setFolder`), que
  vira o `cwd` de todo processo dela, mesmo depois de uma conversa nova; uma sessão retomada (do
  histórico ou do terminal) usa a pasta dela. Antes de subir um processo, o `folderGate` da
  conversa lê o `.claude/settings.json`, o `settings.local.json` e os `SKILL.md` das skills do
  projeto (`folders.ts`): hooks, comandos (`apiKeyHelper`, `awsAuthRefresh`,
  `awsCredentialExport`, `otelHeadersHelper`), `permissions.allow`, `env` e `allowed-tools`.
  Com algum, e sem a confiança guardada para o mesmo conteúdo (um sha256 desses arquivos, por
  caminho real), o card `wisp_trust_folder` aparece (só sim ou não); negado, o turno acaba sem
  processo. Da página, só se abre um projeto da lista; outra pasta, só pelo diálogo do sistema.
  O histórico guarda a pasta no cabeçalho, e o `abas.json`, a de cada aba.
- **Skills:** o Claude Code carrega as skills de `<pasta de configuração>/skills`, de
  `.claude/skills` a partir da pasta da conversa e dos plugins instalados. A ferramenta `Skill`
  (`{ skill, args }`) não pede permissão no modo `-p`. O `skills.ts` lê o cabeçalho dos
  `SKILL.md` (nome, descrição, `allowed-tools`) das pessoais e das dos plugins
  (`plugins/installed_plugins.json`, `installPath` de cada um), confere uma pasta antes de
  instalar (o `SKILL.md`, o nome, sem links, até 300 arquivos e 20 MB, sem o `.git`) e copia sem
  substituir; remover usa a lixeira do sistema (`shell.trashItem`). Pela OpenRouter, a pasta de
  configuração de lá ganha um link `skills` para as pessoais.
- **OpenRouter:** numa conversa pela OpenRouter, o `claude.ts` não roda o `claude auth status`
  (ele olharia a assinatura): basta o CLI, um modelo e a chave, lida do chaveiro na primeira
  mensagem. O `secrets.ts` fala com o Secret Service (`org.freedesktop.secrets`) por uma sessão
  `plain` no barramento da sessão, com os atributos `application=wisp` e `name=openrouter`;
  saber se a chave existe não destranca nada, e ler ou guardar pede a senha na janela do próprio
  chaveiro, se ele estiver trancado. O processo sobe com `ANTHROPIC_BASE_URL` apontando para a
  OpenRouter, a chave em `ANTHROPIC_AUTH_TOKEN`, a `ANTHROPIC_API_KEY` vazia, um
  `CLAUDE_CONFIG_DIR` só dessas conversas, o modelo em todos os papéis
  (`ANTHROPIC_DEFAULT_*_MODEL`, `ANTHROPIC_SMALL_FAST_MODEL`, `CLAUDE_CODE_SUBAGENT_MODEL`) e o
  `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`. Como o modelo vai no ambiente, trocá-lo sobe outro
  processo, com `--resume`. Pela assinatura, a `ANTHROPIC_API_KEY` e um `ANTHROPIC_AUTH_TOKEN`
  herdados saem do ambiente. O custo de cada resposta vem do `usage` do `result` (por turno) e
  dos preços da lista pública de modelos (`/v1/models`, guardada por uma hora), porque o
  `total_cost_usd` do Claude Code usa a tabela de preços da Anthropic. O histórico guarda o
  provedor de cada conversa, para retomá-la pelo mesmo lado.
- **Aprovar pelo celular:** o `phone-ipc.ts` ouve os eventos ao vivo das conversas
  (`permission-request` e `permission-resolved`) e passa ao `PhoneApprovals` do `phone.ts`, que
  guarda os cards que esperam e manda um por vez: com a tela bloqueada (o `screenlock.ts`) ou
  depois de `phoneAfterSeconds`. O canal (o servidor, o tópico dos pedidos, o das respostas e a
  ficha de acesso) fica no chaveiro (`name=phone`) e é lido ao ligar ou ao abrir o Wisp com a
  função ligada, e então só fica na memória: com a tela bloqueada, ler o chaveiro poderia pedir
  a senha. O pedido sai como um POST em JSON na raiz do servidor (`topic`, `title`, `message`,
  `priority` 4 e `actions` do tipo `http`, com `clear`), e cada botão leva no `body` uma ficha
  aleatória de 128 bits, uma para Permitir e outra para Negar. Antes de publicar, o Wisp abre o
  stream das respostas (`GET /<tópico>/json?since=<agora - 1 s>`), para nada se perder; a
  primeira ficha certa responde o card (`Chat.answerFromPhone`, que deixa um aviso na
  conversa), e o stream fecha. Sem resposta em 2 minutos, o card é negado com um motivo para o
  Claude. Quando o card acaba, de qualquer jeito, sai uma mensagem de prioridade 2 com o
  desfecho, e o próximo da fila vai. O teste do pareamento é a mesma coisa, com um botão só.
- **Editar a última mensagem:** o `claude-stream.ts` guarda o `uuid` da última mensagem
  `assistant` de cada turno e o manda no `turn-end` (`at`), que vai para o histórico. Para
  editar, o `history.ts` acha o turno a desfazer (o último que começou com uma mensagem que não
  entrou no meio de outro) e o `at` do turno anterior; o `ClaudeSession.rewind` encerra o
  processo e o próximo sobe com `--resume <sessão> --resume-session-at <at> --fork-session`. O
  CLI responde com o id da cópia, que o Wisp adota. O histórico ganha um evento `rewind`, e quem lê a conversa
  (a página, a exportação) aplica as edições na ordem. O `--resume-session-at` não aparece no
  `--help` do CLI; é a opção que o SDK do Claude Code usa para o `resumeSessionAt`.
- **Busca, rascunho e fixadas:** a busca (`FindBar.tsx`) marca os trechos com a API de destaques
  do CSS (`CSS.highlights`), sem mexer no HTML das mensagens. O rascunho de cada aba fica num mapa
  na página (para a aba que sai e volta) e vai para o `abas.json` depois de parar de digitar. As
  fixadas ficam num arquivo à parte (`fixadas.json`), porque o histórico é só de acréscimos.
- **Servidores MCP do usuário:** o `mcp-servers.ts` lê o `mcpServers` do `~/.claude.json` (e o
  `.mcp.json` dos projetos, só para a lista) sem nunca mandar à página o valor de uma variável ou
  de um cabeçalho. A prévia é o diff do `mcpServers` com esses valores trocados por `•••`, e a
  impressão do servidor da mudança (só ele: o resto do arquivo muda o tempo todo). Gravar confere
  a impressão, copia o arquivo para `~/.claude.json.backup-wisp-<data>` e roda `claude mcp
add-json --scope user` ou `claude mcp remove --scope user` (com o mesmo ambiente das conversas,
  sem a chave da API), e confere o resultado relendo o arquivo. O servidor do Wisp monta o
  `--mcp-config` de cada processo do Claude Code com uma função, chamada a cada conversa nova: ela
  junta os servidores ligados (`enabledMcpServers`, relidos do `~/.claude.json`, só os campos que
  o Claude Code entende) e o do navegador, e o `desktop` vai por último, para nenhum outro tomar
  o lugar dele. No `init` de cada conversa, o `claude-stream.ts` anota os servidores e as
  ferramentas `mcp__<servidor>__<ferramenta>` em `~/.local/share/wisp/mcp.json`, que a lista usa.
- **Busca do histórico:** o `history-search.ts` guarda, por conversa, a data e o tamanho do
  arquivo e o texto das mensagens (as suas, pela ordem, e cada bloco de texto do Claude, pelo id),
  depois do `applyRewinds`. A cada busca, ele confere a pasta e só relê o que mudou; o índice vai
  para `~/.cache/wisp/busca.json` (0600) uns segundos depois, sai da memória 5 minutos depois da
  última busca e perde uma conversa apagada na hora. A busca dobra o texto e as palavras (sem
  acentos, em minúsculas, pelo `fold.ts`), e o trecho volta para o texto original pelo mapa de
  posições do `foldMap`. Abrir pelo resultado manda à página um evento `jump` depois das
  mensagens; o `Chat.tsx` o entrega ao painel da conversa pelo `PaneBus` (que guarda o pedido se o
  painel ainda não está na tela), e a `FindBar` abre com o termo e começa no trecho de dentro da
  mensagem: a n-ésima `.user-turn` ou o `[data-item]` do bloco. Buscando, o painel mostra todas as
  mensagens, então a achada está lá mesmo numa conversa longa.
- **Diagnóstico e primeiros passos:** o `diagnostics-ipc.ts` junta os fatos: o `claude
--version` e o `claude auth status --json` (com o mesmo ambiente das conversas), o
  `NameHasOwner` e o `ListActivatableNames` do D-Bus para o chaveiro (`org.freedesktop.secrets`)
  e a bandeja (`org.kde.StatusNotifierWatcher`), o estado do atalho, o `whisperSetup`, o
  terminal que seria aberto e os problemas do `config.json`. O `diagnostics.ts` transforma os
  fatos nas conferências e no relatório (só frases fixas). Os primeiros passos aparecem quando
  não há `boas-vindas.json` nem `abas.json` na pasta de dados. O `updates.ts` pede
  `/repos/rempel/wisp/releases/latest`, aceita só uma versão estável com o link da página no
  GitHub e guarda em `versao.json` quando conferiu e o que já avisou, com os arquivos da versão
  (só os de `github.com/<dono>/<repo>/releases/download/`).
- **Atualizar o AppImage:** o `self-update.ts` só existe no AppImage (o `APPIMAGE` do runtime) e
  com a chave pública do `release-key.ts`. O clique baixa o `.sig` e o
  `Wisp-<versão>-<arquitetura>.AppImage` para `<AppImage>.wisp-new` ao lado do atual, contando os
  bytes (para no tamanho do release) e calculando o sha256 enquanto grava; confere a assinatura
  ed25519 de `wisp-release\n<nome>\n<sha256>\n` e só então dá `chmod 755` e renomeia por cima
  (no mesmo sistema de arquivos: o processo aberto continua no arquivo antigo até fechar). O
  nome assinado amarra a versão e a arquitetura. "Reiniciar o Wisp" é um `app.relaunch` pelo
  arquivo novo. No CI, o job de release assina cada AppImage com `scripts/sign-release.mjs` e o
  segredo `WISP_RELEASE_KEY`. Fora do pacote, `WISP_TEST_APPIMAGE`, `WISP_TEST_RELEASE_KEY` e
  `WISP_TEST_DOWNLOAD_BASE` fazem as vezes do AppImage, da chave e do GitHub nos testes.
- **Paleta de comandos:** o `Chat.tsx` abre a paleta pelo Ctrl+P (Ctrl+Shift+P no terminal, que o
  `terminal-keys.ts` deixa passar) ou pela tela `palette` que o main pede (o atalho global
  `paletteShortcut`, o `wisp --palette` e o menu da bandeja, pelo mesmo `panel:view` do
  diagnóstico). As ações são montadas do estado do painel (`palette-actions.ts`) e chamam a mesma
  API que os botões; o prompt salvo vai pelo `PaneBus` (`{ type: 'prompt' }`) para o painel em
  foco, que o expande como o menu da barra. A `CommandPalette.tsx` pede ao main as conversas
  (`history.list`), os projetos (`tabs.projects`) e, com 3 letras, a busca do histórico
  (`history.search`, depois de 150 ms parado); o `palette.ts` acha (todas as palavras, sem acento,
  no título, no detalhe ou nas palavras escondidas) e ordena (o começo do título, o começo de uma
  palavra, o meio; no empate, a ordem dos grupos). Uma conversa aparece uma vez: pelo título, ou
  pelo trecho achado. Os utilitários (Fase 105): o `palette-tools.ts` lê o pedido
  (`parseToolCommand` do `shared/decoders.ts`: `jwt`, `b64`, `url`, `hex`, `hash` e os `-enc`, ou
  um JWT sozinho) e devolve itens do grupo `tool`, que vão antes da lista ordenada (sem tirar o
  resto); o Enter copia. Os hashes vêm do Web Crypto (assíncronos, num efeito), e o MD5, do
  `md5()` à mão. O bloco Utilitários do Início (`home/blocks-tools.tsx`) usa as mesmas funções.
- **Não perturbe:** o `dnd.ts` usa a conexão do D-Bus das notificações. No KDE, lê a propriedade
  `Inhibited` de `org.freedesktop.Notifications` e assina o `PropertiesChanged` dela; no GNOME, lê
  `show-banners` de `org.gnome.desktop.notifications` pelo `org.freedesktop.portal.Settings`
  (`ReadOne`, ou o `Read` antigo) e assina o `SettingChanged`. Os sinais só valem do dono do nome
  (o nome único, no `sender` da regra). O `notify.ts` não manda nada (nem os cards) com o Wisp
  quieto (`quietWithDnd` e o "não perturbe" ligado), e o `Sounds` pergunta antes de tocar.
- **Levar o Wisp junto:** o `portable.ts` exporta os campos de `SETTINGS_KEYS` (os da tela de
  configurações) e, se pedido, as linhas de cada conversa como estão no disco. Ler um arquivo
  confere os campos pelo mesmo `checkSettings` da tela, separa os de uma versão mais nova e
  recusa o histórico inteiro se uma conversa não tem o cabeçalho com o mesmo id (o id vira o nome
  do arquivo). A prévia guarda a impressão (sha256) do arquivo lido, e importar relê e confere
  antes de copiar o `config.json` para o backup e gravar; as conversas novas são gravadas com
  `wx` (nunca por cima) e 0600.
- **Aparência e acessibilidade:** o `appearance.ts` das páginas junta o que o sistema pede
  (`prefers-reduced-motion`, `prefers-contrast`) com o que as configurações pedem e põe as
  classes `reduce-motion` e `contrast` no `<html>`; o CSS do painel, do mascote e da ilha só olha
  as classes. O painel recebe as configurações pelo `settings:changed`; o mascote, pelo
  `mascot:motion`. O tema vai pelo `nativeTheme.themeSource` (o `prefers-color-scheme` das
  páginas acompanha) e o tamanho do painel pelo `setZoomFactor` da página, a cada carga e a
  cada mudança do `config.json`. Para o leitor de tela, o `Pane.tsx` compara, a cada render, o
  `busy` e o card pendente com os da vez anterior e escreve o aviso numa região `role="status"`
  escondida (só no painel em foco); o Alt+P chega pelo `PaneBus` (`focus-card`) e põe o foco no
  primeiro botão do `.permission-pending`. No modo terminal, o xterm.js só solta o Alt+P quando
  há card esperando (`cardWaiting`).
- **Abas que dormem:** o `chat.ts` confere as conversas uma vez por minuto; a `Conversation`
  só deixa dormir no chat e sem card esperando, e o `ClaudeSession.sleep()` recusa trabalhando,
  com tarefa em segundo plano ou com a sessão ainda não gravada. Dormir é como a edição da Fase
  21 sem o ponto de volta: o processo sai (o `turn` muda, então o que ele ainda mandar é
  ignorado) e a sessão fica com o `sessionSaved`, para o próximo `start` usar `--resume`.
- **Conversas longas:** o `Pane.tsx` desenha os últimos 150 itens (`PAGE_ITEMS`), com a posição
  de cada um na conversa inteira como chave (a edição da última mensagem e a rolagem continuam
  certas). **Mostrar anteriores** guarda a distância do fim antes de crescer a lista e a devolve
  num `useLayoutEffect`, para a parte à vista não pular. Com a busca aberta, todos entram.
- **Medir:** o `e2e/consumo.mjs` soma o PSS (`/proc/<pid>/smaps_rollup`) e os tiques de CPU
  (`/proc/<pid>/stat`) do processo principal e de todos os descendentes, e grava
  `out/consumo.json`; o CI põe o arquivo no resumo do job. O Claude Code de mentira segura
  `FAKE_CLAUDE_HOLD_MB` de memória, para fazer as vezes do de verdade.
- **Notificações dos cards:** o `desktop-approvals.ts` fala com a `org.freedesktop.Notifications`
  pelo `dbus.ts` (Notify, CloseNotification, GetCapabilities e os sinais ActionInvoked e
  NotificationClosed), porque o Notification do Electron não tem botões no Linux. O
  `DesktopApprovals` guarda os cards que esperam; o `chat.ts` avisa quando você passa a olhar o
  painel (à vista e com o foco) ou deixa de olhar, e as notificações aparecem e somem com isso. O
  resumo do pedido é o mesmo do celular (`summarize` do `phone.ts`); a resposta volta pelo mesmo
  caminho (`answerRemote`). O `away.ts` anota os fins de turno e as expirações entre o bloqueio e o
  desbloqueio da tela (o `ScreenLock` da Fase 10). A explicação dos comandos fica em
  `shared/commands.ts`, usada pelo card (`describe-request.tsx`) e pela notificação. As outras
  notificações (lembretes, tarefas, o resumo) vão pelo Notification do Electron, que no Linux
  precisa da libnotify; sem ela, vão pelo mesmo cliente D-Bus dos cards, com o clique no corpo.
- **Flatpak:** dentro do sandbox (o `FLATPAK_ID`), o `host.ts` troca cada programa do sistema (o
  Claude Code no chat e no terminal, o gh, o whisper, o Piper, o volume, os apps e terminais
  abertos) por `flatpak-spawn --host --watch-bus [--directory=…] env -u … VAR=… programa`: o
  `flatpak-spawn` não leva o ambiente de dentro, então o `env` tira o que o Wisp tirou (a chave da
  API sempre) e põe o que ele mudou, sem o PATH e as pastas XDG do sandbox. Os programas são
  procurados também em `/run/host` (o `host-os`) e chamados pelo caminho de fora. Os arquivos que o
  Claude Code lê (o `--mcp-config`, o modo) e o socket dos hooks vão para
  `$XDG_RUNTIME_DIR/app/<id>`, a única parte da pasta de runtime que dentro e fora enxergam igual. O
  comando `wisp` e o relay dos hooks chamam o `flatpak run`, e o autostart vai para o `~/.config`
  de verdade.
- **Idiomas:** cada texto da interface passa por `t()` (`shared/i18n.ts`), com o português como
  chave e o inglês no `shared/i18n-en.ts`; as variáveis vão entre chaves (`{count}`). O idioma é
  decidido uma vez por processo: no main, o `locale-init.ts` é o primeiro import do `index.ts` e lê
  só o `language` do `config.json` (sem ele, o `LC_ALL`, o `LC_MESSAGES` ou o `LANG`), para os
  textos guardados em constantes já saírem certos; nas páginas, o `page.ts` passa o idioma na URL
  (`?lang=en`), e o `i18n.ts` lê dali e marca o `<html lang>`. O prompt do sistema pede ao Claude
  que responda no idioma da interface. Trocar o idioma nas configurações grava o `config.json` e
  oferece abrir o Wisp de novo (`app.relaunch` com o mesmo lançador; no Flatpak, o `/app/bin/wisp`);
  as abas voltam pelo `abas.json`. O `scripts/i18n.mjs` acha cada `t('…')` do código e confere o
  dicionário (o `test/idiomas.test.ts` e o `npm run i18n` usam ele).
- **Prompts salvos e tarefas agendadas:** os dois ficam no `config.json` (`prompts` e
  `scheduledTasks`), conferidos campo a campo. O menu da barra pede a lista ao main
  (`prompts:list`) quando a caixa começa com `/`, e o texto de um prompt (`prompts:expand`) com as
  variáveis do `shared/prompts.ts`: a pasta da conversa, a área de transferência (lida só se o
  prompt a usa), a data e a hora. O `scheduler.ts` acorda no próximo horário (no máximo de minuto em
  minuto) e guarda em `tarefas.json`, por tarefa, a última vez e o horário de quando contou: uma
  tarefa nova, ou com o horário mudado, conta a partir de agora; a hora perdida com o Wisp fechado
  roda até `CATCH_UP_MS` depois. Rodar é o `runTask` do `chat.ts`: uma conversa nova no modo
  `default`, com o nome da tarefa, mostrada no painel em foco só se ninguém está olhando para ele.
- **Pacotes ARM64:** o `scripts/package-arm64.sh` baixa o Electron de ARM64 (o `@electron/get`, na
  mesma versão), compila o node-pty com o `aarch64-linux-gnu-g++` (o pty.node de x86-64 volta para o
  lugar no fim) e chama o electron-builder com `--arm64` e esse Electron.
- **Alertas do GitHub:** o `github.ts` roda `gh api graphql -f query=…` (sem a chave da
  Anthropic no ambiente e com `GH_PROMPT_DISABLED`), confere a resposta campo a campo (só links
  https) e compara com a leitura anterior: CI do commit mais novo de cada PR
  (`statusCheckRollup`), a revisão mais nova de cada pessoa (`latestReviews`) e a busca
  `review-requested:@me`. Sem leitura anterior, nada avisa. O `gh` ausente ou sem login (o gh sai
  com 4) vira um aviso no painel, uma vez; erros de rede passam calados.
- **Agenda:** o `eds.ts` acha o registro de fontes e a fábrica de agendas do EDS no D-Bus da sessão
  (`org.gnome.evolution.dataserver.SourcesN` e `CalendarN`, o maior N), lista as agendas com o
  grupo `[Calendar]`, abre cada uma e pede `GetObjectList` com
  `(occur-in-time-range? …)`. O EDS fecha a agenda quando a conexão que a abriu sai, então uma
  conexão só fica aberta. O `ical.ts` lê os eventos (os do EDS e os dos arquivos) e abre as
  repetições na janela pedida, com as horas de parede convertidas pelo `Intl` no fuso de cada
  evento. O `agenda.ts` relê a janela de um dia atrás a oito à frente de 5 em 5 minutos, marca o
  próximo aviso e manda ao painel o próximo compromisso das próximas 24 horas. As agendas por
  endereço (Fase 40, `calendar-links.ts`): o endereço iCal fica no chaveiro
  (`calendar-link-<id>`), e o `config.json`, com o id e o nome (`calendarLinks`); cada uma é
  baixada de 15 em 15 minutos no máximo, só por https, com o `If-None-Match` do ETag e até 5 MB, e
  a última que veio fica guardada na memória para quando a rede falha. Nenhuma mensagem leva o
  endereço. O `calendar-links-ipc.ts` guarda (conferindo antes que vem um `BEGIN:VCALENDAR`) e
  apaga; a página nunca recebe o endereço de volta. No Windows, o EDS nem é tentado.
- **Resumo da semana:** o `activity.ts` ouve os eventos ao vivo das conversas (o histórico
  reaberto não conta), os lembretes e as mensagens das sessões do terminal (o hook
  `UserPromptSubmit`) e grava uma linha por coisa, com a hora. A semana vai de segunda a segunda
  no fuso local. O cartão do histórico pede os dois resumos ao main (`summary:get`), e a
  notificação de segunda guarda em `~/.local/share/wisp/resumo.json` a semana que já mostrou.
- **No Windows (Fase 33):** a mesma base, com o que é do Linux desligado e o resto trocado:
  - **as pastas:** o `config.json` em `%APPDATA%\Wisp` (vai junto com o perfil), e os dados, o
    cache (`Cache`), o registro (`Logs`) e os arquivos de vida curta (`Run`) em
    `%LOCALAPPDATA%\Wisp`, que só o usuário lê (lá não há os bits de permissão do Unix);
  - **achar o Claude Code:** o `win.ts` procura no PATH (que no Windows se chama `Path`) e nas
    pastas dos instaladores (o oficial, em `~\.local\bin`, o npm, o Volta, o pnpm, o Bun, o
    Scoop e o WinGet). O `claude.exe` vem antes do `claude.cmd`, e o `claude` sem extensão que o
    npm também instala (um script do sh, para o Git Bash) nunca é usado;
  - **sem shell:** um `.cmd` só roda dentro do `cmd.exe`, e passar argumentos por ele seria passar
    uma string a um shell. O atalho do npm é lido (`"%~dp0\…\cli.js" %*`) e o Wisp roda o
    `node.exe` (o do lado do atalho, ou o do PATH) com o `cli.js` e a lista de argumentos. Sem
    Node nenhum, o próprio Electron do Wisp faz as vezes dele (`ELECTRON_RUN_AS_NODE`). Todo
    processo de fundo sobe com `windowsHide` (sem a janela do console); os apps que o Claude abre
    no desktop, não;
  - **o hook do Bash:** no Linux, é uma linha de shell que lê o arquivo do modo. No Windows, o
    Claude Code rodaria a linha no Git Bash ou no PowerShell (e, sem o Git Bash, um hook que falha
    pode travar a ferramenta). Lá, ele vai na forma exec (`command` + `args`, sem shell): o
    próprio executável do Wisp com `--wisp-mode-hook` (do código, o Electron com a pasta do app
    antes). O `boot.ts`, o `main` do `package.json`, vê o argumento e responde antes de carregar o
    app: o `mode-hook.ts` lê o arquivo de `WISP_PERMISSION_MODE_FILE` e escreve o pedido de
    aprovação, ou nada no Automático (sem o arquivo, pede). O Electron no Windows escreve uma
    linha em branco ao abrir, antes da resposta; o Claude Code apara a saída do hook antes de
    procurar o JSON, então o pedido vale;
  - **encerrar:** no Windows não há grupo de processos nem sinais. Uma conversa encerrada leva a
    árvore dela pelo `taskkill /pid … /t /f` (o do `%SystemRoot%\System32`, nunca um do PATH).
    No modo terminal, o node-pty recusa qualquer sinal: o Wisp fecha o ConPTY, e o `taskkill` na
    árvore se o Claude Code não sair em 3 s;
  - **desligado no Windows:** o D-Bus (a conexão nem é tentada: o MPRIS, a agenda do Evolution),
    o comando `wisp` no PATH e o `.desktop`. O diagnóstico não pede o que é do Linux. O "não
    perturbe" (Fase 40) vem no laço do PowerShell da música (`QUIET`, em `media-win-watch.ts`): a
    chave `NOC_GLOBAL_SETTING_TOASTS_ENABLED` em 0 (o botão "Não perturbe" do Windows 11). O
    Assistente de Foco do Windows 10 fica de fora: o estado dele (WNF) não é documentado, e no CI
    ele leu "ligado" sem ninguém ligar. O script escreve `{"dnd": …}` só quando muda, e o `dnd.ts` recebe
    pelo `report`;
  - **o desktop pelo Claude (Fase 35):** o que no Linux vem do D-Bus, do X11 ou de programas do
    sistema, no Windows vem das APIs dele, por scripts fixos do PowerShell (`powershell.ts`: o
    `powershell.exe` do `%SystemRoot%`, sem perfil e sem janela, só quando pedem). O texto de cada
    script está no código; o que muda vai por variáveis de ambiente (`WISP_*`), nunca no texto.
    Os scripts não procuram módulos: o carregamento automático fica desligado, e os módulos que
    eles usam (os dois do PowerShell e o `StartLayout`) vêm pelo caminho do `$PSHOME`, com o
    `PSModulePath` nos módulos do Windows. Procurar o módulo do primeiro comando é onde o
    PowerShell travava, conforme o ambiente de quem abriu o Wisp; e assim um módulo da pasta do
    usuário (ou um do PowerShell 7) não toma o lugar de um comando do sistema. O que
    precisa do Win32 é C# compilado pelo `Add-Type` a cada vez (menos de um segundo):
    - **as janelas** (`windows-win.ts`): o `EnumWindows` com o filtro da barra de tarefas
      (visível, sem dona, sem `WS_EX_TOOLWINDOW`, sem `DWMWA_CLOAKED`, com título), em ordem de
      Z; o nome do app pela descrição do executável. Trazer para a frente: tira do minimizado e
      chama o `SetForegroundWindow` com o `AttachThreadInput` na fila da janela da frente (sem
      isso, o Windows só pisca a janela na barra);
    - **a música** (`media-win.ts`): o `GlobalSystemMediaTransportControlsSessionManager`
      (WinRT, esperado pelo `AsTask`), com o nome do app pelo `Get-StartApps`. A escolha do
      player é a mesma do MPRIS (`choosePlayers`, no `media.ts`). Desde a Fase 37, um PowerShell
      fica aberto (`media-win-watch.ts`) lendo as sessões a cada 4 s (1,5 s com a ilha aberta) e
      escrevendo uma linha JSON quando elas mudam, com a posição, o aleatório, o repetir e a capa
      (a miniatura que o player dá ao Windows, lida só quando a faixa muda); os botões da ilha
      entram pela entrada dele, uma linha JSON por comando (o id do player, a ação e um número,
      nunca código). Ele lê a entrada por um `StreamReader` sobre a stream crua (o `[Console]::In`
      do PowerShell 5.1 leria de forma síncrona) e fecha quando ela acaba, com o Wisp. O mascote
      dança com o que ele vê;
    - **o volume** (`volume-win.ts`): o `IAudioEndpointVolume` do aparelho de saída padrão
      (Core Audio, por COM). Os players do Windows não mostram o volume deles, e o
      `media_volume` muda o do sistema;
    - **os programas** (`desktop-win.ts`): achados pelas pastas absolutas do PATH com o PATHEXT,
      nunca na pasta atual (o `CreateProcess` e o `start` do cmd procurariam nela primeiro: uma
      pasta de projeto com um `pwsh.exe` dentro). O `.cmd` de um editor conhecido (o
      `bin\code.cmd` do VS Code) vira o executável dele; outro `.cmd` ou `.bat` é recusado. O que
      o Windows abre por associação (um atalho do menu Iniciar, um link, um console novo numa
      pasta) vai pelo `Start-Process`, com o alvo e a pasta em variáveis, tiradas do ambiente
      antes de abrir. O Windows Terminal abre direto, com `-d .` e a pasta no lugar de rodar
      (como o VS Code faz: o `-d` com a pasta escrita esbarraria no `;`, que o `wt` usa para
      separar comandos). Os apps são os atalhos `.lnk` e `.url` do menu Iniciar (o do usuário e o
      de todos, até três pastas de profundidade) somados à lista do `Get-StartApps` (guardada por
      2 minutos), que traz os apps da loja e os do sistema sem atalho, como a Calculadora; esses
      abrem pelo `shell:AppsFolder\<AppID>`;
    - **a voz:** o `programs.ts` acha o `whisper-cli.exe` e o `piper.exe` pelo nome, pelo caminho
      do Windows e em `%LOCALAPPDATA%\Wisp\Voz`. O `globalShortcut` só avisa o aperto; para
      segurar para falar (Fase 40), o `keys-win.ts` abre, no primeiro aperto, um PowerShell que
      pergunta ao Windows (`GetAsyncKeyState`) se a tecla ainda está apertada, de 30 em 30 ms, só
      entre o aperto e o soltar (no resto do tempo, ele espera a próxima linha da entrada). Se o
      script cair, a escuta em curso acaba e o atalho volta ao toque (até o silêncio);
  - **os hooks (Fase 35):** o relay é o próprio Wisp com `--wisp-hook`, na forma exec (o `boot.ts`
    chama o `runRelay` do `hooks/relay.ts` antes de carregar o app; no Linux, o mesmo relay roda
    pelo script `wisp-hook`, com o Electron em modo Node). No lugar do socket, um pipe nomeado
    (`\\.\pipe\wisp-<32 hex>`, sorteado a cada abertura), com o nome num arquivo de
    `%LOCALAPPDATA%\Wisp\Run`, que só o usuário lê; o relay só aceita um nome nesse formato. A
    linha de status fica a do Claude Code (ela é uma linha de shell, sem a forma exec);
  - **as notificações com botões (Fase 35):** o `toast.ts` monta o XML da notificação do Windows
    (o `toastXml` do Electron), com um botão por ação, cada um com `activationType="protocol"` e o
    endereço `wisp://notificacao/<id>/<chave>`. O Windows abre o endereço rodando o Wisp, e a
    segunda instância entrega o argumento à primeira, que confere o formato, o id de uma
    notificação na tela e a chave sorteada antes de responder o card. O endereço é registrado pelo
    instalador (`build/nsis/installer.nsh`, no `HKCU\Software\Classes\wisp`) e tirado ao
    desinstalar; sem o registro (`app.isDefaultProtocolClient`), as notificações saem sem botões;
  - **o chaveiro (Fase 35):** o `secrets-win.ts` cifra cada segredo com o DPAPI (o `safeStorage`
    do Electron) num arquivo de `%LOCALAPPDATA%\Wisp\Segredos` com o nome tirado de um hash do nome
    do segredo; grava num temporário e renomeia;
  - **o que faltava (Fase 36):** trazer o terminal de uma sessão para a frente vai do Claude Code
    pelos pais dele (um snapshot dos processos, no mesmo script das janelas) até a primeira janela
    da barra de tarefas de um deles; um "pai" que nasceu depois do filho é um número reaproveitado
    e para o caminho. O navegador do Claude é procurado nas pastas dos instaladores (o Edge sempre
    está). A linha de status do modo terminal é uma linha de shell (a única forma que o Claude Code
    aceita para ela), que ele roda no bash do Git ou, sem ele, no PowerShell: com o caminho do Wisp
    sem espaço nem símbolo, ela vai sem aspas e roda nos dois (Fase 40); senão, entre aspas
    simples, só no bash. Leva só a ficha da aba. O
    **Atualizar** (o `self-update.ts`, com o formato `installer`) baixa o instalador do release e o
    `.sig` para `%LOCALAPPDATA%\Wisp\Cache\atualizacao`, confere a assinatura antes de dar o
    nome final, apaga os instaladores antigos da pasta e, no **Reiniciar**, roda o instalador com
    `--updated /S --force-run` e fecha o Wisp;
  - **o que o Electron já faz:** a bandeja, o atalho global (o `globalShortcut`), as notificações
    simples, o print da tela (o `desktopCapturer`), a tela bloqueada (o `powerMonitor`) e o
    início com o sistema (o item de login, no lugar do `~/.config/autostart`);
  - **o instalador:** NSIS por usuário (sem administrador), no menu Iniciar e na área de trabalho,
    com o binário do node-pty para Windows (os de outros sistemas ficam de fora). O job `windows`
    do CI roda num Windows de verdade os testes de unidade que valem lá (os scripts do
    PowerShell inclusive), o `e2e/essencial.mjs` (com os prints), o `e2e/monaco.mjs`, o
    `e2e/toast.mjs`, o `e2e/integracoes.mjs` (as ferramentas do desktop pelo servidor MCP) e o
    instalador, que numa tag vai para o release junto com os pacotes do Linux.
- **O editor do VS Code (Fase 34):** o Monaco, só para ver, no lugar do diff simples:
  - **carregar só quando precisa:** o `DiffView` mostra o diff simples de sempre e pede o
    `monaco/monaco.ts` por um `import()` dinâmico (`monaco/load.ts`, uma vez só); quando ele chega,
    o diff do Monaco toma o lugar (se ele falhar, o simples fica). O Vite põe o Monaco, o CSS dele e
    o worker num pedaço à parte, e cada linguagem noutro: o Monaco 0.56+ é modular, e o Wisp
    importa só o editor, os recursos que um visualizador usa (o diff, a busca, as dobras, a cópia,
    os parênteses e os ícones) e o `register.all` das linguagens, que registra os nomes e as
    extensões e deixa cada gramática para quando um arquivo dela aparece. O painel cresceu 12 KB;
    os ~6 MB do editor só carregam no primeiro diff;
  - **o worker:** o cálculo do diff roda no `editor.worker`, um arquivo do próprio app (o
    `?worker` do Vite, como módulo), o que o CSP do painel (`default-src 'self'`) já permite;
  - **o diff:** os trechos do Claude Code (o `structuredPatch`) viram dois textos (`diffSides` no
    `shared/diff.ts`): o de antes (o contexto e o que saiu) e o de depois (o contexto e o que
    entrou), um trecho depois do outro, com o número de cada linha no arquivo. A margem mostra esses
    números (o `lineNumbers` do Monaco aceita uma função), e uma faixa fina (uma _view zone_) separa
    os trechos. A prévia de um Edit, sem saber a linha, fica sem números. Em linha por padrão; o
    lado a lado só aparece como escolha com o card largo (520 px), e a escolha fica no
    `localStorage` do painel. A altura acompanha o conteúdo até 420 px, e a roda do mouse passa
    para a conversa;
  - **o tema:** o tema `wisp` do Monaco sai das variáveis de cor do painel (o fundo do código, o
    texto, as bordas), sobre o `vs`, o `vs-dark` ou os de alto contraste, e é refeito quando o
    sistema troca de claro para escuro ou quando o alto contraste das configurações liga;
  - **o arquivo no painel:** o card manda o caminho ao main (`files:view`), que lê pelo caminho
    real (depois dos links), só um arquivo de até 2 MB, sem bytes nulos no começo, e recusa os
    arquivos de segredos: os mesmos padrões das regras `ask` do Read que o Wisp passa ao Claude
    Code (`isSensitivePath`), conferidos no caminho pedido e no real. O visualizador cobre o
    painel, abre na linha da mudança, marca as linhas que a edição pôs e fecha com o Esc (pego na
    captura, antes de chegar ao painel, que se esconderia; com a busca do editor aberta, o Esc
    fecha só a busca). Com ele aberto, os atalhos do painel esperam.
- **Voltar, ramificar e a pergunta lateral (Fase 46):**
  - **o turno:** a página manda o número do turno (contado das mensagens que começam um turno,
    como no `turnStarts` do histórico) e o main confere com o histórico. O `rewind` do histórico
    ganhou o `keep`: tira tudo a partir do turno `keep`. O Claude Code retoma com
    `--resume-session-at` na última resposta do turno anterior, numa cópia (`--fork-session`),
    como a edição da última mensagem (Fase 21);
  - **os arquivos:** as cópias de antes das edições (Fase 42) deixam de sair no turno seguinte:
    no começo de cada turno, a pasta das cópias vai para `<pasta>.turnos/<turno>` (o número da
    mensagem que começou o turno, pelo histórico). Voltar ao turno `k` junta as cópias dos turnos
    `k` em diante, a mais antiga de cada arquivo, e mostra o diff de agora até ela; confirmado,
    cada arquivo só volta se ainda estiver como a prévia mostrou. Ficam as dos últimos 30 turnos;
    os turnos de antes de o Wisp abrir não têm cópias, e a prévia avisa (`partial`);
  - **ramificar:** uma aba nova (`forkOf`) com os eventos da conversa até o fim do turno, como o
    preâmbulo do histórico dela (o mesmo caminho de uma sessão trazida do terminal), e a sessão
    retomada só até a última resposta do turno, numa cópia. A conversa nova ganha o id dela no
    histórico na primeira mensagem;
  - **a pergunta lateral:** `claude -p --output-format json --no-session-persistence --max-turns
1`, com as ferramentas no `--disallowedTools`, `--strict-mcp-config` e, se a conversa já tem
    sessão, `--resume <sessão> --fork-session`. A pergunta vai pela entrada padrão, nunca pela
    linha de comando. Nada vai para o histórico nem para a sessão da conversa, que segue como
    estava, mesmo trabalhando.
- **A pré-visualização (Fase 47):**
  - **o que abre:** `previewTarget` aceita um endereço desta máquina (`localhost`, `127.0.0.1`,
    `[::1]`; o `0.0.0.0` de um servidor de desenvolvimento vira `localhost`; `:5173` e `5173`
    também) ou um arquivo (absoluto, com `~` ou relativo à pasta da conversa) com uma extensão de
    HTML, PDF, imagem ou Markdown, nunca um dos arquivos de segredos do `isSensitivePath`. Um
    endereço da internet só com a opção `previewWeb` ligada (Fase 58: o padrão; aí um endereço
    com cara de site, sem o `https://`, vira https, a não ser que seja um arquivo da pasta);
    outro protocolo é recusado;
  - **a vista:** uma `WebContentsView` (desde a Fase 55; antes, um `BrowserWindow` ao lado)
    noutra sessão (`partition: wisp-preview`, sem os cookies do painel), sem preload, no sandbox,
    com o `contextIsolation`, sem permissões (o `setPermissionRequestHandler` nega tudo), sem
    janelas novas (`setWindowOpenHandler`), sem baixar arquivos (o `will-download` é cancelado) e
    sem navegar para fora com a `previewWeb` desligada: num endereço, só a mesma origem; num
    arquivo, só os arquivos da pasta dele. Ligada, qualquer endereço http ou https (um link que
    abriria uma janela navega na mesma vista), e nunca de um site para um arquivo. O que as
    ferramentas do Claude leem de uma página que não é desta máquina (`isLocalAddress`) vai com o
    aviso de que é conteúdo de terceiros. O `plugins: true` liga o leitor de PDF do Chromium;
  - **recarregar:** o `fs.watch` da pasta do arquivo (sem descer nas de dentro, para um
    `node_modules` não pesar), com 300 ms de espera; num endereço, o servidor de desenvolvimento
    já recarrega sozinho. F5 e Ctrl+R na página, e o Recarregar da barra do navegador;
  - **mostrar ao Claude:** o `capturePage` da vista vira um anexo (`preview-<data>.png`), pelo
    mesmo caminho dos prints, na conversa em foco;
  - **o Markdown:** abre no painel, por cima da conversa, com o `Markdown` das respostas, lido pelo
    `files:view` (Fase 34: até 2 MB, sem segredos) de 1,5 em 1,5 s enquanto está aberto;
  - **nos cards:** o de uma edição de um arquivo que dá para ver tem Pré-visualizar; o de um
    comando cuja saída tem um `http://localhost:porta` (sem as cores do terminal no meio) tem o
    abrir esse endereço.
- **O repetidor HTTP (Fase 104):** o `setupRepeater` (chamado pelo `setupWorkbench`) liga o
  `webRequest` da sessão isolada da bancada (`PARTITION`, do `preview.ts`): o `onBeforeRequest`
  anota o método, o endereço, o tipo e o corpo (o `uploadData`, em texto até 64 KB), o
  `onSendHeaders` os cabeçalhos que saíram, e o `onCompleted` e o `onErrorOccurred` o status e os
  cabeçalhos da resposta (o `webRequest` não dá o corpo da resposta). O `RequestLog` guarda as 200
  mais novas em memória (sem imagens, fontes, estilos e mídia) e avisa a página (`requests:changed`,
  a cada 300 ms no máximo). O `requests:send` confere o pedido e chama o `repeat`: o
  `repeatBlock` aceita o que é desta máquina (`isLocalAddress`) ou o que o `blockReason` do
  engajamento ativo deixa (no escopo, dentro da validade); o envio é o `fetch` do Node, sem os
  cabeçalhos que ele monta sozinho (Host, Content-Length, Connection...), sem seguir
  redirecionamentos e com 30 s; a resposta volta com o corpo em texto até 256 KB. A aba é o
  `WorkbenchRequests.tsx`, com o texto dos cabeçalhos pelo `shared/ipc-requests.ts`.
- **A bancada (Fase 55):**
  - **o estado:** `workbench.ts` guarda em `bancada.json` (na pasta de dados) se ela está aberta,
    a aba (`browser` ou `terminal`), a largura e os cinco últimos endereços do navegador; o que
    volta do arquivo é conferido (`restoreWorkbench`). A página pede as mudanças
    (`workbench:set`) e recebe o estado inteiro (`workbench:state`), com a lista dos terminais;
  - **a janela:** o `PanelPlacement` ganhou o `side`, a largura da bancada: ao lado do mascote,
    abrir e fechar alarga e estreita a janela (os painéis ficam como estavam); arrastar a
    divisória só muda a divisão; solta ou maximizada, a janela não muda. O tamanho mínimo da
    janela conta com ela;
  - **embaixo (Fase 122):** o estado ganhou `dock` (`right` ou `bottom`) e `height`. O `side`
    que o main passa ao `PanelPlacement` é a largura só com ela aberta e à direita: mudar para
    baixo estreita a janela de volta, como fechar, e mudar para a direita alarga. Na página, a
    `.workspace` vira uma coluna (`.dock-bottom`), e a divisória fica em cima, na horizontal
    (`draggedHeight` deixa ao menos 200 px para as conversas). O navegador não muda nada: o
    lugar vazio dele manda os limites novos, como em qualquer mudança de tamanho;
  - **o navegador na página:** a `WebContentsView` é filha do `contentView` da janela do painel.
    A página do painel desenha um lugar vazio (`.workbench-page`) e manda os limites dele
    (`preview:bounds`, do `getBoundingClientRect`, a cada mudança de tamanho); o main multiplica
    pelo zoom do painel (`viewRect`) e posiciona a vista. `null` esconde a vista: outra aba da
    bancada, outra tela do painel, a paleta, um arquivo ou um Markdown por cima, um arraste. Se
    a página do painel recarrega, o lugar antigo deixa de valer até ela mandar o novo;
  - **numa janela à parte (Fase 123):** o `PreviewTabs.detach` cria uma `BrowserWindow` vazia
    (`preview-window.ts`: nada carrega nela, sem preload, no sandbox) e passa as vistas de todas
    as abas para ela (`PreviewPage.rehome`: tira do `contentView` do painel, põe no dela). Lá, a
    página à vista ocupa a janela toda (`fillRect`, sem o zoom do painel), e uma aba nova nasce
    nela. O lugar que a bancada manda fica guardado para a volta. No `close` da janela (antes de
    ela sumir, porque as vistas dentro iriam junto), as vistas voltam ao painel; sem o painel, as
    páginas fecham. O `PreviewState.detached` faz a bancada trocar o lugar vazio pelo aviso;
  - **o histórico da página:** voltar e avançar pelo `navigationHistory`; o endereço mostrado é
    o da vista, se ele é dos que ela pode mostrar (`allowedNavigation`). Abrir no navegador do
    sistema usa o `shell.openExternal` (um endereço) ou o `shell.openPath` (um arquivo);
  - **os terminais:** `shells.ts` sobe o shell com o `TerminalProcess` do modo terminal
    (`tui.ts`): o `$SHELL` se for um caminho inteiro que existe, senão o bash ou o sh; no
    Windows, o `powershell.exe`; no Flatpak, `flatpak-spawn --host sh -c 'exec "${SHELL:-/bin/bash}"'`
    (o texto do `sh -c` é fixo). A pasta é a da conversa em foco, conferida (`usableFolder`), ou
    a pessoal. O ambiente é o do app sem `npm_*`, `ELECTRON_*` e `CHROME_DESKTOP`, com
    `TERM_PROGRAM=Wisp`; ele não leva a marca dos processos do Wisp, então um `claude` rodado ali
    aparece na aba Sessões. Até 4 (`MAX_SHELLS`); cada um guarda o fim do que mostrou (512 KB),
    para a tela voltar ao reabrir a bancada. Fechar o Wisp encerra todos;
  - **o terminal na página:** o `TerminalView` do modo terminal recebe o `link` (attach, input,
    resize, onData): o `tui:*` de uma conversa ou o `shell:*` de um terminal da bancada. As
    teclas são do shell, menos os atalhos do Wisp que já valiam no modo terminal e o
    Ctrl+Shift+B;
  - **o que o Claude alcança (Fase 57):** as ferramentas `preview_*` e `terminal_*` do servidor
    `desktop` (`mcp-workbench.ts`), pelo `WorkbenchControl` que a bancada entrega. Sem card
    (`SAFE_TOOLS`): `preview_open`, `preview_screenshot`, `preview_read`, `preview_console` e
    `terminal_read`. Com card: `preview_click`, `preview_fill`, `preview_eval` e
    `terminal_run`. O console da página (as últimas 200 linhas, com as falhas de carga) é
    guardado pelo `console-message`. O clique e o preenchimento rodam um JavaScript fixo com o
    alvo em `JSON.stringify`; um trecho que não volta em 10 s é abandonado. O terminal do
    Claude é um por conversa (o `owner` do shell), criado na pasta dela na primeira vez; o
    `run` digita o comando e espera a saída parar por 1,2 s ou o prazo (10 s por padrão, até
    120); a saída vai em texto (`plainOutput`). Os terminais que você abriu não têm `owner`:
    nenhuma ferramenta os lê nem escreve neles. A página do navegador não fala com o painel
    (sem preload).
- **O mascote numa janela (Fase 48):**
  - **qual janela:** as janelas à vista, da mais à frente para a mais atrás, sem as do Wisp: no
    X11, as do `_NET_CLIENT_LIST_STACKING` na área de trabalho de agora, cada uma com a posição
    (o `TranslateCoordinates` do canto dela até a raiz, que atravessa a moldura) e o tamanho (o
    `GetGeometry`), na conexão própria do `ewmh.ts`, divididos pela escala; no Windows, a lista da
    Fase 35 com o `GetWindowRect` de cada uma, num PowerShell que se declara ciente do DPI, e o
    `screenToDipRect` do Electron. A janela sob o ponto é a primeira que o contém;
  - **o print:** o `desktopCapturer` da própria janela (`window:<id>:0`; sem ele, pelo título),
    no tamanho dela; o mascote por cima não aparece;
  - **soltar:** a página do mascote manda o `ctrlKey` do soltar; com ele, o main pega o ponto do
    cursor, devolve o mascote para onde o arraste começou e leva a janela para a conversa em foco
    (o print pelo `attach`, a linha pelo `compose`);
  - **os atalhos:** saíram do `index.ts` (que estava perto das 1.000 linhas) para o
    `shortcuts-setup.ts`, com o da janela da frente (`windowShortcut`) e o lugar do ditado (Fase
    53).
- **O painel de uso (Fase 49):**
  - **de onde:** os `.jsonl` das pastas `projects/` do Claude Code (o `CLAUDE_CONFIG_DIR`, ou
    `~/.claude`, e o da OpenRouter nos dados do Wisp), descendo até três níveis (os subagentes
    ficam em `<sessão>/subagents/`), só os mudados dentro do período. Cada linha com `usage` de uma
    resposta (`type: assistant`, sem o modelo `<synthetic>`) conta uma vez: o Claude Code grava uma
    linha por bloco da mesma resposta, com o mesmo uso, e a chave é o `message.id` com o
    `requestId`. O dia é o local; o projeto, a pasta do `cwd` gravado;
  - **o custo:** a tabela `PRICES` (dólares por milhão de tokens, novembro de 2026) pelo prefixo do
    id do modelo (um id com data cai no da família); a escrita do cache sai da entrada (1,25× a de 5
    minutos e 2× a de 1 hora, pelo `cache_creation`), e a leitura tem o preço de cada modelo. Um
    modelo sem preço fica com o custo nulo e entra na lista dos sem preço;
  - **só quando pedem:** o relatório é montado quando o painel abre (ou o período muda), com as
    respostas de cada arquivo guardadas em memória pelo tamanho e pela data dele;
  - **a tela:** os quatro números, as barras por dia (com o valor do dia ao passar o mouse e uma
    tabela para o leitor de tela), as tabelas por projeto e por modelo e o CSV pelo diálogo do
    sistema.
- **Os subagentes (Fase 50):** os `.md` de `agents/` do Claude Code (o `CLAUDE_CONFIG_DIR`, ou
  `~/.claude`) e os de `.claude/agents` da pasta da conversa em foco. O arquivo é o cabeçalho que
  o Claude Code lê (`name`, `description`, `tools` e `model`, os dois últimos só quando escolhidos)
  e o prompt. A descrição vai numa linha só, entre aspas simples quando precisa (o YAML não tem
  escapes nelas: a aspa simples de dentro vira duas). O main confere de novo o que vem do
  formulário (o nome como o Claude Code aceita, o modelo da lista, o nome de cada ferramenta),
  mostra o diff do arquivo inteiro na prévia, com a marca do conteúdo de então, e só grava com o
  arquivo ainda assim, depois do backup ao lado (`.backup-wisp-<data>`, que o Claude Code não lê,
  por não terminar em `.md`) e por um arquivo temporário renomeado. Apagar é o `trashItem`.
- **O quadro de tarefas (Fase 51):** os cartões ficam em `quadro.json` (título, pedido, a pasta
  original, a coluna, a conversa e a cópia). Começar cria a cópia pelo mesmo `Worktrees` da Fase
  43 (numa pasta sem Git, roda na própria pasta, com um aviso no cartão), abre a aba com a pasta da
  cópia e manda o pedido como o `--ask` (o `showUser` e o `send`). Enquanto há um cartão rodando,
  o quadro confere as conversas de 2 em 2 segundos: a resposta acabou (o `busy` voltou a false
  depois de ser visto, ou o `turn-end` no histórico da conversa, para uma resposta que coube entre
  duas conferências), a aba fechou ou passou um minuto sem o Claude começar, e o cartão vai para
  Revisar. Juntar e Descartar são os da barra da cópia (o patch conferido e o `git worktree
remove`, com a aba fechada antes). Um cartão que rodava quando o Wisp fechou volta em Revisar.
  A página recebe os cartões pelo `board:changed` a cada mudança.
- **A cópia que vai até o PR (Fases 109 a 114):**
  - **o preparo:** ao nascer, a cópia recebe os arquivos do projeto que o Git não leva
    (`copyIgnored`: padrões relativos, com `*` só no nome; só arquivos comuns, sem links, até 2 MB
    e 50, sem sair da pasta nem entrar no `.git`) e guarda a lista e o comando de preparo no
    registro. O `copyPrompt` põe no prompt de sistema da conversa na cópia de onde ela é e o
    comando, para o Claude rodar pelo card; o Wisp não roda nada. As mudanças e o juntar tiram os
    arquivos copiados do índice (`git reset -- :(literal)…`), e assim o `.env` não volta;
  - **as notas no diff:** o editor do diff avisa o clique na margem do lado novo (a linha e o
    texto); as notas ficam na página, por conversa (`diff-notes-store.ts`), e o `notesMessage`
    (em `shared/diff-notes.ts`) monta a mensagem, com as crases do trecho escapadas;
  - **o PR:** o `prPrompt` diz o ramo e a base (o ramo de onde a cópia saiu, `from`); os alertas
    do GitHub leem o `headRefName` de cada PR, e o `copyInbox` (em `worktrees-ipc.ts`) acha a aba
    aberta da cópia daquele ramo para levar o pedido de investigar à caixa dela;
  - **as issues:** o `board-issues.ts` pergunta ao `gh api graphql` (a busca `assignee:@me`), acha
    o projeto pelo `origin` de cada pasta (`repoSlug`) e só aceita virar cartão uma issue da última
    lista, numa das pastas de projetos. O pedido manda ler a issue pelo `gh`, e o texto dela não
    entra no pedido;
  - **o quadro do Claude:** o `mcp-board.ts` chega ao quadro pelo `activeBoard()`; `board_start`
    está no `ALWAYS_ASK` (o card mostra o cartão lido do quadro, e não o que o Claude escreveu) e
    só começa um cartão de A fazer; o `board_add` aceita até 20 cartões dele esperando. O
    `board_status` junta a coluna, o `changes()` da cópia e o `lastReply` da conversa. O cartão
    começado pelo Claude (ou por uma tarefa) abre a aba sem tomar o foco (`background`), e a
    conversa que coordena fica à frente;
  - **a tarefa numa cópia:** com `inCopy` e a pasta, o `runTask` do `tasks-setup.ts` põe o cartão
    (`by: 'task'`, com o id da tarefa) e o começa no modo Pedir; o `onReview` do quadro avisa
    quando ele cai em Revisar. Uma rodada não começa enquanto a anterior roda ou espera revisão. O
    `{pasta}` do prompt vira `.` (a conversa roda na cópia, e não na pasta original).
  - **o vigia das dependências (Fase 106):** o `deps-watch.ts` confere de 10 em 10 minutos (e um
    minuto depois de abrir) se passou da hora do dia (`depsWatchTime`) sem rodada depois dela
    (`isDue`). A rodada olha até 40 pastas de projeto: com o osv-scanner, ele sozinho
    (`scan source --format json -r`; se a saída não for o JSON, o jeito do 1.x); sem ele, o
    `npm audit --json` onde há `package-lock.json` e o `pip-audit -r requirements.txt -f json`.
    Tudo por `execFile`, sem shell, 3 minutos por programa; o código de saída não importa, só o
    JSON. O `deps-scan.ts` lê os três formatos num `Advisory` (id, pacote, versão, ecossistema,
    gravidade, a versão que corrige) e o `dependencias.json` guarda as chaves de cada pasta: o
    novo é o que não estava na rodada anterior, e um programa que falhou não apaga o que se sabia.
    Com novidade, um cartão em A fazer (`by: 'deps'`, que começa no modo Pedir; um só por projeto
    enquanto o anterior espera) e uma notificação que abre o quadro. O pedido do cartão leva só o
    pacote, a versão, o id e a correção: o resumo do banco de vulnerabilidades fica de fora;
- **Os pequenos (Fase 52):**
  - **revisar um PR:** o pedido de revisão do GitHub ganhou o seu pedido pronto (o `gh pr diff` e
    os comentários), como o CI vermelho da Fase 41;
  - **para todas as conversas:** o `/todas` manda a mensagem a cada conversa da grade pelo mesmo
    caminho da caixa (a página mostra e o main manda), uma por painel;
  - **as horas de silêncio:** o `inQuietHours` (um intervalo que passa da meia-noite vale nos dois
    dias) entra no mesmo "quieto" do não perturbe e do foco;
  - **a busca nas configurações:** a página esconde as seções cujo texto (sem acento nem caixa)
    não tem o procurado;
  - **os seus sons:** a pasta já existia (`~/.config/wisp/sounds`, Fase 8); o botão a cria e abre;
  - **o resumo em imagem:** o painel desenha num canvas (só as contagens) e o main grava o PNG onde
    você escolher;
  - **as notas da versão:** a versão que abriu da última vez fica em `ultima-versao.txt`; uma mais
    nova avisa, com o clique na página da versão no GitHub. O mascote fica animado com ela e com o
    aviso de versão nova (Fase 20);
  - **o GitLab:** o vigia do GitHub ganhou a leitura trocável (`parse`); o do GitLab pergunta ao
    `glab api` quem é você, os seus merge requests abertos e, de cada um (até 20), o pipeline do
    commit mais novo, e o que muda vira o mesmo aviso (com o `!` do GitLab e o pedido pelo `glab`).
- **Ditar em qualquer programa (Fase 53):** o atalho do ditado (`dictationShortcut`) é o mesmo
  segurar para falar da voz, com a fonte `dictation`: o microfone, o whisper.cpp e o "Não
  entendi" são os de sempre, e o texto vai direto para o `deliver` (sem os comandos rápidos, o
  "não" dos cards e a conversa). O `dictate` aplica as trocas (`shared/dictation.ts`: palavras
  inteiras, sem ligar para maiúsculas, com letras e números de qualquer língua), guarda a área de
  transferência (todos os formatos e, de reserva, o texto: no X11 a leitura dos formatos pode vir
  vazia), escreve o texto e aperta o Ctrl+V: no X11, o `xdotool key --clearmodifiers ctrl+v` (o
  Ctrl+Alt do atalho ainda apertado não entra); no Wayland, o `wtype` ou o `ydotool`; no
  Windows, um PowerShell que espera as teclas do atalho subirem, como o da seleção (Fase 45).
  600 ms depois, se a área de transferência ainda for o ditado, ela volta. Sem quem aperte o
  Ctrl+V, o texto fica copiado e uma notificação diz para colar.
- **Conversar pelo celular, na rede local (Fase 54):**
  - **o servidor:** um `http.createServer` numa porta sorteada na primeira vez e guardada
    (`celular-porta.txt`; ocupada, outra), ligado só com o `phoneChat` (e
    desligado com ele). Cada pedido passa por duas conferências antes de tudo: o endereço de quem
    pede é da rede local (10/8, 172.16/12, 192.168/16, 169.254/16, fc00::/7, o próprio
    computador) e o `Host` é exatamente o endereço do QR, o que barra um site de fora que tente
    chegar aqui pelo navegador de alguém da casa (o DNS rebinding). A página vem com um CSP que
    só deixa o que é do próprio Wisp (`default-src 'none'`, o JS e o CSS em arquivos, nada
    embutido);
  - **o pareamento:** o QR leva um código de 128 bits, de uso único, que vale 10 minutos; a página
    o troca por uma chave de 256 bits, guardada no `localStorage` do celular. O Wisp guarda só o
    SHA-256 das chaves (`celular-chaves.json`, até 10 celulares) e compara em tempo constante;
  - **a API** (`remote-api.ts`, com o `RemoteContext` que o `chat-library.ts` monta): `/api/state`
    (as conversas abertas com o modo, o modelo, o provedor e o contexto, a que está em foco no PC,
    os projetos e os prompts salvos), `/api/messages` (os itens de uma conversa, montados pelo
    `remote-view.ts` do histórico dela mais o texto que ele ainda junta: as mensagens com as
    miniaturas, as respostas, as ferramentas com o passo, o resultado e o diff, os cards com o que
    é preciso para responder, as perguntas, os avisos; com a marca `v`, um hash, a resposta é só
    `{ same: true }` se nada mudou) e `/api/history`. Para agir: `send` e `edit` (com os anexos de
    `/api/upload`, guardados como as imagens coladas e citados por um token, nunca pelo caminho),
    `stop`, `compact`, `clear`, `close`, `view`, `mode`, `model`, `provider`, `permission`,
    `answer`, `prompt`, `new` (só numa pasta da lista de projetos) e `history/open`. Cada uma passa
    pelo mesmo método que o IPC do painel usa, e o que o painel não fica sabendo sozinho (a edição)
    vai pelo `toPage`. O modo terminal fica no computador;
  - **a página:** segue a aba em foco no PC (até você escolher outra), relê de 1 em 1 segundo com
    o Claude trabalhando e de 3 em 3 parada, enquanto está à vista (o `visibilitychange`), e
    redesenha só os itens que mudaram, pelo número de cada um, sem mexer na rolagem de quem lê lá
    em cima. O Markdown vira nós do DOM (nada de `innerHTML`), e os links só podem ser http ou
    https. Lê o código do QR também quando ele chega com ela aberta (o `hashchange`).
- **A memória pessoal (Fase 79):**
  - **os arquivos** (`personal-memory.ts`), em `memoria/` na pasta de dados: `EU.md` (quem você
    é), `MEMORIA.md` (fatos e decisões) e `diario/AAAA-MM-DD.md`. Uma anotação é uma linha
    `- texto` (no diário, `- HH:MM texto`). Os arquivos são a fonte da verdade e são lidos de novo
    a cada operação; a gravação é atômica (um temporário e o `rename`), com permissão 600. Os
    limites: 500 caracteres por anotação; 20 KB no `EU.md` e 50 KB no `MEMORIA.md` e em cada
    dia do diário;
  - **o registro** (`historico.jsonl`): cada anotar e esquecer, com as linhas que entraram ou
    saíram, a conversa de origem (o id no histórico e o título) e quando foi desfeita (as 1.000
    últimas). Desfazer tira a linha que entrou (se ainda estiver lá) ou devolve as que saíram;
  - **os segredos:** recusados antes de gravar, pelo formato (chaves privadas PEM, `sk-`, `ghp_`,
    `github_pat_`, `glpat-`, `xox?-`, `AKIA`, `AIza`, JWT), por um rótulo seguido de valor
    ("senha: …", "a senha do wifi é …", "token=…") e por um pedaço de 32 ou mais letras e números
    misturados (cara de chave ou hash);
  - **o prompt:** o `appendSystemPrompt` das conversas virou uma função, chamada a cada processo
    do Claude Code que sobe (`chat-conversation.ts`): a persona de sempre mais
    `PersonalMemory.prompt(acesso)`, com as instruções de quando anotar e o `EU.md` e o
    `MEMORIA.md` sem os comentários, num bloco `<memoria_pessoal>` marcado como anotações, não
    pedidos. Um arquivo grande entra só com o fim (4 mil caracteres do `EU.md`, 8 mil do
    `MEMORIA.md`), com o aviso;
  - **o acesso de cada conversa** (`memoryAccess`): `off` numa aba anônima (o `anonymous` do
    `History` da conversa, que vale para a aba, vai no cabeçalho do histórico e no `abas.json`, e
    volta ao reabrir); `read` numa pasta de `memoryExcludedFolders` ou dentro de uma (os caminhos
    resolvidos pelo `realpath`; uma cópia do Git, Fase 43, vale como o repositório de onde saiu,
    pelo `copias.json`), que só lê o `EU.md`; `full` no resto;
  - **as ferramentas** (`mcp-memory.ts`): `memory_save` (`texto`, `onde`: eu, memoria ou diario)
    e `memory_forget` (`texto`, `onde`, `dia`, `todas`), no `SAFE_TOOLS`: só mexem nos arquivos do
    Wisp. Cada chamada pergunta ao `Chat.memoryScope` da conversa (pelo endereço dela no
    servidor) o acesso e a origem; anônima ou numa pasta excluída, recusam com o motivo. Esquecer
    acha as anotações pelo texto, sem acentos nem maiúsculas; com mais de uma, só com `todas`;
  - **na tela Memória:** o `EU.md` e o `MEMORIA.md` entram na lista da Fase 65 (`me` e `facts`,
    com a prévia, o diff e o backup de sempre), mais as anotações do registro com o desfazer
    (`memory:notes` e `memory:undo`) e a lista das pastas excluídas, gravada pelas
    configurações. A aba anônima nasce pelo `tabs:new-anonymous` (a paleta) e leva os óculos.
- **A busca no que ele lembra (Fase 80):**
  - **o índice** (`memory-index.ts`): `memoria.sqlite` no cache, pelo `node:sqlite` (o Node 24 do
    Electron 44 traz o SQLite com o FTS5; nada nativo a mais). As tabelas: `docs` (cada fonte,
    com o `mtime` e o tamanho), `chunks` (os trechos, com a fonte, o título, a data, a conversa e
    o vetor em `BLOB`), `fts` (FTS5, `unicode61 remove_diacritics 2`, com o `rowid` do trecho) e
    `meta` (o modelo dos vetores e as pastas excluídas da última vez). Cada busca confere o que
    mudou e refaz só isso, numa transação; uma fonte que sumiu sai;
  - **as fontes:** o `EU.md` e o `MEMORIA.md` (trechos de 60 palavras, para um fato achar
    sozinho), os dias do diário e as conversas do histórico (as mensagens e as respostas, pelo
    `messagesOf` da Fase 29, "Usuário:" e "Claude:"), em trechos de 200 palavras com 40 de
    sobreposição. Uma conversa anônima ou de uma pasta fora da memória não entra; mudar a lista
    das pastas confere as conversas de novo;
  - **a nota:** pelo texto, o BM25 do FTS5 (cada palavra entre aspas, com `*` nas de 4 letras ou
    mais, juntas por OR), dividido pelo melhor; pelo sentido, o cosseno (os vetores já
    normalizados, o produto escalar em JS sobre todos os trechos com vetor). Os 50 melhores de
    cada lado, somados: 70% sentido e 30% texto; sem o modelo, só o texto. Os filtros (a fonte,
    o período) valem para os dois lados;
  - **os vetores** (`embeddings.ts`): o `Xenova/multilingual-e5-small` quantizado
    (`onnx/model_quantized.onnx` e o `tokenizer.json`), em `modelos/` na pasta de dados, baixado
    de huggingface.co só pelo botão da tela Memória (cada arquivo num temporário, que só entra no
    lugar inteiro). Roda pelo `onnxruntime-web` (o WASM, com uma thread) e o
    `@huggingface/tokenizers` (JS puro), carregados com `import()` só quando o modelo existe. O
    texto vai com o prefixo do e5 (`query:` ou `passage:`), até 512 tokens; o vetor é a média dos
    tokens pela máscara, normalizada. Do `onnxruntime-web`, o pacote leva só a entrada do Node e o
    `ort-wasm-simd-threaded` (o `electron-builder.yml`). Trocar de modelo apaga os vetores velhos;
    os que faltam vêm de oito em oito, com um `setImmediate` entre eles, um minuto depois de abrir
    e a cada busca;
  - **a ferramenta** `memory_search` (no `SAFE_TOOLS`, só leitura): `consulta`, `fonte`, `desde`,
    `ate` e `limite`; devolve cada trecho com a fonte, o dia, o título (e o id da conversa) e a
    nota. Recusa numa conversa anônima ou numa pasta fora da memória.
- **O diário e a faxina (Fase 81):**
  - **o Claude Code de uma vez só** (`claude-once.ts`): `-p --output-format json
--no-session-persistence --max-turns 1`, as ferramentas da pergunta lateral negadas,
    `--strict-mcp-config` (nenhum servidor), `--model=haiku`, a pergunta pela entrada e a pasta da
    memória como pasta de trabalho. Devolve o texto e o `total_cost_usd`;
  - **destilar** (`distill.ts`): o fim de cada resposta (`turn-end`, no `chat.ts`) marca a
    conversa como esperando, com a hora; o relógio de minuto em minuto (`memory-setup.ts`) destila
    as paradas há 15 minutos, e fechar a aba destila na hora. Vai para o Haiku o trecho novo (as
    mensagens depois das já destiladas, pelo `messagesOf`, até os últimos 24 mil caracteres), com
    o `EU.md` e o `MEMORIA.md` de agora (sem os comentários), pedindo um JSON com `diario` (até 2),
    `eu` e `memoria` (até 5 cada). Cada item passa pelo `PersonalMemory.save` (os segredos, as
    repetições), com a origem marcada `auto`. Uma conversa anônima, de uma pasta fora da memória
    ou com menos de 100 caracteres novos sai da fila sem ir ao Haiku; uma resposta que não é JSON
    deixa a conversa na fila. O estado (quantas mensagens de cada uma já foram, as que esperam, os
    custos, a faxina) fica em `destilacao.json`;
  - **a faxina:** a cada 7 dias (a primeira, 7 dias depois de ligar), o `MEMORIA.md` inteiro vai
    para o Haiku, que devolve `{"memoria": "…"}` arrumado. Uma resposta vazia, que joga fora mais
    de dois terços das anotações ou igual à de antes não vira proposta. A proposta guarda a
    impressão do arquivo de quando rodou; a tela Memória mostra o diff (`previewMemory`) e gravar
    passa pelo `saveMemory` (o backup ao lado), só com o arquivo ainda igual.
- **A Wisp, uma aba que fica (Fase 82):**
  - **a aba:** o `main` do `History` da conversa (da aba, como o `anonymous`), guardado no
    `abas.json` e no cabeçalho de cada conversa dela. O `ChatTabs.main()` a devolve (criando, na
    frente, se não houver; com duas marcadas, só a primeira fica); ela não fecha, não serve de
    "aba vazia" (`emptyFocused`) para reabrir outra conversa e volta sempre como a primeira. A
    página recebe o `main` no `TabInfo` (a estrela, sem o fechar) e no `Pane` (os dias
    anteriores, `MainDays.tsx`, pelo `main` do `ConversationSummary`);
  - **o dia:** o `History.startedAt` diz quando a conversa aberta começou (no começo, ou a data
    da guardada ao reabrir). Ao abrir e de minuto em minuto, o `chat.ts` confere: virou o dia,
    com a Wisp parada e sem card esperando, ela recomeça (o `reset` do Ctrl+K) com um aviso. O
    primeiro `toggle` do painel no dia mostra a Wisp;
  - **para onde vão os pedidos:** o `ask` e o `askQuiet` (a voz, o `--ask`, a busca do desktop,
    o menu do gerenciador de arquivos) vão para a conversa em foco com o painel visível e em
    foco; senão, para a Wisp;
  - **o prompt** (`personaOf`, em `chat-conversation.ts`): a persona de sempre, a personalidade
    (`PersonalMemory.personality()`, que cria o `PERSONALIDADE.md` com o jeito de sempre na
    primeira vez e diz o caminho dele e que mudar é com o Edit), a memória pessoal e, na Wisp com
    a memória, o `dayContext()`: o último diário dos sete dias antes de hoje e o de hoje, até 2
    mil caracteres cada. O `PERSONALIDADE.md` também entra na tela Memória (`personality`).
- **A agenda que ele marca (Fase 83):**
  - **os horários** (`shared/prompts.ts`): a `ScheduledTask` ganhou `repeat` (`weekly`, o de
    sempre; `once`, com a `date`; `every`, a cada `everyHours` da `time` até a `until`, nos
    `days`; `monthly`, no `dayOfMonth`, o último dia num mês mais curto), `deliver` e `by`. O
    `runsOn` diz as vezes de um dia; o `nextRun` procura para a frente (8 dias, 62 no mensal, 400
    no de uma vez) e o `lastDue` uma semana para trás, e o agendador da Fase 26 segue igual. O
    `scheduleSignature` leva os campos novos; o `describeSchedule` diz o horário em palavras;
  - **o pedido** (`shared/schedule-input.ts`): o `taskFromInput` transforma a entrada da
    `schedule_task` (os nomes em português: `repetir`, `data`, `daqui_minutos`, `hora`, `dias`,
    `a_cada_horas`, `ate`, `dia_do_mes`, `pasta`, `entregar`) na tarefa, ou diz o que está
    errado. O card (`ScheduleBody.tsx`) e a ferramenta usam o mesmo, então o card mostra o que vai
    ser gravado;
  - **o card sempre:** o `ALWAYS_ASK` (`claude-settings.ts`) entra nas regras `ask` do
    `--settings` do chat e do modo terminal: a `schedule_task` e a `cancel_task` pedem o card em
    qualquer modo. A `list_tasks` está no `SAFE_TOOLS`. Gravar é o `updateConfig` com o aviso de
    mudança (o agendador e a tela acompanham);
  - **a entrega** (`delivery.ts`): o `chat.ts` guarda as conversas das tarefas que rodam; no
    primeiro `turn-end` de uma, avisa quem pediu (`onTaskDone`). O `tasks-setup.ts` pega a última
    resposta (`lastReply`: as mensagens do Claude depois da última sua) e manda para os lugares
    da tarefa: um aviso em Markdown na Wisp (`postToMain`), a notificação (a primeira linha), o
    balão da ilha com o sininho do mascote e o `channels.telegram` (Fase 85), mais uma linha no
    diário (só fora das pastas fora da memória). Uma tarefa `once` sai da lista depois de rodar
    pelo agendador.
- **O batimento (Fase 84):**
  - **as tarefas internas** (`heartbeat.ts`): com o `heartbeat` ligado, cada horário de
    `heartbeatTimes` vira uma `ScheduledTask` com o id `batimento-HH:MM`, nos `heartbeatDays`,
    que o agendador da Fase 26 recebe junto das suas (e assim roda um horário perdido ao abrir,
    até duas horas depois). O `runNow` também as acha (o **Conferir agora**);
  - **o pedido:** montado na hora, com o `CHECKLIST.md` de agora (criado com o de sempre na
    primeira vez, sem os comentários): as ferramentas para olhar, a regra de só olhar e a de
    responder só `NADA` sem nada a dizer;
  - **a conversa:** o `runTask` com `quiet` e `model: 'haiku'`: a aba entra na lista sem ir para
    um painel, o modelo é trocado antes da primeira mensagem, e ela fica fora da destilação. No
    `turn-end`, o `tasks-setup.ts` lê a resposta: quieta (`NADA`, ou vazia), uma linha no diário
    ("conferiu, nada de novo"); senão, a entrega de uma tarefa (a Wisp, a notificação, o mascote,
    o Telegram e o diário). Uma que não terminou bem anota que não deu para conferir. A aba fecha
    nos três casos (`closeConversation`).
- **As decisões rápidas (Fases 115 e 116):**
  - **o decisor** (`decide.ts`): `decide(propósito, {state, questions})` manda o estado e as
    perguntas tipadas (`noul`, `choice`, `score`) ao Jev, pela API de decisões da OpenRouter
    (`/api/alpha/decisions`, com a chave das conversas) ou pela System One da TypeSafe
    (`/v1/systemone`, com a chave `typesafe` do chaveiro); `WISP_OPENROUTER_URL` e
    `WISP_TYPESAFE_URL` trocam os endereços (os testes). A chave é lida do chaveiro a cada pedido,
    nunca guardada. O `parseDecision` (`shared/decide.ts`) confere a resposta inteira contra as
    perguntas: cada uma com a resposta do mesmo tipo, as probabilidades entre 0 e 1, a escolha
    entre as opções e a nota dentro da escala; qualquer coisa fora disso é um erro. Desligado,
    sem chave, sem rede (8 s), recusado, fora do formato ou com um estado de mais de 60 mil
    caracteres, volta `{ ok: false, message }`, e quem pediu segue pelo caminho de antes. Cada
    decisão (com um provedor escolhido) vai para `decisoes.json` (0600, as últimas 200): o
    propósito, as respostas em poucas palavras, o modelo, o tempo e o custo, nunca o estado;
  - **as configurações** (`decide-ipc.ts`, `IPC_DECIDE`, `DecisionsSection.tsx`): o provedor, a
    chave da TypeSafe (entra e sai do chaveiro), o modelo, o **Testar** (um caso com as três formas
    de pergunta) e as últimas decisões. O `setupDecideIpc` é chamado pelo `setupOpenRouterIpc`;
  - **o batimento** (`heartbeat-jev.ts`): com `decisions.provider` e `decisions.heartbeat`, o
    `runTask` de um batimento passa pelo `gateHeartbeat`, que devolve logo um "começou" e, em
    segundo plano, monta o estado (a hora, o checklist sem os comentários, a agenda de hoje e
    amanhã, o GitHub, os lembretes, as tarefas abertas da sua lista e o `recentDiary`, cada fonte
    cortada em 6 mil caracteres e esperada até 5 s) e faz duas perguntas: `atencao` (`noul`) e
    `urgencia` (`score`, de "não há nada" a "agora"). Abaixo de `heartbeatThreshold` e com a
    urgência abaixo de 2,5, uma linha no diário ("o Jev conferiu…", com a chance); senão, ou com
    qualquer falha, o `runTask` de sempre (Haiku, quieto). Desligado, o `runTask` de sempre, na
    hora;
  - **a triagem em três** (`triage-jev.ts`, Fase 117): o `triageQuestion` é uma pergunta `choice`
    (`notificar`, `diario`, `nada`), e o `triageOf` a lê: a notificação quando a probabilidade
    dela (ou, sem as probabilidades, a escolha) chega a `heartbeatThreshold`; abaixo, o diário ou
    nada, pelo que o Jev preferiu. Sem resposta, o de antes de quem perguntou;
  - **os avisos do GitHub** (`github-jev.ts`, Fase 117): a consulta do gh traz o texto das
    revisões e os 10 comentários mais novos de cada PR (cortados em 1.000 caracteres, só links
    https), e o `diffSnapshots` faz um aviso `comment` para cada comentário novo de outra pessoa
    num PR que já estava na leitura anterior. Sem `decisions.github`, o `alerted` do `setupGithub`
    joga os comentários fora e o resto interrompe como antes. Com ele, o `gateAlerts` faz de cada
    aviso (`a0`…`a9`) a triagem e, dos que têm texto, a pergunta `mN` (`noul`: pede uma mudança?);
    o estado leva a hora e, de cada aviso, o `describeAlert`, se é rascunho, de quem é o pedido de
    revisão e o texto. O `verdictsOf` devolve um `AlertVerdict` por aviso (sem resposta, o
    `fallbackVerdict`: interromper, ou nada para um comentário). Os ouvintes (as tarefas por
    evento) recebem os avisos com os vereditos, os do diário viram uma linha (`alertDiaryLine`) na
    memória, os quietos uma linha na ilha dizendo quantos, e o `interrupt` (a notificação com o
    clique de investigar, o som e o mascote) roda só com os de notificar. No `githubTrigger`, um
    comentário roda a tarefa "quando chega uma revisão" só com `asksChange`, e uma revisão só de
    comentário não roda quando o Jev diz que ela não pede mudança;
  - **o resultado das tarefas** (`task-result-jev.ts`, Fase 117): no `onTaskDone` de
    `tasks-setup.ts`, depois do "nada a avisar" da Fase 108, o `gatesResult` deixa passar só uma
    tarefa com `decisions.results`, terminada bem, com resposta e com um lugar que interrompe (a
    notificação, o mascote ou o Telegram). O `gateResult` faz a triagem com o nome, o pedido (2 mil
    caracteres), o gatilho e a resposta (6 mil); notificar entrega como antes, nada faz o mesmo que o
    "nada a avisar" (a linha no diário, e a aba fecha), e o diário entrega só à conversa principal
    (se ela era um dos lugares) ou anota a linha do resultado (`resultLine`), com uma linha na ilha.
    Qualquer falha entrega como antes;
  - **o texto de fora** (`outside-jev.ts`, Fase 117): cada `Conversation` tem um `OutsideWatch`,
    que acompanha os eventos (o `deliver`): guarda as chamadas (`tool-input`) e, num `tool-result`
    sem erro e com 80 caracteres ou mais de uma ferramenta de fora (`outsideSource`: o WebFetch, o
    WebSearch, o navegador, um Bash com o gh, o glab, o curl ou o wget, e um servidor MCP que não é
    o `desktop`), pergunta ao Jev (`instrucoes`, `noul`, o texto cortado em 8 mil caracteres), até 12
    por resposta. O decisor vem do `decideOutside` das opções (o `chat-conversation.ts` o dá com
    `decisions.outside`, e nunca na demonstração). A partir de 50%, a conversa ganha o aviso
    (`outsideNotice`) e, até o `turn-end`, o `requestApproval` não deixa nada passar direto (o
    "sempre", o Aceitar edições, os sites liberados, as fases liberadas do pentester) e põe o
    `outsideWarning` no `warning` do card (no celular, no começo do corpo). Um pedido que chega
    enquanto o Jev lê espera até 2,5 s (`settled`); uma resposta que chega depois do fim da resposta
    não vale;
  - **a revisão antes do push** (`push-review.ts`, Fase 107): o `requestApproval` pergunta ao
    `reviewPush` das opções (o `chat-conversation.ts` o dá com `pushReview`, se acha o git) num
    Bash que é um `git push` (`isGitPush`, também com `cd x &&` e `-C pasta`; a pasta pelo
    `pushCwd`). A revisão lê `git log -p HEAD --not --remotes` (só o que nenhum remoto tem), procura
    os segredos nas linhas acrescentadas (`findSecrets`, com o arquivo e a linha nova) e manda o
    diff (até 120 mil caracteres, o fim) ao `askOnce` (Haiku, 90 s) com um pedido de JSON
    (`achados`), conferido pelo `parseReview`. O `reviewWarning` vira o `warning` do card (com o do
    Jev, se houver), e um aviso segura o pedido como o do Jev: nada passa direto e o card vem com
    `always: 'none'`. Uma falha da revisão também vira aviso; um push sem pasta conhecida não é
    revisado;
  - **o CI vermelho numa cópia** (`ci-fix.ts`, Fase 107): com `ciFixInCopy`, o clique na
    notificação de um `ci-failed` do GitHub (que não seja de uma cópia aberta, Fase 111) chama o
    `startCiFix`: o projeto pelo `projectRepos` (o mesmo das issues), um cartão `by: 'ci'` com o
    endereço do PR no `issue` (um por PR enquanto não está Feito), e o `board.start` (modo Pedir).
    Sem projeto, sem o git, no GitLab ou com o quadro cheio, o clique segue como antes (a aba com o
    pedido de investigar);
  - **classificar em lote** (`mcp-classify.ts`, Fase 118): a `classify` do servidor `desktop` só é
    registrada com `decisions.provider` (o servidor monta as ferramentas a cada pedido, então ela
    some e volta com o Jev) e está no `ALWAYS_ASK`: o card (`ClassifyBody.tsx`, e no celular e no
    ntfy pelo `shared/classify.ts`) diz quantos itens, de onde (`origem`), a pergunta, o tipo e os
    cinco primeiros. Os itens (até 500, cada um cortado em mil caracteres) vão em lotes de até 25 (e
    40 mil caracteres no JSON), 4 de cada vez; cada item é uma pergunta `iN` do tipo pedido (`noul`,
    `choice` com as chaves do `optionKeys` ou `score` com os níveis), e o `readAnswer` a devolve em
    palavras. Um lote que falha fica "sem resposta"; a resposta ao Claude é a contagem e uma linha
    por item, na ordem;
  - **o modelo das tarefas** (`task-model-jev.ts`, Fase 119): no `runTask` de `tasks-setup.ts`,
    o `routesTask` deixa passar só uma tarefa com `decisions.models`, `provider: 'subscription'`,
    fora de uma cópia, que se repete e com o modelo das conversas acima do Haiku (`modelRank`: o
    Haiku 0, o Sonnet 1, o resto 2). O `gateTaskModel` devolve logo um "começou" e, em segundo
    plano, faz a pergunta `modelo` (`choice`: `haiku`, `sonnet`, `padrao`) com o nome, o pedido
    (até 4 mil caracteres), se tem pasta (sem o caminho) e o gatilho; o `modelOf` só aceita uma
    escolha com 60% ou mais e abaixo do modelo de sempre. A aba abre pelo `chat.runTask` com o
    `model`, e o `announce` manda o aviso de sempre (com o modelo, se o Jev desceu) ou o de que
    não rodou;
  - **a prioridade das issues** (`board-issues-jev.ts`, Fase 120): a consulta do gh traz as
    etiquetas (até 10, limpas no `parseIssues`). Com `decisions.issues`, o `IPC.boardIssues` passa
    a lista pelo `rankIssues`: lotes de 8 issues em paralelo, cada issue com `pN` (`score`, de
    pode esperar a urgente) e `sN` (`noul`, cabe numa conversa só), e o estado só com o
    repositório, o número, o título e as etiquetas. O `byPriority` põe as mais urgentes primeiro e
    as sem prioridade no fim, na ordem de antes; o `BoardView` mostra a etiqueta (`IssuePriority`);
- **O Wisp no Telegram (Fase 85):**
  - **a Bot API** (`TelegramApi`): `getUpdates` (long polling de 50 s, só `message` e
    `callback_query`), `sendMessage` (cortado em 4.000 caracteres, nas quebras de linha), os
    botões em linha, `editMessageText`, `answerCallbackQuery`, `getFile` e o download (até 20 MB),
    e o `sendVoice` (multipart). O endereço é `https://api.telegram.org`, ou o de
    `WISP_TELEGRAM_API` (os testes). Os erros dizem o método, nunca a ficha;
  - **o pareamento:** um código de 6 números (`randomInt`) que vale 10 minutos; a primeira
    mensagem com ele (ou `/start <código>`) guarda o usuário (`telegramUser`) e liga. Depois, o
    resto de quem não é ele é ignorado, sem resposta;
  - **as mensagens:** o laço de long polling trata os botões na hora e põe as mensagens numa fila
    (uma por vez, sem prender o laço: um card precisa ser respondido enquanto a Wisp responde).
    Cada uma: os comandos (o `/novo` recomeça a Wisp; os outros viram pedidos), o áudio (o
    `ffmpeg` para PCM de 16 kHz e o `transcribe` do whisper), a foto maior e os documentos (em
    `anexos/telegram/`, com o nome limpo). O `sendToMain` do painel manda à Wisp sem abrir o
    painel, e o `onTurnEnd` dela devolve a resposta (`lastReply`). A resposta vai em áudio (o
    Piper e o `ffmpeg` para Ogg/Opus) conforme o `telegramVoiceReply`;
  - **o que chegou com ele fechado:** o `offset` fica em `telegram.json`; na primeira leva, o que
    tem mais de 12 horas vira um resumo, e responder o resto começa avisando que ele estava
    desligado;
  - **os cards:** o `summarize` do ntfy (Fase 18) dá o título, o texto e o "só negar". Vão na hora
    com uma conversa pelo Telegram nos últimos 30 minutos ou a tela bloqueada; senão, depois do
    `phoneAfterSeconds`. Cada botão leva uma ficha de uso único do card; só o usuário pareado
    responde, pelo `answerRemote` do painel. O card sai da lista antes de responder (a resposta
    dispara o "respondido" na hora), e a mensagem diz como acabou; respondido no computador, ela
    diz isso;
  - **os avisos:** o `channels.telegram` da `delivery.ts` manda o título e o texto das tarefas e
    do batimento (Fases 83 e 84) para o usuário pareado.
- **As skills que ele aprende (Fase 86):**
  - **o texto** (`shared/skill-text.ts`): o `skillDraftOf` confere o pedido (`nome` em
    minúsculas e hífens, até 40; a `descricao`, até 300; as `instrucoes`, até 8 mil) e o
    `skillText` monta o SKILL.md: o cabeçalho (`name` e `description`), a marca do Wisp (um
    comentário) e as instruções. O card (`SkillBody.tsx`) e a gravação usam o mesmo, então o card
    mostra o que vai ser gravado; com uma skill que já existe (`skills:text`), o diff;
  - **gravar** (`learned-skills.ts`): em `<CLAUDE_CONFIG_DIR ou ~/.claude>/skills/<nome>/SKILL.md`,
    pelo temporário e o `rename`; uma que já existe ganha o backup datado ao lado. Um texto com
    cara de segredo (`looksSecret`) é recusado;
  - **a ferramenta** `propose_skill`: no `ALWAYS_ASK` (o card em qualquer modo). A descrição diz
    quando usar: quando você pede, ou para melhorar uma skill do Wisp que errou;
  - **as sugestões:** na faxina da semana (e no **Fazer a faxina agora**), o `suggestSkills` do
    `distill.ts` manda ao Haiku os seus pedidos dos últimos 7 dias (`recentRequests`: as suas
    mensagens das conversas que valem para a memória, com o dia, até 300) e o diário de hoje, com
    as skills que já existem; ele devolve até duas. As válidas e novas esperam em
    `destilacao.json` (até 6), com uma notificação; a tela Memória mostra o SKILL.md de cada uma,
    e **Criar a skill** grava (`memory:cleanup` com `skill-accept:<nome>`).

- **A interface completa (Fases 87 a 91):**
  - **os dois modos** (`chat-window.ts`): o `PanelPlacement` ganhou o `mode` (o `windowMode` do
    config) e um lugar só da janela completa (`full`, guardado no `abas.json` junto do compacto). No
    completo, a janela abre onde estava (se ainda couber num monitor) ou com 1200 × 800 no meio da
    tela do mascote, com o mínimo de 760 × 480; a grade e a bancada repartem o espaço sem mudar o
    tamanho dela; maximizar, mover e redimensionar valem só para o modo dela. Trocar de modo
    desfaz o maximizado sem contar como seu e põe a janela no lugar do modo novo;
  - **a página:** o cabeçalho saiu para o `ChatHeader.tsx` (o título da tela, a faixa de ícones do
    compacto, o botão da sidebar por cima e o alternar do modo). A `Sidebar.tsx` fica fixa no
    completo (recolhida ou não, lembrado no `localStorage`) e por cima no compacto (fecha ao
    escolher). As recentes vêm do `history.list` (relido quando as abas mudam); a busca, com duas
    letras ou mais, do `history.search` da Fase 29;
  - **o Início** (`HomeView.tsx` e `home-ipc.ts`): um pedido só traz a agenda de hoje (o
    `between` da agenda), as próximas cinco tarefas (as suas e o batimento, pelo `nextRun`), os
    próximos lembretes, o `describe` do GitHub (com 4 s de espera, no máximo), a última linha do
    batimento no diário e as anotações recentes. Aberto, ele se atualiza de minuto em minuto;
  - **as configurações** (`SettingsNav.tsx` e `settings-categories.ts`): cada categoria lista os
    títulos das seções dela; o filtro esconde as seções de fora (ou, com a busca, as que não têm o
    texto). O `test/interface.test.ts` lê os `<Section>` do código e confere que cada um está em uma
    categoria, e só uma;
  - **o desenho** (`styles/shell.css`): a sidebar, a gaveta, o Início, a lista das categorias e a
    coluna de leitura da conversa no modo completo (as mensagens com folga para caber em 800 px no
    meio). Os prints da janela completa saem de `scripts/prints-interface.mjs`, no modo demonstração.
- **O Início como painel de controle (Fases 92 a 97):**
  - **a arrumação** (`renderer/chat/home/layout.ts`): o catálogo dos 22 blocos (o tamanho padrão, o
    mínimo e o máximo, em colunas de 12 e linhas de 56 px) e as mudanças puras (mover, passar o
    vizinho, redimensionar, esconder). O que vem do `config.json` (`homeLayout`, conferido pelo zod)
    passa pelo `resolveLayout`: sem repetidos nem desconhecidos, os tamanhos no permitido e os blocos
    de uma versão nova no fim. Numa janela estreita, a largura vira 6 ou 2 colunas (`spanFor`), sem
    mexer no guardado;
  - **a grade** (`home/HomeGrid.tsx`): um CSS grid com `dense`. Na edição, a alça captura o ponteiro:
    o bloco segue o ponteiro (um `transform`, sem mexer na grade), o bloco embaixo dele (pelo
    `elementsFromPoint`) ganha a barra de onde cai, e a ordem muda ao soltar. O canto conta as
    colunas e as linhas que o ponteiro andou. Pelo teclado, as setas na alça (com Shift, o tamanho).
    Cada mudança acabada vai para o `config.json` (`settings.set`), 300 ms depois;
  - **os dados** (`home/context.ts`): o `HomeView` lê o resumo do dia (o `home:snapshot`) e as
    recentes de minuto em minuto e passa, com o uso, as abas e o estado de cada conversa (o
    Precisa de você lê os pedidos pendentes de lá), num contexto. Os blocos que leem mais pedem só
    o deles, pelos `home:*` do `ipc-home.ts`: a agenda de um período (até seis semanas), a atividade
    por dia (do `atividade.jsonl` da Fase 13), as linhas do diário de hoje, as suas tarefas (com o
    aviso quando o Claude muda), os hábitos, o foco, a música (de 5 em 5 s, só com o bloco à vista)
    e o clima;
  - **as suas tarefas** (`home-store.ts` e `mcp-todos.ts`): uma lista só, no main, que o bloco e as
    ferramentas `todo_*` (seguras: só mexem no arquivo do Wisp, à vista e com o desfazer do bloco)
    dividem; cada mudança avisa a página. As feitas há mais de 30 dias saem da lista;
  - **o foco**: o bloco usa o `FocusMode` da Fase 45, que ganhou o `subscribe` (o Início acompanha) e
    a conta dos blocos acabados no dia. Um foco só, com os avisos quietos;
  - **o clima** (`weather.ts`): só com `weather` no `config.json` (a cidade, achada pela busca da
    Open-Meteo no bloco); a previsão fica na memória por 30 minutos, e sem rede o último resultado
    serve;
  - **o desenho** (`styles/home.css` e `styles/home-blocks.css`): o fundo com o brilho, o vidro
    (`backdrop-filter`), o trilho (a sidebar recolhida, no modo completo) e o miolo de cada bloco. No
    alto contraste, tudo sólido e com borda; com o movimento reduzido, sem o desfoque. Os prints
    saem de `scripts/prints-inicio.mjs`, com uma agenda, tarefas e hábitos de exemplo.
- **O pentester no Wisp (Fases 98 a 103):**
  - **por contrato:** o Wisp não importa nada do pentester. Lê o que ele grava em
    `output/<alvo>/<data>/` (`state.json`, `pipeline.log`, `alerts.jsonl`, `finding-review.json`,
    `reports/`) e chama o normalizador dele (`agent.domain.run_loader.load_findings`) num `python3 -c`
    na pasta dele, com 30 s de limite e sem `.pyc`. Os achados de um run ficam na memória enquanto
    o `parsed/` não muda. O que é do Wisp (a triagem, os prints) fica em `wisp-triagem.json` e
    `wisp-evidencias/`, ao lado do run;
  - **o escopo** (`pentest-store.ts`): o engajamento (o escopo, o perfil, a validade, o reteste) em
    `pentest/engajamentos.json` nos dados do Wisp. A `SCOPE` e o `ENV_PROFILE` vão ao pentester pelo
    `extraEnv` do Claude Code (`claude.ts`, para a conversa e o Bash dela), pelo `env` do servidor MCP
    e pelo ambiente do pipeline direto. O padrão do escopo vira uma expressão regular como o
    `fnmatch` dele;
  - **o servidor MCP**: o Wisp roda o Claude Code com `--strict-mcp-config`; numa conversa na pasta do
    pentester, `pentestServers` põe no `--mcp-config` os servidores do `.mcp.json` dele (os
    argumentos relativos viram caminhos na pasta, e o `env` ganha o escopo);
  - **a aprovação** (`pentestDecision`): as ferramentas `init_pentest`, `run_phase`, `hunt`,
    `propagate`, `expand_scope` e `establish_auth` estão nas regras "ask" do `--settings` do Wisp,
    que vencem o `allow` do `.claude/settings.json` do pentester; o `requestApproval` da conversa
    pergunta à política se passa direto (o recon, pelo `pentestAsk`) ou mostra o card, com
    `always: 'none'` e o aviso de fora do escopo (o campo `warning` do pedido);
  - **ao vivo** (`pentest.ts`): um timer de 2 s só enquanto há um run rodando, e uma olhada por minuto
    (que também confere o reteste). Rodando é o pipeline do Wisp vivo, ou um run sem
    `finished_at` mexido há menos de 15 minutos (e não um pipeline do Wisp que já saiu). A fase de
    agora é a última citada no log que ainda não acabou no `state.json`. Os alertas novos críticos e
    altos viram a notificação e, pelo `channels.telegram` da entrega (Fase 83), o resumo sem o
    detalhe;
  - **o pipeline direto** (`pentest-runner.ts`): `bash scripts/run-pipeline.sh <alvo>` ou `make run
TARGET=<alvo>`, num grupo de processos próprio (o Parar manda o SIGTERM ao grupo). O run é dele
    pela pasta do alvo (com e sem a porta) e pela hora de começo;
  - **a tela** (`renderer/chat/pentest/`): `PentestView` (o engajamento, os runs, o Novo pentest, o
    laboratório), `RunView` (as fases nos grupos, as contagens, as abas), `FindingsPanel` (os
    filtros, o detalhe, a triagem, a evidência pelo print da bancada, que o `preview.ts` registra em
    `workbenchCapture`) e `EngagementForm`. O "Pelo Claude" abre a conversa pelo `pentestChat`, que o
    `chat-library.ts` registra (a conversa na pasta, com o `/pentest-run` na caixa). Os testes usam a
    réplica de `test/fixtures/pentester` (a estrutura, dois runs, um normalizador e um
    `run-pipeline.sh` de mentira).
- **O clima para o Claude (Fase 108):** a `weather` do servidor `desktop` (`mcp-weather.ts`) usa o
  mesmo `Weather` do bloco (`weatherService`, no `home-ipc.ts`), que agora guarda a previsão por
  lugar (a cidade do bloco ou outra achada pela busca da Open-Meteo) e traz a chance de chuva, os
  milímetros e o vento; o `describeWeather` a põe em texto. Está nas ferramentas seguras e no prompt
  do Wisp. No `tasks-setup.ts`, uma tarefa cuja resposta é só NADA (`saysNothing`) não é entregue:
  vira uma linha no diário, e a aba dela fecha.
- **O pentester, mais redondo (depois das Fases 98 a 103):** o `pentestServers` devolve, com o
  `pentestRunner` em "docker", o servidor `pentest` como `docker compose --project-directory <pasta>
--profile mcp run --rm -i mcp` (o `env` leva o escopo, que o compose repassa ao container). O
  `Findings` lê o `findings.json` do run quando ele é mais novo que o `parsed/` e só cai no
  normalizador pelo Python sem ele. O hook do Bash (`BASH_HOOK`, e o `modeHookOutput` no Windows)
  recebe o pedido pela entrada padrão: no modo Automático, um comando que case com
  `PENTEST_RUNNERS` recebe o "ask", e o resto segue para o classificador do Claude Code.
