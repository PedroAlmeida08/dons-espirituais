/**
 * Mapeamento dos 27 dons avaliados no Gráfico Modificado (linhas A a AA)
 * e glossário completo dos 28 dons espirituais (incluindo Martírio),
 * com redação original em português inspirada na metodologia de C. Peter Wagner.
 */

(function (App) {
  'use strict';

  const SCALE_OPTIONS = [
    {
      value: 0,
      shortLabel: 'Nada',
      code: '0',
      description: 'Não corresponde à minha experiência até o momento'
    },
    {
      value: 1,
      shortLabel: 'Pouco',
      code: '1',
      description: 'Aplica-se raramente ou apenas de modo leve'
    },
    {
      value: 2,
      shortLabel: 'Moderadamente',
      code: '2',
      description: 'Aplica-se algumas vezes ou em boa medida à minha experiência'
    },
    {
      value: 3,
      shortLabel: 'Muito',
      code: '3',
      description: 'Aplica-se com frequência à minha vivência e prática real'
    }
  ];

/**
 * 27 dons testados nas 135 afirmações (cada linha i de 1 a 27 soma [i, i+27, i+54, i+81, i+108])
 */
  const TESTED_GIFTS = [
  {
    id: 'profecia',
    row: 'A',
    index: 1,
    name: 'Profecia',
    questions: [1, 28, 55, 82, 109],
    references: 'Lc 7:26; At 15:32; 21:9-11; Rm 12:6; 1Co 12:10, 28; Ef 4:11-13',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo para receber e transmitir uma mensagem oportuna e imediata da parte do Senhor ao Seu povo, por meio de uma expressão ungida pelo Espírito Santo para edificar, exortar e consolar.',
    note: null
  },
  {
    id: 'pastoreio',
    row: 'B',
    index: 2,
    name: 'Pastoreio (Pastor)',
    questions: [2, 29, 56, 83, 110],
    references: 'Jo 10:1-18; Ef 4:11-13; 1Tm 3:1-7; 1Pe 5:1-3',
    definition:
      'Capacitação concedida por Deus a certos cristãos para assumir cuidado pessoal, contínuo e de longo prazo pelo bem-estar espiritual, amadurecimento e proteção de um grupo de fiéis.',
    note:
      'Embora o título "pastor" costume designar o líder principal de uma igreja local, nem todo líder titular possui pastoreio como dom dominante (muitos têm liderança ou ensino e complementam o cuidado do rebanho com equipes pastorais e líderes de pequenos grupos).'
  },
  {
    id: 'ensino',
    row: 'C',
    index: 3,
    name: 'Ensino',
    questions: [3, 30, 57, 84, 111],
    references: 'At 18:24-28; 20:20-21; Rm 12:7; 1Co 12:28; Ef 4:11-13',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo para explicar e comunicar verdades bíblicas relevantes à saúde espiritual e à missão da Igreja de maneira clara, didática e transformadora, promovendo aprendizado real nos ouvintes.',
    note: null
  },
  {
    id: 'sabedoria',
    row: 'D',
    index: 4,
    name: 'Sabedoria',
    questions: [4, 31, 58, 85, 112],
    references: 'At 6:3, 10; 1Co 2:1-13; 12:8; Tg 1:5-6; 2Pe 3:15-16',
    definition:
      'Capacitação concedida por Deus a certos cristãos para compreender a direção do Espírito Santo e discernir como aplicar o conhecimento espiritual de forma prática, justa e eficaz diante de dilemas ou necessidades específicas no Corpo de Cristo.',
    note:
      'Nesta metodologia, a chamada "palavra de sabedoria" recebida como revelação momentânea é compreendida como uma faceta do dom de profecia, enquanto o dom de sabedoria atua no discernimento aplicado à resolução de situações concretas.'
  },
  {
    id: 'conhecimento',
    row: 'E',
    index: 5,
    name: 'Conhecimento',
    questions: [5, 32, 59, 86, 113],
    references: 'At 5:1-11; 1Co 2:14; 12:8; 2Co 11:6; Cl 2:2-3',
    definition:
      'Capacitação concedida por Deus a certos membros da Igreja para pesquisar, reunir, aprofundar, analisar e organizar informações e conceitos bíblico-teológicos essenciais ao crescimento e à sadia edificação do Corpo de Cristo.',
    note:
      'A revelação sobrenatural instantânea sobre um fato oculto (frequentemente chamada de "palavra de conhecimento") é tratada nesta classificação dentro da esfera profética; já o dom de conhecimento relaciona-se ao estudo profundo, reflexão e clareza conceitual.'
  },
  {
    id: 'exortacao',
    row: 'F',
    index: 6,
    name: 'Exortação',
    questions: [6, 33, 60, 87, 114],
    references: 'At 14:22; Rm 12:8; 1Tm 4:13; Hb 10:25',
    definition:
      'Capacitação concedida por Deus a certos cristãos — por vezes chamada de dom de encorajamento ou aconselhamento — para transmitir palavras de ânimo, consolo, estímulo prático e orientação a irmãos abatidos ou indecisos, ajudando-os a encontrar restauração e firmeza.',
    note: null
  },
  {
    id: 'discernimento',
    row: 'G',
    index: 7,
    name: 'Discernimento de Espíritos',
    questions: [7, 34, 61, 88, 115],
    references: 'Mt 16:21-23; At 5:1-11; 16:16-18; 1Co 12:10; 1Jo 4:1-6',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo para perceber com convicção espiritual se determinadas atitudes, manifestações ou ensinos atribuídos a Deus procedem de fato da ação divina, de motivação meramente humana ou de influência maligna.',
    note: null
  },
  {
    id: 'contribuicao',
    row: 'H',
    index: 8,
    name: 'Contribuição',
    questions: [8, 35, 62, 89, 116],
    references: 'Mc 12:41-44; Rm 12:8; 2Co 8:1-7; 9:2-8',
    definition:
      'Capacitação concedida por Deus a certos cristãos para administrar recursos e ofertar bens materiais para a obra do Senhor com notável generosidade, alegria e desprendimento, muito além da fidelidade financeira básica esperada de todo discípulo.',
    note: null
  },
  {
    id: 'socorro',
    row: 'I',
    index: 9,
    name: 'Socorro',
    questions: [9, 36, 63, 90, 117],
    references: 'Mc 15:40-41; Lc 8:2-3; At 9:36; Rm 16:1-2; 1Co 12:28',
    definition:
      'Capacitação concedida por Deus a certos membros da Igreja para investir suas habilidades no auxílio pessoal à vida e ao ministério de outros irmãos, liberando-os e potencializando a eficácia dos dons espirituais que eles exercem.',
    note:
      'Diferencia-se do dom de Serviço pelo foco: quem possui Socorro costuma apoiar diretamente uma pessoa ou líder em suas demandas, enquanto quem tem Serviço dispõe-se a realizar o que for necessário em prol de uma causa, equipe ou projeto coletivo.'
  },
  {
    id: 'misericordia',
    row: 'J',
    index: 10,
    name: 'Misericórdia',
    questions: [10, 37, 64, 91, 118],
    references: 'Mt 20:29-34; 25:34-40; Mc 9:41; Lc 10:33-35; At 11:28-30; 16:33-34; Rm 12:8',
    definition:
      'Capacitação concedida por Deus a certos cristãos para sentir empatia profunda e compaixão sincera por pessoas — cristãs ou não — que atravessam sofrimentos físicos, mentais, emocionais ou sociais, transformando essa sensibilidade em gestos alegres e concretos que aliviam a dor e expressam o amor de Cristo.',
    note: null
  },
  {
    id: 'missionario',
    row: 'K',
    index: 11,
    name: 'Missionário',
    questions: [11, 38, 65, 92, 119],
    references: 'At 8:4; 13:2-3; 22:21; Rm 10:15; 1Co 9:19-23; Ef 3:6-8',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo para adaptar-se com naturalidade e colocar quaisquer outros dons espirituais que possuam a serviço do evangelho em uma segunda cultura ou junto a povos culturalmente distintos.',
    note:
      'Não deve ser confundido com o dom de Apóstolo: há apóstolos com dom missionário que atuam transculturalmente (como Paulo), e há apóstolos sem o dom missionário cujo ministério ocorre dentro de sua própria cultura (como Pedro).'
  },
  {
    id: 'evangelista',
    row: 'L',
    index: 12,
    name: 'Evangelista',
    questions: [12, 39, 66, 93, 120],
    references: 'At 8:5-6, 26-40; 14:21; 21:8; Ef 4:11-13; 2Tm 4:5',
    definition:
      'Capacitação concedida por Deus a certos cristãos para comunicar as boas-novas de salvação a pessoas que ainda não creem, de forma tão relevante e persuasiva que homens e mulheres entregam-se a Jesus como discípulos e integram-se à comunhão da Igreja.',
    note: null
  },
  {
    id: 'hospitalidade',
    row: 'M',
    index: 13,
    name: 'Hospitalidade',
    questions: [13, 40, 67, 94, 121],
    references: 'At 16:14-15; Rm 12:9-13; 16:23; Hb 13:1-2; 1Pe 4:9',
    definition:
      'Capacitação concedida por Deus a certos membros da Igreja para manter o lar aberto e oferecer acolhimento caloroso, refeição, abrigo e ambiente fraterno aos que necessitam de hospedagem ou comunhão.',
    note: null
  },
  {
    id: 'fe',
    row: 'N',
    index: 14,
    name: 'Fé',
    questions: [14, 41, 68, 95, 122],
    references: 'At 11:22-24; 27:21-25; Rm 4:18-21; 1Co 12:9; Hb 11',
    definition:
      'Capacitação concedida por Deus a certos cristãos para enxergar com convicção extraordinária e confiança inabalável a vontade e os propósitos de Deus para o avanço futuro de Sua obra, mesmo diante de obstáculos aparentemente intransponíveis.',
    note: null
  },
  {
    id: 'lideranca',
    row: 'O',
    index: 15,
    name: 'Liderança',
    questions: [15, 42, 69, 96, 123],
    references: 'Lc 9:51; At 7:10; 15:7-11; Rm 12:8; 1Tm 5:17; Hb 13:17',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo para estabelecer alvos alinhados ao propósito divino e comunicá-los de tal maneira que outras pessoas se unam voluntária e harmoniosamente para alcançá-los para a glória de Deus.',
    note: null
  },
  {
    id: 'administracao',
    row: 'P',
    index: 16,
    name: 'Administração',
    questions: [16, 43, 70, 97, 124],
    references: 'Lc 14:28-30; At 6:1-7; 27:11; 1Co 12:28; Tt 1:5',
    definition:
      'Capacitação concedida por Deus a certos cristãos para compreender com clareza os objetivos imediatos e de longo prazo de uma frente ministerial e elaborar, coordenar e executar planos eficientes para que essas metas sejam concretizadas.',
    note: null
  },
  {
    id: 'milagres',
    row: 'Q',
    index: 17,
    name: 'Operação de Milagres',
    questions: [17, 44, 71, 98, 125],
    references: 'At 9:36-42; 19:11-20; 20:7-12; Rm 15:18-19; 1Co 12:10, 28; 2Co 12:12',
    definition:
      'Capacitação concedida por Deus a certos membros da Igreja para atuarem como instrumentos humanos por meio dos quais o Senhor realiza feitos poderosos que, aos olhos das testemunhas, alteram de modo sobrenatural o curso comum da natureza.',
    note: null
  },
  {
    id: 'cura',
    row: 'R',
    index: 18,
    name: 'Cura',
    questions: [18, 45, 72, 99, 126],
    references: 'At 3:1-10; 5:12-16; 9:32-35; 28:7-10; 1Co 12:9, 28',
    definition:
      'Capacitação concedida por Deus a certos cristãos para servirem como canais humanos através dos quais apraz a Deus restaurar a saúde e curar enfermidades físicas ou emocionais por intervenção divina, além dos meios puramente naturais.',
    note: null
  },
  {
    id: 'linguas',
    row: 'S',
    index: 19,
    name: 'Línguas',
    questions: [19, 46, 73, 100, 127],
    references: 'Mc 16:17; At 2:1-13; 10:44-46; 19:1-7; 1Co 12:10, 28; 14:13-19',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo tanto para orar e adorar a Deus em um idioma nunca aprendido, quanto para transmitir à comunidade uma mensagem imediata da parte do Senhor em língua desconhecida pelo falante (acompanhada de interpretação).',
    note: null
  },
  {
    id: 'interpretacao-linguas',
    row: 'T',
    index: 20,
    name: 'Interpretação de Línguas',
    questions: [20, 47, 74, 101, 128],
    references: '1Co 12:10, 30; 14:13-14, 26-28',
    definition:
      'Capacitação concedida por Deus a certos cristãos para tornar compreensível, no idioma comum da congregação, a mensagem proferida publicamente por alguém que falou em línguas, promovendo a edificação coletiva.',
    note: null
  },
  {
    id: 'pobreza-voluntaria',
    row: 'U',
    index: 21,
    name: 'Pobreza Voluntária',
    questions: [21, 48, 75, 102, 129],
    references: 'At 2:44-45; 4:34-37; 1Co 13:1-3; 2Co 6:10; 8:9',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo para abrir mão espontaneamente do conforto material e do luxo, adotando um padrão de vida simples equivalente ao das camadas mais pobres de determinada sociedade a fim de servir a Deus com maior identificação e eficácia.',
    note: null
  },
  {
    id: 'celibato',
    row: 'V',
    index: 22,
    name: 'Celibato',
    questions: [22, 49, 76, 103, 130],
    references: 'Mt 19:10-12; 1Co 7:7-8',
    definition:
      'Capacitação concedida por Deus a certos cristãos para permanecerem solteiros com plena satisfação, paz interior e domínio próprio, sem sofrer angústia indevida com tentações sexuais, dedicando-se com liberdade ao Reino.',
    note: null
  },
  {
    id: 'intercessao',
    row: 'W',
    index: 23,
    name: 'Intercessão',
    questions: [23, 50, 77, 104, 131],
    references: 'Lc 22:41-44; At 12:12; Cl 1:9-12; 4:12-13; 1Tm 2:1-2; Tg 5:14-16',
    definition:
      'Capacitação concedida por Deus a certos membros da Igreja para perseverar em oração constante por longos períodos e testemunhar respostas frequentes, claras e específicas às suas súplicas em proporção muito superior à média comum entre os cristãos.',
    note: null
  },
  {
    id: 'libertacao',
    row: 'X',
    index: 24,
    name: 'Libertação',
    questions: [24, 51, 78, 105, 132],
    references: 'Mt 12:22-32; Lc 10:12-20; At 8:5-8; 16:16-18',
    definition:
      'Capacitação concedida por Deus a certos cristãos para exercer autoridade espiritual em nome de Jesus e expulsar demônios e espíritos malignos, libertando pessoas oprimidas.',
    note:
      'Prefere-se o termo bíblico "libertação" em vez de "exorcismo", pois este último foi amplamente distorcido por práticas esotéricas e ocultistas alheias ao evangelho.'
  },
  {
    id: 'servico',
    row: 'Y',
    index: 25,
    name: 'Serviço',
    questions: [25, 52, 79, 106, 133],
    references: 'At 6:1-7; Rm 12:7; Gl 6:2, 10; 2Tm 1:16-18; Tt 3:14',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo — também chamada de voluntariado prático — para enxergar necessidades operacionais em aberto nas tarefas da obra de Deus e mobilizar recursos e esforço prático para supri-las até que o objetivo seja cumprido.',
    note:
      'Pode ser confundido com o dom de Socorro: no Serviço, o foco recai sobre a realização prática de tarefas para uma causa ou projeto coletivo; no Socorro, o foco é assistir diretamente uma pessoa em seu ministério.'
  },
  {
    id: 'apostolo',
    row: 'Z',
    index: 26,
    name: 'Apóstolo',
    questions: [26, 53, 80, 107, 134],
    references: 'Lc 6:12-13; 1Co 12:28; Ef 2:20; 4:11-13',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo para assumir e exercer autoridade espiritual reconhecida visando lançar fundamentos e ordenar o governo saudável de uma esfera ministerial confiada por Deus, ouvindo o Espírito Santo para promover saúde, maturidade e expansão da Igreja.',
    note:
      'O conceito de "Igreja" abrange tanto os fiéis reunidos regularmente nas congregações locais quanto o povo de Deus espalhado em missão nos ambientes profissionais e sociais.'
  },
  {
    id: 'lideranca-adoracao',
    row: 'AA',
    index: 27,
    name: 'Liderança de Adoração',
    questions: [27, 54, 81, 108, 135],
    references: '1Sm 16:23; 1Cr 9:33; 2Cr 5:12-14; Sl 34:3',
    definition:
      'Capacitação concedida por Deus a certos cristãos para discernir com sensibilidade o mover de Deus em uma reunião pública de culto, conduzir a comunidade a uma experiência profunda de comunhão com o Senhor e cooperar com o Espírito Santo nas mudanças de ênfase e direção ao longo da celebração.',
    note: null
  }
];

/**
 * 28º dom catalogado no Glossário (não pontuado nas 135 questões)
 */
  const UNTESTED_GLOSSARY_GIFTS = [
  {
    id: 'martirio',
    row: null,
    index: null,
    name: 'Martírio',
    questions: [],
    references: 'At 22:20; 1Co 13:3; Ap 2:13; 17:6',
    definition:
      'Capacitação concedida por Deus a certos membros do Corpo de Cristo para suportar perseguição severa e sofrimento por amor à fé — inclusive até a morte — mantendo uma atitude serena, alegre e vitoriosa que glorifica o nome de Deus.',
    note:
      'Este dom integra a lista de 28 dons do dicionário, mas foi deliberadamente omitido das 135 afirmações do questionário porque não há como avaliá-lo com precisão por meio de experiências prévias em um teste de autoavaliação.'
  }
];

/**
 * Glossário completo dos 28 dons em ordem alfabética (em português) para consulta
 */
  const ALL_GLOSSARY_GIFTS = [...TESTED_GIFTS, ...UNTESTED_GLOSSARY_GIFTS].sort((a, b) =>
    a.name.localeCompare(b.name, 'pt-BR')
  );

  App.SCALE_OPTIONS = SCALE_OPTIONS;
  App.TESTED_GIFTS = TESTED_GIFTS;
  App.UNTESTED_GLOSSARY_GIFTS = UNTESTED_GLOSSARY_GIFTS;
  App.ALL_GLOSSARY_GIFTS = ALL_GLOSSARY_GIFTS;
})(window.GiftsApp = window.GiftsApp || {});
