// Curated, stress-free challenge banks for all 5 categories + Weekly + Mystery Challenges.
// Deterministic selection ensures every member inside the same room receives the EXACT same challenges.
// Supports English ('en') and Telugu ('te') seamlessly via localizeItem().

import { localizeItem } from './i18n.js'

export const DAILY_CHALLENGE_BANK = {
  brain_boost: [
    {
      id: 'bb-riddle-map',
      categoryId: 'brain_boost',
      subtype: 'Riddle',
      title: 'The Quiet Traveler Riddle',
      prompt: 'I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?',
      interaction: 'text_guess',
      acceptedKeywords: ['map', 'atlas', 'globe', 'మ్యాప్', 'పటం', 'భూపటం'],
      hint: 'You unfold or open it when planning a family road trip!',
      answerDisplay: 'A Map',
      explanation: 'A map shows cities, mountains, and oceans without holding real houses, trees, or fish.',
      points: 15,
      te: {
        subtype: 'పొడుపుకథ',
        title: 'నిశ్శబ్ద ప్రయాణికుడు పొడుపుకథ',
        prompt: 'నాకు నగరాలు ఉంటాయి కానీ ఇళ్ళు ఉండవు. పర్వతాలు ఉంటాయి కానీ చెట్లు ఉండవు. నీరు ఉంటుంది కానీ చేపలు ఉండవు. నేను ఎవరిని?',
        hint: 'కుటుంబంతో ప్రయాణం ప్లాన్ చేసినప్పుడు మీరు దీనిని తెరిచి చూస్తారు!',
        answerDisplay: 'మ్యాప్ (భూపటం)',
        explanation: 'మ్యాప్ లో నగరాలు, పర్వతాలు మరియు సముద్రాలు కనిపిస్తాయి కానీ నిజమైన ఇళ్ళు, చెట్లు లేదా చేపలు ఉండవు.',
      },
    },
    {
      id: 'bb-picture-pattern',
      categoryId: 'brain_boost',
      subtype: 'Picture Puzzle',
      title: 'Cozy Lantern Sequence Puzzle',
      prompt: 'Look closely at the 4 pastel shapes below. Which shape completes the joyful pattern?',
      interaction: 'picture_puzzle',
      svgSequence: ['circle-pink', 'star-butter', 'heart-lavender', 'circle-pink'],
      options: ['Star (Butter)', 'Circle (Pink)', 'Heart (Lavender)', 'Moon (Mint)'],
      correctIndex: 0,
      hint: 'Notice the rhythm repeats every 3 shapes: Circle → Star → Heart → Circle → ...',
      answerDisplay: 'Star (Butter)',
      explanation: 'The 3-item cycle repeats smoothly, so after Circle comes Star!',
      points: 15,
      te: {
        subtype: 'చిత్ర పజిల్',
        title: 'ఆకారాల క్రమ పజిల్',
        prompt: 'కింద ఉన్న 4 ఆకారాలను జాగ్రత్తగా చూడండి. తదుపరి వచ్చే ఆకారం ఏది?',
        options: ['నక్షత్రం (Star)', 'వృత్తం (Circle)', 'హృదయం (Heart)', 'చంద్రుడు (Moon)'],
        hint: 'ప్రతి 3 ఆకారాలకు క్రమం మళ్ళీ మొదలవుతుంది: వృత్తం → నక్షత్రం → హృదయం → వృత్తం → ...',
        answerDisplay: 'నక్షత్రం (Star)',
        explanation: '3 ఆకారాల క్రమం పునరావృతమవుతుంది కాబట్టి వృత్తం తర్వాత నక్షత్రం వస్తుంది!',
      },
    },
    {
      id: 'bb-logic-tea',
      categoryId: 'brain_boost',
      subtype: 'Logical Puzzle',
      title: 'Evening Chai Teaser',
      prompt: 'Grandma pours 3 cups of masala chai in 3 minutes. At the same cozy pace, how many minutes does it take to pour 6 cups one after another?',
      interaction: 'mcq',
      options: ['6 minutes', '3 minutes', '9 minutes', '12 minutes'],
      correctIndex: 0,
      hint: '1 cup takes 1 minute!',
      answerDisplay: '6 minutes',
      explanation: 'At 1 cup per minute, pouring 6 cups takes 6 relaxed minutes.',
      points: 15,
      te: {
        subtype: 'లాజికల్ పజిల్',
        title: 'సాయంత్రం టీ చిక్కు ప్రశ్న',
        prompt: 'బామ్మ 3 నిమిషాల్లో 3 కప్పుల మసాలా టీ పోస్తుంది. అదే వేగంతో ఒకదాని తర్వాత ఒకటిగా 6 కప్పులు పోయడానికి ఎన్ని నిమిషాలు పడుతుంది?',
        options: ['6 నిమిషాలు', '3 నిమిషాలు', '9 నిమిషాలు', '12 నిమిషాలు'],
        hint: '1 కప్పుకు 1 నిమిషం పడుతుంది!',
        answerDisplay: '6 నిమిషాలు',
        explanation: 'నిమిషానికి 1 కప్పు చొప్పున 6 కప్పులకు 6 నిమిషాలు పడుతుంది.',
      },
    },
    {
      id: 'bb-memory-word',
      categoryId: 'brain_boost',
      subtype: 'Brain Teaser',
      title: 'Odd One Out Nature Teaser',
      prompt: 'Which word belongs least with the others: Mango, Banyan, Lotus, River?',
      interaction: 'mcq',
      options: ['River', 'Mango', 'Banyan', 'Lotus'],
      correctIndex: 0,
      hint: 'Three of them grow from seeds and roots!',
      answerDisplay: 'River',
      explanation: 'Mango, Banyan, and Lotus are all plants, while a River is flowing water.',
      points: 15,
      te: {
        subtype: 'బ్రెయిన్ టీజర్',
        title: 'భిన్నమైనది గుర్తించండి',
        prompt: 'ఈ నాలుగింటిలో భిన్నమైనది ఏది: మామిడి, మర్రి, తామర, నది?',
        options: ['నది', 'మామిడి', 'మర్రి', 'తామర'],
        hint: 'వీటిలో మూడు విత్తనాలు మరియు వేర్ల నుండి పెరిగే మొక్కలు!',
        answerDisplay: 'నది',
        explanation: 'మామిడి, మర్రి, తామర మొక్కలు కాగా నది ప్రవహించే నీరు.',
      },
    },
  ],

  knowledge_corner: [
    {
      id: 'kc-indian-gk-tiger',
      categoryId: 'knowledge_corner',
      subtype: 'Indian GK',
      title: 'National Heritage Symbol',
      prompt: 'Which magnificent monument in Gujarat is famous for its seven-story underground stepwell architecture?',
      interaction: 'mcq',
      options: ['Rani ki Vav', 'Hawa Mahal', 'Sanchi Stupa', 'Meenakshi Temple'],
      correctIndex: 0,
      hint: 'It is also featured on India’s ₹100 lavender-colored currency note!',
      answerDisplay: 'Rani ki Vav',
      explanation: 'Rani ki Vav in Patan, Gujarat is an 11th-century UNESCO World Heritage stepwell built to honor water.',
      points: 15,
      te: {
        subtype: 'భారత సాధారణ జ్ఞానం',
        title: 'జాతీయ వారసత్వ కట్టడం',
        prompt: 'గుజరాత్‌లో ఉన్న ఏ ప్రసిద్ధ కట్టడం తన ఏడు అంతస్తుల భూగర్భ మెట్ల బావి నిర్మాణానికి ప్రసిద్ధి చెందింది?',
        options: ['రాణి కీ వావ్', 'హవా మహల్', 'సాంచి స్థూపం', 'మీనాక్షి ఆలయం'],
        hint: 'ఇది మన ₹100 లావెండర్ నోటుపై కూడా ముద్రించబడి ఉంది!',
        answerDisplay: 'రాణి కీ వావ్',
        explanation: 'గుజరాత్‌లోని పటాన్‌లో ఉన్న రాణి కీ వావ్ 11వ శతాబ్దానికి చెందిన యునెస్కో ప్రపంచ వారసత్వ మెట్ల బావి.',
      },
    },
    {
      id: 'kc-science-rainbow',
      categoryId: 'knowledge_corner',
      subtype: 'Science',
      title: 'Sky Colors Curiosity',
      prompt: 'Which gas makes up roughly 78% of the air we breathe every day?',
      interaction: 'mcq',
      options: ['Nitrogen', 'Oxygen', 'Carbon Dioxide', 'Argon'],
      correctIndex: 0,
      hint: 'Oxygen is about 21%—another peaceful gas makes up most of the rest!',
      answerDisplay: 'Nitrogen',
      explanation: 'Earth’s atmosphere is about 78% nitrogen and 21% oxygen, keeping our air balanced.',
      points: 15,
      te: {
        subtype: 'విజ్ఞాన శాస్త్రం',
        title: 'మనం పీల్చే గాలి రహస్యం',
        prompt: 'మనం ప్రతిరోజూ పీల్చే గాలిలో దాదాపు 78% ఉండే వాయువు ఏది?',
        options: ['నైట్రోజన్ (నత్రజని)', 'ఆక్సిజన్ (ప్రాణవాయువు)', 'కార్బన్ డైఆక్సైడ్', 'ఆర్గాన్'],
        hint: 'ఆక్సిజన్ సుమారు 21% ఉంటుంది — మిగిలిన ఎక్కువ భాగం మరొక వాయువు!',
        answerDisplay: 'నైట్రోజన్ (నత్రజని)',
        explanation: 'భూమి వాతావరణంలో సుమారు 78% నైట్రోజన్ మరియు 21% ఆక్సిజన్ ఉంటాయి.',
      },
    },
    {
      id: 'kc-geography-rivers',
      categoryId: 'knowledge_corner',
      subtype: 'World Geography',
      title: 'Island Continent Check',
      prompt: 'Which country is both a sovereign nation and an entire continent?',
      interaction: 'mcq',
      options: ['Australia', 'New Zealand', 'Madagascar', 'Iceland'],
      correctIndex: 0,
      hint: 'Home to kangaroos, koalas, and the Great Barrier Reef!',
      answerDisplay: 'Australia',
      explanation: 'Australia is unique as both a country and the smallest continent on Earth.',
      points: 15,
      te: {
        subtype: 'ప్రపంచ భూగోళం',
        title: 'దేశం మరియు ఖండం',
        prompt: 'ఒక దేశంగా మరియు పూర్తి ఖండంగా కూడా పిలువబడేది ఏది?',
        options: ['ఆస్ట్రేలియా', 'న్యూజిలాండ్', 'మడగాస్కర్', 'ఐస్‌లాండ్'],
        hint: 'కంగారూలు, కోలాలు మరియు గ్రేట్ బారియర్ రీఫ్ అక్కడే ఉంటాయి!',
        answerDisplay: 'ఆస్ట్రేలియా',
        explanation: 'ఆస్ట్రేలియా ఒక దేశం మాత్రమే కాదు, భూమిపై అతి చిన్న ఖండం కూడా.',
      },
    },
    {
      id: 'kc-tech-www',
      categoryId: 'knowledge_corner',
      subtype: 'Technology',
      title: 'Early Web Pioneer',
      prompt: 'Who invented the World Wide Web in 1989 to help scientists share documents easily?',
      interaction: 'mcq',
      options: ['Tim Berners-Lee', 'Ada Lovelace', 'Alan Turing', 'Grace Hopper'],
      correctIndex: 0,
      hint: 'He worked at CERN in Switzerland and gave the web away freely to the world!',
      answerDisplay: 'Tim Berners-Lee',
      explanation: 'Sir Tim Berners-Lee created HTTP, HTML, and the first web browser—making open knowledge possible.',
      points: 15,
      te: {
        subtype: 'టెక్నాలజీ',
        title: 'వరల్డ్ వైడ్ వెబ్ ఆవిష్కర్త',
        prompt: 'శాస్త్రవేత్తలు పత్రాలను సులభంగా పంచుకోవడానికి 1989లో వరల్డ్ వైడ్ వెబ్ (WWW) ని ఎవరు కనుగొన్నారు?',
        options: ['టిమ్ బెర్నర్స్-లీ', 'అడా లవ్‌లేస్', 'అలన్ ట్యూరింగ్', 'గ్రేస్ హాపర్'],
        hint: 'ఆయన స్విట్జర్లాండ్‌లోని CERN లో పనిచేసి వెబ్‌ను ప్రపంచానికి ఉచితంగా అందించారు!',
        answerDisplay: 'టిమ్ బెర్నర్స్-లీ',
        explanation: 'సర్ టిమ్ బెర్నర్స్-లీ HTTP, HTML మరియు తొలి వెబ్ బ్రౌజర్‌ను సృష్టించారు.',
      },
    },
  ],

  news_explorer: [
    {
      id: 'ne-solar-villages',
      categoryId: 'news_explorer',
      subtype: 'Environment News (Demo)',
      title: 'Community Solar Microgrids Shine Bright',
      prompt:
        'Demo Digest: Rural neighborhoods are pairing rooftop solar panels with shared battery hubs to power clean evening lighting and water pumps. What is one benefit you appreciate most?',
      interaction: 'reflect',
      reflectionPrompt: 'Share a quick thought or tap Complete after reading:',
      sampleTakeaways: [
        'Clean, quiet evening power for families',
        'Lower monthly electricity bills',
        'Less reliance on diesel generators',
      ],
      explanation: 'Exploring calm, constructive news helps everyone stay informed without overwhelm.',
      points: 15,
      te: {
        subtype: 'పర్యావరణ వార్తలు (డెమో)',
        title: 'గ్రామాల్లో వెలుగులు నింపుతున్న కమ్యూనిటీ సోలార్ మైక్రోగ్రిడ్‌లు',
        prompt:
          'డెమో వార్త: గ్రామీణ ప్రాంతాల్లో కుటుంబాలు సోలార్ ప్యానెల్స్‌ను ఉమ్మడి బ్యాటరీలతో కలిపి సాయంత్రపు లైట్లు మరియు నీటి పంపులకు స్వచ్ఛమైన విద్యుత్‌ను పొందుతున్నాయి. ఇందులో మీకు నచ్చిన అంశం ఏది?',
        reflectionPrompt: 'మీ ఆలోచనను రాయండి లేదా చదివిన తర్వాత పూర్తి చేయండి:',
        sampleTakeaways: [
          'కుటుంబాలకు స్వచ్ఛమైన, నిశ్శబ్ద విద్యుత్',
          'నెలవారీ కరెంట్ బిల్లుల తగ్గింపు',
          'డీజిల్ జనరేటర్లపై ఆధారపడటం తగ్గుతుంది',
        ],
        explanation: 'సానుకూల వార్తలు చదవడం వల్ల ఒత్తిడి లేకుండా ప్రపంచ విశేషాలు తెలుసుకోవచ్చు.',
      },
    },
    {
      id: 'ne-urban-forests',
      categoryId: 'news_explorer',
      subtype: 'Environment & Civic (Demo)',
      title: 'Pocket Miyawaki Forests Cool City Blocks',
      prompt:
        'Demo Digest: Cities across India and the world are planting dense native "pocket forests" in small parks, lowering local street temperatures by up to 2–3°C and welcoming birds back.',
      interaction: 'reflect',
      reflectionPrompt: 'Which native tree or plant would you love to see nearby?',
      sampleTakeaways: [
        'Neem or Banyan for cool shade',
        'Flowering jasmine or hibiscus for butterflies',
        'Fruit trees for neighborhood birds',
      ],
      explanation: 'Even tiny green corners create big comfort for families and wildlife.',
      points: 15,
      te: {
        subtype: 'పర్యావరణ & నగర వార్తలు (డెమో)',
        title: 'నగర వీధులను చల్లబరుస్తున్న చిన్న మియావాకి అడవులు',
        prompt:
          'డెమో వార్త: భారతదేశం మరియు ప్రపంచవ్యాప్తంగా నగరాలు చిన్న పార్కుల్లో దేశీయ మొక్కలతో దట్టమైన "పాకెట్ ఫారెస్ట్‌లు" పెంచుతున్నాయి. ఇవి వీధుల్లో ఉష్ణోగ్రతను 2–3°C వరకు తగ్గిస్తున్నాయి.',
        reflectionPrompt: 'మీ ఇంటి దగ్గర ఏ దేశీయ చెట్టు లేదా మొక్క ఉండాలని మీరు కోరుకుంటారు?',
        sampleTakeaways: [
          'చల్లని నీడ కోసం వేప లేదా మర్రి చెట్టు',
          'సీతాకోకచిలుకల కోసం మల్లె లేదా మందారం',
          'పక్షుల కోసం పండ్ల చెట్లు',
        ],
        explanation: 'చిన్న పచ్చదనం కూడా కుటుంబాలకు మరియు పక్షులకు ఎంతో ఆనందాన్ని ఇస్తుంది.',
      },
    },
    {
      id: 'ne-accessible-ai',
      categoryId: 'news_explorer',
      subtype: 'Science & Tech (Demo)',
      title: 'Voice Translators Bridge Regional Languages',
      prompt:
        'Demo Digest: New open-source voice translation tools are helping grandparents and healthcare helpers converse effortlessly across 20+ regional languages.',
      interaction: 'reflect',
      reflectionPrompt: 'How could friendly translation tools help your family or friends?',
      sampleTakeaways: [
        'Easier travel across states',
        'Helping older relatives read recipes & signs',
        'Connecting across cultures',
      ],
      explanation: 'Technology shines brightest when it brings people closer together.',
      points: 15,
      te: {
        subtype: 'విజ్ఞానం & టెక్నాలజీ (డెమో)',
        title: 'ప్రాంతీయ భాషలను కలుపుతున్న వాయిస్ అనువాద సాధనాలు',
        prompt:
          'డెమో వార్త: కొత్త వాయిస్ అనువాద టూల్స్ 20కి పైగా ప్రాంతీయ భాషల్లో పెద్దవారు మరియు వైద్య సహాయకులు సులభంగా మాట్లాడుకోవడానికి సహాయపడుతున్నాయి.',
        reflectionPrompt: 'ఇలాంటి భాషా సాధనాలు మీ కుటుంబానికి ఎలా ఉపయోగపడతాయి?',
        sampleTakeaways: [
          'ఇతర రాష్ట్రాలకు సులభంగా ప్రయాణం',
          'పెద్దవారికి వంటకాలు & బోర్డులు చదవడంలో సాయం',
          'వివిధ సంస్కృతుల మధ్య అనుబంధం',
        ],
        explanation: 'మనుషులను మరింత దగ్గర చేసే టెక్నాలజీ ఎప్పుడూ అద్భుతంగా ఉంటుంది.',
      },
    },
  ],

  did_you_know: [
    {
      id: 'dyk-honey-forever',
      categoryId: 'did_you_know',
      subtype: 'Nature & History',
      title: 'Honey Never Spoils',
      prompt:
        'Archaeologists have discovered pots of 3,000-year-old honey in ancient Egyptian tombs that were still completely preserved! Its low moisture and natural acidity keep bacteria away.',
      interaction: 'acknowledge',
      actionLabel: 'Neat! I Learned Something New',
      explanation: 'Pure honey stored in a sealed jar can last for centuries.',
      points: 10,
      te: {
        subtype: 'ప్రకృతి & చరిత్ర',
        title: 'తేనె ఎప్పటికీ పాడవదు',
        prompt:
          'పురాతన ఈజిప్టు సమాధులలో 3,000 ఏళ్ల నాటి తేనె కుండలను పురావస్తు శాస్త్రవేత్తలు కనుగొన్నారు — అది ఇప్పటికీ చెడిపోకుండా ఉంది! దాని తక్కువ తేమ మరియు సహజ ఆమ్లత్వం బ్యాక్టీరియాను రానివ్వవు.',
        actionLabel: 'భలే ఉంది! కొత్త విషయం తెలుసుకున్నాను',
        explanation: 'గాలి చొరబడని సీసాలో ఉంచిన స్వచ్ఛమైన తేనె శతాబ్దాల పాటు నిల్వ ఉంటుంది.',
      },
    },
    {
      id: 'dyk-octopuses-hearts',
      categoryId: 'did_you_know',
      subtype: 'Animals',
      title: 'Octopuses Have Three Hearts',
      prompt:
        'Two hearts pump blood to an octopus’s gills, while the third circulates it through its body—and their blood is blue because it uses copper instead of iron!',
      interaction: 'acknowledge',
      actionLabel: 'Whoa, Cool Fact!',
      explanation: 'Copper-based hemocyanin helps octopuses thrive in cold, deep ocean water.',
      points: 10,
      te: {
        subtype: 'జంతువులు',
        title: 'ఆక్టోపస్‌కు మూడు గుండెలు ఉంటాయి',
        prompt:
          'ఆక్టోపస్‌లోని రెండు గుండెలు మొప్పలకు రక్తాన్ని పంపితే, మూడో గుండె శరీరమంతా రక్తాన్ని ప్రసరింపజేస్తుంది — మరియు రాగి (కాపర్) ఉండటం వల్ల వాటి రక్తం నీలం రంగులో ఉంటుంది!',
        actionLabel: 'వావ్, ఆసక్తికరమైన విషయం!',
        explanation: 'రాగి ఆధారిత హిమోసయానిన్ లోతైన చల్లని సముద్ర జలాల్లో ఆక్టోపస్ జీవించడానికి తోడ్పడుతుంది.',
      },
    },
    {
      id: 'dyk-venus-day',
      categoryId: 'did_you_know',
      subtype: 'Space',
      title: 'A Day on Venus Beats Its Year',
      prompt:
        'Venus spins so gently and slowly that one full rotation (243 Earth days) takes longer than its entire trip around the Sun (225 Earth days).',
      interaction: 'acknowledge',
      actionLabel: 'Cosmic Discovery Noted!',
      explanation: 'Venus also spins in the opposite direction to most planets, so the Sun rises in the west!',
      points: 10,
      te: {
        subtype: 'అంతరిక్షం',
        title: 'శుక్ర గ్రహంపై ఒక రోజు దాని సంవత్సరం కంటే పెద్దది',
        prompt:
          'శుక్ర గ్రహం తన చుట్టూ తాను చాలా నెమ్మదిగా తిరుగుతుంది — ఒక పూర్తి భ్రమణానికి 243 భూమి రోజులు పడితే, సూర్యుని చుట్టూ తిరగడానికి 225 రోజులే పడుతుంది.',
        actionLabel: 'అంతరిక్ష విశేషం తెలుసుకున్నాను!',
        explanation: 'శుక్రుడు వ్యతిరేక దిశలో తిరగడం వల్ల అక్కడ సూర్యుడు పడమరలో ఉదయిస్తాడు!',
      },
    },
    {
      id: 'dyk-zero-india',
      categoryId: 'did_you_know',
      subtype: 'Indian Heritage',
      title: 'The Concept of Zero as a Number',
      prompt:
        'Ancient Indian mathematician Brahmagupta wrote the first clear rules for computing with zero (shunya) in the 7th century CE, transforming mathematics worldwide.',
      interaction: 'acknowledge',
      actionLabel: 'Awesome Heritage Fact!',
      explanation: 'Without zero as a placeholder and number, modern computing and science wouldn’t exist.',
      points: 10,
      te: {
        subtype: 'భారతీయ వారసత్వం',
        title: 'సున్నా (Zero) గణిత నియమాలు',
        prompt:
          '7వ శతాబ్దంలో ప్రాచీన భారతీయ గణిత శాస్త్రవేత్త బ్రహ్మగుప్తుడు సున్నా (శూన్యం) తో లెక్కలు వేసే తొలి స్పష్టమైన నియమాలను రాసి ప్రపంచ గణితాన్ని మార్చారు.',
        actionLabel: 'అద్భుతమైన వారసత్వ విషయం!',
        explanation: 'సున్నా లేకుండా ఆధునిక కంప్యూటింగ్ మరియు సైన్స్ సాధ్యమయ్యేవి కావు.',
      },
    },
  ],

  fun_together: [
    {
      id: 'ft-childhood-snack',
      categoryId: 'fun_together',
      subtype: 'Family Bonding',
      title: 'Nostalgic Snack Memory',
      prompt:
        'Share one snack, sweet, or homemade dish from your childhood that always brings a smile to your face!',
      interaction: 'share',
      reflectionPrompt: 'Write your cozy answer for your room to see:',
      sampleTakeaways: [
        'Hot pakoras on a rainy afternoon',
        'Grandma’s mango pickle & warm paratha',
        'Roasted corn with lemon and salt',
      ],
      explanation: 'Sharing small happy memories sparks wonderful dinner-table conversations.',
      points: 15,
      te: {
        subtype: 'కుటుంబ అనుబంధం',
        title: 'చిన్ననాటి ఇష్టమైన తినుబండారం జ్ఞాపకం',
        prompt: 'మీ చిన్ననాటి జ్ఞాపకాల్లో మీ ముఖంలో చిరునవ్వు తెప్పించే ఒక ఇంట్లో చేసిన వంటకం లేదా స్నాక్ ఏది?',
        reflectionPrompt: 'మీ రూమ్ సభ్యుల కోసం మీ మధుర జ్ఞాపకాన్ని రాయండి:',
        sampleTakeaways: [
          'వర్షాకాలంలో వేడి వేడి పకోడీలు',
          'అమ్మమ్మ ఆవకాయ & వేడి అన్నం',
          'నిమ్మకాయ ఉప్పు రాసిన కాల్చిన మొక్కజొన్న కంకి',
        ],
        explanation: 'చిన్నచిన్న ఆనంద జ్ఞాపకాలను పంచుకోవడం కుటుంబ సంభాషణలను మరింత మధురంగా మారుస్తుంది.',
      },
    },
    {
      id: 'ft-guess-personality',
      categoryId: 'fun_together',
      subtype: 'Guess the Personality',
      title: 'The Space & Missile Mentor',
      prompt:
        'Guess this beloved Indian scientist & former President: Known as the "Missile Man of India", he loved teaching, playing the veena, and inspiring families with "Wings of Fire".',
      interaction: 'mcq',
      options: [
        'Dr. A.P.J. Abdul Kalam',
        'Dr. Vikram Sarabhai',
        'C.V. Raman',
        'Homi J. Bhabha',
      ],
      correctIndex: 0,
      hint: 'His birthday on October 15 is celebrated for curiosity and learning!',
      answerDisplay: 'Dr. A.P.J. Abdul Kalam',
      explanation: 'Dr. Kalam’s warmth, humility, and love of curiosity made him cherished across generations.',
      points: 15,
      te: {
        subtype: 'వ్యక్తిత్వాన్ని గుర్తించండి',
        title: 'భారత మిసైల్ మ్యాన్ & గురువు',
        prompt:
          '"మిసైల్ మ్యాన్ ఆఫ్ ఇండియా"గా ప్రసిద్ధి చెంది, వీణ వాయిస్తూ, "వింగ్స్ ఆఫ్ ఫైర్" ద్వారా అందరికీ స్ఫూర్తినిచ్చిన ప్రియమైన శాస్త్రవేత్త & మాజీ రాష్ట్రపతి ఎవరు?',
        options: [
          'డా. ఏ.పీ.జే. అబ్దుల్ కలాం',
          'డా. విక్రమ్ సారాభాయ్',
          'సీ.వీ. రామన్',
          'హోమీ జె. భాభా',
        ],
        hint: 'అక్టోబర్ 15న ఆయన జన్మదినాన్ని జ్ఞాన దినోత్సవంగా జరుపుకుంటారు!',
        answerDisplay: 'డా. ఏ.పీ.జే. అబ్దుల్ కలాం',
        explanation: 'డా. కలాం గారి వినయం మరియు జిజ్ఞాస అన్ని తరాల వారికి ఆదర్శం.',
      },
    },
    {
      id: 'ft-funny-superpower',
      categoryId: 'fun_together',
      subtype: 'Funny Question',
      title: 'The Tiny Household Superpower',
      prompt:
        'If you could have one silly, helpful everyday superpower—like instantly folding laundry or always finding lost keys—which would you pick and why?',
      interaction: 'share',
      reflectionPrompt: 'Share your playful superpower with the room:',
      sampleTakeaways: [
        'Never misplacing spectacles or keys!',
        'Instant tidy kitchen after cooking',
        'Understanding what pets are thinking',
      ],
      explanation: 'A little laughter together is one of the best daily habits.',
      points: 15,
      te: {
        subtype: 'సరదా ప్రశ్న',
        title: 'ఇంట్లో ఉపయోగపడే చిన్న సూపర్ పవర్',
        prompt:
          'మీకు బట్టలు చిటికెలో మడత పెట్టడం లేదా పోయిన తాళాలు వెంటనే కనిపెట్టడం లాంటి ఒక సరదా రోజువారీ సూపర్ పవర్ వస్తే దేనిని ఎంచుకుంటారు?',
        reflectionPrompt: 'మీ సరదా సూపర్ పవర్‌ను రూమ్‌తో పంచుకోండి:',
        sampleTakeaways: [
          'కళ్ళద్దాలు లేదా తాళాలు ఎప్పుడూ మర్చిపోకపోవడం!',
          'వంట తర్వాత వంటగది క్షణాల్లో సర్దేయడం',
          'పెంపుడు జంతువుల మాటలు అర్థం చేసుకోవడం',
        ],
        explanation: 'కుటుంబంతో కలిసి కొంచెం నవ్వుకోవడం అత్యుత్తమ రోజువారీ అలవాటు.',
      },
    },
    {
      id: 'ft-gratitude-note',
      categoryId: 'fun_together',
      subtype: 'Friendship & Appreciation',
      title: 'One Little Thank-You',
      prompt:
        'Name one small kind thing someone in your home, circle, or neighborhood did recently that made your day brighter.',
      interaction: 'share',
      reflectionPrompt: 'Write a short appreciation note:',
      sampleTakeaways: [
        'Someone made tea without being asked',
        'A warm phone call from an old friend',
        'A cheerful smile during a morning walk',
      ],
      explanation: 'Noticing small kindnesses builds warm memories effortlessly.',
      points: 15,
      te: {
        subtype: 'స్నేహం & కృతజ్ఞత',
        title: 'ఒక చిన్న ధన్యవాదం',
        prompt: 'ఇటీవల మీ ఇంట్లో, స్నేహితులలో లేదా ఇరుగుపొరుగులో ఎవరైనా చేసిన ఒక చిన్న మంచి పని మీ రోజును ఆనందంగా మార్చిందా?',
        reflectionPrompt: 'ఒక చిన్న కృతజ్ఞత సందేశం రాయండి:',
        sampleTakeaways: [
          'అడగకుండానే టీ చేసి ఇవ్వడం',
          'పాత స్నేహితుడి ఆప్యాయమైన ఫోన్ కాల్',
          'ఉదయం నడకలో చిరునవ్వుతో పలకరింపు',
        ],
        explanation: 'చిన్నచిన్న దయగల పనులను గమనించడం మధురమైన జ్ఞాపకాలను ఇస్తుంది.',
      },
    },
  ],
}

