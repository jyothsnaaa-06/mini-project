import React, { useState } from 'react'
import { BarChart3, Sparkles, Award } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { GreetingBuddyMascot } from '../components/CuteMascots'
import { t } from '../data/i18n'

const TOPIC_COLORS = ['#A78BFA', '#F472B6', '#34D399', '#FBBF24', '#38BDF8']

export function AnalyticsPage() {
  const { state, language, currentUser, currentWellness, userRooms } = useApp()
  const [range, setRange] = useState('weekly') // 'weekly' | 'monthly'

  const myCompletions = state.roomCompletions.filter(
    (c) => c.userId === currentUser.id && c.status === 'completed'
  )
  const completedHabitsToday = currentWellness.habits.filter(
    (h) => !h.paused && h.status === 'completed'
  ).length

  const participationSeries =
    range === 'weekly'
      ? [
          { label: 'Sat', points: 25, activities: 2 },
          { label: 'Sun', points: 35, activities: 3 },
          { label: 'Mon', points: 30, activities: 2 },
          { label: 'Tue', points: 40, activities: 3 },
          { label: 'Wed', points: 20, activities: 1 },
          { label: 'Thu', points: 45, activities: 4 },
          {
            label: 'Today',
            points: Math.max(30, currentUser.weeklyPoints),
            activities: myCompletions.length + completedHabitsToday,
          },
        ]
      : [
          { label: 'Week 1', points: 95, activities: 8 },
          { label: 'Week 2', points: 115, activities: 10 },
          { label: 'Week 3', points: 105, activities: 9 },
          {
            label: 'Week 4',
            points: currentUser.weeklyPoints + 40,
            activities: 8 + myCompletions.length + completedHabitsToday,
          },
        ]

  const countByCat = (prefix) =>
    myCompletions.filter((c) => c.challengeId?.startsWith(prefix)).length * 8

  const topicsData = [
    { name: 'Brain Boost', value: 24 + countByCat('bb-') },
    { name: 'Knowledge Corner', value: 20 + countByCat('kc-') },
    { name: 'News Explorer', value: 16 + state.completedNewsIds.length * 6 + countByCat('ne-') },
    { name: 'Did You Know?', value: 18 + state.savedFactIds.length * 4 + countByCat('dyk-') },
    { name: 'Fun Together', value: 20 + countByCat('ft-') },
  ]

  const myQuizzes = state.quizAttempts.filter((q) => q.userId === currentUser.id)
  const quizSeries = myQuizzes.length
    ? myQuizzes
        .slice(0, 6)
        .reverse()
        .map((q, i) => ({
          name: `Q${i + 1}`,
          pct: Math.round((q.score / Math.max(1, q.totalQuestions)) * 100),
        }))
    : [
        { name: 'Quiz 1', pct: 80 },
        { name: 'Quiz 2', pct: 100 },
      ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cozy-card p-6 border-2 border-purple-200/90 bg-gradient-to-r from-[#F7F3FF] via-[#FFF5F8] to-[#FFFBEB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <GreetingBuddyMascot className="w-14 h-14 hidden sm:block" />
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
              {t('analyticsSubTag', language)}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">
              {t('navAnalytics', language)}
            </h1>
            <p className="text-sm text-purple-900/75 font-medium">
              {t('analyticsSubDesc', language)}
            </p>
          </div>
        </div>

        <div className="flex p-1 bg-[#FFFDF9] rounded-full border-2 border-purple-200 self-start sm:self-center">
          {[
            { id: 'weekly', label: t('weeklyLabel', language) },
            { id: 'monthly', label: t('monthlyLabel', language) },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                range === r.id
                  ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white'
                  : 'text-purple-900/70'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t('totalPointsEarned', language), val: currentUser.points, tint: 'bg-[#F7F3FF] border-purple-200' },
          { label: t('badgesUnlocked', language), val: currentUser.badges.length, tint: 'bg-[#EEFDF5] border-emerald-200' },
          { label: t('roomsJoined', language), val: userRooms.length, tint: 'bg-[#FFF5F8] border-pink-200' },
          { label: t('quizzesPlayed', language), val: myQuizzes.length, tint: 'bg-[#FFFBEB] border-amber-200' },
        ].map((kpi) => (
          <div key={kpi.label} className={`cozy-card p-4 border-2 ${kpi.tint}`}>
            <p className="text-xs font-bold text-purple-900/65">{kpi.label}</p>
            <p className="text-2xl font-extrabold text-purple-950 mt-1">{kpi.val}</p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Points & Participation */}
        <div className="cozy-card p-5 border-2 border-purple-200 space-y-2">
          <h2 className="text-base font-extrabold text-purple-950 inline-flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-violet-600" />
            {range === 'weekly'
              ? t('dailyPointsParticipation', language)
              : t('monthlyPointsGrowth', language)}
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={participationSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3E8FF" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="points" name="Points" stroke="#8B5CF6" fill="#DDD6FE" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Knowledge Topics Explored */}
        <div className="cozy-card p-5 border-2 border-pink-200 space-y-2">
          <h2 className="text-base font-extrabold text-purple-950 inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-pink-500" /> {t('knowledgeTopicsExplored', language)}
          </h2>
          <div className="h-56 w-full flex flex-col sm:flex-row items-center">
            <div className="w-full sm:w-1/2 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={topicsData} dataKey="value" nameKey="name" innerRadius={40} outerRadius={70} paddingAngle={3}>
                    {topicsData.map((entry, index) => (
                      <Cell key={entry.name} fill={TOPIC_COLORS[index % TOPIC_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-1/2 space-y-1.5 text-xs font-bold">
              {topicsData.map((t, idx) => (
                <div key={t.name} className="flex items-center justify-between px-2">
                  <span className="inline-flex items-center gap-2 text-purple-950">
                    <span
                      className="w-3 h-3 rounded-full inline-block"
                      style={{ backgroundColor: TOPIC_COLORS[idx % TOPIC_COLORS.length] }}
                    />
                    {t.name}
                  </span>
                  <span className="text-purple-900/70">{t.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Habit & Walking Progress */}
        <div className="cozy-card p-5 border-2 border-emerald-200 space-y-2">
          <h2 className="text-base font-extrabold text-purple-950">
            {t('habitsAndWalkingSteps', language)}
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentWellness.stepHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D1FAE5" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="steps" name="Steps" fill="#34D399" radius={[10, 10, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sleep Patterns & Quiz Performance */}
        <div className="cozy-card p-5 border-2 border-amber-200 space-y-2">
          <h2 className="text-base font-extrabold text-purple-950 inline-flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-600" /> {t('sleepConsistencyQuizComfort', language)}
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={currentWellness.sleepHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#FEF3C7" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                <YAxis domain={[5, 10]} tick={{ fontSize: 12, fill: '#6B5B8E' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="hours" name="Sleep Hours" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs font-semibold text-purple-900/70">
            Recent quiz enjoyment scores: {quizSeries.map((q) => `${q.name}: ${q.pct}%`).join(' • ')} (zero negative marking).
          </p>
        </div>
      </div>
    </div>
  )
}
