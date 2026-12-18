# Voz, OpenRouter e tarefas

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

## Voz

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

### Ditar em qualquer programa (Fase 53)

Com a voz instalada, em **Configurações → Atalhos e sistema → Ditar em qualquer programa**,
escolha um atalho (por exemplo, Ctrl+Alt+D; vem desligado). Segure o atalho, fale e solte: o que
você disse, transcrito na sua máquina, é colado no programa da frente (o editor, o navegador, o
chat), sem passar pela conversa. **Trocas do ditado**, logo abaixo, corrige o que o whisper erra
sempre: uma por linha, `dito = escrito` (por exemplo, `uisp = Wisp`), como palavra inteira.

O Wisp cola pela área de transferência e aperta o Ctrl+V: no X11 pelo `xdotool`, no Wayland pelo
`wtype` (ou o `ydotool`) e no Windows pelo próprio Windows; logo depois, a área de transferência
volta a ser a de antes. Sem nenhum deles instalado, o texto fica copiado e uma notificação diz para
colar. Num terminal, onde colar é Ctrl+Shift+V, cole à mão.

## OpenRouter (experimental)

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

## Prompts salvos e tarefas agendadas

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
