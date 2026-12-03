export type TopicId = 'greetings' | 'numbers' | 'family' | 'food' | 'daily-verbs';
export type Difficulty = 'hard' | 'ok' | 'easy';
export type LearningLanguage = 'en' | 'fr' | 'pt';
export type LanguageName = 'Português' | 'English' | 'Français';

type LanguageContent = {
  name: LanguageName;
  topics: Array<{
    id: TopicId;
    title: string;
    keywords: string[];
    intro: string;
    examples: string[];
    quiz: QuizQuestion[];
  }>;
};

export type QuizQuestion = { prompt: string; options: string[]; answerIndex: number; hint: string };

export const TOPIC_TITLES: Record<TopicId, string> = {
  greetings: 'Saudações e apresentações',
  numbers: 'Números e contar',
  family: 'Família e pessoas',
  food: 'Comidas e bebidas',
  'daily-verbs': 'Verbos do dia a dia',
};

const CONTENT: Record<LanguageName, LanguageContent> = {
  English: {
    name: 'English',
    topics: [
      {
        id: 'greetings', title: 'Saudações e apresentações', keywords: ['sauda', 'apresenta', 'cumprimenta', 'hello', 'oi', 'bom dia', 'tudo bem', 'nome'],
        intro: 'Em inglês, as saudações mudam conforme a hora do dia. "Good morning" é de manhã, "good afternoon" à tarde e "good evening" à noite. Para se apresentar, use "My name is..." ou "I am...".',
        examples: ['Good morning! How are you?', 'My name is Maria.', 'Nice to meet you!', 'Where are you from?'],
        quiz: [
          { prompt: 'Como você diria "Bom dia" em inglês?', options: ['Good night', 'Good morning', 'Good afternoon'], answerIndex: 1, hint: 'Morning = manhã.' },
          { prompt: 'Complete: "___ name is João."', options: ['My', 'Me', 'I'], answerIndex: 0, hint: 'Possessivo: meu nome.' },
          { prompt: 'O que "Nice to meet you" quer dizer?', options: ['Boa viagem', 'Prazer em conhecê-lo', 'Até logo'], answerIndex: 1, hint: 'Frase de apresentação.' },
          { prompt: 'Como perguntar "De onde você é?"', options: ['Where are you from?', 'How are you?', 'What is this?'], answerIndex: 0, hint: 'From = de (origem).' },
        ],
      },
      {
        id: 'numbers', title: 'Números e contar', keywords: ['número', 'numeros', 'contar', 'contagem', 'um dois três', 'horas', 'idade'],
        intro: 'De 1 a 10: one, two, three, four, five, six, seven, eight, nine, ten. Depois do 13 os números terminam em "-teen" (thirteen, fourteen...) e as dezenas em "-ty" (twenty, thirty...).',
        examples: ['I have two brothers.', 'She is fifteen years old.', 'Seven plus three is ten.'],
        quiz: [
          { prompt: 'Como se escreve o número 7 em inglês?', options: ['sowen', 'seven', 'seventeen'], answerIndex: 1, hint: 'Começa com "se".' },
          { prompt: 'Qual é o 15?', options: ['fifty', 'fiveteen', 'fifteen'], answerIndex: 2, hint: 'Cuidado com a escrita, não é "five".' },
          { prompt: '"Twenty" é qual número?', options: ['12', '20', '2'], answerIndex: 1, hint: 'Termina em -ty = dezena.' },
          { prompt: '"I have three cats" significa...', options: ['Eu tenho três gatos', 'Eu sou três gatos', 'Ele tem três gatos'], answerIndex: 0, hint: 'Have = ter.' },
        ],
      },
      {
        id: 'family', title: 'Família e pessoas', keywords: ['família', 'familia', 'pai', 'mãe', 'mae', 'irmão', 'irmao', 'parentes', 'filho'],
        intro: 'Family words: mother (mãe), father (pai), brother (irmão), sister (irmã), son (filho), daughter (filha). Para o plural, só acrescente -s: brothers, sisters.',
        examples: ['This is my mother.', 'I have one sister and two brothers.', 'My family is big.'],
        quiz: [
          { prompt: '"Father" significa...', options: ['Mãe', 'Pai', 'Irmão'], answerIndex: 1, hint: 'Pense em "papai".' },
          { prompt: 'Como dizer "minha irmã"?', options: ['my sister', 'my mother', 'my brother'], answerIndex: 0, hint: 'Irmã = sister.' },
          { prompt: '"Siblings" quer dizer...', options: ['Avós', 'Irmãos (no geral)', 'Filhos'], answerIndex: 1, hint: 'É a palavra geral para irmãos.' },
          { prompt: 'Complete: "My ___ is my father\'s mother." (avó)', options: ['grandmother', 'grandfather', 'aunt'], answerIndex: 0, hint: 'Grand + mãe.' },
        ],
      },
      {
        id: 'food', title: 'Comidas e bebidas', keywords: ['comida', 'comer', 'bebida', 'beber', 'restaurante', 'água', 'agua', 'café', 'cafe', 'fome'],
        intro: 'Para pedir em inglês: "I would like..." (eu gostaria de...) é a forma educada. "Water" é água, "bread" é pão, "coffee" é café.',
        examples: ['I would like a coffee, please.', 'Can I have some water?', 'The bread is delicious.'],
        quiz: [
          { prompt: 'Como pedir educadamente "um café, por favor"?', options: ['Give me coffee', 'I would like a coffee, please', 'Coffee now'], answerIndex: 1, hint: 'Would like = gostaria de.' },
          { prompt: '"Water" significa...', options: ['Vinho', 'Suco', 'Água'], answerIndex: 2, hint: 'Bebida básica.' },
          { prompt: '"Bread" é...', options: ['Pão', 'Bolo', 'Queijo'], answerIndex: 0, hint: 'Item da padaria.' },
          { prompt: 'Onde você usa "please"?', options: ['Para agradecer', 'Para pedir com educação', 'Para despedir'], answerIndex: 1, hint: 'Acompanha pedidos.' },
        ],
      },
      {
        id: 'daily-verbs', title: 'Verbos do dia a dia', keywords: ['verbo', 'verbos', 'rotina', 'presente', 'conjugação', 'conjugacao', 'trabalhar', 'estudar'],
        intro: 'Verbos essenciais: to eat (comer), to drink (beber), to work (trabalhar), to study (estudar), to sleep (dormir). Na 3ª pessoa (he/she/it), o verbo ganha -s: he eats, she works.',
        examples: ['I work every day.', 'She studies at night.', 'We eat together.'],
        quiz: [
          { prompt: 'Complete: "She ___ coffee every morning." (beber)', options: ['drink', 'drinks', 'drinking'], answerIndex: 1, hint: 'He/she/it ganha -s.' },
          { prompt: '"To sleep" significa...', options: ['Trabalhar', 'Dormir', 'Correr'], answerIndex: 1, hint: 'Acontece à noite.' },
          { prompt: '"I study English" significa...', options: ['Eu ensino inglês', 'Eu estudo inglês', 'Eu falo inglês'], answerIndex: 1, hint: 'Study = estudar.' },
          { prompt: 'Qual está correto?', options: ['He work here', 'He works here', 'He working here'], answerIndex: 1, hint: '3ª pessoa do singular.' },
        ],
      },
    ],
  },
  Français: {
    name: 'Français',
    topics: [
      {
        id: 'greetings', title: 'Saudações e apresentações', keywords: ['sauda', 'apresenta', 'cumprimenta', 'bonjour', 'oi', 'bom dia', 'tudo bem', 'nome'],
        intro: 'Em francês: "Bonjour" (bom dia/olá), "Bonsoir" (boa noite ao chegar), "Au revoir" (tchau). Para se apresentar: "Je m\'appelle..." ou "Je suis...".',
        examples: ['Bonjour! Comment ça va ?', 'Je m\'appelle Maria.', 'Enchanté!', 'D\'où venez-vous ?'],
        quiz: [
          { prompt: 'Como se diz "Bom dia" em francês?', options: ['Bonsoir', 'Bonjour', 'Bonne nuit'], answerIndex: 1, hint: 'Bon + jour.' },
          { prompt: 'Complete: "Je ___ Maria."', options: ['m\'appelle', 'appelle', 'm\'appel'], answerIndex: 0, hint: 'Verbo pronominal: je m\'appelle.' },
          { prompt: '"Enchanté" quer dizer...', options: ['Até logo', 'Prazer em conhecê-lo', 'Boa sorte'], answerIndex: 1, hint: 'Frase de apresentação.' },
          { prompt: 'Como dizer "Até logo"?', options: ['À bientôt', 'Bonjour', 'Merci'], answerIndex: 0, hint: 'Bientôt = em breve.' },
        ],
      },
      {
        id: 'numbers', title: 'Números e contar', keywords: ['número', 'numeros', 'contar', 'contagem', 'um dois três', 'horas', 'idade'],
        intro: 'De 1 a 10: un, deux, trois, quatre, cinq, six, sept, huit, neuf, dix. Cuidado: 70 = soixante-dix (60+10), 80 = quatre-vingts (4×20), 90 = quatre-vingt-dix (4×20+10).',
        examples: ['J\'ai deux frères.', 'Elle a quinze ans.', 'Deux plus trois font cinq.'],
        quiz: [
          { prompt: 'Qual é o número 5 em francês?', options: ['cinq', 'six', 'sept'], answerIndex: 0, hint: 'Começa com "c".' },
          { prompt: '"Quinze" é qual número?', options: ['5', '15', '50'], answerIndex: 1, hint: 'Parece "quince" em espanhol.' },
          { prompt: '80 em francês é...', options: ['quatre-vingts', 'huitante', 'octante'], answerIndex: 0, hint: '4×20.' },
          { prompt: '"J\'ai deux frères" significa...', options: ['Eu tenho dois irmãos', 'Eu sou dois irmãos', 'Ele tem dois irmãos'], answerIndex: 0, hint: 'J\'ai = eu tenho.' },
        ],
      },
      {
        id: 'family', title: 'Família e pessoas', keywords: ['família', 'familia', 'pai', 'mãe', 'mae', 'irmão', 'irmao', 'parentes', 'filho'],
        intro: 'Famille: mère (mãe), père (pai), frère (irmão), sœur (irmã), fils (filho), fille (filha). Os artigos mudam: le/la/les.',
        examples: ['Voici ma mère.', 'J\'ai un frère et une sœur.', 'Ma famille est grande.'],
        quiz: [
          { prompt: '"Père" significa...', options: ['Mãe', 'Pai', 'Irmão'], answerIndex: 1, hint: 'Parece "pére". ' },
          { prompt: '"Sœur" significa...', options: ['Irmã', 'Irmão', 'Prima'], answerIndex: 0, hint: 'Começa com "s".' },
          { prompt: '"Fils" significa...', options: ['Filha', 'Filho', 'Pai'], answerIndex: 1, hint: 'Cuidado, parece "filha" mas não é!' },
          { prompt: 'Complete: "___ famille" (minha família)', options: ['ma', 'mon', 'mes'], answerIndex: 0, hint: 'Famille é feminina.' },
        ],
      },
      {
        id: 'food', title: 'Comidas e bebidas', keywords: ['comida', 'comer', 'bebida', 'beber', 'restaurante', 'água', 'agua', 'café', 'cafe', 'fome'],
        intro: 'Para pedir: "Je voudrais..." (eu gostaria de...). Água = eau, pão = pain, café = café.',
        examples: ['Je voudrais un café, s\'il vous plaît.', 'Je mange du pain.', 'Une bouteille d\'eau, s\'il vous plaît.'],
        quiz: [
          { prompt: 'Como pedir educadamente "um café"?', options: ['Donne-moi un café', 'Je voudrais un café, s\'il vous plaît', 'Café maintenant'], answerIndex: 1, hint: 'Je voudrais = eu gostaria.' },
          { prompt: '"Eau" significa...', options: ['Vinho', 'Suco', 'Água'], answerIndex: 2, hint: 'Uma palavra curta.' },
          { prompt: '"Pain" é...', options: ['Pão', 'Dor', 'Bolo'], answerIndex: 0, hint: 'Aqui significa pão, não dor!' },
          { prompt: '"S\'il vous plaît" quer dizer...', options: ['Obrigado(a)', 'Por favor', 'Desculpe'], answerIndex: 1, hint: 'Acompanha pedidos.' },
        ],
      },
      {
        id: 'daily-verbs', title: 'Verbos do dia a dia', keywords: ['verbo', 'verbos', 'rotina', 'presente', 'conjugação', 'conjugacao', 'trabalhar', 'estudar'],
        intro: 'Verbos essenciais: manger (comer), boire (beber), travailler (trabalhar), étudier (estudar), dormir (dormir). Ex.: je mange, tu manges, il/elle mange.',
        examples: ['Je travaille tous les jours.', 'Elle étudie le soir.', 'Nous mangeons ensemble.'],
        quiz: [
          { prompt: '"Manger" significa...', options: ['Beber', 'Comer', 'Dormir'], answerIndex: 1, hint: 'Verb de comida.' },
          { prompt: 'Complete: "Je ___ français." (estudar)', options: ['étudie', 'étudier', 'étudies'], answerIndex: 0, hint: 'Je + verbo sem -er.' },
          { prompt: '"Travailler" significa...', options: ['Trabalhar', 'Viajar', 'Brincar'], answerIndex: 0, hint: 'Parece "trabalhar".' },
          { prompt: 'Complete: "Nous ___ ensemble." (comer)', options: ['mangeons', 'mangez', 'mangent'], answerIndex: 0, hint: 'Nous = -ons.' },
        ],
      },
    ],
  },
  Português: {
    name: 'Português',
    topics: [
      {
        id: 'greetings', title: 'Saudações e apresentações', keywords: ['sauda', 'apresenta', 'cumprimenta', 'oi', 'bom dia', 'tudo bem', 'nome'],
        intro: 'Em português, "Bom dia" é usado até o meio-dia, "Boa tarde" à tarde e "Boa noite" à noite (chegada e despedida). Para se apresentar: "Meu nome é..." ou "Eu sou...".',
        examples: ['Bom dia! Como você está?', 'Meu nome é Maria.', 'Prazer em conhecê-lo!', 'De onde você é?'],
        quiz: [
          { prompt: 'Qual saudação usar às 21h?', options: ['Bom dia', 'Boa tarde', 'Boa noite'], answerIndex: 2, hint: 'Depois das 18h.' },
          { prompt: 'Complete: "___ nome é João."', options: ['Meu', 'Mim', 'Eu'], answerIndex: 0, hint: 'Pronome possessivo.' },
          { prompt: '"Prazer em conhecê-lo" se usa quando...', options: ['Você se despede', 'Você conhece alguém', 'Você agradece'], answerIndex: 1, hint: 'Primeiro encontro.' },
          { prompt: 'Como perguntar a origem de alguém?', options: ['De onde você é?', 'Onde você trabalha?', 'Quando você chegou?'], answerIndex: 0, hint: 'Pergunta sobre origem.' },
        ],
      },
      {
        id: 'numbers', title: 'Números e contar', keywords: ['número', 'numeros', 'contar', 'contagem', 'um dois três', 'horas', 'idade'],
        intro: 'De 1 a 10: um, dois, três, quatro, cinco, seis, sete, oito, nove, dez. Os números de 11 a 19 têm formas especiais: onze, doze, treze, catorze, quinze...',
        examples: ['Eu tenho dois irmãos.', 'Ela tem quinze anos.', 'Dois mais três são cinco.'],
        quiz: [
          { prompt: 'Como se escreve 8 por extenso?', options: ['oito', 'seis', 'doze'], answerIndex: 0, hint: 'Começa com "o".' },
          { prompt: 'Qual é o 14?', options: ['quatroze', 'catorze', 'quatorze'], answerIndex: 1, hint: 'Começa com "ca".' },
          { prompt: '"Onze" é qual número?', options: ['11', '12', '10'], answerIndex: 0, hint: 'Vem depois de dez.' },
          { prompt: '"Eu tenho dois irmãos" usa o número...', options: ['dois', 'duas', 'doze'], answerIndex: 0, hint: 'Irmãos = masculino plural.' },
        ],
      },
      {
        id: 'family', title: 'Família e pessoas', keywords: ['família', 'familia', 'pai', 'mãe', 'mae', 'irmão', 'irmao', 'parentes', 'filho'],
        intro: 'Família: mãe, pai, irmão, irmã, filho, filha, avó, avô. Para "os pais" no sentido de pai + mãe, use "os pais".',
        examples: ['Esta é minha mãe.', 'Eu tenho uma irmã e dois irmãos.', 'Minha família é grande.'],
        quiz: [
          { prompt: '"Avó" é...', options: ['Mãe do seu pai ou da sua mãe', 'Irmã da sua mãe', 'Filha dos seus pais'], answerIndex: 0, hint: 'Geração dos seus pais.' },
          { prompt: 'Complete: "___ irmã mora aqui." (minha)', options: ['Minha', 'Meu', 'Minhas'], answerIndex: 0, hint: 'Irmã = feminino singular.' },
          { prompt: '"Tio" é...', options: ['Irmão do seu pai ou da sua mãe', 'Pai do seu primo', 'Filho do seu avô'], answerIndex: 0, hint: 'Irmão dos pais.' },
          { prompt: 'Qual está no plural correto?', options: ['As mães', 'Os mães', 'A mães'], answerIndex: 0, hint: 'Artigo feminino plural.' },
        ],
      },
      {
        id: 'food', title: 'Comidas e bebidas', keywords: ['comida', 'comer', 'bebida', 'beber', 'restaurante', 'água', 'agua', 'café', 'cafe', 'fome'],
        intro: 'Para pedir em português: "Eu queria..." ou "Poderia me dar...?" são formas educadas. Água, pão, café e leite são palavras do dia a dia.',
        examples: ['Eu queria um café, por favor.', 'Poderia me dar um copo de água?', 'O pão está quentinho.'],
        quiz: [
          { prompt: 'Como pedir educadamente "um café"?', options: ['Dá logo um café', 'Eu queria um café, por favor', 'Café, agora'], answerIndex: 1, hint: 'Comece com "Eu queria".' },
          { prompt: '"Leite" é...', options: ['Bebida do café da manhã', 'Nome de pessoa', 'Tipo de pão'], answerIndex: 0, hint: 'Vem da vaca.' },
          { prompt: 'Onde cabe "por favor"?', options: ['Em um pedido', 'Em uma despedida', 'Em um agradecimento'], answerIndex: 0, hint: 'Acompanha pedidos.' },
          { prompt: '"Estou com fome" significa...', options: ['Quero comer', 'Quero dormir', 'Quero beber'], answerIndex: 0, hint: 'Fome = vontade de comer.' },
        ],
      },
      {
        id: 'daily-verbs', title: 'Verbos do dia a dia', keywords: ['verbo', 'verbos', 'rotina', 'presente', 'conjugação', 'conjugacao', 'trabalhar', 'estudar'],
        intro: 'Verbos essenciais: comer, beber, trabalhar, estudar, dormir. No presente: eu como, você come, nós comemos. Para rotina: "Eu trabalho todos os dias."',
        examples: ['Eu trabalho todos os dias.', 'Ela estuda à noite.', 'Nós comemos juntos.'],
        quiz: [
          { prompt: 'Complete: "Ela ___ café toda manhã." (beber)', options: ['bebe', 'beber', 'bebendo'], answerIndex: 0, hint: 'Ela + verbo terminado em -e.' },
          { prompt: '"Dormir" é...', options: ['Trabalhar', 'Descansar à noite', 'Correr'], answerIndex: 1, hint: 'Acontece à noite.' },
          { prompt: '"Nós estudamos" significa que...', options: ['Uma pessoa estuda', 'Um grupo estuda', 'Ninguém estuda'], answerIndex: 1, hint: 'Nós = mais de uma pessoa.' },
          { prompt: 'Qual está correto?', options: ['Eu trabalha', 'Eu trabalho', 'Eu trabalhando'], answerIndex: 1, hint: 'Eu + -o no presente.' },
        ],
      },
    ],
  },
};

