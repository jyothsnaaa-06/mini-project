import React, { useEffect, useState, useCallback } from 'react'
import {
  Newspaper,
  Lightbulb,
  Landmark,
  HelpCircle,
  Users,
  History,
  Bookmark,
  Share2,
  RefreshCw,
  Clock,
  RotateCcw,
  Sparkles,
  X,
  Trophy,
  ExternalLink,
  Eye,
  EyeOff,
  Send,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  NEWS_CATEGORIES,
  DEMO_NEWS_ARTICLES,
  FACT_CATEGORIES,
  DAILY_FACTS_BANK,
  DAILY_RIDDLES_BANK,
  QUIZ_CATEGORIES,
  QUIZ_DIFFICULTIES,
  QUIZ_QUESTIONS_BANK,
} from '../data/knowledgeHubData'
import { getLocalizedLabel, localizeItem, t } from '../data/i18n'
import {
  fetchDailyFacts,
  fetchDailyHistory,
  fetchDailyNews,
  fetchDailyQuizQuestions,
  fetchDailyRiddle,
  formatMonthDayFromDateKey,
  getLocalFactsForDate,
  getLocalHistoryForDate,
  getLocalNewsForDate,
  getLocalRiddlesForDate,
} from '../lib/dailyContentService'
import { AvatarBadge } from '../components/AvatarBadge'
import { GreetingBuddyMascot } from '../components/CuteMascots'
import { ShareToRoomModal } from '../components/ShareToRoomModal'