export const WEEKLY_CHALLENGE_BANK = [
  {
    id: 'wk-screen-free-chat',
    categoryId: 'fun_together',
    title: 'Weekly Cozy Circle: 20-Minute Screen-Free Tea or Walk',
    description: 'Enjoy a relaxed chat, board game, or walk with family or a friend sometime this week.',
    points: 30,
    te: {
      title: 'వారపు సరదా: స్క్రీన్ లేకుండా 20 నిమిషాల టీ లేదా నడక',
      description: 'ఈ వారం కుటుంబ సభ్యులతో లేదా స్నేహితులతో కలిసి ఫోన్ లేకుండా ప్రశాంతంగా మాట్లాడుకోండి లేదా నడవండి.',
    },
  },
  {
    id: 'wk-share-3-facts',
    categoryId: 'did_you_know',
    title: 'Weekly Curiosity: Share One Fact at the Table',
    description: 'Tell someone in your circle one surprising fact you discovered on StreakMates this week.',
    points: 25,
    te: {
      title: 'వారపు జిజ్ఞాస: భోజన సమయాన ఒక ఆసక్తికర విషయం పంచుకోండి',
      description: 'ఈ వారం మీరు StreakMates లో తెలుసుకున్న ఒక ఆశ్చర్యకరమైన విషయాన్ని మీ సర్కిల్‌లోని వారికి చెప్పండి.',
    },
  },
  {
    id: 'wk-riddle-night',
    categoryId: 'brain_boost',
    title: 'Weekly Brain Play: Family Riddle Swap',
    description: 'Complete at least 3 Brain Boost or Knowledge Corner challenges together during the week.',
    points: 30,
    te: {
      title: 'వారపు మెదడు ఆట: కుటుంబ పొడుపుకథల సాయంత్రం',
      description: 'ఈ వారంలో కనీసం 3 బ్రెయిన్ బూస్ట్ లేదా నాలెడ్జ్ కార్నర్ ఛాలెంజ్‌లను కలిసి పూర్తి చేయండి.',
    },
  },
]

