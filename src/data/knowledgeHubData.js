// Clearly-labelled Demo Knowledge Hub datasets + Quiz banks across all required categories.
// Supports English ('en') and Telugu ('te') via localizeItem().

import { localizeItem } from './i18n.js'
import {
  EXTRA_FACTS_POOL,
  DAILY_RIDDLES_POOL,
  EXTRA_QUIZ_POOL,
  EXTRA_NEWS_POOL,
  EXTRA_HISTORY_POOL,
} from './dailyPoolsData.js'

export function hashDateKey(dateKey = '') {
  let hash = 2166136261
  const str = String(dateKey)
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function rotatePoolByDate(pool = [], dateKey = '', offset = 0) {
  if (!Array.isArray(pool) || pool.length === 0) return []
  const startIdx = (hashDateKey(dateKey) + Math.max(0, Number(offset) || 0)) % pool.length
  return [...pool.slice(startIdx), ...pool.slice(0, startIdx)]
}

export const NEWS_CATEGORIES = [
  'All',
  'National',
  'International',
  'Science and Technology',
  'Artificial Intelligence',
  'Environment',
  'Sports',
  'Economy',
  'Education',
]

export const DEMO_NEWS_ARTICLES = [
  {
    id: 'news-nat-1',
    category: 'National',
    headline: 'Neighborhood Public Libraries Add Evening Family Storytelling Hours',
    summary:
      'Municipal reading centers across several Indian cities are opening cozy evening reading corners with grandparents, parents, and local volunteers sharing regional folk tales.',
    whyItMatters:
      'Intergenerational storytelling keeps local languages alive and creates calm, screen-free community spaces.',
    date: 'December 11, 2026',
    source: 'Demo Civic Chronicle',
    readUrl: '#demo-article',
    isDemo: true,
    te: {
      headline: 'సాయంత్రం కుటుంబ కథా సమయాలను ప్రారంభించిన ప్రజా గ్రంథాలయాలు',
      summary:
        'భారతదేశంలోని పలు నగరాల్లో మున్సిపల్ గ్రంథాలయాలు తాతయ్యలు, తల్లిదండ్రులు మరియు వాలంటీర్లు స్థానిక జానపద కథలు చెప్పేలా సాయంత్రపు కథా వేదికలను తెరుస్తున్నాయి.',
      whyItMatters:
        'తరాల మధ్య కథా పఠనం ప్రాంతీయ భాషలను సజీవంగా ఉంచుతుంది మరియు స్క్రీన్ లేని ప్రశాంత సమయాన్ని ఇస్తుంది.',
      date: 'డిసెంబర్ 11, 2026',
      source: 'డెమో సివిక్ క్రానికల్',
    },
  },
  {
    id: 'news-int-1',
    category: 'International',
    headline: 'Coastal Cities Test Floating Mangrove Parks to Protect Shorelines',
    summary:
      'Port communities in Southeast Asia and Europe are installing modular floating mangrove islands that shelter young fish and soften ocean waves naturally.',
    whyItMatters:
      'Nature-based coastal buffers protect homes during storms while restoring marine biodiversity.',
    date: 'December 11, 2026',
    source: 'Demo Global Observer',
    readUrl: '#demo-article',
    isDemo: true,
    te: {
      headline: 'తీర ప్రాంతాలను రక్షించేందుకు తేలియాడే మడ అడవుల పార్కులు',
      summary:
        'ఆగ్నేయాసియా మరియు యూరప్‌లోని తీర నగరాలు సముద్ర అలల తీవ్రతను తగ్గించడానికి మరియు చిన్న చేపలకు ఆశ్రయం ఇవ్వడానికి తేలియాడే మడ అడవుల ద్వీపాలను ఏర్పాటు చేస్తున్నాయి.',
      whyItMatters:
        'ప్రకృతి ఆధారిత తీర రక్షణ తుఫానుల సమయంలో ఇళ్ళను కాపాడుతుంది మరియు సముద్ర జీవవైవిధ్యాన్ని పెంచుతుంది.',
      date: 'డిసెంబర్ 11, 2026',
      source: 'డెమో గ్లోబల్ అబ్జర్వర్',
    },
  },
  {
    id: 'news-sci-1',
    category: 'Science and Technology',
    headline: 'Community Solar Microgrids Bring Clean Evening Power to Rural Villages',
    summary:
      'Small neighborhood solar grids paired with shared battery hubs are helping families power lights, fans, and clean water pumps reliably.',
    whyItMatters:
      'Shared local clean energy reduces power cuts and lowers monthly household energy costs.',
    date: 'December 11, 2026',
    source: 'Demo Science & Civic Digest',
    readUrl: '#demo-article',
    isDemo: true,
    te: {
      headline: 'గ్రామాలకు స్వచ్ఛమైన సాయంత్రపు విద్యుత్‌ను అందిస్తున్న కమ్యూనిటీ సోలార్ మైక్రోగ్రిడ్‌లు',
      summary:
        'షేర్డ్ బ్యాటరీ హబ్‌లతో కూడిన చిన్న పొరుగు సోలార్ గ్రిడ్‌లు కుటుంబాలకు లైట్లు, ఫ్యాన్లు మరియు మంచినీటి పంపులకు నిరంతర విద్యుత్ అందిస్తున్నాయి.',
      whyItMatters:
        'స్థానిక స్వచ్ఛ విద్యుత్ పవర్ కట్‌లను తగ్గిస్తుంది మరియు నెలవారీ ఖర్చులను ఆదా చేస్తుంది.',
      date: 'డిసెంబర్ 11, 2026',
      source: 'డెమో సైన్స్ & సివిక్ డైజెస్ట్',
    },
  },
  {
    id: 'news-ai-1',
    category: 'Artificial Intelligence',
    headline: 'Open Voice Translators Bridge 20+ Regional Languages for Everyday Help',
    summary:
      'Lightweight speech-to-speech AI models running directly on smartphones are helping travelers and seniors converse smoothly across regional languages without needing fast internet.',
    whyItMatters:
      'Accessible language tools make healthcare, banking, and travel friendlier for older adults and families.',
    date: 'December 11, 2026',
    source: 'Demo Tech Today',
    readUrl: '#demo-article',
    isDemo: true,
    te: {
      headline: '20కి పైగా ప్రాంతీయ భాషలను కలుపుతున్న వాయిస్ AI అనువాదకులు',
      summary:
        'స్మార్ట్‌ఫోన్‌లలోనే నేరుగా పనిచేసే తేలికపాటి AI వాయిస్ అనువాద మోడళ్లు ప్రయాణికులు మరియు పెద్దవారు వేగవంతమైన ఇంటర్నెట్ లేకుండానే ఇతర భాషల్లో మాట్లాడేలా సహాయపడుతున్నాయి.',
      whyItMatters:
        'సులభమైన భాషా సాధనాలు వైద్యం, బ్యాంకింగ్ మరియు ప్రయాణాలను పెద్దవారికి మరింత సులభతరం చేస్తాయి.',
      date: 'డిసెంబర్ 11, 2026',
      source: 'డెమో టెక్ టుడే',
    },
  },
  {
    id: 'news-env-1',
    category: 'Environment',
    headline: 'Dense Native "Pocket Forests" Cool Busy City Neighborhoods by 2–3°C',
    summary:
      'Residents and civic groups are transforming unused urban corners into dense groves of native neem, peepal, and flowering shrubs using Miyawaki planting methods.',
    whyItMatters:
      'Even tiny green pockets attract butterflies and birds while keeping neighborhood walks cooler.',
    date: 'December 11, 2026',
    source: 'Demo Earth Watch',
    readUrl: '#demo-article',
    isDemo: true,
    te: {
      headline: 'నగర ప్రాంతాలను 2–3°C వరకు చల్లబరుస్తున్న దేశీయ "పాకెట్ ఫారెస్ట్‌లు"',
      summary:
        'పౌరులు మరియు స్వచ్ఛంద సంస్థలు మియావాకి పద్ధతిలో ఖాళీ స్థలాల్లో వేప, రావి మరియు పూల మొక్కలతో చిన్న అడవులను పెంచుతున్నారు.',
      whyItMatters:
        'చిన్న పచ్చని వనాలు కూడా సీతాకోకచిలుకలు, పక్షులను ఆకర్షిస్తూ నడక దారులను చల్లగా ఉంచుతాయి.',
      date: 'డిసెంబర్ 11, 2026',
      source: 'డెమో ఎర్త్ వాచ్',
    },
  },
  {
    id: 'news-spt-1',
    category: 'Sports',
    headline: 'Weekend Community Walking & Badminton Clubs See Record Family Participation',
    summary:
      'Neighborhood parks report growing Sunday morning turnouts of parents, friends, and retirees joining relaxed walking circles and friendly doubles matches.',
    whyItMatters:
      'Light social movement makes fitness feel like a joyful gathering rather than a chore.',
    date: 'December 11, 2026',
    source: 'Demo Wellness & Sports',
    readUrl: '#demo-article',
    isDemo: true,
    te: {
      headline: 'వారాంతపు నడక & బ్యాడ్మింటన్ క్లబ్‌లలో పెరిగిన కుటుంబాల భాగస్వామ్యం',
      summary:
        'పార్కుల్లో ఆదివారం ఉదయం తల్లిదండ్రులు, స్నేహితులు మరియు సీనియర్లు ఉల్లాసభరితమైన నడక మరియు బ్యాడ్మింటన్ ఆటల్లో పెద్ద సంఖ్యలో పాల్గొంటున్నారు.',
      whyItMatters:
        'నలుగురితో కలిసి చేసే వ్యాయామం ఆరోగ్యాన్ని భారంగా కాకుండా ఆనందకరమైన వేడుకగా మారుస్తుంది.',
      date: 'డిసెంబర్ 11, 2026',
      source: 'డెమో వెల్‌నెస్ & స్పోర్ట్స్',
    },
  },
  {
    id: 'news-eco-1',
    category: 'Economy',
    headline: 'Zero-Waste Repair Cafes Help Households Fix Appliances and Save Money',
    summary:
      'Volunteer-run repair cafes are popping up in residential neighborhoods, teaching families how to mend toasters, kettles, and bicycles instead of discarding them.',
    whyItMatters:
      'Repairing everyday items saves household budgets and cuts electronic waste dramatically.',
    date: 'December 11, 2026',
    source: 'Demo Everyday Economy',
    readUrl: '#demo-article',
    isDemo: true,
    te: {
      headline: 'ఇంటి వస్తువులను రిపేర్ చేస్తూ డబ్బు ఆదా చేస్తున్న "రిపేర్ కేఫ్‌లు"',
      summary:
        'వాలంటీర్లు నడిపే రిపేర్ కేఫ్‌లు పాడైన కెటిల్స్, టోస్టర్లు మరియు సైకిళ్లను పారేయకుండా బాగు చేసుకోవడం కుటుంబాలకు నేర్పిస్తున్నాయి.',
      whyItMatters:
        'వస్తువులను మరమ్మతు చేయడం ఇంటి ఖర్చులను తగ్గిస్తుంది మరియు ఈ-వ్యర్థాలను గణనీయంగా నివారిస్తుంది.',
      date: 'డిసెంబర్ 11, 2026',
      source: 'డెమో ఎవ్రీడే ఎకానమీ',
    },
  },
  {
    id: 'news-edu-1',
    category: 'Education',
    headline: 'Museums Launch Free Audio Guides Designed for Curious Families',
    summary:
      'Science and heritage museums are introducing 3-minute story-style audio clips so visitors of all ages can explore exhibits at a relaxed pace.',
    whyItMatters:
      'Bite-sized storytelling turns museum visits into memorable conversations across generations.',
    date: 'December 11, 2026',
    source: 'Demo Culture & Learning',
    readUrl: '#demo-article',
    isDemo: true,
    te: {
      headline: 'కుటుంబాల కోసం ఉచిత కథా ఆడియో గైడ్‌లను ప్రారంభించిన మ్యూజియంలు',
      summary:
        'సైన్స్ మరియు వారసత్వ మ్యూజియంలు అన్ని వయసుల వారు సులభంగా అర్థం చేసుకునేలా 3 నిమిషాల కథా ఆడియో క్లిప్‌లను అందుబాటులోకి తెచ్చాయి.',
      whyItMatters:
        'చిన్న కథల రూపంలో వివరణ మ్యూజియం సందర్శనను తరాల మధ్య మధుర చర్చగా మారుస్తుంది.',
      date: 'డిసెంబర్ 11, 2026',
      source: 'డెమో కల్చర్ & లెర్నింగ్',
    },
  },
  ...EXTRA_NEWS_POOL.map((item) => ({
    ...item,
    date: 'Daily Curated',
    readUrl: '#daily-curated',
    isDemo: false,
  })),
]

export const FACT_CATEGORIES = [
  'All',
  'Science',
  'Space',
  'Technology',
  'History',
  'Geography',
  'Nature',
  'Animals',
  'Inventions',
  'Indian Heritage',
]

export const DAILY_FACTS_BANK = [
  {
    id: 'fact-1',
    category: 'Space',
    title: 'A Day on Venus Is Longer Than Its Year',
    explanation:
      'Venus rotates so slowly on its axis that one full spin takes about 243 Earth days, while orbiting the Sun takes 225 Earth days.',
    source: 'NASA Solar System Exploration (Demo)',
    te: {
      title: 'శుక్ర గ్రహంపై ఒక రోజు దాని సంవత్సరం కంటే పెద్దది',
      explanation:
        'శుక్ర గ్రహం తన అక్షం చుట్టూ చాలా నెమ్మదిగా తిరుగుతుంది — ఒక భ్రమణానికి 243 భూమి రోజులు పడితే, సూర్యుని చుట్టూ తిరగడానికి 225 రోజులే పడుతుంది.',
      source: 'NASA సౌర కుటుంబ అన్వేషణ (డెమో)',
    },
  },
  {
    id: 'fact-2',
    category: 'Indian Heritage',
    title: 'The Stepwells of India Engineered Cool Microclimates',
    explanation:
      'Historic stepwells like Rani ki Vav in Gujarat were designed centuries ago both to store monsoon water and keep air noticeably cooler several stories below ground.',
    source: 'UNESCO Heritage Archive (Demo)',
    te: {
      title: 'భారతదేశ మెట్ల బావులు చల్లని వాతావరణాన్ని సృష్టించేవి',
      explanation:
        'గుజరాత్‌లోని రాణి కీ వావ్ వంటి చారిత్రక మెట్ల బావులు వర్షపు నీటిని నిల్వ చేయడంతో పాటు భూగర్భంలో గాలిని చల్లగా ఉంచడానికి శతాబ్దాల క్రితమే నిర్మించబడ్డాయి.',
      source: 'UNESCO వారసత్వ ఆర్కైవ్ (డెమో)',
    },
  },
  {
    id: 'fact-3',
    category: 'Nature',
    title: 'Sea Otters Hold Hands While Sleeping',
    explanation:
      'Sea otters link paws or wrap in kelp beds so gentle ocean currents do not drift them away from their group while they rest.',
    source: 'Marine Biology Digest (Demo)',
    te: {
      title: 'సముద్రపు ఓటర్లు నిద్రపోయేటప్పుడు చేతులు పట్టుకుంటాయి',
      explanation:
        'సముద్ర అలలు తమను గుంపు నుండి దూరంగా కొట్టుకుపోనివ్వకుండా ఉండేందుకు సముద్రపు ఓటర్లు నిద్రలో ఒకదాని చేతిని మరొకటి పట్టుకుంటాయి.',
      source: 'మెరైన్ బయాలజీ డైజెస్ట్ (డెమో)',
    },
  },
  {
    id: 'fact-4',
    category: 'Animals',
    title: 'Honeybees Communicate Through a "Waggle Dance"',
    explanation:
      'When a honeybee finds a patch of nectar-rich flowers, it performs a figure-eight dance inside the hive to tell other bees the exact direction and distance!',
    source: 'Pollinator Research Archive (Demo)',
    te: {
      title: 'తేనెటీగలు "వాగిల్ డ్యాన్స్" ద్వారా మాట్లాడుకుంటాయి',
      explanation:
        'ఒక తేనెటీగకు పూల తోట కనిపించినప్పుడు, గూడులో "8" ఆకారంలో నృత్యం చేసి మిగతా ఈగలకు దిశ మరియు దూరాన్ని ఖచ్చితంగా తెలియజేస్తుంది!',
      source: 'పాలినేటర్ రీసెర్చ్ ఆర్కైవ్ (డెమో)',
    },
  },
  {
    id: 'fact-5',
    category: 'Science',
    title: 'Bananas Are Naturally Slightly Radioactive—Safe & Healthy!',
    explanation:
      'Bananas contain potassium, a tiny natural fraction of which is potassium-40. It is completely harmless and a classic example used by scientists to explain everyday background radiation.',
    source: 'Everyday Physics Digest (Demo)',
    te: {
      title: 'అరటిపండ్లలో సహజమైన స్వల్ప పొటాషియం-40 ఉంటుంది — పూర్తిగా సురక్షితం!',
      explanation:
        'అరటిపండ్లలోని పొటాషియంలో అతి సూక్ష్మ భాగం పొటాషియం-40. ఇది పూర్తిగా హానికరం కాదు మరియు సాధారణ నేపథ్య రేడియేషన్‌ను వివరించడానికి శాస్త్రవేత్తలు దీనిని ఉదాహరణగా చెబుతారు.',
      source: 'ఎవ్రీడే ఫిజిక్స్ డైజెస్ట్ (డెమో)',
    },
  },
  {
    id: 'fact-6',
    category: 'Technology',
    title: 'The First Computer Mouse Was Made of Wood',
    explanation:
      'Invented by Douglas Engelbart in 1964, the very first computer mouse prototype was a small carved wooden block with two metal wheels inside.',
    source: 'Computer History Museum (Demo)',
    te: {
      title: 'తొలి కంప్యూటర్ మౌస్ చెక్కతో తయారు చేయబడింది',
      explanation:
        '1964లో డగ్లస్ ఎంగెల్‌బార్ట్ కనుగొన్న మొదటి కంప్యూటర్ మౌస్ లోపల రెండు లోహపు చక్రాలతో చెక్కబడిన చిన్న చెక్క దిమ్మెగా ఉండేది.',
      source: 'కంప్యూటర్ హిస్టరీ మ్యూజియం (డెమో)',
    },
  },
  {
    id: 'fact-7',
    category: 'Inventions',
    title: 'Velcro Was Inspired by Burdock Burrs on a Dog Walk',
    explanation:
      'In 1941, Swiss engineer George de Mestral noticed tiny hooks on plant burrs sticking to his dog’s fur after a walk, inspiring hook-and-loop fasteners.',
    source: 'Biomimicry Archive (Demo)',
    te: {
      title: 'కుక్క వెంట్రుకలకు అంటుకున్న ముళ్ళ గింజల నుండి వెల్క్రో పుట్టింది',
      explanation:
        '1941లో స్విస్ ఇంజనీర్ జార్జ్ డి మెస్ట్రల్ నడక తర్వాత తన కుక్క బొచ్చుకు అంటుకున్న మొక్కల గింజల కొక్కేలను చూసి వెల్క్రోను కనుగొన్నారు.',
      source: 'బయోమిమిక్రీ ఆర్కైవ్ (డెమో)',
    },
  },
  {
    id: 'fact-8',
    category: 'History',
    title: 'Ancient Indus Valley Cities Had Covered Drainage',
    explanation:
      'Over 4,000 years ago, cities like Lothal and Dholavira built baked-brick drainage channels and public water reservoirs with remarkable urban planning.',
    source: 'Archaeological Survey Archive (Demo)',
    te: {
      title: 'ప్రాచీన సింధు లోయ నగరాల్లో మూతగల మురుగునీటి కాలువలు ఉండేవి',
      explanation:
        '4,000 ఏళ్ల క్రితమే లోథాల్ మరియు ధోలవీరా వంటి నగరాలు కాల్చిన ఇటుకలతో మురుగునీటి కాలువలు మరియు ప్రజా జలాశయాలను నిర్మించాయి.',
      source: 'పురావస్తు సర్వే ఆర్కైవ్ (డెమో)',
    },
  },
  {
    id: 'fact-9',
    category: 'Geography',
    title: 'India’s Lonar Lake Formed Inside a Meteorite Crater',
    explanation:
      'Located in Maharashtra’s Buldhana district, Lonar Lake sits inside a nearly circular basalt impact crater formed tens of thousands of years ago.',
    source: 'Geological Heritage Digest (Demo)',
    te: {
      title: 'భారతదేశంలోని లోనార్ సరస్సు ఉల్కాపాత గుంటలో ఏర్పడింది',
      explanation:
        'మహారాష్ట్రలోని బుల్ధానా జిల్లాలో ఉన్న లోనార్ సరస్సు వేలాది సంవత్సరాల క్రితం ఉల్క ఢీకొట్టడం వల్ల ఏర్పడిన గుండ్రని బిలంలో ఉంది.',
      source: 'జియోలాజికల్ హెరిటేజ్ డైజెస్ట్ (డెమో)',
    },
  },
  ...EXTRA_FACTS_POOL,
]

export const DAILY_RIDDLES_BANK = DAILY_RIDDLES_POOL

export const DAILY_HISTORY_POOL = EXTRA_HISTORY_POOL

export const TODAY_IN_HISTORY_EVENTS = [
  {
    id: 'hist-dec11-1',
    date: 'December 11',
    region: 'World Milestone',
    title: 'UNICEF Established by the United Nations (1946)',
    explanation:
      'On December 11, 1946, the United Nations created UNICEF to provide food, clean water, healthcare, and support for children and families worldwide.',
    whyImportant:
      'It became one of the most enduring global partnerships dedicated to family wellbeing and nutrition.',
    source: 'UN Historical Archive',
    te: {
      region: 'ప్రపంచ మైలురాయి',
      title: 'ఐక్యరాజ్యసమితి ద్వారా UNICEF స్థాపన (1946)',
      explanation:
        'డిసెంబర్ 11, 1946న ప్రపంచవ్యాప్తంగా పిల్లలు మరియు కుటుంబాలకు ఆహారం, స్వచ్ఛమైన నీరు, వైద్యం అందించేందుకు UN యునిసెఫ్‌ను స్థాపించింది.',
      whyImportant:
        'కుటుంబ ఆరోగ్యం మరియు పోషకాహారం కోసం అంకితమైన శాశ్వత అంతర్జాతీయ సంస్థగా ఇది నిలిచింది.',
      source: 'UN చారిత్రక ఆర్కైవ్',
    },
  },
  {
    id: 'hist-dec11-2',
    date: 'December 11',
    region: 'Indian Heritage & Literature',
    title: 'Birth Anniversary of Poet Subramania Bharati (1882)',
    explanation:
      'Mahakavi Subramania Bharati, born on December 11, 1882 in Ettayapuram, Tamil Nadu, wrote timeless poetry celebrating courage, unity, nature, and social harmony.',
    whyImportant:
      'His simple, musical Tamil verses inspired generations of readers across India.',
    source: 'Indian Literary Archive',
    te: {
      region: 'భారతీయ సాహిత్య వారసత్వం',
      title: 'మహాకవి సుబ్రహ్మణ్య భారతి జయంతి (1882)',
      explanation:
        'డిసెంబర్ 11, 1882న తమిళనాడులోని ఎట్టయాపురంలో జన్మించిన మహాకవి సుబ్రహ్మణ్య భారతి ధైర్యం, ఐక్యత, ప్రకృతి మరియు సామాజిక సామరస్యంపై అజరామరమైన కవితలు రాశారు.',
      whyImportant:
        'ఆయన సరళమైన, సంగీతమయమైన కవిత్వం భారతదేశంలోని తరతరాల పాఠకులకు స్ఫూర్తినిచ్చింది.',
      source: 'భారతీయ సాహిత్య ఆర్కైవ్',
    },
  },
  {
    id: 'hist-dec11-3',
    date: 'December 11',
    region: 'Space Discovery',
    title: 'Apollo 17 Lands on the Moon in Taurus–Littrow Valley (1972)',
    explanation:
      'On December 11, 1972, Apollo 17 astronauts Eugene Cernan and Harrison Schmitt touched down on the Moon, carrying the first geologist to explore lunar rocks firsthand.',
    whyImportant:
      'The mission returned priceless geological samples that deepened our understanding of how the Moon and Earth formed.',
    source: 'NASA Mission History',
    te: {
      region: 'అంతరిక్ష ఆవిష్కరణ',
      title: 'చంద్రుడిపై అపోలో 17 అడుగుపెట్టిన రోజు (1972)',
      explanation:
        'డిసెంబర్ 11, 1972న అపోలో 17 వ్యోమగాములు యూజీన్ సెర్నాన్ మరియు భూవిజ్ఞాన శాస్త్రవేత్త హారిసన్ ష్మిట్ చంద్రుని టారస్–లిట్రో లోయలో దిగారు.',
      whyImportant:
        'చంద్రుడు మరియు భూమి ఎలా ఏర్పడ్డాయో అర్థం చేసుకోవడానికి ఈ యాత్ర అమూల్యమైన రాతి నమూనాలను తీసుకొచ్చింది.',
      source: 'NASA మిషన్ చరిత్ర',
    },
  },
  {
    id: 'hist-dec11-4',
    date: 'December 11',
    region: 'Indian Sports & Chess',
    title: 'Birth Anniversary of Grandmaster Viswanathan Anand (1969)',
    explanation:
      'Born on December 11, 1969 in Mayiladuthurai, Tamil Nadu, Viswanathan Anand became India’s first Chess Grandmaster and a five-time World Chess Champion.',
    whyImportant:
      'He sparked a nationwide chess renaissance, inspiring families and young players across India.',
    source: 'World Chess & Sports Archive',
    te: {
      region: 'భారతీయ క్రీడలు & చదరంగం',
      title: 'గ్రాండ్‌మాస్టర్ విశ్వనాథన్ ఆనంద్ జన్మదినం (1969)',
      explanation:
        'డిసెంబర్ 11, 1969న తమిళనాడులో జన్మించిన విశ్వనాథన్ ఆనంద్ భారతదేశపు తొలి చెస్ గ్రాండ్‌మాస్టర్ మరియు ఐదుసార్లు ప్రపంచ చెస్ ఛాంపియన్‌గా నిలిచారు.',
      whyImportant:
        'దేశవ్యాప్తంగా కుటుంబాలు మరియు యువతలో చదరంగం పట్ల విశేష ఆసక్తిని రేకెత్తించారు.',
      source: 'ప్రపంచ చెస్ & క్రీడా ఆర్కైవ్',
    },
  },
  {
    id: 'hist-dec10-1',
    date: 'December 10',
    region: 'Science & Literature',
    title: 'First Nobel Prizes Presented in Stockholm (1901)',
    explanation:
      'The very first Nobel Prizes in Physics, Chemistry, Medicine, Literature, and Peace were awarded on December 10, 1901.',
    whyImportant:
      'It launched a lasting tradition honoring discoveries and peaceful contributions that benefit humanity.',
    source: 'Nobel Prize Historical Archive',
    te: {
      region: 'విజ్ఞానం & సాహిత్యం',
      title: 'స్టాక్‌హోమ్‌లో తొలి నోబెల్ బహుమతుల ప్రదానం (1901)',
      explanation:
        'డిసెంబర్ 10, 1901న భౌతిక, రసాయన, వైద్య, సాహిత్య మరియు శాంతి విభాగాల్లో మొట్టమొదటి నోబెల్ బహుమతులను అందజేశారు.',
      whyImportant:
        'మానవాళికి మేలు చేసే ఆవిష్కరణలు మరియు శాంతి ప్రయత్నాలను గౌరవించే సంప్రదాయానికి ఇది నాంది పలికింది.',
      source: 'నోబెల్ బహుమతి చారిత్రక ఆర్కైవ్',
    },
  },
]

export const QUIZ_CATEGORIES = [
  'Mixed Quiz',
  'General Knowledge',
  'Current Affairs',
  'Science',
  'History',
  'Geography',
  'Technology',
]

export const QUIZ_DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced']

export const QUIZ_QUESTIONS_BANK = [
  {
    id: 'qq-1',
    category: 'Science',
    difficulty: 'Beginner',
    question: 'Which planet in our solar system has a day longer than its year?',
    options: ['Venus', 'Mars', 'Jupiter', 'Mercury'],
    correctIndex: 0,
    explanation: 'Venus takes ~243 Earth days to spin once, compared to ~225 Earth days to orbit the Sun.',
    te: {
      question: 'మన సౌర కుటుంబంలో సంవత్సరం కంటే రోజు పెద్దదిగా ఉండే గ్రహం ఏది?',
      options: ['శుక్ర గ్రహం (Venus)', 'అంగారకుడు (Mars)', 'గురుడు (Jupiter)', 'బుధుడు (Mercury)'],
      explanation: 'శుక్రుడు ఒకసారి తిరగడానికి ~243 రోజులు పడితే, సూర్యుని చుట్టూ తిరగడానికి ~225 రోజులే పడుతుంది.',
    },
  },
  {
    id: 'qq-2',
    category: 'General Knowledge',
    difficulty: 'Beginner',
    question: 'How many hearts does an octopus have?',
    options: ['Three', 'One', 'Two', 'Four'],
    correctIndex: 0,
    explanation: 'Octopuses have two hearts for their gills and a third heart that circulates blood through the body.',
    te: {
      question: 'ఆక్టోపస్‌కు ఎన్ని గుండెలు ఉంటాయి?',
      options: ['మూడు', 'ఒకటి', 'రెండు', 'నాలుగు'],
      explanation: 'ఆక్టోపస్‌కు మొప్పల కోసం రెండు గుండెలు మరియు శరీరమంతా రక్తం పంపడానికి మూడో గుండె ఉంటాయి.',
    },
  },
  {
    id: 'qq-3',
    category: 'History',
    difficulty: 'Beginner',
    question: 'Which historic stepwell in Patan, Gujarat appears on India’s ₹100 lavender note?',
    options: ['Rani ki Vav', 'Chand Baori', 'Agrasen ki Baoli', 'Adalaj Stepwell'],
    correctIndex: 0,
    explanation: 'Rani ki Vav is an 11th-century UNESCO World Heritage stepwell famous for its sculptural art.',
    te: {
      question: 'భారతదేశ ₹100 లావెండర్ నోటుపై కనిపించే గుజరాత్‌లోని చారిత్రక మెట్ల బావి ఏది?',
      options: ['రాణి కీ వావ్', 'చాంద్ బావోరీ', 'అగ్రసేన్ కీ బావోలీ', 'అదలజ్ స్టెప్‌వెల్'],
      explanation: 'రాణి కీ వావ్ 11వ శతాబ్దానికి చెందిన యునెస్కో ప్రపంచ వారసత్వ మెట్ల బావి.',
    },
  },
  {
    id: 'qq-4',
    category: 'Geography',
    difficulty: 'Beginner',
    question: 'Which Indian state is home to the meteorite crater lake called Lonar Lake?',
    options: ['Maharashtra', 'Rajasthan', 'Kerala', 'Assam'],
    correctIndex: 0,
    explanation: 'Lonar Lake in Buldhana, Maharashtra formed inside an ancient basalt impact crater.',
    te: {
      question: 'ఉల్కాపాత గుంటలో ఏర్పడిన లోనార్ సరస్సు ఏ భారత రాష్ట్రంలో ఉంది?',
      options: ['మహారాష్ట్ర', 'రాజస్థాన్', 'కేరళ', 'అస్సాం'],
      explanation: 'మహారాష్ట్రలోని బుల్ధానాలో ఉన్న లోనార్ సరస్సు పురాతన ఉల్కాపాత బిలంలో ఏర్పడింది.',
    },
  },
  {
    id: 'qq-5',
    category: 'Technology',
    difficulty: 'Beginner',
    question: 'What material was the very first computer mouse prototype made from in 1964?',
    options: ['Wood', 'Aluminum', 'Glass', 'Ceramic'],
    correctIndex: 0,
    explanation: 'Douglas Engelbart’s 1964 prototype had a carved wooden shell with two metal wheels underneath.',
    te: {
      question: '1964లో మొట్టమొదటి కంప్యూటర్ మౌస్ నమూనాను ఏ పదార్థంతో తయారు చేశారు?',
      options: ['చెక్క (Wood)', 'అల్యూమినియం', 'గాజు', 'సిరామిక్'],
      explanation: 'డగ్లస్ ఎంగెల్‌బార్ట్ తయారు చేసిన 1964 మౌస్ లోపల రెండు లోహ చక్రాలతో చెక్కతో ఉండేది.',
    },
  },
  {
    id: 'qq-6',
    category: 'Current Affairs',
    difficulty: 'Beginner',
    question: 'What is a "Miyawaki pocket forest" designed to do in cities?',
    options: [
      'Grow dense native trees rapidly to cool streets and welcome birds',
      'Replace sidewalks with artificial turf',
      'Grow indoor hydroponic wheat only',
      'Store rainwater in plastic towers',
    ],
    correctIndex: 0,
    explanation: 'Dense native Miyawaki groves cool urban heat islands and restore biodiversity in small plots.',
    te: {
      question: 'నగరాల్లో "మియావాకి పాకెట్ ఫారెస్ట్" దేనికి ఉపయోగపడుతుంది?',
      options: [
        'వేగంగా దేశీయ చెట్లను పెంచి వీధులను చల్లబరచడం & పక్షులను ఆకర్షించడం',
        'ఫుట్‌పాత్‌లపై కృత్రిమ గడ్డి వేయడం',
        'ఇంట్లో గోధుమలు మాత్రమే పెంచడం',
        'ప్లాస్టిక్ టవర్లలో నీరు నిల్వ చేయడం',
      ],
      explanation: 'దట్టమైన దేశీయ మియావాకి మొక్కలు నగర ఉష్ణోగ్రతను తగ్గించి జీవవైవిధ్యాన్ని పెంచుతాయి.',
    },
  },
  {
    id: 'qq-7',
    category: 'Science',
    difficulty: 'Intermediate',
    question: 'Why does octopus blood appear blue instead of red?',
    options: [
      'It uses copper-based hemocyanin to carry oxygen',
      'It reflects ocean sunlight through translucent skin',
      'It contains dissolved cobalt salts',
      'It lacks any oxygen-carrying molecules',
    ],
    correctIndex: 0,
    explanation: 'Copper-rich hemocyanin carries oxygen efficiently in cold, low-oxygen deep seas.',
    te: {
      question: 'ఆక్టోపస్ రక్తం ఎరుపుకు బదులుగా నీలం రంగులో ఎందుకు ఉంటుంది?',
      options: [
        'ఆక్సిజన్ మోయడానికి రాగి ఆధారిత హిమోసయానిన్ ఉండటం వల్ల',
        'సముద్రపు నీలి వెలుగు ప్రతిబింబించడం వల్ల',
        'కోబాల్ట్ లవణాలు ఉండటం వల్ల',
        'ఆక్సిజన్ వాహకాలు లేకపోవడం వల్ల',
      ],
      explanation: 'చల్లని లోతైన సముద్ర జలాల్లో రాగి ఆధారిత హిమోసయానిన్ సమర్థవంతంగా ఆక్సిజన్‌ను అందిస్తుంది.',
    },
  },
  {
    id: 'qq-8',
    category: 'History',
    difficulty: 'Intermediate',
    question: 'Which 7th-century Indian mathematician wrote the first clear arithmetic rules for computing with zero?',
    options: ['Brahmagupta', 'Bhaskara II', 'Madhava of Sangamagrama', 'Pingala'],
    correctIndex: 0,
    explanation: 'Brahmagupta’s Brāhmasphuṭasiddhānta (628 CE) treated zero as a full number with operational rules.',
    te: {
      question: 'సున్నా (Zero) తో గణిత లెక్కలు వేసే తొలి స్పష్టమైన నియమాలు రాసిన 7వ శతాబ్దపు భారతీయ గణిత శాస్త్రవేత్త ఎవరు?',
      options: ['బ్రహ్మగుప్తుడు', 'భాస్కరాచార్య-II', 'మాధవుడు', 'పింగళుడు'],
      explanation: 'క్రీ.శ. 628లో బ్రహ్మగుప్తుడు సున్నాను పూర్తి స్థాయి సంఖ్యగా నియమాలు రాశారు.',
    },
  },
  {
    id: 'qq-9',
    category: 'Technology',
    difficulty: 'Intermediate',
    question: 'Who invented the World Wide Web in 1989 while working at CERN?',
    options: ['Tim Berners-Lee', 'Vint Cerf', 'Alan Kay', 'Grace Hopper'],
    correctIndex: 0,
    explanation: 'Sir Tim Berners-Lee created HTTP, HTML, and the first browser to share open knowledge.',
    te: {
      question: '1989లో CERN లో పనిచేస్తూ వరల్డ్ వైడ్ వెబ్ (WWW) ను ఎవరు కనుగొన్నారు?',
      options: ['టిమ్ బెర్నర్స్-లీ', 'వింట్ సెర్ఫ్', 'అలన్ కే', 'గ్రేస్ హాపర్'],
      explanation: 'సర్ టిమ్ బెర్నర్స్-లీ HTTP, HTML మరియు తొలి వెబ్ బ్రౌజర్‌ను సృష్టించారు.',
    },
  },
  {
    id: 'qq-10',
    category: 'Geography',
    difficulty: 'Intermediate',
    question: 'Which river is known for forming the world’s largest river island, Majuli, in Assam?',
    options: ['Brahmaputra', 'Ganga', 'Godavari', 'Kaveri'],
    correctIndex: 0,
    explanation: 'Majuli is a vibrant cultural river island nestled in the Brahmaputra River in Assam.',
    te: {
      question: 'అస్సాంలో ప్రపంచంలోనే అతిపెద్ద నదీ ద్వీపమైన "మజులీ" ఏ నదిలో ఏర్పడింది?',
      options: ['బ్రహ్మపుత్ర', 'గంగా', 'గోదావరి', 'కావేరి'],
      explanation: 'అస్సాంలోని బ్రహ్మపుత్ర నదిలో మజులీ అనే అందమైన సాంస్కృతిక నదీ ద్వీపం ఉంది.',
    },
  },
  {
    id: 'qq-11',
    category: 'General Knowledge',
    difficulty: 'Intermediate',
    question: 'On December 11, which international organization dedicated to children’s wellbeing was founded in 1946?',
    options: ['UNICEF', 'UNESCO', 'WHO', 'WTO'],
    correctIndex: 0,
    explanation: 'The United Nations established UNICEF on December 11, 1946.',
    te: {
      question: '1946 డిసెంబర్ 11న పిల్లల సంక్షేమం కోసం స్థాపించబడిన అంతర్జాతీయ సంస్థ ఏది?',
      options: ['UNICEF', 'UNESCO', 'WHO', 'WTO'],
      explanation: 'ఐక్యరాజ్యసమితి డిసెంబర్ 11, 1946న యునిసెఫ్‌ను స్థాపించింది.',
    },
  },
  {
    id: 'qq-12',
    category: 'Current Affairs',
    difficulty: 'Intermediate',
    question: 'How do "Repair Cafes" help local neighborhoods?',
    options: [
      'Volunteers help families fix household appliances and cut e-waste',
      'They auction antique cars every Friday',
      'They only repair commercial data centers',
      'They replace home solar panels with generators',
    ],
    correctIndex: 0,
    explanation: 'Repair cafes empower neighbors to mend everyday items together instead of throwing them away.',
    te: {
      question: '"రిపేర్ కేఫ్‌లు" స్థానిక కుటుంబాలకు ఎలా సహాయపడతాయి?',
      options: [
        'వాలంటీర్లు ఇంటి పరికరాలను బాగు చేయడంలో సాయం చేసి ఈ-వ్యర్థాలను తగ్గిస్తారు',
        'ప్రతి శుక్రవారం పాత కార్లను వేలం వేస్తారు',
        'కేవలం డేటా సెంటర్లను మాత్రమే రిపేర్ చేస్తారు',
        'సోలార్ ప్యానెల్స్‌కు బదులు జనరేటర్లు ఇస్తారు',
      ],
      explanation: 'వస్తువులను పారేయకుండా పొరుగువారు కలిసి మరమ్మతు చేసుకునేలా రిపేర్ కేఫ్‌లు ప్రోత్సహిస్తాయి.',
    },
  },
  {
    id: 'qq-13',
    category: 'Science',
    difficulty: 'Advanced',
    question: 'Why does an unpeeled orange float in water while a peeled orange sinks?',
    options: [
      'Microscopic air pockets in the porous peel reduce overall density',
      'Citric acid dissolves when peeled',
      'The peel creates surface magnetism',
      'Peeled oranges absorb water instantaneously',
    ],
    correctIndex: 0,
    explanation: 'Tiny air pockets trapped inside the orange rind act like a natural life jacket.',
    te: {
      question: 'తొక్క తీయని నారింజ పండు నీటిలో తేలి, తొక్క తీసినది ఎందుకు మునిగిపోతుంది?',
      options: [
        'తొక్కలోని సూక్ష్మ గాలి రంధ్రాలు దాని మొత్తం సాంద్రతను తగ్గిస్తాయి',
        'తొక్క తీస్తే సిట్రిక్ యాసిడ్ కరిగిపోతుంది',
        'తొక్క అయస్కాంత శక్తిని సృష్టిస్తుంది',
        'తొక్క తీసిన పండు వెంటనే నీటిని పీల్చుకుంటుంది',
      ],
      explanation: 'నారింజ తొక్క లోపల ఉన్న చిన్న గాలి గదులు సహజ లైఫ్ జాకెట్ లాగా పనిచేస్తాయి.',
    },
  },
  {
    id: 'qq-14',
    category: 'History',
    difficulty: 'Advanced',
    question: 'Which Apollo mission landed in the Taurus–Littrow valley on December 11, 1972?',
    options: ['Apollo 17', 'Apollo 11', 'Apollo 14', 'Apollo 15'],
    correctIndex: 0,
    explanation: 'Apollo 17 was the final crewed Apollo Moon landing and included geologist Harrison Schmitt.',
    te: {
      question: 'డిసెంబర్ 11, 1972న చంద్రుని టారస్–లిట్రో లోయలో దిగిన అపోలో మిషన్ ఏది?',
      options: ['అపోలో 17', 'అపోలో 11', 'అపోలో 14', 'అపోలో 15'],
      explanation: 'అపోలో 17 చివరి మానవ సహిత చంద్ర యాత్ర — ఇందులో భూవిజ్ఞాన శాస్త్రవేత్త హారిసన్ ష్మిట్ పాల్గొన్నారు.',
    },
  },
  {
    id: 'qq-15',
    category: 'Technology',
    difficulty: 'Advanced',
    question: 'Which unit of electrical potential is named after Alessandro Volta, inventor of the 1800 voltaic pile?',
    options: ['Volt', 'Watt', 'Ohm', 'Ampere'],
    correctIndex: 0,
    explanation: 'Alessandro Volta’s early battery stacked zinc and copper discs separated by brine-soaked cloth.',
    te: {
      question: '1800లో వోల్టాయిక్ పైల్ కనుగొన్న అలెశాండ్రో వోల్టా పేరు మీద పెట్టిన విద్యుత్ పొటెన్షియల్ ప్రమాణం ఏది?',
      options: ['వోల్ట్ (Volt)', 'వాట్ (Watt)', 'ఓమ్ (Ohm)', 'ఆంపియర్ (Ampere)'],
      explanation: 'అలెశాండ్రో వోల్టా జింక్ మరియు రాగి బిళ్ళలతో ప్రపంచంలోనే తొలి బ్యాటరీని రూపొందించారు.',
    },
  },
  {
    id: 'qq-16',
    category: 'Geography',
    difficulty: 'Advanced',
    question: 'Which mountain range separates the Deccan Plateau from the Indo-Gangetic Plain across central India?',
    options: ['Vindhya Range', 'Nilgiri Hills', 'Cardamom Hills', 'Karakoram Range'],
    correctIndex: 0,
    explanation: 'The Vindhya Range runs across central India, traditionally marking the northern edge of the Deccan.',
    te: {
      question: 'మధ్య భారతదేశంలో దక్కన్ పీఠభూమిని గంగా మైదానం నుండి వేరు చేసే పర్వత శ్రేణి ఏది?',
      options: ['వింధ్య పర్వత శ్రేణి', 'నీలగిరి కొండలు', 'యాలకుల కొండలు', 'కారకోరం శ్రేణి'],
      explanation: 'వింధ్య పర్వత శ్రేణి మధ్య భారతదేశంలో విస్తరించి దక్కన్‌కు ఉత్తర సరిహద్దుగా ఉంటుంది.',
    },
  },
  {
    id: 'qq-17',
    category: 'General Knowledge',
    difficulty: 'Advanced',
    question: 'Why is the number 1729 famous as the Hardy–Ramanujan number?',
    options: [
      'Smallest number expressible as the sum of two positive cubes in two different ways',
      'First prime number with four distinct digits',
      'Exact number of moons around Jupiter and Saturn combined',
      'Year the metric system was adopted globally',
    ],
    correctIndex: 0,
    explanation: '1729 equals both 1³ + 12³ and 9³ + 10³, spotted instantly by Srinivasa Ramanujan!',
    te: {
      question: '1729 సంఖ్య "హార్డీ–రామానుజన్ సంఖ్య"గా ఎందుకు ప్రసిద్ధి చెందింది?',
      options: [
        'రెండు వేర్వేరు విధాలుగా రెండు ఘనాల మొత్తంగా రాయగలిగే అతి చిన్న సంఖ్య',
        'నాలుగు వేర్వేరు అంకెలు గల తొలి ప్రధాన సంఖ్య',
        'గురు మరియు శని గ్రహాల ఉపగ్రహాల సంఖ్య',
        'మెట్రిక్ విధానం అమలులోకి వచ్చిన సంవత్సరం',
      ],
      explanation: '1729 = 1³ + 12³ మరియు 9³ + 10³ అని శ్రీనివాస రామానుజన్ క్షణంలో గుర్తించారు!',
    },
  },
  ...EXTRA_QUIZ_POOL,
]

export function buildQuizQuestions({
  category = 'Mixed Quiz',
  difficulty = 'Beginner',
  count = 5,
  lang = 'en',
  dateKey = '',
  offset = 0,
}) {
  const rotatedBank = dateKey
    ? rotatePoolByDate(QUIZ_QUESTIONS_BANK, `${dateKey}:${category}:${difficulty}`, offset)
    : QUIZ_QUESTIONS_BANK

  let pool = rotatedBank.filter((q) => {
    const catOk = category === 'Mixed Quiz' || q.category === category
    const diffOk = difficulty === 'All' || q.difficulty === difficulty
    return catOk && diffOk
  })

  if (pool.length < count) {
    const catPool = rotatedBank.filter(
      (q) => (category === 'Mixed Quiz' || q.category === category) && !pool.some((p) => p.id === q.id)
    )
    pool = [...pool, ...catPool]
  }
  if (pool.length < count) {
    const rest = rotatedBank.filter((q) => !pool.some((p) => p.id === q.id))
    pool = [...pool, ...rest]
  }
  return pool.slice(0, Math.min(10, Math.max(5, count))).map((q) => localizeItem(q, lang))
}
