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
  Check,
  Clock,
  RotateCcw,
  Sparkles,
  X,
  Trophy,
  ExternalLink,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  NEWS_CATEGORIES,
  DEMO_NEWS_ARTICLES,
  FACT_CATEGORIES,
  DAILY_FACTS_BANK,
  TODAY_IN_HISTORY_EVENTS,
  QUIZ_CATEGORIES,
  QUIZ_DIFFICULTIES,
  QUIZ_QUESTIONS_BANK,
  buildQuizQuestions,
} from '../data/knowledgeHubData'
import { getLocalizedLabel, localizeItem, t } from '../data/i18n'
import { isLiveNewsConfigured, fetchLiveNewsArticles } from '../lib/liveIntegrations'
import { AvatarBadge } from '../components/AvatarBadge'
import { GreetingBuddyMascot } from '../components/CuteMascots'

export function KnowledgeHubPage() {
  const {
    state,
    language,
    currentUser,
    allRoomUsers,
    userRooms,
    toggleSaveFact,
    markNewsExplored,
    recordQuizAttempt,
    addToast,
  } = useApp()

  const [activeSubTab, setActiveSubTab] = useState('news') // 'news' | 'facts' | 'history' | 'quiz' | 'buddy' | 'learning'

  // News state
  const [newsCategory, setNewsCategory] = useState('All')
  const [selectedArticle, setSelectedArticle] = useState(null)
  const [liveNews, setLiveNews] = useState([])
  const [usingLiveNews, setUsingLiveNews] = useState(false)
  const [loadingNews, setLoadingNews] = useState(false)

  const loadLiveNews = useCallback(async () => {
    if (!isLiveNewsConfigured) {
      setUsingLiveNews(false)
      setLiveNews([])
      return
    }
    setLoadingNews(true)
    const res = await fetchLiveNewsArticles({ category: newsCategory, language })
    setLoadingNews(false)
    if (res.ok && res.articles.length > 0) {
      setLiveNews(res.articles)
      setUsingLiveNews(true)
    } else {
      setUsingLiveNews(false)
      setLiveNews([])
    }
  }, [newsCategory, language])

  useEffect(() => {
    loadLiveNews()
  }, [loadLiveNews])

  // Did You Know state
  const [factCategory, setFactCategory] = useState('All')
  const [factCursor, setFactCursor] = useState(0)

  // Today in History filter
  const [historyDateFilter, setHistoryDateFilter] = useState('December 11')

  // Daily Quiz state
  const [quizCategory, setQuizCategory] = useState('Mixed Quiz')
  const [quizDifficulty, setQuizDifficulty] = useState('Beginner')
  const [quizCount, setQuizCount] = useState(5)
  const [timerEnabled, setTimerEnabled] = useState(false)
  const [quizSession, setQuizSession] = useState(null) // { questions, index, answers, score, finished, roomId }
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

  const filteredNews = usingLiveNews
    ? liveNews
    : DEMO_NEWS_ARTICLES.filter(
        (a) => newsCategory === 'All' || a.category === newsCategory
      ).map((a) => localizeItem(a, language))

  const filteredFacts = DAILY_FACTS_BANK.filter(
    (f) => factCategory === 'All' || f.category === factCategory
  ).map((f) => localizeItem(f, language))
  const featuredFact = filteredFacts[factCursor % Math.max(1, filteredFacts.length)] || localizeItem(DAILY_FACTS_BANK[0], language)

  const filteredHistory = TODAY_IN_HISTORY_EVENTS.filter(
    (e) => historyDateFilter === 'All' || e.date === historyDateFilter
  ).map((e) => localizeItem(e, language))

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

  const startQuiz = ({ category, difficulty, count, roomId = null }) => {
    const questions = buildQuizQuestions({ category, difficulty, count, lang: language })
    setQuizSession({
      questions,
      index: 0,
      answers: {},
      score: 0,
      finished: false,
      category,
      difficulty,
      roomId,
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
          {usingLiveNews ? `🌐 ${t('liveNewsTag', language)}` : `🌼 ${t('demoMode', language)}`}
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

            {isLiveNewsConfigured && (
              <button
                type="button"
                onClick={loadLiveNews}
                disabled={loadingNews}
                className="cozy-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingNews ? 'animate-spin' : ''}`} />
                {t('refreshNews', language)}
              </button>
            )}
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
                    <div className="flex items-center gap-2">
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
                💡 {getLocalizedLabel(featuredFact.category, language)}
              </span>
              <span className="text-xs font-bold text-purple-900/60">
                {(factCursor % filteredFacts.length) + 1} / {filteredFacts.length}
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
                onClick={() => setFactCursor((c) => c + 1)}
                className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-white font-bold text-sm cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" /> {t('nextFact', language)}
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
                    <div className="flex items-center justify-between pt-2 border-t border-purple-100">
                      <button
                        type="button"
                        onClick={() => toggleSaveFact(fact.id)}
                        className="text-xs font-bold text-pink-600 hover:underline cursor-pointer"
                      >
                        {saved ? `♥ ${t('saved', language)}` : `♡ ${t('saveFact', language)}`}
                      </button>
                      <button
                        type="button"
                        onClick={() => shareFact(fact)}
                        className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                      >
                        {t('shareFactBtn', language)}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* C. TODAY IN HISTORY */}
      {activeSubTab === 'history' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {['December 11', 'December 10', 'All'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setHistoryDateFilter(d)}
                className={`sticker-badge px-4 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                  historyDateFilter === d
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-[#FFFDF9] text-purple-900 border-purple-100'
                }`}
              >
                {d === 'December 11' ? 'Today (December 11)' : d}
              </button>
            ))}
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

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      startQuiz({
                        category: quizCategory,
                        difficulty: quizDifficulty,
                        count: quizCount,
                      })
                    }
                    className="cozy-btn px-7 py-3 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold text-sm shadow-md shadow-pink-200/70 cursor-pointer"
                  >
                    {t('startQuizBtn', language)}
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
    </div>
  )
}
