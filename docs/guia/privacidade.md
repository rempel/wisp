# Privacidade e segurança

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

- **Sem telemetria.** O Wisp não manda nada para lugar nenhum por conta própria. A rede é só a do
  Claude Code (para a Anthropic, ou para a OpenRouter, se você escolheu) e a do que você ligou: o
  `gh`, as agendas, o navegador do Claude, o ntfy da aprovação pelo celular e, com o aviso de
  versão ligado, uma consulta por dia às versões do Wisp no GitHub. Com a conversa pelo celular
  ligada (Fase 54), o Wisp abre uma porta só para a rede local, sem criptografia; desligada, a
  porta fecha.
- **A sua assinatura, não uma chave de API.** O Claude Code roda sem `ANTHROPIC_API_KEY` no ambiente,
  para não cobrar por uso sem você saber. Se mesmo assim ele usar uma chave, a conversa avisa.
- **Permissão antes de mudar qualquer coisa** (veja [Modos de permissão](claude-code.md#modos-de-permissão)). O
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
  [Aprovar pelo celular](celular-e-integracoes.md#aprovar-pelo-celular)).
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
