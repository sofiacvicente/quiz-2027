// Perguntas do jogo. Para mudar uma, edita o texto e guarda.
// tipo "escolha": certa = posição da resposta certa (0 é a primeira)
// tipo "vf": verdadeiro ou falso; certa: true ou false
// tipo "numero": ganha quem ficar mais perto; decimal: true aceita casas decimais
// tipo "previsao" e "texto": não dão pontos, ficam guardadas para o fim de 2027
// Numa ronda, "segundos" muda o tempo para responder e "vezes" multiplica os pontos (2 = a dobrar)
// imagem: um ou dois emojis, ou o caminho de uma foto dentro da pasta (por exemplo "fotos/praia.jpg")
window.RONDAS = [
  { nome: "O ano em revista", imagem: "📰", regra: "Quatro respostas, só uma está certa. Quem acerta mais depressa ganha mais pontos.", perguntas: [
    { tipo: "escolha", imagem: "📚💬", texto: "Qual foi eleita a Palavra do Ano 2026 em Portugal?", opcoes: ["Tempestades", "Habitação", "Farmar", "Eclipse"], certa: 1, nota: "\"Farmar\" e \"eclipse\" também estavam entre as dez finalistas." },
    { tipo: "escolha", imagem: "🧧🏮", texto: "Que animal rege 2026 no calendário chinês?", opcoes: ["Dragão", "Serpente", "Cavalo", "Cabra"], certa: 2, nota: "É o ano do Cavalo. A Cabra entra em fevereiro de 2027." },
    { tipo: "escolha", imagem: "⛷️❄️", texto: "Que animais foram as mascotes dos Jogos Olímpicos de Inverno, em Itália?", opcoes: ["Arminhos", "Marmotas", "Raposas", "Linces"], certa: 0, nota: "Tina e Milo, dois irmãos batizados a partir de Cortina e de Milão." },
    { tipo: "escolha", imagem: "🚀🌕", texto: "O que fez a missão Artemis II, em abril?", opcoes: ["Aterrou na Lua", "Chegou a Marte", "Levou turistas à Estação Espacial", "Deu a volta à Lua sem aterrar"], certa: 3, nota: "Quatro astronautas, cerca de nove dias de viagem." },
    { tipo: "escolha", imagem: "🎤🎶", texto: "Que país ganhou a Eurovisão 2026, em Viena?", opcoes: ["Israel", "Finlândia", "Bulgária", "Roménia"], certa: 2, nota: "Dara, com \"Bangaranga\". Portugal ficou pela semifinal com os Bandidos do Cante." },
    { tipo: "escolha", imagem: "🎬🍿", texto: "Que filme ganhou o Óscar de Melhor Filme em 2026?", opcoes: ["Batalha Atrás de Batalha", "Pecadores", "Hamnet", "Frankenstein"], certa: 0, nota: "\"Pecadores\" teve um recorde de 16 nomeações, mas ganhou quatro." },
    { tipo: "escolha", imagem: "💿🏆", texto: "Quem ganhou o Grammy de Álbum do Ano em 2026?", opcoes: ["Lady Gaga", "Bad Bunny", "Kendrick Lamar", "Sabrina Carpenter"], certa: 1, nota: "Foi a primeira vez que ganhou um álbum em espanhol." },
    { tipo: "escolha", imagem: "🍔📱", texto: "O chefe de que marca ficou viral por dar uma dentada minúscula no próprio hambúrguer?", opcoes: ["Burger King", "KFC", "Five Guys", "McDonald's"], certa: 3, nota: "O chefe do Burger King respondeu com uma dentada enorme." },
    { tipo: "escolha", imagem: "🌘🕶️", texto: "Em que distrito português o eclipse de 12 de agosto foi total?", opcoes: ["Bragança", "Faro", "Guarda", "Viana do Castelo"], certa: 0, nota: "Só numa faixa estreita, em Rio de Onor e Guadramil." },
    { tipo: "escolha", imagem: "🎧🎵", texto: "Quem foi o artista mais ouvido no Spotify em Portugal em 2026?", opcoes: ["Bad Bunny", "Taylor Swift", "Plutónio", "Drake"], certa: 2, nota: "A nível mundial, o primeiro foi Bad Bunny." }
  ]},
  { nome: "Verdadeiro ou falso", imagem: "🤥", regra: "Tradições e factos da passagem de ano. Acontece mesmo ou inventámos?", perguntas: [
    { tipo: "vf", imagem: "🍽️💥", texto: "Na Dinamarca, parte-se loiça à porta dos amigos para dar sorte.", certa: true, nota: "Quantos mais cacos à porta, mais popular és." },
    { tipo: "vf", imagem: "🦘🎆", texto: "A Austrália é o primeiro país do mundo a entrar no novo ano.", certa: false, nota: "É o Quiribáti, no Pacífico. Quando lá é meia-noite, em Lisboa ainda são dez da manhã de dia 31." },
    { tipo: "vf", imagem: "🚪🐖", texto: "Na Grécia, pendura-se um pé de porco à porta de casa.", certa: false, nota: "O que se pendura são cebolas." },
    { tipo: "vf", imagem: "🎆🏝️", texto: "O fogo de artifício da Madeira já esteve no Guinness como o maior do mundo.", certa: true, nota: "Foi na passagem de ano de 2006 para 2007." },
    { tipo: "vf", imagem: "🌙🕯️", texto: "Em Talca, no Chile, há quem passe a noite de Ano Novo no cemitério.", certa: true, nota: "Vão milhares de pessoas, para festejar junto de quem já partiu." },
    { tipo: "vf", imagem: "🍴⏰", texto: "Na Estónia, a tradição manda passar o dia 1 em jejum.", certa: false, nota: "É ao contrário: a tradição é comer sete vezes." },
    { tipo: "vf", imagem: "🧳🏠", texto: "Na Colômbia, dá-se a volta ao quarteirão com uma mala vazia.", certa: true, nota: "Serve para chamar um ano cheio de viagens." },
    { tipo: "vf", imagem: "📅🤔", texto: "2027 vai ter 366 dias.", certa: false, nota: "O próximo ano bissexto é 2028." },
    { tipo: "vf", imagem: "🚪🥚", texto: "Na Turquia, atiram-se ovos contra a porta de casa para dar sorte.", certa: false, nota: "O que se parte à porta são romãs." },
    { tipo: "vf", imagem: "⏰🏝️", texto: "Os Açores entram em 2027 uma hora depois de Lisboa.", certa: true, nota: "Quando lá for meia-noite, no continente já é uma da manhã." }
  ]},
  { nome: "Quase, quase", imagem: "🎯", regra: "Escreve um número. Ganha mais pontos quem ficar mais perto, por isso responde sempre.", perguntas: [
    { tipo: "numero", imagem: "⛪📏", texto: "Quantos metros tem a Sagrada Família, agora a igreja mais alta do mundo?", certa: 172.5, unidade: "metros", decimal: true, nota: "A cruz da torre mais alta ficou pronta em fevereiro de 2026." },
    { tipo: "numero", imagem: "🗳️📊", texto: "Com que percentagem ganhou António José Seguro a segunda volta das presidenciais?", certa: 66.8, unidade: "%", decimal: true, nota: "Cerca de 3,5 milhões de votos." },
    { tipo: "numero", imagem: "🔔⛩️", texto: "Quantas badaladas dão os templos japoneses na passagem de ano?", certa: 108, unidade: "badaladas", nota: "A última já toca no ano novo." },
    { tipo: "numero", imagem: "🌑⏱️", texto: "Quantos segundos durou o eclipse total em Rio de Onor?", certa: 26, unidade: "segundos", nota: "25,6 segundos, para sermos exatos." },
    { tipo: "numero", imagem: "🌍🚀", texto: "A que distância máxima da Terra chegou a Artemis II?", certa: 406771, unidade: "km", nota: "Nunca ninguém tinha ido tão longe. O recorde era da Apollo 13." }
  ]},
  { nome: "O que veio primeiro?", imagem: "🐣", regra: "Duas opções. Escolhe a mais antiga e não demores, que a rapidez conta.", perguntas: [
    { tipo: "escolha", imagem: "📱💻", texto: "Qual destas redes apareceu primeiro?", opcoes: ["YouTube", "Facebook"], certa: 1, nota: "O Facebook é de 2004 e o YouTube de 2005." },
    { tipo: "escolha", imagem: "🗽🗼", texto: "Qual destes monumentos foi inaugurado primeiro?", opcoes: ["Estátua da Liberdade", "Torre Eiffel"], certa: 0, nota: "A Estátua da Liberdade é de 1886 e a Torre Eiffel de 1889." },
    { tipo: "escolha", imagem: "👑🍞", texto: "O que apareceu primeiro?", opcoes: ["A Rainha Isabel II", "O pão de forma às fatias"], certa: 0, nota: "A rainha nasceu em 1926. O pão às fatias só se começou a vender em 1928." },
    { tipo: "escolha", imagem: "💳💶", texto: "O que chegou primeiro a Portugal?", opcoes: ["A entrada na CEE", "O Multibanco"], certa: 1, nota: "O Multibanco chegou em setembro de 1985. Entrámos na CEE a 1 de janeiro de 1986." },
    { tipo: "escolha", imagem: "🦈🌳", texto: "O que apareceu primeiro na Terra?", opcoes: ["As árvores", "Os tubarões"], certa: 1, nota: "Os tubarões já nadavam milhões de anos antes de haver árvores." },
    { tipo: "escolha", imagem: "📠📞", texto: "O que foi inventado primeiro?", opcoes: ["O fax", "O telefone"], certa: 0, nota: "O primeiro fax foi patenteado em 1843, 33 anos antes do telefone." }
  ]},
  { nome: "Duelo final", imagem: "⚔️", regra: "Só 10 segundos por pergunta e tudo vale a dobrar. Ainda dá para qualquer um ganhar!", segundos: 10, vezes: 2, perguntas: [
    { tipo: "escolha", imagem: "🐙❤️", texto: "Quantos corações tem um polvo?", opcoes: ["1", "2", "3", "8"], certa: 2, nota: "Dois para as guelras e um para o resto do corpo." },
    { tipo: "escolha", imagem: "⏰🧮", texto: "Quantos minutos tem um dia?", opcoes: ["1 240", "1 440", "1 640", "3 600"], certa: 1, nota: "São 24 horas vezes 60 minutos." },
    { tipo: "escolha", imagem: "🏞️🛶", texto: "Qual é o maior rio que nasce em Portugal?", opcoes: ["Mondego", "Vouga", "Sado", "Zêzere"], certa: 0, nota: "Nasce na Serra da Estrela. O Tejo e o Douro nascem em Espanha." },
    { tipo: "escolha", imagem: "👑🌾", texto: "Que rei ficou conhecido como o Lavrador?", opcoes: ["D. Afonso Henriques", "D. João II", "D. Pedro I", "D. Dinis"], certa: 3, nota: "Também escrevia poesia e fundou a universidade portuguesa." },
    { tipo: "escolha", imagem: "🌍🕐", texto: "Que país tem mais fusos horários?", opcoes: ["Rússia", "Estados Unidos", "França", "China"], certa: 2, nota: "São 12, por causa dos territórios espalhados pelo mundo. A Rússia tem 11." }
  ]}
];
