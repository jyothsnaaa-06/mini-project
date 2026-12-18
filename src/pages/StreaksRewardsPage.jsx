import React, { useState } from 'react'
import {
  Flame,
  Trophy,
  ShoppingBag,
  Award,
  PauseCircle,
  PlayCircle,
  Check,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Coffee,
  EyeOff,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  STREAK_MILESTONES,
  ALL_BADGES,
  DIGITAL_REWARD_STORE,
} from '../data/rewardsAndStoreData'
import { getTodayKey } from '../data/challengesData'
import { AvatarBadge } from '../components/AvatarBadge'
import { CozyStreakMascot } from '../components/CuteMascots'
import { localizeItem, t } from '../data/i18n'

export function StreaksRewardsPage({ onNavigate }) {
  const {
    state,
    language,
    currentUser,
    allRoomUsers,
    userRooms,
    toggleStreakPause,
    getAvailableStorePoints,
    purchaseReward,
    equipReward,
    getRoomProgress,
  } = useApp()

  const [tab, setTab] = useState('streaks') // 'streaks' | 'store' | 'badges' | 'leaderboard'
  const [lbScope, setLbScope] = useState('weekly') // 'daily' | 'weekly' | 'monthly' | 'room'
  const [selectedRoomId, setSelectedRoomId] = useState(userRooms[0]?.id || '')

  const today = getTodayKey()
  const activeDates = state.activeDatesByUser?.[currentUser.id] || [today]
  const ownedRewards = state.ownedRewardsByUser?.[currentUser.id] || []
  const equipped = state.equippedRewardsByUser?.[currentUser.id] || {}
  const storePoints = getAvailableStorePoints()
  const primaryRoom = userRooms.find((r) => r.id === selectedRoomId) || userRooms[0] || null
  const primaryProgress = primaryRoom ? getRoomProgress(primaryRoom.id) : null

  // Build dynamic last 14 days calendar grid ending today
  const calendarDays = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (13 - i))
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const key = `${y}-${m}-${day}`
    const isActive = activeDates.includes(key)
    return { dayNum: d.getDate(), key, isActive, isToday: key === today }
  })

  // Room participation % (>=50% threshold)
  const roomActiveToday = primaryProgress
    ? primaryProgress.members.filter(
        (m) => m.completedTodayCount > 0 || m.participatedMystery
      ).length
    : 0
  const roomParticipationPct = primaryProgress?.members.length
    ? Math.round((roomActiveToday / primaryProgress.members.length) * 100)
    : 0

  // Leaderboard users (excluding those who chose hideLeaderboardRank, scoped to room when lbScope === 'room')
  const lbPool =
    lbScope === 'room' && primaryRoom
      ? allRoomUsers.filter((u) => primaryRoom.memberIds.includes(u.id))
      : state.users

  const visibleUsers = lbPool
    .filter((u) => !u.privacyPrefs?.hideLeaderboardRank)
    .map((u) => {
      const score =
        lbScope === 'daily'
          ? Math.max(
              primaryProgress?.members.find((m) => m.id === u.id)?.todayRoomPts || 0,
              Math.round(u.weeklyPoints / 4)
            )
          : lbScope === 'monthly'
            ? u.points + 120
            : lbScope === 'room' && primaryRoom
              ? primaryProgress?.members.find((m) => m.id === u.id)?.todayRoomPts || 0
              : u.weeklyPoints
      return { ...u, displayScore: score }
    })
    .sort((a, b) => b.displayScore - a.displayScore)

  // Dynamic recognition winners (respecting privacyPrefs.hideLeaderboardRank)
  const publicUsers = state.users.filter((u) => !u.privacyPrefs?.hideLeaderboardRank)
  const pickTopBy = (scoreFn) => {
    if (publicUsers.length === 0) return 'Private Circle'
    return [...publicUsers].sort((a, b) => scoreFn(b) - scoreFn(a))[0]?.name || 'StreakMates Member'
  }
  const recognitionAwards = [
    {
      title: 'Most Consistent',
      winner: pickTopBy((u) => u.currentStreak || 0),
      emoji: '🔥',
    },
    {
      title: 'Best Team Player',
      winner: pickTopBy(
        (u) => state.roomCompletions.filter((c) => c.userId === u.id && c.status === 'completed').length
      ),
      emoji: '🤝',
    },
    {
      title: 'Riddle Master',
      winner: pickTopBy(
        (u) =>
          state.roomCompletions.filter(
            (c) => c.userId === u.id && c.status === 'completed' && c.challengeId?.startsWith('bb-')
          ).length +
          state.mysteryParticipations.filter((p) => p.userId === u.id).length
      ),
      emoji: '🔮',
    },
    {
      title: 'Knowledge Explorer',
      winner: pickTopBy(
        (u) => state.quizAttempts.filter((q) => q.userId === u.id).length + (u.badges?.length || 0)
      ),
      emoji: '📚',
    },
    {
      title: 'Biggest Improvement',
      winner: pickTopBy((u) => u.weeklyPoints || 0),
      emoji: '🌱',
    },
  ]

  const tabs = [
    { id: 'streaks', label: t('srTabStreaks', language), icon: Flame },
    { id: 'badges', label: t('srTabBadges', language), icon: Award },
    { id: 'store', label: t('srTabStore', language), icon: ShoppingBag },
    { id: 'leaderboard', label: t('srTabLeaderboard', language), icon: Trophy },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cozy-card p-6 border-2 border-amber-200/80 bg-gradient-to-r from-[#FFFBEB] via-[#FFF5F8] to-[#F7F3FF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CozyStreakMascot className="w-14 h-14" />
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
              {t('streaksSubTag', language)}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">
              {t('streaksRewardsTitle', language)}
            </h1>
            <p className="text-sm text-purple-900/75 font-medium">
              {t('streaksSubDesc', language)}
            </p>
          </div>
        </div>
        <div className="sticker-badge px-4 py-2 rounded-full bg-[#FFFDF9] border-2 border-pink-200 text-sm font-extrabold text-pink-700 shrink-0 self-start sm:self-center">
          ✨ {storePoints} {t('storePointsAvailable', language)}
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon
          const active = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`cozy-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold border-2 cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-amber-400 via-pink-400 to-violet-500 text-white border-transparent shadow-sm'
                  : 'bg-[#FFFDF9] text-purple-900 border-purple-100 hover:border-amber-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          )
        })}
      </div>

      {/* TAB 1: MY STREAKS & ONE-DAY RHYTHM */}
      {tab === 'streaks' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-5">
            {/* Personal Streak */}
            <div className="cozy-card p-6 border-2 border-amber-200 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-extrabold uppercase text-amber-700">
                    {t('personalStreakTitle', language)}
                  </span>
                  <h2 className="text-3xl font-extrabold text-purple-950 mt-1">
                    {currentUser.streakPaused
                      ? t('pausedGently', language)
                      : `${currentUser.currentStreak} ${t('daysUnit', language)}`}
                  </h2>
                  <p className="text-xs font-semibold text-purple-900/65 mt-0.5">
                    {t('longestStreak', language)}: {currentUser.longestStreak} {t('daysUnit', language)} • Total active days: {Math.max(activeDates.length, currentUser.currentStreak)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleStreakPause}
                  className="cozy-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFBEB] border border-amber-200 text-xs font-bold text-amber-900 cursor-pointer"
                >
                  {currentUser.streakPaused ? (
                    <>
                      <PlayCircle className="w-4 h-4" /> {t('resume', language)}
                    </>
                  ) : (
                    <>
                      <PauseCircle className="w-4 h-4" /> {t('pause', language)}
                    </>
                  )}
                </button>
              </div>

              {/* Active Days Calendar */}
              <div>
                <p className="text-xs font-bold text-purple-900/70 mb-2">{t('recentActiveDays', language)}</p>
                <div className="grid grid-cols-7 gap-2">
                  {calendarDays.map((d) => (
                    <div
                      key={d.key}
                      title={d.key}
                      className={`py-2 rounded-2xl text-center text-xs font-extrabold border ${
                        d.isActive
                          ? 'bg-gradient-to-br from-amber-200 to-pink-200 border-amber-300 text-purple-950'
                          : 'bg-[#FAF7F2] border-purple-100 text-purple-900/40'
                      } ${d.isToday ? 'ring-2 ring-violet-400' : ''}`}
                    >
                      {d.dayNum}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Room Streak */}
            <div className="cozy-card p-6 border-2 border-purple-200 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold uppercase text-violet-700">
                    {t('sharedRoomStreakTitle', language)} {primaryRoom ? `• ${primaryRoom.name}` : ''}
                  </span>
                  <h2 className="text-3xl font-extrabold text-purple-950 mt-1">
                    {primaryRoom
                      ? primaryRoom.roomStreakEnabled
                        ? `${primaryRoom.currentStreak} ${t('daysUnit', language)}`
                        : 'Disabled'
                      : 'Join a Room'}
                  </h2>
                  <p className="text-xs font-semibold text-purple-900/65 mt-0.5">
                    Rule: Room streak counts when ≥50% of active members complete 1 activity
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#EEFDF5] text-emerald-800 border border-emerald-200">
                    {roomParticipationPct}% active today
                  </span>
                  {userRooms.length > 1 && (
                    <select
                      value={primaryRoom?.id || ''}
                      onChange={(e) => setSelectedRoomId(e.target.value)}
                      className="px-3 py-1 rounded-full bg-[#FAF7F2] border border-purple-200 text-xs font-bold text-purple-950"
                      aria-label="Select room for streak"
                    >
                      {userRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {primaryProgress && (
                <div className="space-y-2">
                  <div className="h-3 rounded-full bg-[#F7F3FF] border border-purple-100 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-violet-500 rounded-full transition-all"
                      style={{ width: `${roomParticipationPct}%` }}
                    />
                  </div>
                  <p className="text-xs font-bold text-purple-900/75">
                    {roomActiveToday} of {primaryProgress.members.length} members participated today{' '}
                    {roomParticipationPct >= 50
                      ? '— Room streak secured! 🎉'
                      : '— Zero pressure, join anytime today!'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Streak Milestones */}
          <div className="cozy-card p-6 border-2 border-pink-200/80 space-y-3">
            <h3 className="text-lg font-extrabold text-purple-950">{t('streakMilestonesTitle', language)}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {STREAK_MILESTONES.map((rawM) => {
                const m = localizeItem(rawM, language)
                const unlocked = currentUser.longestStreak >= m.days
                return (
                  <div
                    key={m.days}
                    title={m.desc}
                    className={`p-3.5 rounded-3xl border-2 text-center space-y-1 ${
                      unlocked
                        ? 'bg-gradient-to-br from-[#FFFBEB] to-[#FFF5F8] border-amber-300 animate-pop-in'
                        : 'bg-[#FAF7F2] border-purple-100 opacity-65'
                    }`}
                  >
                    <div className="text-2xl">{m.emoji}</div>
                    <p className="text-xs font-extrabold text-purple-950">{m.days}-Day Streak</p>
                    <p className="text-[11px] font-bold text-violet-700">{m.badge}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* One-Day Streak Execution ("Today's Gentle Rhythm") */}
          <div className="cozy-card p-6 border-2 border-purple-200 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-purple-950">
                  {t('oneDayRhythmTitle', language)}
                </h3>
                <p className="text-xs font-medium text-purple-900/70">
                  {t('oneDayRhythmSub', language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('rooms')}
                className="cozy-btn px-4 py-2 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 text-xs font-bold cursor-pointer self-start"
              >
                {t('openRoomChallenges', language)} →
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { icon: Coffee, title: 'Morning', items: ['Gentle morning check-in', 'Sleep schedule check-in', '1 Did You Know fact'], tint: 'bg-[#FFFBEB] border-amber-200' },
                { icon: Sun, title: 'Afternoon', items: ['1 calm Daily News article', 'Short 5-question GK quiz', '1 Today in History milestone'], tint: 'bg-[#EEFDF5] border-emerald-200' },
                { icon: Sunset, title: 'Evening', items: ['1 fun Brain Boost riddle', '1 funny group question', 'Mystery Challenge of the Day'], tint: 'bg-[#FFF5F8] border-pink-200' },
                { icon: Moon, title: 'Night', items: ['Optional water check-in', 'Optional sleep log', 'Celebrate team summary'], tint: 'bg-[#F7F3FF] border-purple-200' },
              ].map((slot) => {
                const Icon = slot.icon
                return (
                  <div key={slot.title} className={`p-4 rounded-3xl border-2 ${slot.tint} space-y-2`}>
                    <div className="flex items-center gap-1.5 font-extrabold text-sm text-purple-950">
                      <Icon className="w-4 h-4" /> {slot.title}
                    </div>
                    <ul className="space-y-1 text-xs font-semibold text-purple-900/80">
                      {slot.items.map((it) => (
                        <li key={it}>• {it}</li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>

            {primaryProgress && (
              <div className="p-4 rounded-3xl bg-[#FAF7F2] border-2 border-purple-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-purple-950">
                    {primaryRoom.name} Daily Completion Summary
                  </h4>
                  <span className="text-xs font-extrabold text-emerald-700">
                    Total Room Points: {primaryRoom.totalPoints}
                  </span>
                </div>
                <div className="grid sm:grid-cols-3 gap-2">
                  {primaryProgress.members.map((m) => (
                    <div
                      key={m.id}
                      className="p-3 rounded-2xl bg-[#FFFDF9] border border-purple-100 flex items-center justify-between text-xs"
                    >
                      <span className="font-extrabold text-purple-950">{m.name.split(' ')[0]}</span>
                      <span className="font-bold text-violet-700">
                        {m.completedTodayCount} done • +{m.todayRoomPts} pts
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-xs font-extrabold text-emerald-800">
                  💖 Great teamwork! Your room explored new facts, solved challenges, and grew together today.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: POINTS & BADGES */}
      {tab === 'badges' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Points', val: currentUser.points, tint: 'bg-[#F7F3FF] border-purple-200' },
              { label: 'Weekly Points', val: currentUser.weeklyPoints, tint: 'bg-[#FFF5F8] border-pink-200' },
              { label: 'Monthly Estimate', val: currentUser.points + 120, tint: 'bg-[#FFFBEB] border-amber-200' },
              { label: 'Room Points', val: primaryRoom?.totalPoints || 0, tint: 'bg-[#EEFDF5] border-emerald-200' },
            ].map((s) => (
              <div key={s.label} className={`cozy-card p-5 border-2 ${s.tint}`}>
                <p className="text-xs font-bold text-purple-900/65">{s.label}</p>
                <p className="text-2xl font-extrabold text-purple-950 mt-1">{s.val}</p>
              </div>
            ))}
          </div>

          <div className="cozy-card p-6 border-2 border-purple-200 space-y-4">
            <h2 className="text-lg font-extrabold text-purple-950">
              {t('achievementBadgesTitle', language)} ({currentUser.badges.length}/{ALL_BADGES.length})
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ALL_BADGES.map((rawB) => {
                const b = localizeItem(rawB, language)
                const earned = currentUser.badges.includes(rawB.id)
                return (
                  <div
                    key={rawB.id}
                    className={`p-4 rounded-3xl border-2 flex items-center gap-3 ${
                      earned
                        ? 'bg-gradient-to-r from-[#EEFDF5] to-[#FFFDF9] border-emerald-200'
                        : 'bg-[#FAF7F2] border-purple-100 opacity-65'
                    }`}
                  >
                    <div className="text-2xl">{b.emoji}</div>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-purple-950">{b.name || rawB.id}</p>
                      <p className="text-xs text-purple-900/65 font-medium">{b.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DIGITAL REWARD STORE */}
      {tab === 'store' && (
        <div className="space-y-5">
          <div className="cozy-card p-5 border-2 border-pink-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-purple-950">
                {t('rewardStoreTitle', language)}
              </h2>
              <p className="text-xs font-medium text-purple-900/70">
                {t('rewardStoreSub', language)}
              </p>
            </div>
            <span className="sticker-badge px-4 py-2 rounded-full bg-[#F7F3FF] border-2 border-purple-200 text-sm font-extrabold text-violet-800">
              {t('availableBalance', language)}: {storePoints} pts
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DIGITAL_REWARD_STORE.map((rawItem) => {
              const item = localizeItem(rawItem, language)
              const owned = ownedRewards.includes(rawItem.id)
              const isEquipped =
                (rawItem.type === 'avatar' && currentUser.avatarId === rawItem.value) ||
                equipped[rawItem.type] === rawItem.value

              return (
                <div
                  key={rawItem.id}
                  className="cozy-card p-5 border-2 border-purple-200/80 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 flex items-center justify-center text-2xl shrink-0">
                      {item.preview}
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-600">
                        {item.type}
                      </span>
                      <h3 className="font-extrabold text-sm text-purple-950">{item.name}</h3>
                      <p className="text-xs text-purple-900/70 font-medium mt-0.5">{item.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-purple-100">
                    <span className="text-xs font-extrabold text-violet-700">{item.cost} pts</span>
                    {!owned ? (
                      <button
                        type="button"
                        onClick={() => purchaseReward(rawItem)}
                        className="cozy-btn px-4 py-1.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs font-bold cursor-pointer"
                      >
                        {t('unlockBtn', language)}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => equipReward(rawItem)}
                        className={`cozy-btn inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          isEquipped
                            ? 'bg-emerald-500 text-white'
                            : 'bg-[#F7F3FF] text-violet-800 border border-purple-200'
                        }`}
                      >
                        {isEquipped && <Check className="w-3.5 h-3.5" />}
                        {isEquipped ? t('equippedBtn', language) : t('equipBtn', language)}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 4: FRIENDLY LEADERBOARDS */}
      {tab === 'leaderboard' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'daily', label: t('leaderboardDaily', language) },
                { id: 'weekly', label: t('leaderboardWeekly', language) },
                { id: 'monthly', label: t('leaderboardMonthly', language) },
                { id: 'room', label: t('leaderboardRoom', language) },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setLbScope(s.id)}
                  className={`sticker-badge px-4 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                    lbScope === s.id
                      ? 'bg-purple-950 text-white border-purple-950'
                      : 'bg-[#FFFDF9] text-purple-900 border-purple-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {lbScope === 'room' && userRooms.length > 1 && (
                <select
                  value={primaryRoom?.id || ''}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="px-3.5 py-1.5 rounded-full bg-[#FFFDF9] border-2 border-purple-200 text-xs font-bold text-purple-950"
                  aria-label="Select room leaderboard"
                >
                  {userRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              )}

              {currentUser.privacyPrefs?.hideLeaderboardRank && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
                  <EyeOff className="w-3.5 h-3.5" /> {t('privacyHiddenRank', language)}
                </span>
              )}
            </div>
          </div>

          {/* Recognition Categories */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {recognitionAwards.map((rec) => (
              <div
                key={rec.title}
                className="cozy-card p-3.5 border-2 border-purple-100 text-center space-y-1"
              >
                <div className="text-xl">{rec.emoji}</div>
                <p className="text-[11px] font-extrabold text-pink-600">{rec.title}</p>
                <p className="text-xs font-extrabold text-purple-950 truncate">{rec.winner}</p>
              </div>
            ))}
          </div>

          {/* Friendly Ranking Rows */}
          <div className="cozy-card p-5 border-2 border-purple-200 space-y-2.5">
            {visibleUsers.length === 0 ? (
              <p className="text-sm text-center text-purple-900/70 py-4">
                All members currently have leaderboard visibility set to private.
              </p>
            ) : (
              visibleUsers.map((u, idx) => {
                const uEquipped = state.equippedRewardsByUser?.[u.id] || {}
                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-3xl bg-[#FAF7F2] border-2 border-purple-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-[#FFFBEB] border border-amber-200 flex items-center justify-center text-xs font-extrabold text-amber-800 shrink-0">
                        #{idx + 1}
                      </span>
                      <AvatarBadge
                        avatarId={u.avatarId}
                        size="md"
                        name={u.name}
                        frameClass={uEquipped.frame || ''}
                      />
                      <div className="min-w-0">
                        <p className="font-extrabold text-sm text-purple-950 truncate">{u.name}</p>
                        <p className="text-xs text-purple-900/65 font-semibold truncate">
                          {uEquipped.title ? `${uEquipped.title} • ` : ''}
                          {u.category} • {u.badges?.length || 1} badges
                        </p>
                      </div>
                    </div>
                    <span className="sticker-badge text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 shrink-0">
                      <Sparkles className="w-3.5 h-3.5 inline mr-1" />
                      {u.displayScore} pts
                    </span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
