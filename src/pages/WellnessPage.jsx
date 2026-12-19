import React, { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Footprints,
  Droplets,
  Moon,
  Plus,
  Check,
  SkipForward,
  PauseCircle,
  PlayCircle,
  Pencil,
  Trash2,
  Bell,
  CalendarCheck2,
  Activity,
  Users,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { GreetingBuddyMascot } from '../components/CuteMascots'
import { AvatarBadge } from '../components/AvatarBadge'
import { getLocalizedLabel, localizeItem, t } from '../data/i18n'

const HABIT_CATEGORIES = [
  'Morning routine',
  'Night routine',
  'Reading',
  'Learning',
  'Helping family',
  'Walking',
  'Organizing',
  'Digital wellness',
  'Hobbies',
]

function computeHoursBetween(bed, wake) {
  const toMins = (tStr) => {
    const [h, m] = (tStr || '22:30').split(':').map(Number)
    return (h || 0) * 60 + (m || 0)
  }
  let s = toMins(bed)
  let e = toMins(wake)
  if (e <= s) e += 24 * 60
  return Number(((e - s) / 60).toFixed(1))
}

export function WellnessPage() {
  const {
    todayKey,
    language,
    allRoomUsers,
    currentWellness,
    getWellnessForUser,
    userRooms,
    autoStepStatus,
    sessionAutoSteps,
    enableAutoStepSensor,
    disableAutoStepSensor,
    addHabit,
    editHabit,
    deleteHabit,
    toggleHabitStatus,
    logSteps,
    updateStepsGoal,
    addWaterGlass,
    updateWaterSettings,
    logSleepEntry,
  } = useApp()

  const [tab, setTab] = useState('habits') // 'habits' | 'steps' | 'water' | 'sleep'

  // Habits CRUD state
  const [newHabitTitle, setNewHabitTitle] = useState('')
  const [newHabitCat, setNewHabitCat] = useState('Morning routine')
  const [habitError, setHabitError] = useState('')
  const [editingHabitId, setEditingHabitId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')

  // Steps state
  const [stepsInput, setStepsInput] = useState(String(currentWellness.stepsToday))
  const [stepsGoalInput, setStepsGoalInput] = useState(String(currentWellness.stepsGoal))

  // Water state
  const [customWaterAdd, setCustomWaterAdd] = useState('2')
  const [waterGoalInput, setWaterGoalInput] = useState(String(currentWellness.waterGoal))

  // Keep local inputs synchronized when automatic day-to-day reset or sensor steps update wellness
  useEffect(() => {
    setStepsInput(String(currentWellness.stepsToday))
  }, [currentWellness.stepsToday])

  useEffect(() => {
    setStepsGoalInput(String(currentWellness.stepsGoal))
  }, [currentWellness.stepsGoal])

  useEffect(() => {
    setWaterGoalInput(String(currentWellness.waterGoal))
  }, [currentWellness.waterGoal])

  // Sleep state
  const [prefBed, setPrefBed] = useState(currentWellness.sleepSchedule.preferredBedtime)
  const [prefWake, setPrefWake] = useState(currentWellness.sleepSchedule.preferredWakeup)
  const [actBed, setActBed] = useState(currentWellness.sleepSchedule.actualBedtime)
  const [actWake, setActWake] = useState(currentWellness.sleepSchedule.actualWakeup)
  const [sleepGoalHours, setSleepGoalHours] = useState(String(currentWellness.sleepSchedule.goalHours))
  const [sleepFollowed, setSleepFollowed] = useState(
    currentWellness.sleepScheduleFollowed || 'Yes, mostly'
  )

  const handleAddHabit = (e) => {
    e.preventDefault()
    setHabitError('')
    const res = addHabit({ title: newHabitTitle, category: newHabitCat })
    if (!res.ok) {
      setHabitError(res.error)
      return
    }
    setNewHabitTitle('')
  }

  const saveEditHabit = (habitId) => {
    if (editingTitle.trim().length < 2) return
    editHabit(habitId, { title: editingTitle.trim() })
    setEditingHabitId(null)
  }

  const handleQuickAddSteps = (delta) => {
    const nextVal = currentWellness.stepsToday + delta
    setStepsInput(String(nextVal))
    logSteps(nextVal)
  }

  const activeHabits = currentWellness.habits.filter((h) => !h.paused)
  const completedCount = activeHabits.filter((h) => h.status === 'completed').length
  const habitPct = activeHabits.length ? Math.round((completedCount / activeHabits.length) * 100) : 0

  const stepsPct = Math.min(
    100,
    Math.round((currentWellness.stepsToday / Math.max(1, currentWellness.stepsGoal)) * 100)
  )
  const waterPct = Math.min(
    100,
    Math.round((currentWellness.waterGlasses / Math.max(1, currentWellness.waterGoal)) * 100)
  )

  const plannedSleepHours = computeHoursBetween(prefBed, prefWake)
  const actualSleepHours = computeHoursBetween(actBed, actWake)
  const avgSleepHours = (
    currentWellness.sleepHistory.reduce((s, d) => s + d.hours, 0) /
    Math.max(1, currentWellness.sleepHistory.length)
  ).toFixed(1)

  const primaryRoom = userRooms[0] || null
  const roomWalkingMembers = primaryRoom
    ? primaryRoom.memberIds
        .map((uid) => {
          const user = allRoomUsers.find((u) => u.id === uid)
          if (!user) return null
          const w = getWellnessForUser(uid)
          return { user, steps: w.stepsToday, goal: w.stepsGoal }
        })
        .filter(Boolean)
    : []
  const combinedRoomSteps = roomWalkingMembers.reduce((sum, m) => sum + m.steps, 0)

  const subTabs = [
    { id: 'habits', label: t('wTabHabits', language), icon: CheckCircle2 },
    { id: 'steps', label: t('wTabSteps', language), icon: Footprints },
    { id: 'water', label: t('wTabWater', language), icon: Droplets },
    { id: 'sleep', label: t('wTabSleep', language), icon: Moon },
  ]

  return (
    <div className="space-y-6">
      {/* Cozy Header */}
      <div className="cozy-card p-6 border-2 border-emerald-200/80 bg-gradient-to-r from-[#EEFDF5] via-[#FFFDF9] to-[#F7F3FF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <GreetingBuddyMascot className="w-14 h-14 hidden sm:block" />
          <div className="space-y-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              {t('calmDailyCareTag', language)}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">
              {t('habitsWellnessTitle', language)}
            </h1>
            <p className="text-sm text-purple-900/75 font-medium">
              {t('habitsWellnessSub', language)}
            </p>
          </div>
        </div>

        <span className="sticker-badge inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFDF9] border-2 border-emerald-200 text-xs font-bold text-emerald-800 self-start sm:self-center shrink-0">
          <CalendarCheck2 className="w-3.5 h-3.5 text-emerald-600" />
          {t('autoDailyResetBadge', language, { date: todayKey })}
        </span>
      </div>

      {/* Quick Daily Wellness Snapshot */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setTab('habits')}
          className="cozy-btn cozy-card p-4 border-2 border-purple-200/80 text-left cursor-pointer"
        >
          <p className="text-xs font-bold text-purple-900/65">{t('wTabHabits', language)}</p>
          <p className="text-xl font-extrabold text-purple-950 mt-0.5">
            {completedCount}/{activeHabits.length} ({habitPct}%)
          </p>
        </button>
        <button
          type="button"
          onClick={() => setTab('steps')}
          className="cozy-btn cozy-card p-4 border-2 border-pink-200/80 text-left cursor-pointer"
        >
          <p className="text-xs font-bold text-purple-900/65">{t('stepsLabel', language)}</p>
          <p className="text-xl font-extrabold text-purple-950 mt-0.5">
            {currentWellness.stepsToday.toLocaleString()} ({stepsPct}%)
          </p>
        </button>
        <button
          type="button"
          onClick={() => setTab('water')}
          className="cozy-btn cozy-card p-4 border-2 border-sky-200/80 text-left cursor-pointer"
        >
          <p className="text-xs font-bold text-purple-900/65">{t('waterLabel', language)}</p>
          <p className="text-xl font-extrabold text-purple-950 mt-0.5">
            {currentWellness.waterGlasses}/{currentWellness.waterGoal} {t('glassesUnit', language)}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setTab('sleep')}
          className="cozy-btn cozy-card p-4 border-2 border-amber-200/80 text-left cursor-pointer"
        >
          <p className="text-xs font-bold text-purple-900/65">{t('sevenDayAvg', language)}</p>
          <p className="text-xl font-extrabold text-purple-950 mt-0.5">{avgSleepHours} hrs</p>
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {subTabs.map((tItem) => {
          const Icon = tItem.icon
          const active = tab === tItem.id
          return (
            <button
              key={tItem.id}
              type="button"
              onClick={() => setTab(tItem.id)}
              className={`cozy-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold border-2 cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-white border-transparent shadow-sm'
                  : 'bg-[#FFFDF9] text-purple-900 border-purple-100 hover:border-emerald-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tItem.label}
            </button>
          )
        })}
      </div>

      {/* 1. PERSONAL HABIT TRACKER */}
      {tab === 'habits' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            {/* Add Habit Form */}
            <form
              onSubmit={handleAddHabit}
              className="cozy-card p-5 border-2 border-purple-200/80 space-y-3"
            >
              <h2 className="text-lg font-extrabold text-purple-950">
                {t('addPersonalHabitTitle', language)}
              </h2>
              {habitError && (
                <p className="text-xs font-bold text-rose-700 bg-[#FFF5F7] p-2.5 rounded-2xl border border-pink-200">
                  {habitError}
                </p>
              )}
              <div className="grid sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={newHabitTitle}
                  onChange={(e) => setNewHabitTitle(e.target.value)}
                  placeholder={t('habitPlaceholder', language)}
                  className="sm:col-span-7 px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
                />
                <select
                  value={newHabitCat}
                  onChange={(e) => setNewHabitCat(e.target.value)}
                  className="sm:col-span-5 px-3 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-xs sm:text-sm font-semibold"
                >
                  {HABIT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {getLocalizedLabel(c, language)}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> {t('addHabitBtn', language)}
              </button>
            </form>

            {/* Habits List */}
            <div className="cozy-card p-5 border-2 border-purple-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-purple-950">
                  {t('todaysHabits', language)} ({completedCount}/{activeHabits.length} {t('activeDone', language)})
                </h3>
                <span className="text-xs font-extrabold text-emerald-700">{habitPct}%</span>
              </div>

              {currentWellness.habits.length === 0 ? (
                <p className="text-sm text-purple-900/65 font-medium py-4 text-center">
                  {t('noHabitsYet', language)}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {currentWellness.habits.map((rawHabit) => {
                    const h = localizeItem(rawHabit, language)
                    return (
                      <div
                        key={h.id}
                        className={`p-3.5 rounded-3xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          h.paused
                            ? 'bg-[#FAF7F2] border-purple-100 opacity-70'
                            : h.status === 'completed'
                              ? 'bg-[#EEFDF5] border-emerald-200'
                              : 'bg-[#FFFDF9] border-purple-100'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          {editingHabitId === h.id ? (
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                className="flex-1 px-3 py-1 rounded-xl border border-purple-200 text-sm"
                              />
                              <button
                                type="button"
                                onClick={() => saveEditHabit(h.id)}
                                className="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <>
                              <p
                                className={`text-sm font-extrabold ${
                                  h.status === 'completed'
                                    ? 'line-through text-purple-900/45'
                                    : 'text-purple-950'
                                }`}
                              >
                                {h.title}
                              </p>
                              <p className="text-[11px] font-semibold text-purple-900/60">
                                {getLocalizedLabel(h.category, language)} •{' '}
                                {h.paused
                                  ? t('habitPausedLabel', language)
                                  : h.status === 'skipped'
                                    ? t('habitSkippedLabel', language)
                                    : h.status === 'completed'
                                      ? t('habitCompletedLabel', language)
                                      : t('habitReadyLabel', language)}
                              </p>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {!h.paused && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  toggleHabitStatus(
                                    h.id,
                                    h.status === 'completed' ? 'pending' : 'completed'
                                  )
                                }
                                className={`cozy-btn p-2 rounded-full border-2 cursor-pointer ${
                                  h.status === 'completed'
                                    ? 'bg-emerald-500 border-emerald-500 text-white'
                                    : 'bg-[#FFFDF9] border-purple-200 text-purple-800'
                                }`}
                                title="Mark Completed"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleHabitStatus(h.id, 'skipped')}
                                className="cozy-btn p-2 rounded-full bg-[#FFFDF9] border-2 border-purple-100 text-purple-700 cursor-pointer"
                                title={t('skipToday', language)}
                              >
                                <SkipForward className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => editHabit(h.id, { paused: !h.paused })}
                            className="cozy-btn p-2 rounded-full bg-[#FFFBEB] border border-amber-200 text-amber-700 cursor-pointer"
                            title={h.paused ? t('resume', language) : t('pause', language)}
                          >
                            {h.paused ? (
                              <PlayCircle className="w-3.5 h-3.5" />
                            ) : (
                              <PauseCircle className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingHabitId(h.id)
                              setEditingTitle(rawHabit.title)
                            }}
                            className="cozy-btn p-2 rounded-full bg-[#F7F3FF] border border-purple-200 text-violet-700 cursor-pointer"
                            title="Edit Habit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteHabit(h.id)}
                            className="cozy-btn p-2 rounded-full bg-[#FFF5F8] border border-pink-200 text-rose-600 cursor-pointer"
                            title="Delete Habit"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Weekly Habit Progress Chart */}
          <div className="lg:col-span-5 cozy-card p-5 border-2 border-purple-200/80 space-y-3">
            <h3 className="text-base font-extrabold text-purple-950">
              {t('weeklyHabitProgress', language)}
            </h3>
            <p className="text-xs text-purple-900/65 font-medium">
              {t('weeklyHabitSub', language)}
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentWellness.habitWeeklyHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3E8FF" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="completed" name="Habits Completed" fill="#34D399" radius={[10, 10, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 2. STEP TRACKER */}
      {tab === 'steps' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div className="cozy-card p-6 border-2 border-purple-200/80 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold text-purple-950">
                  {t('dailyStepTracker', language)}
                </h2>
                <span
                  className={`sticker-badge inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border ${
                    autoStepStatus === 'listening'
                      ? 'bg-[#EEFDF5] text-emerald-800 border-emerald-200'
                      : 'bg-[#FFFBEB] text-amber-800 border-amber-200'
                  }`}
                >
                  {autoStepStatus === 'listening' && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  )}
                  {autoStepStatus === 'listening'
                    ? `${t('autoSensorActive', language)} (+${sessionAutoSteps})`
                    : t('autoAndManualEntry', language)}
                </span>
              </div>
              <p className="text-xs text-purple-900/70 font-medium">
                {t('stepsSensorNote', language)}
              </p>

              {/* Phone Motion Pedometer Controls */}
              <div className="p-3.5 rounded-3xl bg-[#F7F3FF] border-2 border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold text-purple-950 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-violet-600" />
                    {autoStepStatus === 'listening'
                      ? 'Live Step Peak Detection On'
                      : 'Phone Motion Pedometer'}
                  </p>
                  <p className="text-[11px] font-semibold text-purple-900/70">
                    {autoStepStatus === 'listening'
                      ? 'Counting footsteps automatically and syncing to today’s record.'
                      : autoStepStatus === 'permission_denied'
                        ? 'Motion permission was declined — use +500 or manual entry below.'
                        : autoStepStatus === 'no_sensor_data' || autoStepStatus === 'unsupported'
                          ? 'No accelerometer signal detected on this browser — use +500 or manual entry.'
                          : 'Works on iOS & Android mobile browsers while walking.'}
                  </p>
                </div>
                {autoStepStatus === 'listening' ? (
                  <button
                    type="button"
                    onClick={disableAutoStepSensor}
                    className="cozy-btn inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFDF9] border-2 border-rose-200 text-rose-700 text-xs font-extrabold cursor-pointer shrink-0"
                  >
                    <PauseCircle className="w-4 h-4" />
                    {t('pauseAutoStepSensor', language)}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={enableAutoStepSensor}
                    className="cozy-btn inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-white text-xs font-extrabold cursor-pointer shrink-0 shadow-xs"
                  >
                    <Activity className="w-4 h-4" />
                    {t('enableAutoStepSensor', language)}
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-sm font-extrabold text-purple-950">
                  <span>{currentWellness.stepsToday.toLocaleString()} {t('stepsLabel', language)}</span>
                  <span>
                    {currentWellness.stepsGoal.toLocaleString()} ({stepsPct}%)
                  </span>
                </div>
                <div className="h-3.5 rounded-full bg-[#F7F3FF] border border-purple-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-400 to-pink-400 rounded-full transition-all"
                    style={{ width: `${stepsPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[500, 1000, 2500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleQuickAddSteps(amt)}
                    className="cozy-btn px-3.5 py-1.5 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 text-xs font-extrabold cursor-pointer"
                  >
                    + {amt.toLocaleString()} {t('stepsLabel', language)}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-purple-950">
                    {t('logTodaysSteps', language)}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      value={stepsInput}
                      onChange={(e) => setStepsInput(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => logSteps(stepsInput)}
                      className="cozy-btn px-4 py-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Save
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-purple-950">
                    {t('personalStepGoal', language)}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="500"
                      step="500"
                      value={stepsGoalInput}
                      onChange={(e) => setStepsGoalInput(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => updateStepsGoal(stepsGoalInput)}
                      className="cozy-btn px-4 py-2 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 text-xs font-bold cursor-pointer shrink-0"
                    >
                      Set
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {primaryRoom && (
              <div className="cozy-card p-5 border-2 border-emerald-200 bg-gradient-to-br from-[#EEFDF5] to-[#FFFDF9] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-700" />
                    <h3 className="text-sm font-extrabold text-purple-950">
                      {t('roomWalkingCircle', language)} • {primaryRoom.name}
                    </h3>
                  </div>
                  <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#FFFDF9] border border-emerald-200 text-emerald-800">
                    {combinedRoomSteps.toLocaleString()} {t('stepsLabel', language)}
                  </span>
                </div>
                <p className="text-xs text-purple-900/70 font-medium">
                  {t('roomWalkingSub', language)}
                </p>
                <div className="space-y-2">
                  {roomWalkingMembers.map((m) => (
                    <div
                      key={m.user.id}
                      className="flex items-center justify-between p-2.5 rounded-2xl bg-[#FFFDF9] border border-emerald-100 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <AvatarBadge avatarId={m.user.avatarId} size="sm" name={m.user.name} />
                        <span className="font-extrabold text-purple-950">{m.user.name}</span>
                      </div>
                      <span className="font-bold text-emerald-700">
                        {m.steps.toLocaleString()} / {m.goal.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 cozy-card p-6 border-2 border-purple-200/80 space-y-3">
            <h3 className="text-base font-extrabold text-purple-950">
              {t('weeklyWalkingHistory', language)}
            </h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentWellness.stepHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3E8FF" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="steps" name="Steps" fill="#F472B6" radius={[10, 10, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 3. WATER TRACKER */}
      {tab === 'water' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 cozy-card p-6 border-2 border-sky-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-purple-950">
                {t('hydrationTracker', language)}
              </h2>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentWellness.waterGoalDisabled}
                  onChange={(e) => updateWaterSettings({ waterGoalDisabled: e.target.checked })}
                  className="accent-violet-600"
                />
                {t('disableGoal', language)}
              </label>
            </div>

            {!currentWellness.waterGoalDisabled ? (
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm font-extrabold text-purple-950">
                  <span>
                    {currentWellness.waterGlasses} {t('glassesUnit', language)}
                  </span>
                  <span>
                    {currentWellness.waterGoal} {t('glassesUnit', language)} ({waterPct}%)
                  </span>
                </div>
                <div className="h-3.5 rounded-full bg-sky-50 border border-sky-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-300 to-emerald-300 rounded-full transition-all"
                    style={{ width: `${waterPct}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs font-semibold text-purple-900/70 bg-[#FAF7F2] p-3 rounded-2xl">
                {t('waterGoalPausedNote', language)}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => addWaterGlass(1)}
                className="cozy-btn px-5 py-2.5 rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 text-white font-bold text-sm cursor-pointer"
              >
                {t('addOneGlassBtn', language)}
              </button>
              <button
                type="button"
                onClick={() => addWaterGlass(2)}
                className="cozy-btn px-4 py-2.5 rounded-full bg-[#EEFDF5] text-emerald-800 border border-emerald-200 font-bold text-xs cursor-pointer"
              >
                +2 {t('glassesUnit', language)}
              </button>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={customWaterAdd}
                  onChange={(e) => setCustomWaterAdd(e.target.value)}
                  className="w-16 px-3 py-2 rounded-full bg-[#FAF7F2] border-2 border-sky-200 text-sm font-bold text-center"
                />
                <button
                  type="button"
                  onClick={() => addWaterGlass(Number(customWaterAdd) || 1)}
                  className="cozy-btn px-4 py-2 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-xs font-bold cursor-pointer"
                >
                  {t('addCustomGlassesBtn', language)}
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-sky-100">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={waterGoalInput}
                  onChange={(e) => setWaterGoalInput(e.target.value)}
                  className="w-20 px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-sky-200 text-sm font-bold"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateWaterSettings({ waterGoal: Math.max(1, Number(waterGoalInput) || 8) })
                  }
                  className="cozy-btn px-3.5 py-1.5 rounded-full bg-[#F7F3FF] text-violet-800 text-xs font-bold border border-purple-200 cursor-pointer"
                >
                  {t('updateGoalBtn', language)}
                </button>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-purple-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentWellness.waterReminderEnabled}
                  onChange={(e) => updateWaterSettings({ waterReminderEnabled: e.target.checked })}
                  className="accent-sky-500"
                />
                <Bell className="w-3.5 h-3.5 text-sky-600" /> {t('sipRemindersLabel', language)}
              </label>
            </div>
          </div>

          <div className="lg:col-span-6 cozy-card p-6 border-2 border-sky-200 space-y-3">
            <h3 className="text-base font-extrabold text-purple-950">
              {t('weeklyHydrationHistory', language)}
            </h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentWellness.waterHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0F2FE" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="glasses" name="Glasses" fill="#38BDF8" radius={[10, 10, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 4. SLEEP TRACKER */}
      {tab === 'sleep' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              logSleepEntry({
                preferredBedtime: prefBed,
                preferredWakeup: prefWake,
                actualBedtime: actBed,
                actualWakeup: actWake,
                goalHours: sleepGoalHours,
                followed: sleepFollowed,
              })
            }}
            className="lg:col-span-6 cozy-card p-6 border-2 border-purple-200 space-y-4"
          >
            <div>
              <h2 className="text-xl font-extrabold text-purple-950">
                {t('sleepWellnessTitle', language)}
              </h2>
              <p className="text-xs text-purple-900/70 font-medium mt-0.5">
                {t('sleepWellnessSub', language)}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 p-4 rounded-3xl bg-[#F7F3FF] border border-purple-100">
              <div>
                <label className="block text-xs font-bold text-purple-950 mb-1">
                  {t('preferredBedtime', language)}
                </label>
                <input
                  type="time"
                  value={prefBed}
                  onChange={(e) => setPrefBed(e.target.value)}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FFFDF9] border border-purple-200 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-purple-950 mb-1">
                  {t('preferredWakeup', language)}
                </label>
                <input
                  type="time"
                  value={prefWake}
                  onChange={(e) => setPrefWake(e.target.value)}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FFFDF9] border border-purple-200 text-sm font-bold"
                />
              </div>
              <div className="sm:col-span-2 flex items-center justify-between text-xs font-extrabold text-violet-800 pt-1">
                <span>
                  {t('plannedSleepDuration', language)}: {plannedSleepHours} hrs
                </span>
                <span>
                  Goal:{' '}
                  <input
                    type="number"
                    min="4"
                    max="12"
                    step="0.5"
                    value={sleepGoalHours}
                    onChange={(e) => setSleepGoalHours(e.target.value)}
                    className="w-14 px-2 py-0.5 rounded-full bg-[#FFFDF9] border border-purple-200 text-center"
                  />{' '}
                  hrs
                </span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 p-4 rounded-3xl bg-[#FFF5F8] border border-pink-100">
              <div>
                <label className="block text-xs font-bold text-purple-950 mb-1">
                  {t('actualBedtime', language)}
                </label>
                <input
                  type="time"
                  value={actBed}
                  onChange={(e) => setActBed(e.target.value)}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FFFDF9] border border-pink-200 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-purple-950 mb-1">
                  {t('actualWakeup', language)}
                </label>
                <input
                  type="time"
                  value={actWake}
                  onChange={(e) => setActWake(e.target.value)}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FFFDF9] border border-pink-200 text-sm font-bold"
                />
              </div>
              <div className="sm:col-span-2 text-xs font-extrabold text-pink-700 pt-1">
                {t('estimatedSleepDuration', language)}: {actualSleepHours} hrs
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold text-purple-950">{t('sleepQuestion', language)}</p>
              <div className="flex gap-2">
                {[
                  { val: 'Yes, mostly', label: t('sleepYes', language) },
                  { val: 'Getting there', label: t('sleepGettingThere', language) },
                ].map((choice) => (
                  <button
                    key={choice.val}
                    type="button"
                    onClick={() => setSleepFollowed(choice.val)}
                    className={`cozy-btn flex-1 py-2 rounded-full text-xs font-bold border-2 cursor-pointer ${
                      sleepFollowed === choice.val
                        ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white border-transparent'
                        : 'bg-[#FAF7F2] text-purple-900 border-purple-200'
                    }`}
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="cozy-btn w-full py-3 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold text-sm cursor-pointer"
            >
              {t('saveSleepBtn', language)}
            </button>
          </form>

          <div className="lg:col-span-6 cozy-card p-6 border-2 border-purple-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-purple-950">
                {t('weeklySleepConsistency', language)}
              </h3>
              <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
                {t('sevenDayAvg', language)}: {avgSleepHours} hrs
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={currentWellness.sleepHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3E8FF" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[5, 10]} tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="hours" name="Hours" stroke="#8B5CF6" strokeWidth={3} dot={{ r: 5, fill: '#EC4899' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#EEFDF5] border border-emerald-200 text-xs font-semibold text-emerald-900">
              {t('sleepGentleNote', language)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
