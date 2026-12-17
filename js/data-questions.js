/**
 * 135 afirmações do Passo 1 e roteiro reflexivo do Passo 3 (Tópicos 1 a 6),
 * com redação própria em português fiel à estrutura de 27 dons (ciclos de 27 questões)
 * inspirada na metodologia de C. Peter Wagner.
 */

(function (App) {
  'use strict';

  const QUESTIONS = [
  // Ciclo 1 (1 a 27 — Linhas A a AA)
  {
    id: 1,
    row: 'A',
    text: 'Tenho o desejo de transmitir mensagens diretas que recebo de Deus para edificar, exortar ou consolar outras pessoas.'
  },
  {
    id: 2,
    row: 'B',
    text: 'Tenho sentido alegria em cuidar espiritualmente de um mesmo grupo de pessoas ao longo do tempo, participando de perto de suas vitórias e dificuldades.'
  },
  {
    id: 3,
    row: 'C',
    text: 'Outras pessoas já comentaram que consegui ajudá-las a compreender verdades bíblicas de maneira clara e significativa.'
  },
  {
    id: 4,
    row: 'D',
    text: 'Tenho conseguido aplicar verdades espirituais com eficácia em momentos decisivos ou críticos da minha própria vida.'
  },
  {
    id: 5,
    row: 'E',
    text: 'Irmãos já me disseram que os ajudei a identificar e compreender fatos e ensinamentos fundamentais das Escrituras.'
  },
  {
    id: 6,
    row: 'F',
    text: 'Já fortaleci e encorajei com palavras pessoas que estavam indecisas, aflitas ou desanimadas.'
  },
  {
    id: 7,
    row: 'G',
    text: 'Pessoas da minha igreja já notaram que percebo falsidade ou fingimento espiritual antes que isso fique evidente para os demais.'
  },
  {
    id: 8,
    row: 'H',
    text: 'Procuro administrar bem meus recursos financeiros justamente para poder contribuir com generosidade para a obra do Senhor.'
  },
  {
    id: 9,
    row: 'I',
    text: 'Já auxiliei líderes cristãos em tarefas de apoio para aliviá-los e permitir que focassem em suas responsabilidades essenciais.'
  },
  {
    id: 10,
    row: 'J',
    text: 'Sinto disposição sincera para atuar junto a pessoas que enfrentam limitações físicas ou sofrimentos mentais a fim de aliviar sua dor.'
  },
  {
    id: 11,
    row: 'K',
    text: 'Sinto-me à vontade ao me relacionar com pessoas de outras culturas, e elas costumam me acolher bem.'
  },
  {
    id: 12,
    row: 'L',
    text: 'Já conduzi outras pessoas a uma decisão pessoal de salvação pela fé em Cristo.'
  },
  {
    id: 13,
    row: 'M',
    text: 'Minha casa está sempre aberta para acolher pessoas que precisam de um lugar para ficar.'
  },
  {
    id: 14,
    row: 'N',
    text: 'Quando estou em um grupo, as pessoas frequentemente olham para mim em busca de visão de futuro e direção confiante.'
  },
  {
    id: 15,
    row: 'O',
    text: 'Quando exponho uma ideia ou direção, as pessoas costumam ouvir com atenção e concordar.'
  },
  {
    id: 16,
    row: 'P',
    text: 'Quando um grupo do qual participo carece de organização, gosto de entrar em ação para estruturar o que está faltando.'
  },
  {
    id: 17,
    row: 'Q',
    text: 'Outras pessoas conseguem apontar ocasiões concretas em que minhas orações resultaram em milagres visíveis.'
  },
  {
    id: 18,
    row: 'R',
    text: 'Em nome do Senhor, já fui usado(a) como instrumento para a cura imediata de enfermidades.'
  },
  {
    id: 19,
    row: 'S',
    text: 'Já falei em línguas espirituais.'
  },
  {
    id: 20,
    row: 'T',
    text: 'Às vezes, quando alguém fala em línguas, parece-me compreender interiormente o que Deus está comunicando por meio daquela pessoa.'
  },
  {
    id: 21,
    row: 'U',
    text: 'Eu poderia viver com mais conforto material, mas escolho abrir mão disso para me identificar com os mais pobres.'
  },
  {
    id: 22,
    row: 'V',
    text: 'Sou solteiro(a) e desfruto dessa condição com satisfação.'
  },
  {
    id: 23,
    row: 'W',
    text: 'Dedico diariamente ao menos uma hora à oração.'
  },
  {
    id: 24,
    row: 'X',
    text: 'Já dei ordens diretamente a espíritos malignos em nome do Senhor, e eles obedeceram.'
  },
  {
    id: 25,
    row: 'Y',
    text: 'Gosto de ser chamado(a) para realizar tarefas práticas e serviços variados na igreja.'
  },
  {
    id: 26,
    row: 'Z',
    text: 'Diversos pastores ou líderes ministeriais já expressaram desejo de servir e prestar contas sob minha cobertura e supervisão espiritual.'
  },
  {
    id: 27,
    row: 'AA',
    text: 'Tenho uma sede profunda e constante de experimentar a presença de Deus.'
  },

  // Ciclo 2 (28 a 54 — Linhas A a AA)
  {
    id: 28,
    row: 'A',
    text: 'Por ação de Deus, já fui usado(a) para revelar a outros acontecimentos específicos que viriam a ocorrer e que de fato se cumpriram.'
  },
  {
    id: 29,
    row: 'B',
    text: 'Tenho tido satisfação em assumir a responsabilidade pelo cuidado e bem-estar espiritual de um grupo específico de cristãos.'
  },
  {
    id: 30,
    row: 'C',
    text: 'Sinto que consigo explicar de modo atual e relevante o ensino do Novo Testamento sobre a saúde e o ministério do Corpo de Cristo.'
  },
  {
    id: 31,
    row: 'D',
    text: 'Consigo chegar de modo intuitivo a boas soluções para problemas relativamente complexos.'
  },
  {
    id: 32,
    row: 'E',
    text: 'Já alcancei compreensões sobre verdades espirituais que, segundo outras pessoas, as ajudaram a se aproximar mais de Deus.'
  },
  {
    id: 33,
    row: 'F',
    text: 'Consigo motivar pessoas com eficácia para que entrem em ação e realizem o que lhes cabe fazer.'
  },
  {
    id: 34,
    row: 'G',
    text: 'De tempos em tempos, consigo perceber com nitidez o Espírito de Deus repousando e agindo sobre determinadas pessoas.'
  },
  {
    id: 35,
    row: 'H',
    text: 'Meus registros pessoais mostram que contribuo com bem mais do que dez por cento da minha renda para a obra do Senhor.'
  },
  {
    id: 36,
    row: 'I',
    text: 'Outras pessoas já me disseram que meu auxílio as ajudou a se tornarem mais eficazes em seus próprios ministérios.'
  },
  {
    id: 37,
    row: 'J',
    text: 'Já me ofereci espontaneamente para assistir e cuidar de pessoas que enfrentavam necessidades físicas ou materiais.'
  },
  {
    id: 38,
    row: 'K',
    text: 'Sinto que conseguiria aprender bem outro idioma a fim de ministrar a pessoas de uma cultura diferente.'
  },
  {
    id: 39,
    row: 'L',
    text: 'Tenho compartilhado com alegria como Cristo me atraiu para Si, de uma forma que faz sentido para quem ainda não crê.'
  },
  {
    id: 40,
    row: 'M',
    text: 'Gosto de assumir a coordenação e a acolhida em refeições comunitárias, jantares ou encontros sociais da igreja.'
  },
  {
    id: 41,
    row: 'N',
    text: 'Já cri em Deus diante de causas humanamente impossíveis e vi a resposta acontecer de maneira concreta.'
  },
  {
    id: 42,
    row: 'O',
    text: 'Outros cristãos já seguiram minha condução porque confiaram na minha liderança.'
  },
  {
    id: 43,
    row: 'P',
    text: 'Gosto de cuidar dos detalhes de organizar ideias, pessoas, recursos e tempo para tornar o ministério mais eficaz.'
  },
  {
    id: 44,
    row: 'Q',
    text: 'Deus já me usou pessoalmente para realizar sinais e prodígios sobrenaturais.'
  },
  {
    id: 45,
    row: 'R',
    text: 'Tenho alegria em orar por pessoas enfermas porque trago de antemão a convicção de que muitas delas serão curadas.'
  },
  {
    id: 46,
    row: 'S',
    text: 'Já comuniquei uma mensagem imediata de Deus ao Seu povo falando em um idioma que nunca aprendi.'
  },
  {
    id: 47,
    row: 'T',
    text: 'Já interpretei manifestações públicas de línguas, resultando em edificação, exortação ou consolo para o Corpo de Cristo.'
  },
  {
    id: 48,
    row: 'U',
    text: 'Levar um estilo de vida simples e despojado é, para mim, um desafio empolgante.'
  },
  {
    id: 49,
    row: 'V',
    text: 'Outras pessoas já notaram que lido com o fato de não ser casado(a) com muito mais serenidade e desapego do que a maioria.'
  },
  {
    id: 50,
    row: 'W',
    text: 'Quando recebo um pedido urgente de oração, intercedo por aquela necessidade durante vários dias seguidos, no mínimo.'
  },
  {
    id: 51,
    row: 'X',
    text: 'Já ouvi de fato um espírito maligno manifestar-se falando em voz alta.'
  },
  {
    id: 52,
    row: 'Y',
    text: 'Mesmo sem julgar que possuo muitas habilidades especiais, ofereço-me voluntariamente para fazer o que precisa ser feito na igreja.'
  },
  {
    id: 53,
    row: 'Z',
    text: 'Sou reconhecido(a) como um(a) líder de outros líderes.'
  },
  {
    id: 54,
    row: 'AA',
    text: 'Percebo intuitivamente o que deve acontecer a seguir durante um momento de culto e adoração.'
  },

  // Ciclo 3 (55 a 81 — Linhas A a AA)
  {
    id: 55,
    row: 'A',
    text: 'Pessoas já me disseram que transmiti mensagens oportunas e urgentes que certamente vieram diretamente do Senhor.'
  },
  {
    id: 56,
    row: 'B',
    text: 'Sinto-me confiante e sem receio ao oferecer orientação e acompanhamento espiritual a um grupo de cristãos.'
  },
  {
    id: 57,
    row: 'C',
    text: 'Consigo dedicar bastante tempo ao estudo de novas verdades bíblicas com o propósito de comunicá-las a outros.'
  },
  {
    id: 58,
    row: 'D',
    text: 'Quando outras pessoas enfrentam um problema, com frequência consigo conduzi-las à melhor solução bíblica.'
  },
  {
    id: 59,
    row: 'E',
    text: 'Por meio de estudo ou experiência, tenho discernido estratégias ou caminhos importantes que Deus costuma usar para expandir o Seu Reino.'
  },
  {
    id: 60,
    row: 'F',
    text: 'Pessoas em aflição ou sofrimento vêm conversar comigo porque sabem que vou ouvi-las e compreendê-las.'
  },
  {
    id: 61,
    row: 'G',
    text: 'Consigo identificar com elevado grau de certeza quando uma pessoa está sendo afligida por um espírito maligno.'
  },
  {
    id: 62,
    row: 'H',
    text: 'Quando sou sensibilizado(a) por um apelo para ofertar à obra de Deus, geralmente consigo encontrar os recursos necessários para ajudar.'
  },
  {
    id: 63,
    row: 'I',
    text: 'Tenho gostado de realizar tarefas rotineiras que proporcionaram maior eficácia ao ministério de outras pessoas.'
  },
  {
    id: 64,
    row: 'J',
    text: 'Gosto de fazer visitas em hospitais ou lares de idosos e sinto que exerço bem esse tipo de ministério.'
  },
  {
    id: 65,
    row: 'K',
    text: 'Pessoas de outra origem étnica ou cultura têm demonstrado afinidade comigo, e nos relacionamos muito bem.'
  },
  {
    id: 66,
    row: 'L',
    text: 'Pessoas que não são cristãs já comentaram que se sentem confortáveis perto de mim e que exerço influência positiva para que desenvolvam fé em Cristo.'
  },
  {
    id: 67,
    row: 'M',
    text: 'Quando pessoas visitam nossa casa, costumam expressar que se sentem verdadeiramente em casa conosco.'
  },
  {
    id: 68,
    row: 'N',
    text: 'Outras pessoas já comentaram que tive fé para concretizar algo que a elas parecia impossível.'
  },
  {
    id: 69,
    row: 'O',
    text: 'Quando estabeleço metas e objetivos, outras pessoas costumam aceitá-los e abraçá-los prontamente.'
  },
  {
    id: 70,
    row: 'P',
    text: 'Tenho conseguido elaborar planos eficazes e bem organizados para alcançar os objetivos de um grupo.'
  },
  {
    id: 71,
    row: 'Q',
    text: 'Com regularidade, Deus parece realizar coisas humanamente impossíveis através da minha vida.'
  },
  {
    id: 72,
    row: 'R',
    text: 'Pessoas já relataram que Deus as curou de um problema emocional quando ministrei a elas e orei por suas vidas.'
  },
  {
    id: 73,
    row: 'S',
    text: 'Consigo falar com Deus em um idioma que jamais aprendi.'
  },
  {
    id: 74,
    row: 'T',
    text: 'Já orei pedindo a Deus que me conceda a interpretação caso alguém comece a falar em línguas.'
  },
  {
    id: 75,
    row: 'U',
    text: 'Embora eu não seja pobre, consigo identificar-me com calor humano e empatia com as pessoas pobres.'
  },
  {
    id: 76,
    row: 'V',
    text: 'Fico feliz por dispor de mais tempo para servir ao Senhor pelo fato de ser solteiro(a).'
  },
  {
    id: 77,
    row: 'W',
    text: 'Dia após dia, a oração intercessória é uma das minhas formas preferidas de investir o tempo.'
  },
  {
    id: 78,
    row: 'X',
    text: 'Outras pessoas recorrem a mim quando suspeitam que alguém esteja sob opressão ou possessão demoníaca.'
  },
  {
    id: 79,
    row: 'Y',
    text: 'Outros irmãos já mencionaram que pareço gostar de tarefas rotineiras e que as executo muito bem.'
  },
  {
    id: 80,
    row: 'Z',
    text: 'Líderes cristãos demonstram alegria em trabalhar sob minha liderança e respeitam minha autoridade quando assumimos uma missão comum.'
  },
  {
    id: 81,
    row: 'AA',
    text: 'Durante o período de adoração, muitas vezes consigo perceber se há uma força espiritual tentando impedir nossa comunhão com Deus.'
  },

  // Ciclo 4 (82 a 108 — Linhas A a AA)
  {
    id: 82,
    row: 'A',
    text: 'Às vezes tenho uma forte convicção interior sobre o que Deus deseja dizer às pessoas em resposta a situações específicas.'
  },
  {
    id: 83,
    row: 'B',
    text: 'Já ajudei irmãos na fé conduzindo-os a passagens relevantes da Bíblia e orando junto com eles.'
  },
  {
    id: 84,
    row: 'C',
    text: 'Sinto que consigo comunicar verdades importantes a outras pessoas e ver, como fruto, mudanças de conhecimento, atitudes, valores ou conduta.'
  },
  {
    id: 85,
    row: 'D',
    text: 'Algumas pessoas apontam que tenho conseguido perceber e aplicar verdades bíblicas às necessidades específicas de outros cristãos.'
  },
  {
    id: 86,
    row: 'E',
    text: 'Dedico bastante tempo à leitura e ao estudo com o objetivo de aprender e aprofundar novas verdades bíblicas.'
  },
  {
    id: 87,
    row: 'F',
    text: 'Tenho o desejo de aconselhar de forma eficaz aqueles que estão passando por necessidades ou aflições.'
  },
  {
    id: 88,
    row: 'G',
    text: 'Consigo reconhecer se o ensino ou as atitudes de uma pessoa procedem de Deus, de ação maligna ou de motivação puramente humana.'
  },
  {
    id: 89,
    row: 'H',
    text: 'Tenho tanta confiança de que Deus suprirá minhas necessidades financeiras que não hesito em ofertar à Sua obra de modo sacrificial e constante.'
  },
  {
    id: 90,
    row: 'I',
    text: 'Quando realizo trabalhos nos bastidores e outras pessoas são ajudadas por isso, sinto profunda alegria.'
  },
  {
    id: 91,
    row: 'J',
    text: 'As pessoas costumam me chamar quando é preciso ajudar e amparar quem está em situação menos favorecida.'
  },
  {
    id: 92,
    row: 'K',
    text: 'Eu estaria disposto(a) a deixar um ambiente confortável se isso me permitisse compartilhar Cristo com povos menos favorecidos.'
  },
  {
    id: 93,
    row: 'L',
    text: 'Sinto certa frustração quando percebo que outros cristãos não parecem compartilhar sua fé com não crentes tanto quanto eu.'
  },
  {
    id: 94,
    row: 'M',
    text: 'Outras pessoas já comentaram comigo que sou alguém muito acolhedor(a) e hospitaleiro(a).'
  },
  {
    id: 95,
    row: 'N',
    text: 'Já houve ocasiões em que tive plena certeza de conhecer a vontade específica de Deus para o crescimento futuro de Sua obra, mesmo quando outros não estavam tão seguros.'
  },
  {
    id: 96,
    row: 'O',
    text: 'Quando faço parte de um grupo, os demais costumam abrir espaço e esperar que eu assuma a liderança.'
  },
  {
    id: 97,
    row: 'P',
    text: 'Consigo dar orientações claras a outras pessoas para realizarem determinada tarefa sem precisar usar de persuasão ou insistência.'
  },
  {
    id: 98,
    row: 'Q',
    text: 'Pessoas já me disseram que fui instrumento de Deus para trazer transformação sobrenatural em vidas ou circunstâncias.'
  },
  {
    id: 99,
    row: 'R',
    text: 'Já orei por outras pessoas e, com frequência, ocorreu cura física imediata.'
  },
  {
    id: 100,
    row: 'S',
    text: 'Quando profiro uma mensagem pública em línguas, tenho a expectativa de que ela seja interpretada.'
  },
  {
    id: 101,
    row: 'T',
    text: 'Já interpretei línguas de uma maneira que pareceu abençoar e edificar os presentes.'
  },
  {
    id: 102,
    row: 'U',
    text: 'Outras pessoas costumam dizer que faço sacrifícios materiais excessivos a fim de cumprir o chamado de Deus.'
  },
  {
    id: 103,
    row: 'V',
    text: 'Sou solteiro(a) e tenho pouca dificuldade em exercer domínio próprio sobre meus desejos sexuais.'
  },
  {
    id: 104,
    row: 'W',
    text: 'Outras pessoas já me relataram que minhas orações em favor delas foram respondidas de formas concretas.'
  },
  {
    id: 105,
    row: 'X',
    text: 'Pessoas já foram libertas instantaneamente de opressão demoníaca quando orei por elas.'
  },
  {
    id: 106,
    row: 'Y',
    text: 'Prefiro estar ativo(a) fazendo algo prático a ficar apenas sentado(a) conversando, lendo ou ouvindo alguém falar.'
  },
  {
    id: 107,
    row: 'Z',
    text: 'Recebo regularmente compreensão revelada por Deus sobre aquilo que o Espírito Santo está dizendo à Igreja na atualidade.'
  },
  {
    id: 108,
    row: 'AA',
    text: 'Outras pessoas já me disseram que minha adoração as ajuda a entrar na presença de Deus.'
  },

  // Ciclo 5 (109 a 135 — Linhas A a AA)
  {
    id: 109,
    row: 'A',
    text: 'Com frequência sinto saber exatamente o que Deus deseja realizar no ministério em um momento específico.'
  },
  {
    id: 110,
    row: 'B',
    text: 'Pessoas em necessidade já me disseram que as ajudei a serem restauradas ao convívio da comunidade cristã.'
  },
  {
    id: 111,
    row: 'C',
    text: 'Estudar a Bíblia e compartilhar com outros as compreensões que aprendo é algo muito gratificante para mim.'
  },
  {
    id: 112,
    row: 'D',
    text: 'Já senti uma presença especial de Deus e uma firme confiança interior quando decisões importantes precisavam ser tomadas.'
  },
  {
    id: 113,
    row: 'E',
    text: 'Tenho facilidade para descobrir por mim mesmo(a) novas verdades relevantes por meio da leitura ou da observação direta de situações.'
  },
  {
    id: 114,
    row: 'F',
    text: 'Já ajudei outras pessoas a encontrarem uma resposta bíblica para sua aflição ou sofrimento.'
  },
  {
    id: 115,
    row: 'G',
    text: 'Consigo discernir se uma pessoa que está falando em línguas manifesta algo espiritual e autêntico.'
  },
  {
    id: 116,
    row: 'H',
    text: 'Tenho estado disposto(a) a manter um padrão de vida mais simples para beneficiar financeiramente a obra de Deus.'
  },
  {
    id: 117,
    row: 'I',
    text: 'Quando sirvo ao Senhor, sinceramente não me importo se outra pessoa levar o crédito pelo que realizei.'
  },
  {
    id: 118,
    row: 'J',
    text: 'Com frequência sinto alegria em passar tempo com uma pessoa solitária, restrita ao lar ou privada de liberdade.'
  },
  {
    id: 119,
    row: 'K',
    text: 'Mais do que a maioria, tenho tido um forte desejo de ver povos de outros países alcançados para o Senhor.'
  },
  {
    id: 120,
    row: 'L',
    text: 'Sinto-me atraído(a) a aproximar-me de pessoas que ainda não creem principalmente pelo desejo de ganhá-las para Cristo.'
  },
  {
    id: 121,
    row: 'M',
    text: 'Tenho desejado colocar minha casa à disposição daqueles que estão a serviço do Senhor sempre que necessário.'
  },
  {
    id: 122,
    row: 'N',
    text: 'Outras pessoas já me disseram que sou alguém de visão incomum, e concordo com essa percepção.'
  },
  {
    id: 123,
    row: 'O',
    text: 'Quando estou responsável pela condução de algo, as atividades parecem fluir com naturalidade e harmonia.'
  },
  {
    id: 124,
    row: 'P',
    text: 'Tenho gostado de assumir a responsabilidade pelo bom resultado de uma tarefa específica na igreja ou no ambiente de trabalho.'
  },
  {
    id: 125,
    row: 'Q',
    text: 'Em nome do Senhor, já pude ajudar em oração para que pessoas cegas recebessem a visão.'
  },
  {
    id: 126,
    row: 'R',
    text: 'Quando oro por enfermos, eu ou a pessoa que recebe a oração costumamos sentir sensações como calor ou formigamento.'
  },
  {
    id: 127,
    row: 'S',
    text: 'Quando falo em línguas diante de um grupo, creio que isso coopera para a edificação do Corpo do Senhor.'
  },
  {
    id: 128,
    row: 'T',
    text: 'Já interpretei línguas de tal modo que a mensagem pareceu vir diretamente da parte de Deus.'
  },
  {
    id: 129,
    row: 'U',
    text: 'Pessoas pobres me aceitam com facilidade porque escolho viver em um padrão próximo ao delas.'
  },
  {
    id: 130,
    row: 'V',
    text: 'Identifico-me prontamente com o desejo do apóstolo Paulo de que outros pudessem permanecer solteiros como ele.'
  },
  {
    id: 131,
    row: 'W',
    text: 'Quando oro, Deus fala frequentemente comigo e reconheço a Sua voz.'
  },
  {
    id: 132,
    row: 'X',
    text: 'Com regularidade expulso demônios em nome de Jesus.'
  },
  {
    id: 133,
    row: 'Y',
    text: 'Respondo com alegria quando me pedem para realizar uma tarefa, mesmo que pareça simples ou humilde.'
  },
  {
    id: 134,
    row: 'Z',
    text: 'Quando convoco líderes cristãos a se reunirem em prol de determinado propósito, um número expressivo deles atende.'
  },
  {
    id: 135,
    row: 'AA',
    text: 'Sinto um desejo intenso de conduzir outras pessoas a uma experiência viva de encontro e adoração a Deus.'
  }
];

/**
 * Roteiro do Passo 3: Análise de Dons e Ministérios (Tópicos 1 a 6)
 */
  const STEP3_PROMPTS = {
  topic1: {
    number: 1,
    title: 'Conjunto Preliminar de Dons (Preenchimento Automático)',
    description:
      'Com base na soma do Gráfico Modificado (Passo 2), abaixo estão listados automaticamente seus três dons de maior pontuação na seção "Dominantes" e os três seguintes na seção "Secundários". Em caso de empate na pontuação de corte, linhas extras são adicionadas automaticamente para contemplar todos os dons empatados, oferecendo um retrato inicial para oração e experimentação.'
  },
  topic2: {
    number: 2,
    title: 'Ministérios Atuais no Corpo de Cristo',
    prompt:
      'Em quais ministérios ou frentes de serviço você está atuando hoje (de maneira formal ou informal) no Corpo de Cristo?',
    placeholder:
      'Ex.: liderança ou apoio em pequeno grupo, ensino infantil, recepção, louvor, ação social, aconselhamento informal, intercessão...'
  },
  topic3: {
    number: 3,
    title: 'Alinhamento entre Ministérios Atuais e Dons Recebidos',
    prompt:
      'Existe algum desses ministérios atuais para o qual você percebe não ter recebido o dom correspondente? Em caso afirmativo, reflita: Deus pode estar convidando você a considerar ajustes ou transições.',
    placeholder:
      'Anote suas percepções sobre atividades que talvez estejam desalinhadas com seus dons e possíveis ajustes...'
  },
  topic4: {
    number: 4,
    title: 'Condição Vocacional',
    prompt:
      'Qual é a sua condição vocacional atual: atuação leiga ou ministério ordenado / clérigo(a)?',
    options: [
      { value: 'Leigo(a)', label: 'Leigo(a) — atuação ministerial na igreja e na sociedade/profissão' },
      { value: 'Clérigo(a) / Ministério Ordenado', label: 'Clérigo(a) / Ministério Ordenado ou vocação pastoral em tempo integral' },
      { value: 'Em discernimento vocacional', label: 'Em processo de discernimento ou transição vocacional' }
    ],
    notesPlaceholder: 'Observações adicionais sobre sua vocação atual (opcional)...'
  },
  topic5: {
    number: 5,
    title: 'Papéis e Modelos de Ministério Apropriados',
    prompt:
      'À luz do seu conjunto de dons e da sua condição vocacional, quais modelos ou funções ministeriais parecem mais adequados para você? Para quais papéis específicos no Corpo de Cristo — incluindo seu ambiente profissional e cotidiano — Deus possivelmente o(a) capacitou?',
    placeholder:
      'Descreva frentes na igreja local, projetos missionários/sociais e formas de servir no seu ambiente de trabalho...'
  },
  topic6: {
    number: 6,
    title: 'Confirmação Comunitária no Corpo de Cristo',
    prompt:
      'Converse sobre suas descobertas com outros cristãos maduros que conhecem você bem (família, líderes, pastores e amigos próximos) para avaliar suas conclusões. Registre os comentários deles abaixo (ou deixe em branco para anotar à mão no PDF impresso após conversar com eles).',
      placeholder:
        'Anote aqui percepções, confirmações e conselhos recebidos de irmãos que caminham com você...'
    }
  };

  App.QUESTIONS = QUESTIONS;
  App.STEP3_PROMPTS = STEP3_PROMPTS;
})(window.GiftsApp = window.GiftsApp || {});