export const MYSTERY_CHALLENGE_BANK = [
  {
    id: 'mys-riddle-echo',
    archetype: 'Mysterious Riddle',
    emoji: '🔮',
    title: 'The Voice Without a Mouth',
    prompt: 'I speak without a mouth and hear without ears. I have nobody, yet I come alive with wind or mountains. What am I?',
    clues: [
      'Clue 1: Shout in an empty canyon and you will hear me.',
      'Clue 2: I repeat your last words back to you!',
      'Clue 3: Starts with the letter E.',
    ],
    options: ['An Echo', 'A Cloud', 'A Flute', 'A Shadow'],
    correctIndex: 0,
    explanation: 'Sound waves bounce off cliffs and walls, creating an echo!',
    points: 20,
    teamBonus: 15,
    te: {
      archetype: 'రహస్య పొడుపుకథ',
      title: 'నోరు లేని గొంతు',
      prompt: 'నాకు నోరు లేకుండా మాట్లాడతాను, చెవులు లేకుండా వింటాను. నాకు శరీరం లేదు కానీ కొండలు లేదా లోయల్లో వినిపిస్తాను. నేను ఎవరిని?',
      clues: [
        'క్లూ 1: ఖాళీ లోయలో గట్టిగా అరిస్తే నేను వినిపిస్తాను.',
        'క్లూ 2: మీరు అన్న చివరి మాటలను నేను మళ్ళీ వినిపిస్తాను!',
        'క్లూ 3: తెలుగులో దీనిని "ప్రతిధ్వని" అంటారు (Echo).',
      ],
      options: ['ప్రతిధ్వని (Echo)', 'మేఘం', 'వేణువు', 'నీడ'],
      explanation: 'శబ్ద తరంగాలు కొండలు మరియు గోడలకు తగిలి తిరిగి రావడం వల్ల ప్రతిధ్వని ఏర్పడుతుంది!',
    },
  },
  {
    id: 'mys-animal-3clues',
    archetype: 'Guess the Animal (3 Clues)',
    emoji: '🐾',
    title: 'Mystery Creature of the Skies',
    prompt: 'Identify this remarkable animal from its 3 clues:',
    clues: [
      'Clue 1: I can rotate my head up to 270 degrees without moving my body.',
      'Clue 2: My fringed feathers let me fly almost silently at night.',
      'Clue 3: I am a classic symbol of quiet wisdom!',
    ],
    options: ['Owl', 'Eagle', 'Kingfisher', 'Peacock'],
    correctIndex: 0,
    explanation: 'Owls have specialized neck bones and soft feather edges for silent flight.',
    points: 20,
    teamBonus: 15,
    te: {
      archetype: 'జంతువును గుర్తించండి (3 క్లూలు)',
      emoji: '🐾',
      title: 'ఆకాశపు రహస్య పక్షి',
      prompt: 'కింది 3 క్లూల ఆధారంగా ఈ ప్రత్యేక పక్షిని గుర్తించండి:',
      clues: [
        'క్లూ 1: నేను నా శరీరాన్ని కదల్చకుండానే తలను 270 డిగ్రీల వరకు తిప్పగలను.',
        'క్లూ 2: నా మెత్తని రెక్కలు రాత్రిపూట నిశ్శబ్దంగా ఎగరడానికి సహాయపడతాయి.',
        'క్లూ 3: నన్ను జ్ఞానానికి ప్రతీకగా పిలుస్తారు!',
      ],
      options: ['గుడ్లగూబ (Owl)', 'గద్ద (Eagle)', 'కింగ్‌ఫిషర్', 'నెమలి (Peacock)'],
      explanation: 'గుడ్లగూబకు ప్రత్యేకమైన మెడ ఎముకలు మరియు నిశ్శబ్దంగా ఎగరగల మృదువైన రెక్కలు ఉంటాయి.',
    },
  },
  {
    id: 'mys-invention',
    archetype: 'Identify an Invention',
    emoji: '⚙️',
    title: 'The Pocket Sunlight Saver',
    prompt: 'Which everyday invention from 1800 by Alessandro Volta first stored steady electric power for portable use?',
    clues: [
      'Clue 1: Today it powers everything from TV remotes to electric cars.',
      'Clue 2: Early versions stacked zinc and copper discs with salt water.',
      'Clue 3: Its name is on every AA or AAA cell!',
    ],
    options: ['The Battery (Voltaic Pile)', 'The Lightbulb', 'The Compass', 'The Telegraph'],
    correctIndex: 0,
    explanation: 'Volta’s "voltaic pile" was the world’s first electric battery, inspiring the unit "Volt".',
    points: 20,
    teamBonus: 15,
    te: {
      archetype: 'ఆవిష్కరణను గుర్తించండి',
      title: 'విద్యుత్తును నిల్వ చేసే పరికరం',
      prompt: '1800లో అలెశాండ్రో వోల్టా కనుగొన్న ఏ రోజువారీ ఆవిష్కరణ మొదటిసారిగా స్థిరమైన విద్యుత్తును నిల్వ చేసింది?',
      clues: [
        'క్లూ 1: ఈరోజు ఇది టీవీ రిమోట్ నుండి ఎలక్ట్రిక్ కార్ల వరకు అన్నింటినీ నడుపుతోంది.',
        'క్లూ 2: తొలి రూపంలో జింక్ మరియు రాగి ప్లేట్లను ఉప్పు నీటితో అమర్చారు.',
        'క్లూ 3: ప్రతి AA లేదా AAA సెల్‌పై దీని పేరు ఉంటుంది!',
      ],
      options: ['బ్యాటరీ (వోల్టాయిక్ పైల్)', 'బల్బు', 'దిక్సూచి', 'టెలిగ్రాఫ్'],
      explanation: 'వోల్టా తయారు చేసిన "వోల్టాయిక్ పైల్" ప్రపంచంలోనే తొలి బ్యాటరీ, దీని నుండే "వోల్ట్" అనే పేరు వచ్చింది.',
    },
  },
  {
    id: 'mys-historical-person',
    archetype: 'Historical Personality',
    emoji: '📜',
    title: 'The Mathematician Who Loved Patterns',
    prompt: 'Guess this inspiring Indian genius from the clues:',
    clues: [
      'Clue 1: Born in Erode, Tamil Nadu in 1887, he filled notebooks with astonishing formulas.',
      'Clue 2: The number 1729 is named the Hardy–____ number after his taxi-cab observation.',
      'Clue 3: India celebrates National Mathematics Day on his birthday, December 22.',
    ],
    options: ['Srinivasa Ramanujan', 'Aryabhata', 'Satyendra Nath Bose', 'Jagadish Chandra Bose'],
    correctIndex: 0,
    explanation: 'Srinivasa Ramanujan spotted that 1729 is the smallest number expressible as the sum of two cubes in two different ways.',
    points: 20,
    teamBonus: 15,
    te: {
      archetype: 'చారిత్రక వ్యక్తిత్వం',
      title: 'సంఖ్యల మాంత్రికుడు',
      prompt: 'కింది క్లూల నుండి ఈ స్ఫూర్తిదాయక భారతీయ మేధావిని గుర్తించండి:',
      clues: [
        'క్లూ 1: 1887లో తమిళనాడులోని ఈరోడ్‌లో జన్మించి అద్భుతమైన గణిత సూత్రాలు రాశారు.',
        'క్లూ 2: 1729 సంఖ్యను హార్డీ–____ సంఖ్య అని ఆయన పేరుతో పిలుస్తారు.',
        'క్లూ 3: ఆయన జన్మదినం డిసెంబర్ 22న భారతదేశంలో జాతీయ గణిత దినోత్సవం జరుపుకుంటారు.',
      ],
      options: ['శ్రీనివాస రామానుజన్', 'ఆర్యభట్ట', 'సత్యేంద్ర నాథ్ బోస్', 'జగదీష్ చంద్ర బోస్'],
      explanation: '1729 అనేది రెండు ఘనాల మొత్తంగా రెండు వేర్వేరు విధాలుగా రాయగలిగే అతి చిన్న సంఖ్య అని రామానుజన్ వెంటనే చెప్పారు!',
    },
  },
  {
    id: 'mys-famous-place',
    archetype: 'Identify a Famous Place',
    emoji: '🏛️',
    title: 'The Pink-Walled City of Winds',
    prompt: 'Which historic Indian city is nicknamed the "Pink City" and houses the 953-window Hawa Mahal?',
    clues: [
      'Clue 1: It is the capital of Rajasthan.',
      'Clue 2: Terracotta pink walls were painted in 1876 as a gesture of hospitality.',
      'Clue 3: Also home to the astronomical Jantar Mantar observatory.',
    ],
    options: ['Jaipur', 'Udaipur', 'Jodhpur', 'Agra'],
    correctIndex: 0,
    explanation: 'Jaipur’s Hawa Mahal allowed cool breezes to flow through its intricate latticework windows.',
    points: 20,
    teamBonus: 15,
    te: {
      archetype: 'ప్రసిద్ధ ప్రదేశాన్ని గుర్తించండి',
      title: 'గులాబీ నగరం & గాలి కోట',
      prompt: '"పింక్ సిటీ" అని పిలువబడే మరియు 953 కిటికీలు గల హవా మహల్ ఉన్న చారిత్రక భారతీయ నగరం ఏది?',
      clues: [
        'క్లూ 1: ఇది రాజస్థాన్ రాజధాని.',
        'క్లూ 2: 1876లో అతిథ్య సూచకంగా ఈ నగర గోడలకు గులాబీ రంగు వేశారు.',
        'క్లూ 3: జంతర్ మంతర్ ఖగోళ పరిశీలనాలయం కూడా ఇక్కడే ఉంది.',
      ],
      options: ['జైపూర్', 'ఉదయ్‌పూర్', 'జోధ్‌పూర్', 'ఆగ్రా'],
      explanation: 'జైపూర్‌లోని హవా మహల్ కిటికీల ద్వారా చల్లని గాలి లోపలికి ప్రవహించేలా నిర్మించబడింది.',
    },
  },
  {
    id: 'mys-unusual-science',
    archetype: 'Unusual Science Question',
    emoji: '🧪',
    title: 'The Floating Fruit Puzzle',
    prompt: 'Drop an unpeeled orange and a peeled orange into a bowl of water. Why does the unpeeled orange float while the peeled one sinks?',
    clues: [
      'Clue 1: Think about what is trapped inside the orange peel!',
      'Clue 2: It works a bit like tiny natural water wings or a life jacket.',
      'Clue 3: Without the peel, the dense fruit sinks.',
    ],
    options: [
      'Tiny air pockets in the peel lower its overall density',
      'The peel turns water into saltwater',
      'Peeled oranges absorb extra gravity',
      'Orange juice is heavier than peel oil only when cold',
    ],
    correctIndex: 0,
    explanation: 'The porous peel holds thousands of tiny air pockets, making the whole orange less dense than water!',
    points: 20,
    teamBonus: 15,
    te: {
      archetype: 'వింతైన విజ్ఞాన ప్రశ్న',
      title: 'తేలియాడే పండు రహస్యం',
      prompt: 'తొక్క తీయని నారింజ పండు నీటిలో తేలుతుంది కానీ తొక్క తీసిన నారింజ పండు మునిగిపోతుంది. ఎందుకు?',
      clues: [
        'క్లూ 1: నారింజ తొక్క లోపల ఏముంటుందో ఆలోచించండి!',
        'క్లూ 2: ఇది చిన్న లైఫ్ జాకెట్ లాగా పనిచేస్తుంది.',
        'క్లూ 3: తొక్క లేకపోతే పండు సాంద్రత పెరిగి మునిగిపోతుంది.',
      ],
      options: [
        'తొక్కలోని చిన్న గాలి రంధ్రాలు దాని సాంద్రతను తగ్గిస్తాయి',
        'తొక్క నీటిని ఉప్పు నీరుగా మారుస్తుంది',
        'తొక్క తీసిన పండు గురుత్వాకర్షణను పెంచుతుంది',
        'చల్లగా ఉన్నప్పుడు నారింజ రసం బరువెక్కుతుంది',
      ],
      explanation: 'నారింజ తొక్కలోని వేలాది సూక్ష్మ గాలి రంధ్రాలు పండు నీటిపై తేలడానికి సహాయపడతాయి!',
    },
  },
]

