# Atalhos e o mascote

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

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
