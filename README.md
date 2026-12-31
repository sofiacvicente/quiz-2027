# Adeus 2026, Olá 2027
Quiz para a passagem de ano. A TV abre `tv.html`, que também serve para controlar o jogo; os telemóveis abrem a página principal pelo QR code.

Cada pergunta passa por: ler a pergunta, responder, ver a resposta certa com o gráfico das escolhas e ver a classificação. No fim há pódio.

As perguntas estão em `perguntas.js`. O campo `imagem` aceita um emoji ou o caminho de uma foto dentro da pasta. É preciso internet: os telemóveis e a TV falam por serviços MQTT públicos, por onde passam os nomes e as respostas.
