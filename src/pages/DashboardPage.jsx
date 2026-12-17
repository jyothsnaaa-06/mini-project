import React, { useState } from 'react'
import {
  Newspaper,
  Lightbulb,
  Landmark,
  HelpCircle,
  CheckCircle2,
  HeartPulse,
  Users,
  Trophy,
  BarChart3,
  ArrowRight,
  Bookmark,
  Droplets,
  Footprints,
  Moon,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  X,
  SkipForward,
  Check,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { DEMO_DASHBOARD_PREVIEW, CHALLENGE_CATEGORIES } from '../data/demoData'
import { localizeItem, t } from '../data/i18n'
import {
  getTodayKey,
  getFormattedTodayLabel,
  getRoomChallengesForDate,
  getRoomMysteryForDate,
} from '../data/challengesData'
import { AvatarBadge } from '../components/AvatarBadge'
import {
  GreetingBuddyMascot,
  CozyStreakMascot,
  MysteryBoxMascot,
} from '../components/CuteMascots'

export function DashboardPage({ onNavigate }) {
  const {
    state,
    language,
    currentUser,
    currentWellness,
    userRooms,
    toggleHabitStatus,
    addWaterGlass,
    nextFact,
    toggleSaveFact,
    revealRoomMystery,
    revealMysteryPreview,
    getRoomProgress,
    setSleepCheckIn,
    toggleStreakPause,
    addToast,
  } = useApp()

  const [newsModalOpen, setNewsModalOpen] = useState(false)
  const [warmupAnswer, setWarmupAnswer] = useState(null)

  const today = getTodayKey()
  const todayLabel = getFormattedTodayLabel(language)
  const primaryRoom = userRooms[0] || null
  const equipped = state.equippedRewardsByUser?.[currentUser.id] || {}

  const primaryDailyChallenges = primaryRoom
    ? getRoomChallengesForDate(primaryRoom, today, state.customRoomChallenges, language).dailyChallenges.slice(0, 3)
    : []
  const primaryMystery = primaryRoom ? getRoomMysteryForDate(primaryRoom, today, language) : null
  const primaryMysteryRevealed = primaryRoom
    ? Boolean(state.mysteryReveals[`${currentUser.id}:${primaryRoom.id}:${today}`])
    : state.mysteryRevealedToday

  const currentFact = localizeItem(
    DEMO_DASHBOARD_PREVIEW.dailyFacts[
      state.factIndex % DEMO_DASHBOARD_PREVIEW.dailyFacts.length
    ],
    language
  )
  const isFactSaved = state.savedFactIds.includes(currentFact.id)
  const news = localizeItem(DEMO_DASHBOARD_PREVIEW.newsPreview, language)
  const history = localizeItem(DEMO_DASHBOARD_PREVIEW.historyToday, language)
  const warmupQuiz = localizeItem(DEMO_DASHBOARD_PREVIEW.warmupQuiz, language)

  const waterPct = Math.min(
    100,
    Math.round((currentWellness.waterGlasses / Math.max(1, currentWellness.waterGoal)) * 100)
  )
  const stepsPct = Math.min(
    100,
    Math.round((currentWellness.stepsToday / Math.max(1, currentWellness.stepsGoal)) * 100)
  )
  const visibleHabits = currentWellness.habits.filter((h) => !h.paused)
  const completedHabitsCount = visibleHabits.filter((h) => h.status === 'completed').length

  const warmupOptions = warmupQuiz.options

  const handleWarmupPick = (optId) => {
    setWarmupAnswer(optId)
    if (optId === 'a') {
      addToast(
        language === 'te'
          ? 'సరైన సమాధానం! శుక్ర గ్రహం ఒక భ్రమణానికి 243 రోజులు తీసుకుంటుంది.'
          : 'Spot on! Venus takes 243 Earth days for one rotation.',
        'success'
      )
    } else {
      addToast(
        language === 'te'
          ? 'మంచి ప్రయత్నం! శుక్ర గ్రహంపై రోజు సంవత్సరం కంటే పెద్దది (నెగటివ్ మార్కులు లేవు!).'
          : 'Good try! Fun fact: Venus actually has the longest day (zero negative marking!).',
        'info'
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Welcome Message + Gentle Daily Guidance */}
      <section
        className={`rounded-[2rem] bg-gradient-to-r ${
          equipped.theme || 'from-[#EFE7FF] via-[#FCE7F3] to-[#FEF3C7]'
        } border-2 border-pink-200/80 p-6 sm:p-7 text-purple-950 shadow-lg shadow-pink-100/60`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <AvatarBadge
              avatarId={currentUser.avatarId}
              size="lg"
              name={currentUser.name}
              frameClass={equipped.frame || ''}
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="sticker-badge inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FFFDF9]/90 text-pink-600 border border-pink-200">
                  ✨ {currentUser.category} Space • {todayLabel}
                </span>
                {equipped.title && (
                  <span className="sticker-badge inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-700 border border-purple-200">
                    {equipped.title}
                  </span>
                )}
                {equipped.decoration && (
                  <span className="sticker-badge inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                    {equipped.decoration}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-purple-950">
                {t('welcomeBackName', language, { name: currentUser.name.split(' ')[0] })}
              </h1>
              <p className="text-sm sm:text-base text-purple-900/80 max-w-xl font-medium">
                {t('dashboardGuidanceA', language)}{' '}
                <span className="font-extrabold text-violet-700">{t('dashboardGuidanceHighlight', language)}</span>{' '}
                {t('dashboardGuidanceB', language)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <GreetingBuddyMascot className="w-16 h-16 hidden sm:block" />
            <button
              type="button"
              onClick={() => onNavigate('rooms')}
              className="cozy-btn px-5 py-3 rounded-full bg-[#FFFDF9] hover:bg-[#F7F3FF] text-violet-700 border-2 border-purple-200 font-bold text-sm shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4 text-pink-500" />
              {t('navRooms', language)} ({userRooms.length})
            </button>
          </div>
        </div>
      </section>

      {/* Row: 2. Today's Streak | 4. Mystery Challenge | 12. Points & Rewards */}
      <section className="grid md:grid-cols-3 gap-5">
        {/* 2. Today's Streak */}
        <div className="cozy-card p-5 border-2 border-amber-200/80 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="sticker-badge inline-block text-[11px] font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full bg-[#FFFBEB] text-amber-700 border border-amber-200">
                {t('todaysStreak', language)}
              </span>
              <h2 className="text-2xl font-extrabold text-purple-950 mt-2">
                {currentUser.streakPaused
                  ? t('pausedGently', language)
                  : `${currentUser.currentStreak} ${t('daysUnit', language)}`}
              </h2>
              <p className="text-xs text-purple-900/65 mt-0.5 font-semibold">
                {t('longestStreak', language)}: {currentUser.longestStreak} {t('daysUnit', language)} • {t('badgesStaySafe', language)}
              </p>
            </div>
            <CozyStreakMascot className="w-14 h-14" />
          </div>

          <div className="flex items-center justify-between pt-3 border-t-2 border-amber-100/70">
            <span className="text-xs text-purple-900/70 font-semibold">
              {currentUser.streakPaused ? t('resumeWhenReady', language) : t('oneActivityGlow', language)}
            </span>
            <button
              type="button"
              onClick={toggleStreakPause}
              className="cozy-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#FFFBEB] text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer"
            >
              {currentUser.streakPaused ? (
                <>
                  <PlayCircle className="w-3.5 h-3.5" /> {t('resume', language)}
                </>
              ) : (
                <>
                  <PauseCircle className="w-3.5 h-3.5" /> {t('pause', language)}
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4. Mystery Challenge of the Day (Live Room Mystery) */}
        <div className="cozy-card bg-gradient-to-br from-[#F7F3FF] via-[#FFFDF9] to-[#FFF5F8] p-5 border-2 border-purple-200/90 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="sticker-badge inline-block text-[11px] font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full bg-[#F7F3FF] text-violet-700 border border-purple-200">
                {t('mysteryTitle', language)}
              </span>
              <h2 className="text-lg font-extrabold text-purple-950 mt-2">
                {primaryMysteryRevealed && primaryMystery
                  ? primaryMystery.title
                  : primaryRoom
                    ? `${primaryRoom.name} Surprise`
                    : 'Surprise Awaits'}
              </h2>
            </div>
            <MysteryBoxMascot className="w-14 h-14" revealed={primaryMysteryRevealed} />
          </div>

          {primaryMysteryRevealed && primaryMystery ? (
            <div className="animate-pop-in p-3.5 rounded-3xl bg-[#FFFDF9] border-2 border-pink-200 text-xs text-purple-950 space-y-2">
              <p className="font-bold text-violet-800">{primaryMystery.prompt}</p>
              <button
                type="button"
                onClick={() => onNavigate('rooms')}
                className="text-xs font-extrabold text-pink-600 hover:underline cursor-pointer"
              >
                Answer &amp; earn +{primaryMystery.points} pts (+{primaryMystery.teamBonus} Team Bonus) →
              </button>
            </div>
          ) : (
            <p className="text-xs text-purple-900/70 leading-relaxed font-semibold">
              {t('mysteryPromptWait', language, { room: primaryRoom ? primaryRoom.name : 'your room' })}
            </p>
          )}

          {!primaryMysteryRevealed && (
            <button
              type="button"
              onClick={() =>
                primaryRoom ? revealRoomMystery(primaryRoom.id) : revealMysteryPreview()
              }
              className="cozy-btn w-full py-2.5 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white text-sm font-bold shadow-md shadow-purple-200/60 cursor-pointer"
            >
              {t('revealMystery', language)}
            </button>
          )}
        </div>

        {/* 12. Points and Rewards */}
        <div className="cozy-card p-5 border-2 border-emerald-200/80 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="sticker-badge inline-block text-[11px] font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full bg-[#EEFDF5] text-emerald-700 border border-emerald-200">
                {t('pointsAndRewards', language)}
              </span>
              <h2 className="text-2xl font-extrabold text-purple-950 mt-2">
                {currentUser.points} {t('pointsWord', language)}
              </h2>
              <p className="text-xs text-purple-900/65 mt-0.5 font-semibold">
                {currentUser.weeklyPoints} pts {t('thisWeek', language)} • {currentUser.badges.length} {t('badgesEarned', language)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#EEFDF5] border-2 border-emerald-200 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-emerald-600" />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {currentUser.badges.map((badge) => (
              <span
                key={badge}
                className="sticker-badge text-[11px] font-bold px-3 py-1 rounded-full bg-[#EEFDF5] text-emerald-800 border border-emerald-200"
              >
                🏅 {badge}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Row: 3. Daily Challenges & 11. My Rooms */}
      <section className="grid lg:grid-cols-12 gap-5">
        {/* 3. Daily Challenges (Live from Primary Room) */}
        <div className="lg:col-span-7 cozy-card p-5 sm:p-6 border-2 border-purple-200/80 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
                {t('dailyChallenges', language)} {primaryRoom ? `• ${primaryRoom.name}` : ''}
              </span>
              <h2 className="text-lg font-extrabold text-purple-950">
                {t('recommendedToday', language)}
              </h2>
            </div>
            <span className="sticker-badge text-xs font-bold px-3 py-1 rounded-full bg-[#FFF5F8] text-pink-700 border border-pink-200">
              {t('optionalAndFun', language)}
            </span>
          </div>

          {primaryDailyChallenges.length === 0 ? (
            <div className="p-4 rounded-3xl bg-[#FAF7F2] border-2 border-purple-100 text-xs font-semibold text-purple-900/75">
              Join or create a room to get shared daily challenges across all 5 categories!
            </div>
          ) : (
            <div className="grid sm:grid-cols-3 gap-3">
              {primaryDailyChallenges.map((ch) => {
                const rawCat =
                  CHALLENGE_CATEGORIES.find((c) => c.id === ch.categoryId) ||
                  CHALLENGE_CATEGORIES[0]
                const cat = localizeItem(rawCat, language)
                const done = state.roomCompletions.some(
                  (c) =>
                    c.roomId === primaryRoom.id &&
                    c.userId === currentUser.id &&
                    c.challengeId === ch.id &&
                    c.dateKey === today &&
                    c.status === 'completed'
                )
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onNavigate('rooms')}
                    className={`cozy-btn text-left p-4 rounded-3xl border-2 flex flex-col justify-between gap-2 cursor-pointer ${
                      done
                        ? 'bg-[#EEFDF5] border-emerald-200'
                        : 'bg-[#FAF7F2] border-purple-100 hover:border-pink-200'
                    }`}
                  >
                    <span className="text-[11px] font-extrabold text-violet-800">
                      {cat.emoji} {cat.name}
                    </span>
                    <p className="text-sm font-extrabold text-purple-950 line-clamp-2">{ch.title}</p>
                    <span className="text-[11px] font-bold text-emerald-700">
                      {done ? '✓ Completed' : `+${ch.points} pts • Play →`}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t-2 border-purple-100/70 text-xs text-purple-900/70 font-semibold">
            <span>{t('identicalSetNote', language)}</span>
            <button
              type="button"
              onClick={() => onNavigate('rooms')}
              className="cozy-btn font-extrabold text-violet-700 px-3 py-1 rounded-full bg-[#F7F3FF] hover:bg-purple-100 inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              {t('openRoomChallenges', language)} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 11. My Rooms */}
        <div className="lg:col-span-5 cozy-card p-5 sm:p-6 border-2 border-pink-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-pink-600">{t('navRooms', language)}</span>
              <h2 className="text-lg font-extrabold text-purple-950">{t('friendsFamilyCircles', language)}</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('rooms')}
              className="cozy-btn text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#FFF5F8] text-pink-700 border border-pink-200 hover:bg-pink-100 cursor-pointer"
            >
              {t('manageRooms', language)}
            </button>
          </div>

          {userRooms.length === 0 ? (
            <div className="p-5 rounded-3xl bg-[#FAF7F2] border-2 border-purple-100 text-center space-y-2">
              <p className="text-sm font-semibold text-purple-900/75">You haven&apos;t joined a room yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('rooms')}
                className="cozy-btn px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs font-bold cursor-pointer"
              >
                Create or Join a Room
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {userRooms.slice(0, 2).map((room) => {
                const prog = getRoomProgress(room.id)
                return (
                  <div
                    key={room.id}
                    onClick={() => onNavigate('rooms')}
                    className="cozy-btn p-4 rounded-3xl border-2 border-purple-100 hover:border-pink-300 bg-gradient-to-r from-[#FFFDF9] to-[#FFF5F8] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-extrabold text-sm text-purple-950 truncate">{room.name}</p>
                      <p className="text-xs text-purple-900/65 font-semibold">
                        {room.type} • Code: <span className="font-mono font-extrabold text-violet-700">{room.code}</span> •{' '}
                        {prog?.completionPct || 0}% today
                      </p>
                    </div>
                    <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200 shrink-0">
                      🔥 {room.currentStreak}d
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Row: 5. Daily News | 6. Did You Know? | 7. Today in History */}
      <section className="grid lg:grid-cols-3 gap-5">
        {/* 5. Daily News */}
        <article className="cozy-card p-5 border-2 border-purple-200/80 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-700">
                <Newspaper className="w-4 h-4" /> {t('dailyNews', language)}
              </span>
              <span className="sticker-badge text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                {t('demoDigest', language)}
              </span>
            </div>
            <h3 className="font-extrabold text-base text-purple-950 leading-snug">{news.headline}</h3>
            <p className="text-xs text-purple-900/75 leading-relaxed font-medium">{news.summary}</p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t-2 border-purple-100/60">
            <span className="text-[11px] font-semibold text-purple-800/55">{news.date}</span>
            <button
              type="button"
              onClick={() => setNewsModalOpen(true)}
              className="cozy-btn text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-[#F7F3FF] text-violet-700 hover:bg-purple-100 cursor-pointer"
            >
              {t('readMore', language)} →
            </button>
          </div>
        </article>

        {/* 6. Did You Know? */}
        <article className="cozy-card bg-gradient-to-br from-[#EEFDF5] to-[#FFFDF9] p-5 border-2 border-emerald-200/90 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                <Lightbulb className="w-4 h-4" /> {t('didYouKnow', language)}
              </span>
              <span className="sticker-badge text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-emerald-900 border border-emerald-200">
                {currentFact.category}
              </span>
            </div>
            <h3 className="font-extrabold text-base text-purple-950 leading-snug">{currentFact.title}</h3>
            <p className="text-xs text-purple-900/75 leading-relaxed font-medium">{currentFact.explanation}</p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t-2 border-emerald-100">
            <button
              type="button"
              onClick={() => toggleSaveFact(currentFact.id)}
              className={`cozy-btn inline-flex items-center gap-1 text-xs font-bold px-3.5 py-1.5 rounded-full cursor-pointer ${
                isFactSaved
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : 'bg-[#FFFDF9] text-emerald-800 border border-emerald-200 hover:bg-emerald-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" /> {isFactSaved ? t('saved', language) : t('saveFact', language)}
            </button>
            <button
              type="button"
              onClick={nextFact}
              className="cozy-btn inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 bg-[#FFFDF9] border border-emerald-200 px-3.5 py-1.5 rounded-full hover:bg-emerald-100 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> {t('nextFact', language)}
            </button>
          </div>
        </article>

        {/* 7. Today in History */}
        <article className="cozy-card bg-gradient-to-br from-[#FFFBEB] to-[#FFFDF9] p-5 border-2 border-amber-200/90 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-700">
                <Landmark className="w-4 h-4" /> {t('todayInHistory', language)}
              </span>
              <span className="sticker-badge text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-amber-900 border border-amber-200">
                {history.date}
              </span>
            </div>
            <h3 className="font-extrabold text-base text-purple-950 leading-snug">{history.title}</h3>
            <p className="text-xs text-purple-900/75 leading-relaxed font-medium">{history.explanation}</p>
          </div>
          <p className="text-[11px] text-purple-900/70 pt-3 border-t-2 border-amber-100 font-semibold">
            <span className="font-extrabold text-amber-800">{t('whyItMatters', language)}</span> {history.whyImportant}
          </p>
        </article>
      </section>

      {/* Row: 8. Daily Quiz | 9. Personal Habits | 10. Wellness Trackers */}
      <section className="grid lg:grid-cols-3 gap-5">
        {/* 8. Daily Quiz */}
        <div className="cozy-card p-5 border-2 border-pink-200/80 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-pink-600">
              <HelpCircle className="w-4 h-4" /> {t('dailyQuizWarmup', language)}
            </span>
            <span className="sticker-badge text-[11px] font-bold text-emerald-800 bg-[#EEFDF5] border border-emerald-200 px-2.5 py-0.5 rounded-full">
              {t('pillZeroNegative', language)}
            </span>
          </div>
          <p className="text-sm font-extrabold text-purple-950">
            {warmupQuiz.question}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {warmupOptions.map((opt) => {
              const picked = warmupAnswer === opt.id
              const isCorrect = opt.id === 'a'
              let cls = 'bg-[#FAF7F2] border-purple-100 text-purple-950 hover:border-pink-300'
              if (warmupAnswer) {
                if (isCorrect) cls = 'bg-[#EEFDF5] border-emerald-400 text-emerald-900 font-extrabold'
                else if (picked) cls = 'bg-[#FFFBEB] border-amber-300 text-amber-900'
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleWarmupPick(opt.id)}
                  className={`cozy-btn p-2.5 rounded-2xl border-2 text-xs font-bold text-left cursor-pointer ${cls}`}
                >
                  {opt.text}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('knowledge')}
            className="text-[11px] text-violet-700 hover:underline font-bold cursor-pointer text-left"
          >
            {t('openFullQuizzes', language)}
          </button>
        </div>

        {/* 9. Personal Habits */}
        <div className="cozy-card p-5 border-2 border-purple-200/80 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-700">
              <CheckCircle2 className="w-4 h-4" /> {t('personalHabits', language)}
            </span>
            <span className="text-xs font-extrabold text-purple-900/60">
              {completedHabitsCount}/{visibleHabits.length}
            </span>
          </div>
          <div className="space-y-2">
            {visibleHabits.map((rawHabit) => {
              const habit = localizeItem(rawHabit, language)
              return (
              <div
                key={habit.id}
                className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100"
              >
                <div className="min-w-0">
                  <p
                    className={`text-xs font-bold truncate ${
                      habit.status === 'completed'
                        ? 'line-through text-purple-900/40'
                        : 'text-purple-950'
                    }`}
                  >
                    {habit.title}
                  </p>
                  <span className="text-[10px] font-semibold text-purple-800/60">
                    {habit.status === 'skipped' ? t('habitSkippedLabel', language) : habit.category}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      toggleHabitStatus(
                        habit.id,
                        habit.status === 'completed' ? 'pending' : 'completed'
                      )
                    }
                    className={`cozy-btn p-1.5 rounded-full border-2 cursor-pointer ${
                      habit.status === 'completed'
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'bg-[#FFFDF9] border-purple-200 text-purple-700 hover:border-emerald-400'
                    }`}
                    title="Complete habit"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleHabitStatus(habit.id, 'skipped')}
                    className="cozy-btn p-1.5 rounded-full bg-[#FFFDF9] border-2 border-purple-100 text-purple-700/70 hover:bg-[#FFF5F8] cursor-pointer"
                    title={t('skipToday', language)}
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              )
            })}
          </div>
        </div>

        {/* 10. Wellness Trackers */}
        <div className="cozy-card p-5 border-2 border-emerald-200/80 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              <HeartPulse className="w-4 h-4" /> {t('wellnessTrackers', language)}
            </span>
            <span className="text-[11px] font-semibold text-purple-900/50">{t('manualEntry', language)}</span>
          </div>

          {/* Steps */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-purple-950">
                <Footprints className="w-3.5 h-3.5 text-violet-600" /> {t('stepsLabel', language)}
              </span>
              <span className="font-extrabold text-purple-950">
                {currentWellness.stepsToday.toLocaleString()} / {currentWellness.stepsGoal.toLocaleString()}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#F7F3FF] overflow-hidden border border-purple-100">
              <div
                className="h-full bg-gradient-to-r from-violet-400 to-pink-400 rounded-full transition-all"
                style={{ width: `${stepsPct}%` }}
              />
            </div>
          </div>

          {/* Water */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-purple-950">
                <Droplets className="w-3.5 h-3.5 text-sky-500" /> {t('waterLabel', language)} ({currentWellness.waterGlasses}/{currentWellness.waterGoal} {t('glassesUnit', language)})
              </span>
              <button
                type="button"
                onClick={() => addWaterGlass(1)}
                className="cozy-btn px-3 py-1 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-bold text-[11px] cursor-pointer"
              >
                {t('plusOneGlass', language)}
              </button>
            </div>
            <div className="h-2.5 rounded-full bg-sky-50 overflow-hidden border border-sky-100">
              <div
                className="h-full bg-gradient-to-r from-sky-300 to-emerald-300 rounded-full transition-all"
                style={{ width: `${waterPct}%` }}
              />
            </div>
          </div>

          {/* Gentle Sleep Check-in */}
          <div className="p-3.5 rounded-3xl bg-[#F7F3FF] border-2 border-purple-100 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-purple-950">
              <Moon className="w-3.5 h-3.5 text-violet-600" />
              {t('sleepQuestion', language)}
            </div>
            <div className="flex gap-2">
              {[
                { val: 'Yes, mostly', label: t('sleepYes', language) },
                { val: 'Getting there', label: t('sleepGettingThere', language) },
              ].map((choice) => (
                <button
                  key={choice.val}
                  type="button"
                  onClick={() => setSleepCheckIn(choice.val)}
                  className={`cozy-btn flex-1 py-1.5 rounded-full text-[11px] font-bold border-2 cursor-pointer ${
                    currentWellness.sleepScheduleFollowed === choice.val
                      ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white border-transparent'
                      : 'bg-[#FFFDF9] text-purple-900 border-purple-200 hover:bg-[#FFF5F8]'
                  }`}
                >
                  {choice.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 13. Weekly Progress Chart */}
      <section className="cozy-card p-5 sm:p-6 border-2 border-purple-200/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-600">
              <BarChart3 className="w-4 h-4" /> {t('weeklyProgress', language)}
            </span>
            <h2 className="text-lg font-extrabold text-purple-950">{t('calmActivityRhythm', language)}</h2>
          </div>
          <span className="text-xs font-semibold text-purple-900/60">
            {t('positiveMomentumNote', language)}
          </span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={DEMO_DASHBOARD_PREVIEW.weeklyChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3E8FF" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFDF9',
                  borderRadius: '18px',
                  border: '2px solid #FBCFE8',
                  boxShadow: '0 8px 24px rgba(167, 139, 250, 0.16)',
                }}
              />
              <Bar dataKey="points" name="Points" fill="#A78BFA" radius={[12, 12, 6, 6]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Read More News Modal */}
      {newsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/35 backdrop-blur-xs">
          <div className="cozy-card max-w-lg w-full p-6 border-2 border-pink-200 shadow-2xl space-y-4 animate-pop-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
                  {news.category} • Demo Content
                </span>
                <h3 className="text-xl font-extrabold text-purple-950 mt-1">{news.headline}</h3>
              </div>
              <button
                type="button"
                onClick={() => setNewsModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#FFF5F8] cursor-pointer"
                aria-label="Close article"
              >
                <X className="w-5 h-5 text-purple-900" />
              </button>
            </div>
            <p className="text-sm text-purple-950/85 leading-relaxed font-medium">{news.summary}</p>
            <div className="p-4 rounded-3xl bg-[#F7F3FF] border-2 border-purple-100">
              <p className="text-xs font-extrabold text-violet-800 mb-1">{t('whyNewsMatters', language)}</p>
              <p className="text-xs text-purple-950/80 leading-relaxed font-medium">{news.whyItMatters}</p>
            </div>
            <div className="flex items-center justify-between text-xs font-semibold text-purple-900/60 pt-2 border-t border-purple-100">
              <span>Source: {news.source}</span>
              <span>{news.date}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
