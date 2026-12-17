export const USER_CATEGORIES = [
  {
    id: 'Parent',
    label: 'Parent',
    description: 'Build uplifting daily habits and share fun discoveries with your family.',
    emoji: '🏡',
    te: {
      label: 'తల్లిదండ్రులు',
      description: 'కుటుంబంతో కలిసి ఉల్లాసభరితమైన రోజువారీ అలవాట్లు మరియు విశేషాలను పంచుకోండి.',
    },
  },
  {
    id: 'Friend',
    label: 'Friend',
    description: 'Stay connected with friends through riddles, quizzes, and shared streaks.',
    emoji: '🤝',
    te: {
      label: 'స్నేహితుడు / స్నేహితురాలు',
      description: 'పొడుపుకథలు, క్విజ్‌లు మరియు ఉమ్మడి స్ట్రీక్‌ల ద్వారా స్నేహితులతో కలిసి ఉండండి.',
    },
  },
  {
    id: 'Family Member',
    label: 'Family Member',
    description: 'Enjoy calm, screen-friendly family games, facts, and wellness check-ins.',
    emoji: '💜',
    te: {
      label: 'కుటుంబ సభ్యుడు',
      description: 'ప్రశాంతమైన కుటుంబ ఆటలు, ఆసక్తికర విషయాలు మరియు ఆరోగ్య చెక్-ఇన్‌లను ఆస్వాదించండి.',
    },
  },
  {
    id: 'Individual',
    label: 'Individual',
    description: 'Grow at your own pace with zero pressure, daily facts, and gentle habits.',
    emoji: '🌱',
    te: {
      label: 'వ్యక్తిగతం',
      description: 'ఒత్తిడి లేకుండా మీ స్వంత వేగంతో రోజువారీ విషయాలు మరియు అలవాట్లతో ఎదగండి.',
    },
  },
]

export const INTEREST_OPTIONS = [
  { id: 'news', label: 'Daily News', emoji: '📰', te: { label: 'రోజువారీ వార్తలు' } },
  { id: 'technology', label: 'Technology', emoji: '💡', te: { label: 'టెక్నాలజీ' } },
  { id: 'science', label: 'Science', emoji: '🔭', te: { label: 'విజ్ఞానం (సైన్స్)' } },
  { id: 'history', label: 'History', emoji: '🏛️', te: { label: 'చరిత్ర' } },
  { id: 'puzzles', label: 'Puzzles & Riddles', emoji: '🧩', te: { label: 'పజిల్స్ & పొడుపుకథలు' } },
  { id: 'fitness', label: 'Wellness & Steps', emoji: '🚶', te: { label: 'ఆరోగ్యం & అడుగులు' } },
  { id: 'entertainment', label: 'Fun & Entertainment', emoji: '🎭', te: { label: 'వినోదం & సరదా' } },
  { id: 'general_knowledge', label: 'General Knowledge', emoji: '🌍', te: { label: 'సాధారణ జ్ఞానం' } },
]

export const AVATAR_OPTIONS = [
  { id: 'av-sun', emoji: '🌞', bg: 'from-amber-100 to-orange-100', border: 'border-amber-200' },
  { id: 'av-lotus', emoji: '🪷', bg: 'from-purple-100 to-fuchsia-100', border: 'border-purple-200' },
  { id: 'av-owl', emoji: '🦉', bg: 'from-sky-100 to-indigo-100', border: 'border-sky-200' },
  { id: 'av-sprout', emoji: '🌿', bg: 'from-emerald-100 to-teal-100', border: 'border-emerald-200' },
  { id: 'av-panda', emoji: '🐼', bg: 'from-slate-100 to-purple-100', border: 'border-slate-200' },
  { id: 'av-fox', emoji: '🦊', bg: 'from-orange-100 to-rose-100', border: 'border-orange-200' },
  { id: 'av-star', emoji: '⭐', bg: 'from-violet-100 to-sky-100', border: 'border-violet-200' },
  { id: 'av-earth', emoji: '🌏', bg: 'from-teal-100 to-sky-100', border: 'border-teal-200' },
]

