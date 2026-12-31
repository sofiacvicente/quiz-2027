// Perguntas do quiz. As da primeira versão estão em perguntas-antigas.js (abre tv.html?jogo=1 para as jogar).
// tipo "escolha": certa é a posição da resposta, a contar do 0. tipo "vf": certa é true ou false.
// tipo "numero": ganha quem ficar mais perto. Numa ronda, "segundos" muda o tempo e "vezes" multiplica os pontos.
// imagem: um ou dois emojis, ou o caminho de uma foto dentro da pasta (por exemplo "fotos/praia.jpg")
window.RONDAS = [
  { nome: "Portugal de uma ponta à outra", imagem: "🧭", regra: "Quatro respostas, só uma está certa. Quem acerta mais depressa ganha mais pontos.", perguntas: [
    { tipo: "escolha", imagem: "⛰️☁️", texto: "Qual é o ponto mais alto de Portugal?", opcoes: ["Serra da Estrela", "Montanha do Pico", "Pico Ruivo", "Serra do Gerês"], certa: 1, nota: "Tem 2 351 metros e fica nos Açores." },
    { tipo: "escolha", imagem: "🥚🍬", texto: "De que cidade são os ovos moles?", opcoes: ["Coimbra", "Viseu", "Aveiro", "Évora"], certa: 2, nota: "Costumam vir em forma de conchas e de peixes." },
    { tipo: "escolha", imagem: "📚🏅", texto: "Quem ganhou o Nobel da Literatura em 1998?", opcoes: ["José Saramago", "António Lobo Antunes", "Sophia de Mello Breyner", "Miguel Torga"], certa: 0, nota: "É o único Nobel da Literatura em língua portuguesa." },
    { tipo: "escolha", imagem: "⛵🌊", texto: "Quem chegou à Índia por mar em 1498?", opcoes: ["Fernão de Magalhães", "Pedro Álvares Cabral", "Bartolomeu Dias", "Vasco da Gama"], certa: 3, nota: "Chegou a Calecute em maio, depois de dez meses de viagem." },
    { tipo: "escolha", imagem: "🏛️🌞", texto: "Em que cidade fica o templo romano a que chamam Templo de Diana?", opcoes: ["Beja", "Évora", "Braga", "Coimbra"], certa: 1, nota: "Apesar do nome, não há provas de que fosse dedicado a Diana." },
    { tipo: "escolha", imagem: "🎤🎶", texto: "Que instrumento acompanha o fado, ao lado da viola?", opcoes: ["Cavaquinho", "Acordeão", "Guitarra portuguesa", "Bandolim"], certa: 2, nota: "Tem doze cordas." },
    { tipo: "escolha", imagem: "🌋🌿", texto: "A que ilha dos Açores chamam Ilha Verde?", opcoes: ["São Miguel", "Terceira", "Flores", "Faial"], certa: 0, nota: "É também a maior ilha do arquipélago." },
    { tipo: "escolha", imagem: "🌹🎖️", texto: "Em que ano foi a Revolução dos Cravos?", opcoes: ["1970", "1972", "1976", "1974"], certa: 3, nota: "Foi no dia 25 de Abril." },
    { tipo: "escolha", imagem: "🌉🚗", texto: "Qual é a ponte mais comprida de Portugal?", opcoes: ["25 de Abril", "Vasco da Gama", "Arrábida", "Dona Maria Pia"], certa: 1, nota: "Tem mais de 12 quilómetros, contando com os viadutos." },
    { tipo: "escolha", imagem: "🎨🐔", texto: "De que cor é o corpo do galo de Barcelos?", opcoes: ["Vermelho", "Branco", "Preto", "Azul"], certa: 2, nota: "A crista é que é vermelha." }
  ]},
  { nome: "Verdadeiro ou falso", imagem: "🤥", regra: "Parece mentira? Às vezes é mesmo. Decide depressa.", perguntas: [
    { tipo: "vf", imagem: "🍌🧪", texto: "As bananas são ligeiramente radioativas.", certa: true, nota: "É por causa do potássio. Podes comer à vontade." },
    { tipo: "vf", imagem: "🧱🌙", texto: "A Muralha da China vê-se da Lua a olho nu.", certa: false, nota: "É comprida, mas estreita demais para se ver de tão longe." },
    { tipo: "vf", imagem: "🐂🚩", texto: "Os touros ficam furiosos por verem a cor vermelha.", certa: false, nota: "Não distinguem o vermelho. O que os irrita é o movimento." },
    { tipo: "vf", imagem: "🍯⏳", texto: "O mel pode durar milhares de anos sem se estragar.", certa: true, nota: "Já se encontrou mel em túmulos do Egito Antigo." },
    { tipo: "vf", imagem: "🧠💡", texto: "Só usamos 10% do cérebro.", certa: false, nota: "Usamo-lo todo, até a dormir." },
    { tipo: "vf", imagem: "🔭☀️", texto: "Em Vénus, um dia dura mais do que um ano.", certa: true, nota: "Vénus roda tão devagar que dá primeiro a volta ao Sol." },
    { tipo: "vf", imagem: "🐙🩸", texto: "Os polvos têm sangue azul.", certa: true, nota: "Tem cobre em vez de ferro." },
    { tipo: "vf", imagem: "🏖️😱", texto: "As avestruzes enterram a cabeça na areia quando têm medo.", certa: false, nota: "Baixam a cabeça para cuidar dos ovos, ou então fogem a correr." },
    { tipo: "vf", imagem: "⛪🔎", texto: "O Vaticano é o país mais pequeno do mundo.", certa: true, nota: "Tem menos de meio quilómetro quadrado." },
    { tipo: "vf", imagem: "🧮🎓", texto: "Einstein chumbou a Matemática na escola.", certa: false, nota: "Era ótimo aluno. O próprio desmentiu essa história." }
  ]},
  { nome: "Quase, quase", imagem: "🎯", regra: "Escreve um número. Não precisas de acertar em cheio: ganha mais quem ficar mais perto.", perguntas: [
    { tipo: "numero", imagem: "🦴💀", texto: "Quantos ossos tem um adulto?", certa: 206, unidade: "ossos", nota: "Os bebés nascem com mais, e alguns vão-se juntando." },
    { tipo: "numero", imagem: "⛪🔔", texto: "Quantos degraus tem a Torre dos Clérigos, no Porto?", certa: 225, unidade: "degraus", nota: "Lá de cima vê-se a cidade toda." },
    { tipo: "numero", imagem: "🤝⭐", texto: "Quantos países tem a União Europeia?", certa: 27, unidade: "países", nota: "Eram 28 até à saída do Reino Unido." },
    { tipo: "numero", imagem: "🗼📏", texto: "Quantos metros tem a Torre Eiffel, contando com as antenas?", certa: 330, unidade: "metros", nota: "Cresceu 6 metros em 2022, com uma antena nova." },
    { tipo: "numero", imagem: "🎹🎵", texto: "Quantas teclas tem um piano?", certa: 88, unidade: "teclas", nota: "São 52 brancas e 36 pretas." },
    { tipo: "numero", imagem: "🦷😁", texto: "Quantos dentes tem um adulto, com os do siso?", certa: 32, unidade: "dentes", nota: "Muita gente fica com 28, sem os do siso." },
    { tipo: "numero", imagem: "⛰️📏", texto: "Quantos metros de altura tem a Montanha do Pico?", certa: 2351, unidade: "metros", nota: "A Torre da Serra da Estrela fica nos 1 993." },
    { tipo: "numero", imagem: "🏃👟", texto: "Quantos quilómetros tem uma maratona?", certa: 42.195, unidade: "quilómetros", decimal: true, nota: "Os últimos 195 metros são os que custam mais." },
    { tipo: "numero", imagem: "🗺️📍", texto: "Quantos municípios tem Portugal?", certa: 308, unidade: "municípios", nota: "São 278 no continente, 19 nos Açores e 11 na Madeira." },
    { tipo: "numero", imagem: "☀️🌍", texto: "Quantos minutos demora a luz do Sol a chegar à Terra?", certa: 8.3, unidade: "minutos", decimal: true, nota: "São cerca de 8 minutos e 20 segundos." }
  ]},
  { nome: "O que veio primeiro?", imagem: "🐣", regra: "Duas opções. Escolhe a mais antiga e não demores, que a rapidez conta.", perguntas: [
    { tipo: "escolha", imagem: "🧙💍", texto: "Que filme estreou primeiro?", opcoes: ["O primeiro Harry Potter", "O primeiro Senhor dos Anéis"], certa: 0, nota: "Foram os dois em 2001: um em novembro, o outro em dezembro." },
    { tipo: "escolha", imagem: "🎬🔎", texto: "Que empresa nasceu primeiro?", opcoes: ["Google", "Netflix"], certa: 1, nota: "A Netflix é de 1997 e começou por alugar DVD pelo correio. A Google é de 1998." },
    { tipo: "escolha", imagem: "🥤🎮", texto: "O que apareceu primeiro?", opcoes: ["Nintendo", "Coca-Cola"], certa: 1, nota: "A Coca-Cola é de 1886. A Nintendo é de 1889 e começou a fazer cartas de jogar." },
    { tipo: "escolha", imagem: "🎓🏺", texto: "O que existiu primeiro?", opcoes: ["A Universidade de Oxford", "O Império Asteca"], certa: 0, nota: "Em Oxford já se davam aulas por volta de 1096." },
    { tipo: "escolha", imagem: "📺👀", texto: "O que se viu primeiro na televisão portuguesa?", opcoes: ["Morangos com Açúcar", "Big Brother"], certa: 1, nota: "O Big Brother estreou em 2000 e os Morangos em 2003." },
    { tipo: "escolha", imagem: "🤠🚢", texto: "Que filme estreou primeiro?", opcoes: ["Toy Story", "Titanic"], certa: 0, nota: "Toy Story é de 1995 e Titanic de 1997." },
    { tipo: "escolha", imagem: "⛪🌉", texto: "O que foi inaugurado primeiro?", opcoes: ["O Cristo Rei de Almada", "A Ponte 25 de Abril"], certa: 0, nota: "O Cristo Rei é de 1959. A ponte só abriu em 1966." },
    { tipo: "escolha", imagem: "🎀🧸", texto: "Que brinquedo apareceu primeiro?", opcoes: ["Playmobil", "Barbie"], certa: 1, nota: "A Barbie é de 1959 e os Playmobil de 1974." },
    { tipo: "escolha", imagem: "📱💬", texto: "Que aplicação apareceu primeiro?", opcoes: ["WhatsApp", "Instagram"], certa: 0, nota: "O WhatsApp é de 2009 e o Instagram de 2010." },
    { tipo: "escolha", imagem: "🦣🏜️", texto: "O que aconteceu primeiro?", opcoes: ["Desapareceram os últimos mamutes", "Construíram as pirâmides de Gizé"], certa: 1, nota: "Quando as pirâmides foram feitas, ainda havia mamutes numa ilha do Ártico." }
  ]},
  { nome: "Duelo final", imagem: "⚔️", regra: "Só 10 segundos por pergunta e tudo vale a dobrar. Ainda dá para qualquer um ganhar!", segundos: 10, vezes: 2, perguntas: [
    { tipo: "escolha", imagem: "🩺🧍", texto: "Qual é o maior órgão do corpo humano?", opcoes: ["O fígado", "Os pulmões", "A pele", "O cérebro"], certa: 2, nota: "Num adulto, dava para cobrir quase dois metros quadrados." },
    { tipo: "escolha", imagem: "🍁❄️", texto: "Qual é a capital do Canadá?", opcoes: ["Otava", "Toronto", "Montreal", "Vancouver"], certa: 0, nota: "Toronto é a maior cidade, mas não é a capital." },
    { tipo: "escolha", imagem: "🌡️🔩", texto: "Que metal é líquido à temperatura ambiente?", opcoes: ["Chumbo", "Estanho", "Zinco", "Mercúrio"], certa: 3, nota: "Era o que havia nos termómetros antigos." },
    { tipo: "escolha", imagem: "🎨🖼️", texto: "Quem pintou a Mona Lisa?", opcoes: ["Miguel Ângelo", "Leonardo da Vinci", "Rafael", "Picasso"], certa: 1, nota: "Está no Museu do Louvre, em Paris." },
    { tipo: "escolha", imagem: "🌊🗺️", texto: "Qual é o maior oceano?", opcoes: ["Atlântico", "Índico", "Pacífico", "Ártico"], certa: 2, nota: "É maior do que todos os continentes juntos." },
    { tipo: "escolha", imagem: "🧮✏️", texto: "Quanto é 7 vezes 8?", opcoes: ["56", "54", "63", "48"], certa: 0, nota: "A conta que toda a gente demora a fazer." },
    { tipo: "escolha", imagem: "🐾💨", texto: "Qual é o animal terrestre mais rápido?", opcoes: ["Leão", "Chita", "Cavalo", "Lebre"], certa: 1, nota: "Passa dos 100 km por hora, mas só durante uns segundos." },
    { tipo: "escolha", imagem: "🗣️🌐", texto: "Que língua tem mais falantes nativos?", opcoes: ["Inglês", "Espanhol", "Hindi", "Mandarim"], certa: 3, nota: "O inglês só ganha se contarmos quem o aprendeu depois." },
    { tipo: "escolha", imagem: "🌉🌁", texto: "Em que cidade fica a ponte Golden Gate?", opcoes: ["São Francisco", "Nova Iorque", "Los Angeles", "Chicago"], certa: 0, nota: "Demorou quatro anos a construir e abriu em 1937." },
    { tipo: "escolha", imagem: "🏝️🧭", texto: "Que país tem mais ilhas?", opcoes: ["Indonésia", "Filipinas", "Suécia", "Grécia"], certa: 2, nota: "Tem mais de 200 mil, quase todas desertas." }
  ]}
];