function hashString(str) {
  let hash = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function getTodayKey() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getFormattedTodayLabel(lang = 'en') {
  return new Date().toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-US', {
    month: 'long',
    day: 'numeric',
  })
}

export function getRoomChallengesForDate(room, dateKey = getTodayKey(), customChallenges = [], lang = 'en') {
  const allCategoryIds = ['brain_boost', 'knowledge_corner', 'news_explorer', 'did_you_know', 'fun_together']
  const activeCategories =
    room.autoSelectCategories || !room.selectedCategories?.length
      ? allCategoryIds
      : room.selectedCategories

  const seed = hashString(`${room.id}:${dateKey}`)

  // Pick 1 challenge from each active category deterministically for this room & date
  // Ensuring every member in the same room sees the EXACT same set, rendered in their preferred language!
  const dailyChallenges = activeCategories.map((catId, idx) => {
    const bank = DAILY_CHALLENGE_BANK[catId] || DAILY_CHALLENGE_BANK.brain_boost
    const pickIdx = (seed + idx * 7) % bank.length
    const base = localizeItem(bank[pickIdx], lang)
    return {
      ...base,
      isRecommended: idx < 3,
      isCustom: false,
    }
  })

  const roomCustoms = customChallenges
    .filter((c) => c.roomId === room.id)
    .map((c) => ({
      ...localizeItem(c, lang),
      isRecommended: false,
      isCustom: true,
    }))

  const weeklyIdx = hashString(`${room.id}:weekly`) % WEEKLY_CHALLENGE_BANK.length
  const weeklyChallenge = localizeItem(WEEKLY_CHALLENGE_BANK[weeklyIdx], lang)

  return {
    dailyChallenges: [...dailyChallenges, ...roomCustoms],
    weeklyChallenge,
  }
}

export function getRoomMysteryForDate(room, dateKey = getTodayKey(), lang = 'en') {
  const seed = hashString(`mystery:${room.id}:${dateKey}`)
  const base = localizeItem(MYSTERY_CHALLENGE_BANK[seed % MYSTERY_CHALLENGE_BANK.length], lang)
  return {
    ...base,
    mysteryId: `${room.id}:${dateKey}:${base.id}`,
    dateKey,
  }
}
