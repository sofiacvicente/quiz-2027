# Adeus 2026, Olá 2027
Quiz para a passagem de ano. A TV abre `tv.html`, que também serve para controlar o jogo; os telemóveis abrem a página principal pelo QR code.

Cada pergunta passa por: ler a pergunta, responder, ver a resposta certa com o gráfico das escolhas e ver a classificação. No fim há pódio.

As perguntas estão em `perguntas.js` e as da primeira versão em `perguntas-antigas.js` (para as jogar, abre `tv.html?jogo=1`). O campo `imagem` aceita um emoji ou o caminho de uma foto dentro da pasta. É preciso internet: os telemóveis e a TV falam por serviços MQTT públicos, por onde passam os nomes e as respostas.

Para uma pergunta de verdadeiro ou falso, usa `tipo: "vf"` e `certa: true` ou `certa: false`.

A música da TV (`som.js`) e os sons dos telemóveis (`toques.js`) são gerados no browser, sem ficheiros. O desenho de Viseu e Tondela está em `lib/cidade.svg`. As ilustrações são do Fluent Emoji da Microsoft (licença MIT) e os títulos usam a letra Lilita One (licença OFL).

A música da TV é uma playlist de clássicos em domínio público, feita em `som.js`. O botão "Minhas músicas" toca ficheiros do computador em vez dela, sem os enviar para lado nenhum. Com "Só efeitos" dá para pôr música noutro sítio, por exemplo no Spotify.