export const ROOM_TYPES = [
  {
    id: 'Family Room',
    label: 'Family Room',
    description: 'Cozy space for parents, relatives, and loved ones to share daily activities.',
    emoji: '🏠',
    te: { label: 'కుటుంబ రూమ్', description: 'తల్లిదండ్రులు మరియు బంధువులతో రోజువారీ యాక్టివిటీలు పంచుకోవడానికి.' },
  },
  {
    id: 'Friends Room',
    label: 'Friends Room',
    description: 'Friendly circle for puzzles, quizzes, and positive daily check-ins.',
    emoji: '🎉',
    te: { label: 'స్నేహితుల రూమ్', description: 'పజిల్స్, క్విజ్‌లు మరియు స్నేహపూర్వక చెక్-ఇన్‌ల కోసం.' },
  },
  {
    id: 'Custom Room',
    label: 'Custom Room',
    description: 'Create a custom group for neighbors, hobby clubs, or weekend circles.',
    emoji: '✨',
    te: { label: 'కస్టమ్ రూమ్', description: 'పొరుగువారు, హాబీ క్లబ్‌లు లేదా వారాంతపు గ్రూప్‌ల కోసం.' },
  },
]

export const CHALLENGE_CATEGORIES = [
  {
    id: 'brain_boost',
    name: 'Brain Boost',
    description: 'Riddles, brain teasers, logical puzzles & memory fun',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    emoji: '🧠',
    te: { name: 'బ్రెయిన్ బూస్ట్', description: 'పొడుపుకథలు, లాజిక్ పజిల్స్ & మెదడుకు పదును పెట్టే ఆటలు' },
  },
  {
    id: 'knowledge_corner',
    name: 'Knowledge Corner',
    description: 'General knowledge, Indian GK, science, geography & tech',
    color: 'bg-sky-100 text-sky-800 border-sky-200',
    emoji: '📚',
    te: { name: 'నాలెడ్జ్ కార్నర్', description: 'సాధారణ జ్ఞానం, భారత జీకే, సైన్స్, భూగోళం & టెక్' },
  },
  {
    id: 'news_explorer',
    name: 'News Explorer',
    description: 'Simple daily current affairs, discoveries & environment news',
    color: 'bg-pink-100 text-pink-800 border-pink-200',
    emoji: '🗞️',
    te: { name: 'న్యూస్ ఎక్స్‌ప్లోరర్', description: 'సరళమైన రోజువారీ వార్తలు, ఆవిష్కరణలు & పర్యావరణ విశేషాలు' },
  },
  {
    id: 'did_you_know',
    name: 'Did You Know?',
    description: 'Fascinating bite-sized facts across space, animals & heritage',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    emoji: '💡',
    te: { name: 'మీకు తెలుసా?', description: 'అంతరిక్షం, జంతువులు & వారసత్వంపై ఆసక్తికరమైన చిన్న విషయాలు' },
  },
  {
    id: 'fun_together',
    name: 'Fun Together',
    description: 'Bonding prompts, funny questions & memory-sharing games',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    emoji: '🎈',
    te: { name: 'అందరితో సరదా', description: 'కుటుంబ అనుబంధ ప్రశ్నలు, సరదా జ్ఞాపకాలు & ఆటలు' },
  },
]