export function getTopics(language: LanguageName): LanguageContent['topics'] {
  return CONTENT[language]?.topics ?? [];
}

export function detectTopic(message: string, language: LanguageName): TopicId | null {
  const clean = message.toLowerCase();
  const topics = getTopics(language);
  let best: { id: TopicId; score: number } | null = null;
  for (const topic of topics) {
    let score = 0;
    for (const keyword of topic.keywords) {
      if (clean.includes(keyword)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { id: topic.id, score };
  }
  return best?.id ?? null;
}

export function getTopicIntro(topicId: TopicId, language: LanguageName): string {
  const topic = getTopics(language).find((candidate) => candidate.id === topicId);
  return topic?.intro ?? '';
}

export function getTopicExamples(topicId: TopicId, language: LanguageName): string[] {
  const topic = getTopics(language).find((candidate) => candidate.id === topicId);
  return topic?.examples ?? [];
}

export function getTopicQuiz(topicId: TopicId, language: LanguageName): QuizQuestion[] {
  const found = getTopics(language).find((candidate) => candidate.id === topicId);
  return found?.quiz ?? [];
}

export function getTopicTitle(topicId: TopicId, language: LanguageName): string {
  const found = getTopics(language).find((candidate) => candidate.id === topicId);
  return found?.title ?? TOPIC_TITLES[topicId];
}
