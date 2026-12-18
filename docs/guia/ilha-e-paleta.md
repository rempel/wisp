# A ilha, a paleta e o comando wisp

Uma parte do [guia do Wisp](../GUIA.md#o-guia-por-assunto).

## A ilha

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

## Paleta de comandos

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

## O comando `wisp`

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