export const INITIAL_USERS = [
  {
    id: 'user-priya',
    name: 'Priya Sharma',
    email: 'priya@streakmates.demo',
    category: 'Parent',
    avatarId: 'av-lotus',
    bio: 'Love morning walks, Indian heritage facts, and evening riddles with family.',
    preferredLanguage: 'en',
    interests: ['news', 'history', 'puzzles', 'fitness'],
    points: 245,
    weeklyPoints: 85,
    currentStreak: 7,
    longestStreak: 14,
    streakPaused: false,
    notificationPrefs: {
      enabled: true,
      preferredTime: '08:30',
      frequency: 'gentle',
      categories: {
        dailyChallenges: true,
        mysteryChallenge: true,
        dailyNews: true,
        didYouKnow: true,
        roomActivities: true,
        quizzes: true,
        sleepCheckIn: true,
        achievements: true,
        streakMilestones: true,
      },
    },
    privacyPrefs: {
      profileVisibility: 'rooms',
      hideLeaderboardRank: false,
      allowRoomInvites: true,
    },
    badges: ['Getting Started', 'Consistency Champion', 'Knowledge Explorer'],
  },
  {
    id: 'user-arjun',
    name: 'Arjun Sharma',
    email: 'arjun@streakmates.demo',
    category: 'Family Member',
    avatarId: 'av-owl',
    bio: 'Curious about space, AI, and weekend family quizzes.',
    preferredLanguage: 'en',
    interests: ['science', 'technology', 'general_knowledge'],
    points: 210,
    weeklyPoints: 70,
    currentStreak: 5,
    longestStreak: 11,
    streakPaused: false,
    notificationPrefs: {
      enabled: true,
      preferredTime: '19:00',
      frequency: 'daily',
      categories: {
        dailyChallenges: true,
        mysteryChallenge: true,
        dailyNews: false,
        didYouKnow: true,
        roomActivities: true,
        quizzes: true,
        sleepCheckIn: false,
        achievements: true,
        streakMilestones: true,
      },
    },
    privacyPrefs: {
      profileVisibility: 'rooms',
      hideLeaderboardRank: false,
      allowRoomInvites: true,
    },
    badges: ['Getting Started', 'Riddle Solver'],
  },
  {
    id: 'user-meera',
    name: 'Meera Nair',
    email: 'meera@streakmates.demo',
    category: 'Friend',
    avatarId: 'av-sprout',
    bio: 'Always up for nature facts, water reminders, and friendly step goals.',
    preferredLanguage: 'en',
    interests: ['fitness', 'news', 'entertainment', 'puzzles'],
    points: 280,
    weeklyPoints: 95,
    currentStreak: 9,
    longestStreak: 16,
    streakPaused: false,
    notificationPrefs: {
      enabled: true,
      preferredTime: '09:00',
      frequency: 'gentle',
      categories: {
        dailyChallenges: true,
        mysteryChallenge: true,
        dailyNews: true,
        didYouKnow: true,
        roomActivities: true,
        quizzes: true,
        sleepCheckIn: true,
        achievements: true,
        streakMilestones: true,
      },
    },
    privacyPrefs: {
      profileVisibility: 'public',
      hideLeaderboardRank: false,
      allowRoomInvites: true,
    },
    badges: ['Getting Started', 'Consistency Champion', 'Team Player'],
  },
]

export const INITIAL_ROOMS = [
  {
    id: 'room-happy-family',
    name: 'Happy Family',
    type: 'Family Room',
    code: 'FAM2026',
    creatorId: 'user-priya',
    createdAt: '2026-12-01',
    isPaused: false,
    roomStreakEnabled: true,
    currentStreak: 6,
    longestStreak: 12,
    autoSelectCategories: true,
    selectedCategories: ['brain_boost', 'knowledge_corner', 'news_explorer', 'did_you_know', 'fun_together'],
    memberIds: ['user-priya', 'user-arjun', 'user-meera'],
    totalPoints: 415,
    completedCount: 18,
    achievements: ['Growing Together', 'Team Spirit'],
    description: 'Our warm daily circle for family riddles, news chats, and calm wellness check-ins.',
  },
  {
    id: 'room-weekend-explorers',
    name: 'Weekend Explorers',
    type: 'Friends Room',
    code: 'FRD2026',
    creatorId: 'user-meera',
    createdAt: '2026-12-04',
    isPaused: false,
    roomStreakEnabled: true,
    currentStreak: 4,
    longestStreak: 4,
    autoSelectCategories: false,
    selectedCategories: ['brain_boost', 'knowledge_corner', 'did_you_know', 'fun_together'],
    memberIds: ['user-meera', 'user-priya'],
    totalPoints: 230,
    completedCount: 11,
    achievements: ['Getting Started'],
    description: 'Friends sharing curiosity, science trivia, and friendly quiz nights.',
  },
]