export function KnowledgeHubPage() {
  const {
    state,
    todayKey,
    language,
    currentUser,
    allRoomUsers,
    userRooms,
    toggleSaveFact,
    markNewsExplored,
    recordQuizAttempt,
    shareKnowledgeItemToRooms,
    addToast,
  } = useApp()

  const [shareItem, setShareItem] = useState(null)

  const [activeSubTab, setActiveSubTab] = useState('news') // 'news' | 'facts' | 'riddles' | 'history' | 'quiz' | 'buddy' | 'learning'

  // News state
  const [newsCategory, setNewsCategory] = useState('All')
  const [newsOffset, setNewsOffset] = useState(0)
  const [selectedArticle, setSelectedArticle] = useState(null)
  const [liveNews, setLiveNews] = useState(() =>
    getLocalNewsForDate({ dateKey: todayKey, category: 'All', language })
  )
  const [usingLiveNews, setUsingLiveNews] = useState(false)
  const [loadingNews, setLoadingNews] = useState(false)

  const loadLiveNews = useCallback(
    async ({ forceRefresh = false, nextOffset = newsOffset } = {}) => {
      setLoadingNews(true)
      const res = await fetchDailyNews({
        category: newsCategory,
        language,
        dateKey: todayKey,
        forceRefresh,
        offset: nextOffset,
      })
      setLoadingNews(false)
      setLiveNews(res.articles)
      setUsingLiveNews(res.hasLive)
    },
    [newsCategory, language, todayKey, newsOffset]
  )

  useEffect(() => {
    loadLiveNews({ forceRefresh: false, nextOffset: newsOffset })
  }, [loadLiveNews, newsOffset])

  // Did You Know state
  const [factCategory, setFactCategory] = useState('All')
  const [factCursor, setFactCursor] = useState(0)
  const [factsList, setFactsList] = useState(() =>
    getLocalFactsForDate({ dateKey: todayKey, category: 'All', language })
  )
  const [factsHasLive, setFactsHasLive] = useState(false)
  const [loadingFacts, setLoadingFacts] = useState(false)

  const loadFacts = useCallback(
    async ({ forceRefresh = false, nextCursor = factCursor } = {}) => {
      setLoadingFacts(true)
      const res = await fetchDailyFacts({
        dateKey: todayKey,
        category: factCategory,
        offset: nextCursor,
        forceRefresh,
        language,
      })
      setLoadingFacts(false)
      setFactsList(res.facts)
      setFactsHasLive(res.hasLive)
    },
    [todayKey, factCategory, factCursor, language]
  )

  useEffect(() => {
    loadFacts({ forceRefresh: false, nextCursor: factCursor })
  }, [loadFacts, factCursor])

  // Daily Riddles state
  const [riddleCursor, setRiddleCursor] = useState(0)
  const [riddlePool, setRiddlePool] = useState(() =>
    getLocalRiddlesForDate({ dateKey: todayKey, offset: 0, language })
  )
  const [riddleHasLive, setRiddleHasLive] = useState(false)
  const [loadingRiddle, setLoadingRiddle] = useState(false)
  const [showRiddleHint, setShowRiddleHint] = useState(false)
  const [showRiddleAnswer, setShowRiddleAnswer] = useState(false)

  const loadRiddle = useCallback(
    async ({ forceRefresh = false, nextCursor = riddleCursor } = {}) => {
      setLoadingRiddle(true)
      const res = await fetchDailyRiddle({
        dateKey: todayKey,
        offset: nextCursor,
        forceRefresh,
        language,
      })
      setLoadingRiddle(false)
      setRiddlePool(res.pool)
      setRiddleHasLive(res.hasLive)
    },
    [todayKey, riddleCursor, language]
  )

  useEffect(() => {
    loadRiddle({ forceRefresh: false, nextCursor: riddleCursor })
  }, [loadRiddle, riddleCursor])

  // Today in History state
  const [historyOffset, setHistoryOffset] = useState(0)
  const [historyEvents, setHistoryEvents] = useState(() =>
    getLocalHistoryForDate({ dateKey: todayKey, language })
  )
  const [historyHasLive, setHistoryHasLive] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(false)
  const todayMonthDayLabel = formatMonthDayFromDateKey(todayKey, language).label

  const loadHistory = useCallback(
    async ({ forceRefresh = false, nextOffset = historyOffset } = {}) => {
      setLoadingHistory(true)
      const res = await fetchDailyHistory({
        dateKey: todayKey,
        offset: nextOffset,
        forceRefresh,
        language,
      })
      setLoadingHistory(false)
      setHistoryEvents(res.events)
      setHistoryHasLive(res.hasLive)
    },
    [todayKey, historyOffset, language]
  )

  useEffect(() => {
    loadHistory({ forceRefresh: false, nextOffset: historyOffset })
  }, [loadHistory, historyOffset])

  // Daily Quiz state
  const [quizCategory, setQuizCategory] = useState('Mixed Quiz')
  const [quizDifficulty, setQuizDifficulty] = useState('Beginner')
  const [quizCount, setQuizCount] = useState(5)
  const [quizOffset, setQuizOffset] = useState(0)
  const [loadingQuiz, setLoadingQuiz] = useState(false)
  const [timerEnabled, setTimerEnabled] = useState(false)
  const [quizSession, setQuizSession] = useState(null) // { questions, index, answers, score, finished, roomId, hasLive }
  const [secondsLeft, setSecondsLeft] = useState(30)

  // Buddy Quiz room selection
  const [buddyRoomId, setBuddyRoomId] = useState(userRooms[0]?.id || '')

  // Optional gentle quiz timer
  useEffect(() => {
    if (!quizSession || quizSession.finished || !timerEnabled) return
    if (quizSession.answers[quizSession.index] !== undefined) return
    if (secondsLeft <= 0) return

    const id = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [quizSession, timerEnabled, secondsLeft])

  const filteredNews = liveNews
  const filteredFacts = factsList.length ? factsList : DAILY_FACTS_BANK.map((f) => localizeItem(f, language))
  const featuredFact = filteredFacts[0] || localizeItem(DAILY_FACTS_BANK[0], language)
  const featuredRiddle = riddlePool[0] || DAILY_RIDDLES_BANK[0]
  const filteredHistory = historyEvents

  const shareFact = async (fact) => {
    const text =
      language === 'te'
        ? `మీకు తెలుసా? ${fact.title} — ${fact.explanation} (StreakMates ద్వారా)`
        : `Did You Know? ${fact.title} — ${fact.explanation} (via StreakMates)`
    try {
      await navigator.clipboard.writeText(text)
      addToast(
        language === 'te'
          ? 'విషయం కాపీ అయింది! కుటుంబం లేదా స్నేహితులతో పంచుకోండి.'
          : 'Fact copied! Paste anywhere to share with family or friends.',
        'success'
      )
    } catch {
      addToast(text, 'info')
    }
  }

  const startQuiz = async ({ category, difficulty, count, roomId = null, forceRefresh = false }) => {
    setLoadingQuiz(true)
    const nextOffset = forceRefresh ? quizOffset + 1 : quizOffset
    if (forceRefresh) setQuizOffset(nextOffset)
    const res = await fetchDailyQuizQuestions({
      category,
      difficulty,
      count,
      dateKey: todayKey,
      offset: nextOffset,
      forceRefresh,
      language,
    })
    setLoadingQuiz(false)
    setQuizSession({
      questions: res.questions,
      index: 0,
      answers: {},
      score: 0,
      finished: false,
      category,
      difficulty,
      roomId,
      hasLive: res.hasLive,
    })
    setSecondsLeft(30)
  }

  const answerQuizQuestion = (optionIdx) => {
    if (!quizSession || quizSession.finished) return
    if (quizSession.answers[quizSession.index] !== undefined) return

    const q = quizSession.questions[quizSession.index]
    const correct = optionIdx === q.correctIndex
    setQuizSession((prev) => ({
      ...prev,
      answers: { ...prev.answers, [prev.index]: optionIdx },
      score: prev.score + (correct ? 1 : 0),
    }))
  }

  const nextQuizStep = () => {
    if (!quizSession) return
    const isLast = quizSession.index >= quizSession.questions.length - 1
    if (isLast) {
      setQuizSession((prev) => ({ ...prev, finished: true }))
      recordQuizAttempt({
        roomId: quizSession.roomId,
        category: quizSession.category,
        difficulty: quizSession.difficulty,
        score: quizSession.score,
        totalQuestions: quizSession.questions.length,
      })
    } else {
      setQuizSession((prev) => ({ ...prev, index: prev.index + 1 }))
      setSecondsLeft(30)
    }
  }

  const myQuizzes = state.quizAttempts.filter((q) => q.userId === currentUser.id)
  const buddyRoom = userRooms.find((r) => r.id === buddyRoomId) || userRooms[0] || null
  const buddyAttempts = buddyRoom
    ? state.quizAttempts.filter((q) => q.roomId === buddyRoom.id)
    : []

  const subTabs = [
    { id: 'news', label: t('khTabNews', language), icon: Newspaper },
    { id: 'facts', label: t('khTabFacts', language), icon: Lightbulb },
    { id: 'riddles', label: t('khTabRiddles', language), icon: Sparkles },
    { id: 'history', label: t('khTabHistory', language), icon: Landmark },
    { id: 'quiz', label: t('khTabQuiz', language), icon: HelpCircle },
    { id: 'buddy', label: t('khTabBuddy', language), icon: Users },
    { id: 'learning', label: t('khTabLearning', language), icon: History },
  ]

  const activeArticle = selectedArticle ? localizeItem(selectedArticle, language) : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cozy-card p-6 border-2 border-purple-200/90 bg-gradient-to-r from-[#F7F3FF] via-[#FFF5F8] to-[#EEFDF5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <GreetingBuddyMascot className="w-14 h-14 hidden sm:block" />
          <div className="space-y-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
              {t('knowledgeHeaderTag', language)}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">{t('knowledgeHeaderTitle', language)}</h1>
            <p className="text-sm text-purple-900/75 font-medium">
              {t('knowledgeHeaderSub', language)}
            </p>
          </div>
        </div>
        <span className="sticker-badge self-start sm:self-center text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-[#FFFBEB] text-amber-800 border-2 border-amber-200">
          {usingLiveNews ? `🌐 ${t('liveDailyTag', language)}` : `🌼 ${t('dailyCuratedTag', language)}`} • {todayKey}
        </span>
      </div>

      {/* Sub-navigation Pills */}
      <div className="flex flex-wrap gap-2">
        {subTabs.map((tab) => {
          const Icon = tab.icon
          const active = activeSubTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveSubTab(tab.id)
                setQuizSession(null)
              }}
              className={`cozy-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold border-2 cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white border-transparent shadow-sm'
                  : 'bg-[#FFFDF9] text-purple-900 border-purple-100 hover:border-pink-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* A. DAILY NEWS */}
      {activeSubTab === 'news' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {NEWS_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewsCategory(cat)}
                  className={`sticker-badge px-3.5 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                    newsCategory === cat
                      ? 'bg-purple-950 text-white border-purple-950'
                      : 'bg-[#FFFDF9] text-purple-900 border-purple-100'
                  }`}
                >
                  {getLocalizedLabel(cat, language)}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                const next = newsOffset + 1
                setNewsOffset(next)
                loadLiveNews({ forceRefresh: true, nextOffset: next })
              }}
              disabled={loadingNews}
              className="cozy-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingNews ? 'animate-spin' : ''}`} />
              {t('refreshNext', language)}
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {filteredNews.map((article) => {
              const explored = state.completedNewsIds.includes(article.id)
              return (
                <article
                  key={article.id}
                  className="cozy-card p-5 border-2 border-purple-200/80 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="sticker-badge text-xs font-bold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
                        {getLocalizedLabel(article.category, language)}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                        {article.isDemo === false ? t('liveNewsTag', language) : t('demoDigest', language)}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-purple-950 leading-snug">
                      {article.headline}
                    </h2>
                    <p className="text-xs sm:text-sm text-purple-900/75 leading-relaxed font-medium">
                      {article.summary}
                    </p>
                    <div className="p-3 rounded-2xl bg-[#EEFDF5] border border-emerald-200 text-xs text-emerald-950">
                      <span className="font-extrabold">{t('whyItMatters', language)}</span> {article.whyItMatters}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t-2 border-purple-100/70">
                    <span className="text-[11px] font-semibold text-purple-900/60">
                      {article.source} • {article.date}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setShareItem({
                            category: 'news',
                            title: article.headline,
                            content: article.summary,
                            metadata: { source: article.source, readUrl: article.readUrl },
                          })
                        }
                        className="cozy-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFF5F8] text-pink-700 text-xs font-bold border border-pink-200 cursor-pointer"
                      >
                        <Send className="w-3 h-3" /> {t('shareToRoomBtn', language)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(article)}
                        className="cozy-btn px-3.5 py-1.5 rounded-full bg-[#F7F3FF] text-violet-800 text-xs font-bold border border-purple-200 cursor-pointer"
                      >
                        {t('readMore', language)}
                      </button>
                      <button
                        type="button"
                        onClick={() => markNewsExplored(article)}
                        className={`cozy-btn px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          explored
                            ? 'bg-emerald-500 text-white'
                            : 'bg-gradient-to-r from-violet-500 to-pink-400 text-white'
                        }`}
                      >
                        {explored ? t('explored', language) : t('explorePts', language)}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {/* B. DID YOU KNOW? */}
      {activeSubTab === 'facts' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {FACT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setFactCategory(cat)
                  setFactCursor(0)
                }}
                className={`sticker-badge px-3.5 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                  factCategory === cat
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-[#FFFDF9] text-purple-900 border-purple-100'
                }`}
              >
                {getLocalizedLabel(cat, language)}
              </button>
            ))}
          </div>

          {/* Spotlight Fact */}
          <div className="cozy-card p-6 sm:p-8 border-2 border-emerald-200 bg-gradient-to-br from-[#EEFDF5] via-[#FFFDF9] to-[#FFFBEB] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="sticker-badge text-xs font-extrabold px-3.5 py-1 rounded-full bg-[#D1FAE5] text-emerald-900 border border-emerald-200">
                💡 {getLocalizedLabel(featuredFact.category, language)} •{' '}
                {factsHasLive ? t('liveDailyTag', language) : t('dailyCuratedTag', language)}
              </span>
              <span className="text-xs font-bold text-purple-900/60">
                {todayKey} • {filteredFacts.length}+ facts
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-purple-950">{featuredFact.title}</h2>
            <p className="text-sm sm:text-base text-purple-950/85 leading-relaxed font-medium">
              {featuredFact.explanation}
            </p>
            <p className="text-xs font-semibold text-purple-900/60">Source: {featuredFact.source}</p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={loadingFacts}
                onClick={() => {
                  const next = factCursor + 1
                  setFactCursor(next)
                  loadFacts({ forceRefresh: true, nextCursor: next })
                }}
                className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${loadingFacts ? 'animate-spin' : ''}`} /> {t('refreshNext', language)}
              </button>
              <button
                type="button"
                onClick={() => toggleSaveFact(featuredFact.id)}
                className={`cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full font-bold text-sm border-2 cursor-pointer ${
                  state.savedFactIds.includes(featuredFact.id)
                    ? 'bg-pink-500 text-white border-pink-500'
                    : 'bg-[#FFFDF9] text-purple-900 border-purple-200'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                {state.savedFactIds.includes(featuredFact.id) ? t('savedFavourite', language) : t('saveFavourite', language)}
              </button>
              <button
                type="button"
                onClick={() => shareFact(featuredFact)}
                className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F7F3FF] text-violet-800 border-2 border-purple-200 font-bold text-sm cursor-pointer"
              >
                <Share2 className="w-4 h-4" /> {t('shareFactBtn', language)}
              </button>
              <button
                type="button"
                onClick={() =>
                  setShareItem({
                    category: 'did_you_know',
                    title: featuredFact.title,
                    content: featuredFact.explanation,
                    metadata: { factCategory: featuredFact.category, source: featuredFact.source },
                  })
                }
                className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white font-bold text-sm shadow-sm cursor-pointer"
              >
                <Send className="w-4 h-4" /> {t('shareToRoomBtn', language)}
              </button>
            </div>
          </div>

          {/* Daily Fact Collection */}
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-purple-950">{t('dailyFactCollection', language)}</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFacts.map((fact) => {
                const saved = state.savedFactIds.includes(fact.id)
                return (
                  <div
                    key={fact.id}
                    className="cozy-card p-4 border-2 border-purple-100 space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-extrabold text-emerald-700">
                        {getLocalizedLabel(fact.category, language)}
                      </span>
                      <h4 className="font-extrabold text-sm text-purple-950">{fact.title}</h4>
                      <p className="text-xs text-purple-900/75 font-medium leading-relaxed">
                        {fact.explanation}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-purple-100">
                      <button
                        type="button"
                        onClick={() => toggleSaveFact(fact.id)}
                        className="text-xs font-bold text-pink-600 hover:underline cursor-pointer"
                      >
                        {saved ? `♥ ${t('saved', language)}` : `♡ ${t('saveFact', language)}`}
                      </button>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => shareFact(fact)}
                          className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                        >
                          {t('shareFactBtn', language)}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setShareItem({
                              category: 'did_you_know',
                              title: fact.title,
                              content: fact.explanation,
                              metadata: { factCategory: fact.category, source: fact.source },
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 hover:bg-purple-100 cursor-pointer"
                        >
                          <Send className="w-3 h-3" /> {t('shareToRoomBtn', language)}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* B2. DAILY RIDDLES */}
      {activeSubTab === 'riddles' && (
        <div className="space-y-6">
          <div className="cozy-card p-6 sm:p-8 border-2 border-pink-200 bg-gradient-to-br from-[#FFF5F8] via-[#FFFDF9] to-[#F7F3FF] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="sticker-badge text-xs font-extrabold px-3.5 py-1 rounded-full bg-pink-100 text-pink-800 border border-pink-200">
                🧩 {featuredRiddle.category || t('dailyRiddleTitle', language)} •{' '}
                {riddleHasLive ? t('liveDailyTag', language) : t('dailyCuratedTag', language)}
              </span>
              <span className="text-xs font-bold text-purple-900/60">
                {todayKey} • {DAILY_RIDDLES_BANK.length}+ riddles
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-purple-950 leading-snug">
              {featuredRiddle.riddle}
            </h2>

            {showRiddleHint && featuredRiddle.hint && (
              <p className="text-xs sm:text-sm font-semibold text-amber-800 bg-[#FFFBEB] p-3 rounded-2xl border border-amber-200">
                💡 {t('hintLabel', language)}: {featuredRiddle.hint}
              </p>
            )}

            {showRiddleAnswer && (
              <div className="animate-pop-in p-4 rounded-3xl bg-[#EEFDF5] border-2 border-emerald-200">
                <p className="text-sm font-extrabold text-emerald-900">
                  {t('answerLabel', language)} {featuredRiddle.answer}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowRiddleAnswer((v) => !v)}
                className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white font-bold text-sm cursor-pointer"
              >
                {showRiddleAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showRiddleAnswer ? t('hideAnswer', language) : t('revealAnswer', language)}
              </button>
              {featuredRiddle.hint && (
                <button
                  type="button"
                  onClick={() => setShowRiddleHint((v) => !v)}
                  className="cozy-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FFFBEB] text-amber-800 border-2 border-amber-200 font-bold text-sm cursor-pointer"
                >
                  💡 {showRiddleHint ? t('hideHint', language) : t('needHint', language)}
                </button>
              )}
              <button
                type="button"
                disabled={loadingRiddle}
                onClick={() => {
                  const next = riddleCursor + 1
                  setRiddleCursor(next)
                  setShowRiddleHint(false)
                  setShowRiddleAnswer(false)
                  loadRiddle({ forceRefresh: true, nextCursor: next })
                }}
                className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F7F3FF] text-violet-800 border-2 border-purple-200 font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${loadingRiddle ? 'animate-spin' : ''}`} /> {t('refreshNext', language)}
              </button>
              <button
                type="button"
                onClick={() =>
                  setShareItem({
                    category: 'riddle',
                    title: featuredRiddle.category || t('dailyRiddleTitle', language),
                    content: featuredRiddle.riddle,
                    metadata: { answer: featuredRiddle.answer, hint: featuredRiddle.hint },
                  })
                }
                className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FFF5F8] text-pink-700 border-2 border-pink-200 font-bold text-sm cursor-pointer"
              >
                <Send className="w-4 h-4" /> {t('shareToRoomBtn', language)}
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {riddlePool.slice(1, 7).map((item) => (
              <div
                key={item.id}
                className="cozy-card p-4 border-2 border-purple-100 space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <span className="text-[11px] font-extrabold text-pink-600">{item.category}</span>
                  <p className="text-sm font-extrabold text-purple-950">{item.riddle}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-purple-100">
                  <p className="text-xs font-bold text-emerald-700">
                    {t('answerLabel', language)} {item.answer}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setShareItem({
                        category: 'riddle',
                        title: item.category || t('dailyRiddleTitle', language),
                        content: item.riddle,
                        metadata: { answer: item.answer, hint: item.hint },
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 hover:bg-purple-100 cursor-pointer shrink-0"
                  >
                    <Send className="w-3 h-3" /> {t('shareToRoomBtn', language)}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* C. TODAY IN HISTORY */}
      {activeSubTab === 'history' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="sticker-badge px-4 py-1.5 rounded-full text-xs font-bold border-2 bg-amber-500 text-white border-amber-500">
              📅 {todayMonthDayLabel} • {historyHasLive ? 'Wikipedia On This Day' : t('dailyCuratedTag', language)}
            </span>
            <button
              type="button"
              disabled={loadingHistory}
              onClick={() => {
                const next = historyOffset + 1
                setHistoryOffset(next)
                loadHistory({ forceRefresh: true, nextOffset: next })
              }}
              className="cozy-btn inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
              {t('refreshNext', language)}
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {filteredHistory.map((ev) => (
              <article
                key={ev.id}
                className="cozy-card p-5 border-2 border-amber-200 bg-gradient-to-br from-[#FFFBEB] to-[#FFFDF9] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#FEF3C7] text-amber-900 border border-amber-200">
                    🏛️ {ev.region}
                  </span>
                  <span className="text-xs font-bold text-amber-800">{ev.date}</span>
                </div>
                <h3 className="text-lg font-extrabold text-purple-950">{ev.title}</h3>
                <p className="text-sm text-purple-900/80 font-medium leading-relaxed">
                  {ev.explanation}
                </p>
                <div className="p-3 rounded-2xl bg-[#FFFDF9] border border-amber-200 text-xs text-purple-950">
                  <span className="font-extrabold text-amber-800">{t('whyImportant', language)} </span>
                  {ev.whyImportant}
                </div>
                <p className="text-[11px] font-semibold text-purple-900/55">Source: {ev.source}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* D. DAILY QUIZ & E. BUDDY QUIZ RUNNER */}
      {(activeSubTab === 'quiz' || activeSubTab === 'buddy') && (
        <div className="space-y-5">
          {!quizSession ? (
            activeSubTab === 'quiz' ? (
              <div className="cozy-card p-6 border-2 border-pink-200 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-extrabold text-purple-950">
                      {t('dailyKnowledgeQuiz', language)}
                    </h2>
                    <p className="text-xs sm:text-sm text-purple-900/70 font-medium">
                      {t('quizSubtitle', language)}
                    </p>
                  </div>
                  <span className="sticker-badge text-xs font-bold px-3 py-1 rounded-full bg-[#EEFDF5] text-emerald-800 border border-emerald-200 self-start">
                    ✨ {t('pillZeroNegative', language)}
                  </span>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-purple-950 mb-1.5">{t('categoryLabel', language)}</label>
                    <select
                      value={quizCategory}
                      onChange={(e) => setQuizCategory(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-semibold"
                    >
                      {QUIZ_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {getLocalizedLabel(c, language)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-purple-950 mb-1.5">{t('difficultyLabel', language)}</label>
                    <select
                      value={quizDifficulty}
                      onChange={(e) => setQuizDifficulty(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-semibold"
                    >
                      {QUIZ_DIFFICULTIES.map((d) => (
                        <option key={d} value={d}>
                          {getLocalizedLabel(d, language)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-purple-950 mb-1.5">
                      {t('numQuestionsLabel', language)}
                    </label>
                    <select
                      value={quizCount}
                      onChange={(e) => setQuizCount(Number(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-semibold"
                    >
                      <option value={5}>5</option>
                      <option value={8}>8</option>
                      <option value={10}>10</option>
                    </select>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-purple-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={timerEnabled}
                    onChange={(e) => setTimerEnabled(e.target.checked)}
                    className="accent-violet-600 w-4 h-4"
                  />
                  {t('enableTimerLabel', language)}
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={loadingQuiz}
                    onClick={() =>
                      startQuiz({
                        category: quizCategory,
                        difficulty: quizDifficulty,
                        count: quizCount,
                      })
                    }
                    className="cozy-btn px-7 py-3 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold text-sm shadow-md shadow-pink-200/70 cursor-pointer disabled:opacity-60"
                  >
                    {loadingQuiz ? 'Loading Quiz...' : t('startQuizBtn', language)}
                  </button>
                  <button
                    type="button"
                    disabled={loadingQuiz}
                    onClick={() =>
                      startQuiz({
                        category: quizCategory,
                        difficulty: quizDifficulty,
                        count: quizCount,
                        forceRefresh: true,
                      })
                    }
                    className="cozy-btn inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#F7F3FF] text-violet-800 border-2 border-purple-200 font-bold text-sm cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingQuiz ? 'animate-spin' : ''}`} />
                    {t('refreshNext', language)}
                  </button>
                </div>
              </div>
            ) : (
              /* BUDDY QUIZ LOBBY */
              <div className="space-y-5">
                <div className="cozy-card p-6 border-2 border-purple-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-extrabold text-purple-950">
                        {t('buddyQuizTitle', language)}
                      </h2>
                      <p className="text-xs sm:text-sm text-purple-900/70 font-medium">
                        {t('buddyQuizSub', language)}
                      </p>
                    </div>
                    {userRooms.length > 0 && (
                      <select
                        value={buddyRoom?.id || ''}
                        onChange={(e) => setBuddyRoomId(e.target.value)}
                        className="px-4 py-2 rounded-full bg-[#FAF7F2] border-2 border-purple-200 text-sm font-bold"
                      >
                        {userRooms.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.code})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {!buddyRoom ? (
                    <p className="text-sm text-purple-900/70 font-semibold">
                      Join or create a room first to play Buddy Quiz with family or friends!
                    </p>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          startQuiz({
                            category: 'Mixed Quiz',
                            difficulty: 'Beginner',
                            count: 5,
                            roomId: buddyRoom.id,
                          })
                        }
                        className="cozy-btn px-7 py-3 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold text-sm cursor-pointer"
                      >
                        Play {buddyRoom.name}&apos;s Buddy Quiz →
                      </button>

                      {/* Friendly Room Leaderboard */}
                      <div className="pt-4 border-t-2 border-purple-100 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-extrabold text-purple-950">
                            Friendly Room Quiz Board
                          </h3>
                          <span className="text-xs font-extrabold text-emerald-700">
                            Total Room Score:{' '}
                            {buddyAttempts.reduce((sum, a) => sum + a.pointsEarned, 0)} pts
                          </span>
                        </div>
                        <div className="space-y-2">
                          {buddyRoom.memberIds.map((memberId) => {
                            const member = allRoomUsers.find((u) => u.id === memberId)
                            if (!member) return null
                            const latest = buddyAttempts.find((a) => a.userId === memberId)
                            return (
                              <div
                                key={member.id}
                                className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF7F2] border border-purple-100"
                              >
                                <div className="flex items-center gap-3">
                                  <AvatarBadge avatarId={member.avatarId} size="sm" name={member.name} />
                                  <div>
                                    <p className="text-sm font-extrabold text-purple-950">
                                      {member.name}
                                    </p>
                                    <p className="text-xs text-purple-900/60 font-semibold">
                                      {latest
                                        ? `Participated • ${latest.score}/${latest.totalQuestions} correct`
                                        : 'Ready to play whenever free'}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
                                  {latest ? `+${latest.pointsEarned} pts` : 'Invited'}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          ) : !quizSession.finished ? (
            /* ACTIVE QUIZ CARD */
            <div className="cozy-card p-6 border-2 border-purple-200 space-y-5 animate-pop-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
                  {t('questionOf', language, {
                    current: quizSession.index + 1,
                    total: quizSession.questions.length,
                  })}{' '}
                  • {getLocalizedLabel(quizSession.category, language)}
                </span>
                <div className="flex items-center gap-2">
                  {timerEnabled && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                      <Clock className="w-3.5 h-3.5" /> {secondsLeft}s
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setQuizSession(null)}
                    className="text-xs font-bold text-purple-700 hover:underline cursor-pointer"
                  >
                    {t('exitQuiz', language)}
                  </button>
                </div>
              </div>

              {(() => {
                const rawQ = quizSession.questions[quizSession.index]
                const bankQ = QUIZ_QUESTIONS_BANK.find((item) => item.id === rawQ.id) || rawQ
                const q = localizeItem(bankQ, language)
                const picked = quizSession.answers[quizSession.index]
                const answered = picked !== undefined
                return (
                  <div className="space-y-4">
                    <h3 className="text-xl font-extrabold text-purple-950">{q.question}</h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {q.options.map((opt, idx) => {
                        const isAnswer = idx === q.correctIndex
                        let cls =
                          'bg-[#FAF7F2] border-purple-100 hover:border-pink-300 hover:bg-[#FFF5F8] text-purple-950'
                        if (answered) {
                          if (isAnswer) cls = 'bg-[#EEFDF5] border-emerald-400 text-emerald-950 font-extrabold'
                          else if (picked === idx) cls = 'bg-[#FFFBEB] border-amber-300 text-amber-950'
                          else cls = 'bg-[#FAF7F2] border-purple-100 opacity-60'
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={answered}
                            onClick={() => answerQuizQuestion(idx)}
                            className={`cozy-btn p-4 rounded-2xl border-2 text-left text-sm font-bold cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>

                    {answered && (
                      <div className="animate-pop-in p-4 rounded-3xl bg-[#EEFDF5] border-2 border-emerald-200 space-y-2">
                        <p className="text-xs font-extrabold text-emerald-800">
                          {picked === q.correctIndex
                            ? t('greatJob', language)
                            : t('goodCuriosity', language)}
                        </p>
                        <p className="text-xs sm:text-sm text-purple-950/85 font-medium">
                          {q.explanation}
                        </p>
                        <button
                          type="button"
                          onClick={nextQuizStep}
                          className="cozy-btn mt-1 px-6 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs sm:text-sm font-bold cursor-pointer"
                        >
                          {quizSession.index >= quizSession.questions.length - 1
                            ? t('finishViewScore', language)
                            : t('nextQuestion', language)}
                        </button>
                      </div>
                    )}
                  </div>
                )
              })()}
            </div>
          ) : (
            /* QUIZ FINISHED SUMMARY */
            <div className="cozy-card p-8 border-2 border-emerald-200 bg-gradient-to-br from-[#EEFDF5] to-[#FFFDF9] text-center space-y-4 animate-pop-in">
              <div className="w-16 h-16 rounded-full bg-[#D1FAE5] flex items-center justify-center mx-auto">
                <Trophy className="w-8 h-8 text-emerald-700" />
              </div>
              <h2 className="text-2xl font-extrabold text-purple-950">
                {t('wonderfulCuriosity', language)}
              </h2>
              <p className="text-base font-bold text-emerald-800">
                {t('quizResultSummary', language, {
                  score: quizSession.score,
                  total: quizSession.questions.length,
                })}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    startQuiz({
                      category: quizSession.category,
                      difficulty: quizSession.difficulty,
                      count: quizSession.questions.length,
                      roomId: quizSession.roomId,
                    })
                  }
                  className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FFFDF9] border-2 border-purple-200 text-purple-950 font-bold text-sm cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> {t('retryQuiz', language)}
                </button>
                <button
                  type="button"
                  onClick={() => setQuizSession(null)}
                  className="cozy-btn px-6 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white font-bold text-sm cursor-pointer"
                >
                  {t('done', language)}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* F. LEARNING HISTORY */}
      {activeSubTab === 'learning' && (
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Previous Quizzes */}
          <div className="cozy-card p-5 border-2 border-purple-200/80 space-y-3">
            <h2 className="text-lg font-extrabold text-purple-950">
              {t('previousQuizzes', language)} ({myQuizzes.length})
            </h2>
            {myQuizzes.length === 0 ? (
              <p className="text-xs font-semibold text-purple-900/65">
                Complete a Daily Quiz or Buddy Quiz to see your history and retry anytime!
              </p>
            ) : (
              <div className="space-y-2">
                {myQuizzes.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF7F2] border border-purple-100"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-purple-950">
                        {q.category} ({q.difficulty})
                      </p>
                      <p className="text-xs text-purple-900/65 font-semibold">
                        Score: {q.score}/{q.totalQuestions} • +{q.pointsEarned} pts • {q.dateKey}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSubTab('quiz')
                        startQuiz({
                          category: q.category,
                          difficulty: q.difficulty,
                          count: q.totalQuestions,
                          roomId: q.roomId,
                        })
                      }}
                      className="cozy-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F7F3FF] text-violet-800 text-xs font-bold border border-purple-200 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Retry
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Facts & Explored News */}
          <div className="space-y-5">
            <div className="cozy-card p-5 border-2 border-emerald-200/80 space-y-3">
              <h2 className="text-lg font-extrabold text-purple-950">
                {t('savedFactsTitle', language)} ({state.savedFactIds.length})
              </h2>
              <div className="space-y-2">
                {DAILY_FACTS_BANK.filter((f) => state.savedFactIds.includes(f.id))
                  .map((f) => localizeItem(f, language))
                  .map((fact) => (
                  <div
                    key={fact.id}
                    className="p-3 rounded-2xl bg-[#EEFDF5] border border-emerald-200 text-xs"
                  >
                    <p className="font-extrabold text-purple-950">{fact.title}</p>
                    <p className="text-purple-900/75 mt-0.5 font-medium">{fact.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="cozy-card p-5 border-2 border-amber-200/80 space-y-3">
              <h2 className="text-lg font-extrabold text-purple-950">
                {t('exploredNewsTitle', language)} ({state.completedNewsIds.length})
              </h2>
              {state.completedNewsIds.length === 0 ? (
                <p className="text-xs font-semibold text-purple-900/65">
                  {language === 'te'
                    ? 'ఇక్కడ సేవ్ చేయడానికి ఏదైనా వార్తపై "+10 పాయింట్లు చదవండి" నొక్కండి.'
                    : 'Tap "+10 pts Explore" on any Daily News digest to collect it here.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {state.completedNewsIds.map((newsId) => {
                    const demoArt = DEMO_NEWS_ARTICLES.find((n) => n.id === newsId)
                    const headline = demoArt
                      ? localizeItem(demoArt, language).headline
                      : state.exploredNewsById?.[newsId] || newsId
                    return (
                      <div
                        key={newsId}
                        className="p-3 rounded-2xl bg-[#FFFBEB] border border-amber-200 text-xs font-bold text-purple-950"
                      >
                        ✓ {headline}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* News Article Read More Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/35 backdrop-blur-xs">
          <div className="cozy-card max-w-lg w-full p-6 border-2 border-pink-200 shadow-2xl space-y-4 animate-pop-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
                  {getLocalizedLabel(activeArticle.category, language)} •{' '}
                  {activeArticle.isDemo === false ? t('liveNewsTag', language) : t('demoDigest', language)}
                </span>
                <h3 className="text-xl font-extrabold text-purple-950 mt-1">
                  {activeArticle.headline}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="p-2 rounded-full hover:bg-[#FFF5F8] cursor-pointer"
                aria-label="Close article"
              >
                <X className="w-5 h-5 text-purple-900" />
              </button>
            </div>
            <p className="text-sm text-purple-950/85 leading-relaxed font-medium">
              {activeArticle.summary}
            </p>
            <div className="p-4 rounded-3xl bg-[#F7F3FF] border-2 border-purple-100">
              <p className="text-xs font-extrabold text-violet-800 mb-1">{t('whyNewsMatters', language)}</p>
              <p className="text-xs text-purple-950/80 leading-relaxed font-medium">
                {activeArticle.whyItMatters}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-purple-100">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-purple-900/60">
                  {activeArticle.source} • {activeArticle.date}
                </span>
                {activeArticle.readUrl &&
                  activeArticle.readUrl !== '#live' &&
                  activeArticle.readUrl !== '#demo-article' && (
                    <a
                      href={activeArticle.readUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-violet-700 hover:underline"
                    >
                      {t('openSourceArticle', language)} <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
              </div>
              <button
                type="button"
                onClick={() => {
                  markNewsExplored(activeArticle)
                  setSelectedArticle(null)
                }}
                className="cozy-btn px-4 py-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs font-bold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 inline mr-1" /> {t('markExploredBtn', language)}
              </button>
            </div>
          </div>
        </div>
      )}

      <ShareToRoomModal
        open={Boolean(shareItem)}
        onClose={() => setShareItem(null)}
        item={shareItem}
        rooms={userRooms}
        language={language}
        onShare={shareKnowledgeItemToRooms}
        onToast={addToast}
      />
    </div>
  )
}