export const DEMO_DASHBOARD_PREVIEW = {
  dailyFacts: [
    {
      id: 'fact-1',
      category: 'Space',
      title: 'A Day on Venus Is Longer Than Its Year',
      explanation:
        'Venus rotates so slowly on its axis that one full spin takes about 243 Earth days, while orbiting the Sun takes 225 Earth days.',
      source: 'NASA Solar System Exploration (Demo)',
      te: {
        category: 'అంతరిక్షం',
        title: 'శుక్ర గ్రహం (Venus) పై ఒక రోజు దాని సంవత్సరం కంటే పెద్దది',
        explanation:
          'శుక్ర గ్రహం తన అక్షం చుట్టూ చాలా నెమ్మదిగా తిరుగుతుంది — ఒక భ్రమణానికి దాదాపు 243 భూమి రోజులు పడితే, సూర్యుని చుట్టూ తిరగడానికి 225 రోజులే పడుతుంది.',
        source: 'NASA సౌర కుటుంబ అన్వేషణ (డెమో)',
      },
    },
    {
      id: 'fact-2',
      category: 'Indian Heritage',
      title: 'The Stepwells of India Engineered Cool Microclimates',
      explanation:
        'Historic stepwells like Rani ki Vav in Gujarat were designed centuries ago both to store monsoon water and keep air noticeably cooler below ground.',
      source: 'UNESCO Heritage Archive (Demo)',
      te: {
        category: 'భారతీయ వారసత్వం',
        title: 'భారతదేశంలోని మెట్ల బావులు చల్లని వాతావరణాన్ని సృష్టించేవి',
        explanation:
          'గుజరాత్‌లోని రాణి కీ వావ్ వంటి చారిత్రక మెట్ల బావులు వర్షపు నీటిని నిల్వ చేయడంతో పాటు భూమి లోపల గాలిని చల్లగా ఉంచేలా శతాబ్దాల క్రితమే నిర్మించబడ్డాయి.',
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
        category: 'ప్రకృతి',
        title: 'సముద్రపు ఓటర్లు నిద్రపోయేటప్పుడు చేతులు పట్టుకుంటాయి',
        explanation:
          'సముద్ర అలలు తమను గుంపు నుండి దూరంగా తీసుకెళ్ళకుండా ఉండేందుకు సముద్రపు ఓటర్లు నిద్రలో ఒకదాని చేతిని మరొకటి పట్టుకుంటాయి.',
        source: 'మెరైన్ బయాలజీ డైజెస్ట్ (డెమో)',
      },
    },
  ],
  newsPreview: {
    id: 'news-1',
    category: 'Science & Technology',
    headline: 'Community Solar Microgrids Bring Clean Evening Power to Rural Villages',
    summary:
      'Small neighborhood solar grids paired with shared battery storage are helping families power lights, fans, and clean water pumps reliably.',
    whyItMatters:
      'Shared local energy reduces outages and lowers monthly household costs without heavy infrastructure.',
    date: 'December 10, 2026',
    source: 'Demo Science & Civic Digest',
    te: {
      category: 'విజ్ఞానం & టెక్నాలజీ',
      headline: 'గ్రామీణ ప్రాంతాలకు స్వచ్ఛమైన సాయంత్రపు విద్యుత్‌ను అందిస్తున్న కమ్యూనిటీ సోలార్ మైక్రోగ్రిడ్‌లు',
      summary:
        'షేర్డ్ బ్యాటరీలతో కూడిన చిన్న పొరుగు సోలార్ గ్రిడ్‌లు కుటుంబాలకు లైట్లు, ఫ్యాన్లు మరియు మంచినీటి పంపులకు నిరంతర విద్యుత్ అందిస్తున్నాయి.',
      whyItMatters:
        'స్థానిక సౌర విద్యుత్ పవర్ కట్‌లను తగ్గిస్తుంది మరియు నెలవారీ కరెంట్ బిల్లులను ఆదా చేస్తుంది.',
      date: 'డిసెంబర్ 10, 2026',
      source: 'డెమో సైన్స్ & సివిక్ డైజెస్ట్',
    },
  },
  historyToday: {
    date: 'December 10',
    title: 'First Nobel Prizes Awarded (1901) & Universal Declaration of Human Rights (1948)',
    explanation:
      'On December 10, 1901, the very first Nobel Prizes were presented in Stockholm. Decades later, on December 10, 1948, the United Nations adopted the Universal Declaration of Human Rights.',
    whyImportant:
      'Both milestones celebrate peaceful scientific curiosity, literature, and shared human dignity around the world.',
    source: 'Historical Calendar Archive (Demo)',
    te: {
      date: 'డిసెంబర్ 10',
      title: 'తొలి నోబెల్ బహుమతులు (1901) & మానవ హక్కుల ప్రకటన (1948)',
      explanation:
        'డిసెంబర్ 10, 1901న స్టాక్‌హోమ్‌లో తొలి నోబెల్ బహుమతులు ప్రదానం చేయబడ్డాయి. అలాగే 1948 ఇదే రోజున ఐక్యరాజ్యసమితి మానవ హక్కుల విశ్వజనీన ప్రకటనను ఆమోదించింది.',
      whyImportant:
        'ఈ రెండు మైలురాళ్ళు శాంతి, శాస్త్రీయ జిజ్ఞాస, సాహిత్యం మరియు మానవ గౌరవాన్ని ప్రపంచవ్యాప్తంగా గౌరవిస్తాయి.',
      source: 'చారిత్రక క్యాలెండర్ ఆర్కైవ్ (డెమో)',
    },
  },
  warmupQuiz: {
    question: 'Which planet in our solar system has a day longer than its year?',
    options: [
      { id: 'a', text: 'Venus' },
      { id: 'b', text: 'Mars' },
      { id: 'c', text: 'Jupiter' },
      { id: 'd', text: 'Saturn' },
    ],
    te: {
      question: 'మన సౌర కుటుంబంలో సంవత్సరం కంటే రోజు పెద్దదిగా ఉండే గ్రహం ఏది?',
      options: [
        { id: 'a', text: 'శుక్ర గ్రహం (Venus)' },
        { id: 'b', text: 'అంగారకుడు (Mars)' },
        { id: 'c', text: 'గురుడు (Jupiter)' },
        { id: 'd', text: 'శని గ్రహం (Saturn)' },
      ],
    },
  },
  weeklyChart: [
    { day: 'Fri', points: 25 },
    { day: 'Sat', points: 35 },
    { day: 'Sun', points: 30 },
    { day: 'Mon', points: 40 },
    { day: 'Tue', points: 20 },
    { day: 'Wed', points: 45 },
    { day: 'Thu', points: 35 },
  ],
  initialHabits: [
    {
      id: 'hab-1',
      title: '15-minute relaxed morning walk',
      category: 'Walking',
      status: 'completed',
      paused: false,
      te: { title: 'ఉదయం 15 నిమిషాల ప్రశాంత నడక', category: 'నడక (Walking)' },
    },
    {
      id: 'hab-2',
      title: 'Read one interesting article or fact',
      category: 'Learning',
      status: 'pending',
      paused: false,
      te: { title: 'ఒక ఆసక్తికరమైన వార్త లేదా విషయం చదవడం', category: 'నేర్చుకోవడం (Learning)' },
    },
    {
      id: 'hab-3',
      title: 'Screen-free family chat after dinner',
      category: 'Helping family',
      status: 'pending',
      paused: false,
      te: { title: 'రాత్రి భోజనం తర్వాత ఫోన్ లేకుండా కుటుంబంతో కబుర్లు', category: 'కుటుంబ సమయం' },
    },
  ],
}
