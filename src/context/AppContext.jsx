import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import {
  INITIAL_USERS,
  INITIAL_ROOMS,
  DEMO_DASHBOARD_PREVIEW,
  CHALLENGE_CATEGORIES,
} from '../data/demoData'
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient'
import {
  DEFAULT_NOTIFICATION_PREFS,
  DEFAULT_PRIVACY_PREFS,
  filterSwitchableProfiles,
  getLinkedParentId,
  isDemoProfile,
  mapSupabaseProfileToUser,
  sanitizeLoadedState,
  selectSupabaseAccountProfiles,
  toSupabaseProfilePayload,
} from '../lib/profileHelpers'
import {
  extractFirstEmojiOrChar,
  getActivityEarnedTitles,
  isMissingColumnError,
  mapSupabaseRoomRow,
  normalizeRoomCode,
  resolveEarnedTitleFromActivity,
  toSupabaseRoomInsertPayload,
  upsertRoomInList,
} from '../lib/roomHelpers'
import {
  applyDocumentTheme,
  getThemeMeta,
  loadSavedTheme,
  normalizeThemeId,
  saveThemePreference,
} from '../lib/themeHelpers'
import {
  getTodayKey,
  getRoomChallengesForDate,
  getRoomMysteryForDate,
} from '../data/challengesData'
import { STREAK_MILESTONES } from '../data/rewardsAndStoreData'
import {
  computeSleepDurationHours,
  getLocalDateKey,
  getMsUntilNextMidnight,
  isValidUuid,
  mergeSupabaseWellnessRecords,
  rolloverStateToDate,
  upsertHistoryEntry,
} from '../lib/dailyResetHelpers'
import {
  createStepPeakDetector,
  extractAccelerationMagnitude,
  isMotionSensorSupported,
  needsIOSMotionPermission,
} from '../lib/stepPedometer'

const STORAGE_KEY = 'streakmates_v1_state'

function getOffsetDateKey(daysAgo = 0) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function buildRecentDateKeys(count, includeToday = true) {
  const startOffset = includeToday ? 0 : 1
  return Array.from({ length: count }, (_, idx) => getOffsetDateKey(startOffset + idx)).reverse()
}

function createGentleNotification(prev, user, { category, title, message }) {
  if (!user) return prev.notifications
  const prefs = user.notificationPrefs
  if (prefs?.enabled === false || prefs?.frequency === 'off') return prev.notifications
  if (prefs?.categories?.[category] === false) return prev.notifications
  const alreadyExists = prev.notifications.some((n) => n.title === title && n.timeLabel === 'Just now')
  if (alreadyExists) return prev.notifications
  const nextItem = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category,
    title,
    message,
    timeLabel: 'Just now',
    read: false,
  }
  return [nextItem, ...prev.notifications].slice(0, 20)
}

function applyUserActivityUpdates(prev, userId, dateKey, { pointsDelta = 0, extraBadges = [] } = {}) {
  const prevDates = prev.activeDatesByUser?.[userId] || []
  const nextActiveDates = Array.from(new Set([...prevDates, dateKey]))
  let unlockedMilestone = null
  let updatedUser = null

  const nextUsers = prev.users.map((u) => {
    if (u.id !== userId) return u
    const canIncrementStreak = !u.streakPaused && u.lastStreakDate !== dateKey
    const nextStreak = canIncrementStreak ? (u.currentStreak || 0) + 1 : u.currentStreak || 0
    const nextLongest = Math.max(u.longestStreak || 0, nextStreak)
    const badges = new Set([...(u.badges || []), ...extraBadges])

    STREAK_MILESTONES.forEach((m) => {
      if (nextStreak >= m.days && !badges.has(m.badge)) {
        badges.add(m.badge)
        unlockedMilestone = m
      }
    })

    updatedUser = {
      ...u,
      points: u.points + pointsDelta,
      weeklyPoints: u.weeklyPoints + pointsDelta,
      currentStreak: nextStreak,
      longestStreak: nextLongest,
      lastStreakDate: canIncrementStreak ? dateKey : u.lastStreakDate,
      badges: Array.from(badges),
    }
    return updatedUser
  })

  let nextNotifications = prev.notifications
  if (unlockedMilestone && updatedUser) {
    nextNotifications = createGentleNotification(prev, updatedUser, {
      category: 'streakMilestones',
      title: `${unlockedMilestone.emoji} ${unlockedMilestone.days}-Day Streak Milestone!`,
      message: `You unlocked the "${unlockedMilestone.badge}" badge at your own cozy pace.`,
    })
  }

  return {
    users: nextUsers,
    activeDatesByUser: {
      ...prev.activeDatesByUser,
      [userId]: nextActiveDates,
    },
    notifications: nextNotifications,
  }
}

function buildDefaultUserWellness(userId = 'default', todayKey = getTodayKey()) {
  const presets = {
    'user-priya': { steps: 4200, goal: 7000, water: 4, sleepHours: 7.9 },
    'user-arjun': { steps: 5600, goal: 8000, water: 5, sleepHours: 8.1 },
    'user-meera': { steps: 6400, goal: 7500, water: 6, sleepHours: 7.6 },
  }
  const p = presets[userId] || { steps: 0, goal: 7000, water: 0, sleepHours: 7.5 }

  return {
    lastDateKey: todayKey,
    habits: DEMO_DASHBOARD_PREVIEW.initialHabits.map((h) => ({ ...h })),
    habitPointDates: {},
    habitWeeklyHistory: [
      { day: 'Sat', completed: 2 },
      { day: 'Sun', completed: 3 },
      { day: 'Mon', completed: 2 },
      { day: 'Tue', completed: 3 },
      { day: 'Wed', completed: 2 },
      { day: 'Thu', completed: 3 },
      { day: 'Fri', completed: 1 },
    ],
    stepsToday: p.steps,
    stepsGoal: p.goal,
    stepHistory: [
      { day: 'Sat', steps: 5400 },
      { day: 'Sun', steps: 6800 },
      { day: 'Mon', steps: 4900 },
      { day: 'Tue', steps: 7200 },
      { day: 'Wed', steps: 6100 },
      { day: 'Thu', steps: 5800 },
      { day: 'Fri', steps: p.steps },
    ],
    waterGlasses: p.water,
    waterGoal: 8,
    waterGoalDisabled: false,
    waterReminderEnabled: true,
    waterHistory: [
      { day: 'Sat', glasses: 7 },
      { day: 'Sun', glasses: 8 },
      { day: 'Mon', glasses: 6 },
      { day: 'Tue', glasses: 8 },
      { day: 'Wed', glasses: 7 },
      { day: 'Thu', glasses: 6 },
      { day: 'Fri', glasses: p.water },
    ],
    sleepScheduleFollowed: null,
    sleepSchedule: {
      preferredBedtime: '22:30',
      preferredWakeup: '06:30',
      actualBedtime: '22:45',
      actualWakeup: '06:40',
      goalHours: 8,
    },
    sleepHistory: [
      { day: 'Sat', hours: 7.8, followed: true },
      { day: 'Sun', hours: 8.2, followed: true },
      { day: 'Mon', hours: 7.4, followed: false },
      { day: 'Tue', hours: 7.9, followed: true },
      { day: 'Wed', hours: 8.0, followed: true },
      { day: 'Thu', hours: 7.6, followed: true },
      { day: 'Fri', hours: p.sleepHours, followed: true },
    ],
  }
}

function resolveUserWellness(stateObj, userId) {
  if (userId && stateObj.wellnessByUser?.[userId]) {
    return stateObj.wellnessByUser[userId]
  }
  return buildDefaultUserWellness(userId || 'default')
}

function buildInitialState() {
  const today = getTodayKey()
  const happyRoom = INITIAL_ROOMS[0]
  const happyDaily = getRoomChallengesForDate(happyRoom, today, []).dailyChallenges
  const happyMystery = getRoomMysteryForDate(happyRoom, today)

  return {
    currentDateKey: today,
    language: 'en',
    theme: loadSavedTheme(),
    isDemoMode: false,
    authUserId: null,
    users: [],
    roomMemberProfiles: [],
    currentUserId: null,
    rooms: INITIAL_ROOMS,
    habits: DEMO_DASHBOARD_PREVIEW.initialHabits,
    waterGlasses: 4,
    waterGoal: 8,
    stepsToday: 4200,
    stepsGoal: 7000,
    sleepScheduleFollowed: null,
    savedFactIds: ['fact-1'],
    factIndex: 0,
    mysteryRevealedToday: false,
    roomSharedItems: [],
    // Phase 2: Shared room challenges, custom challenges & Mystery Challenge
    roomCompletions: [
      {
        id: 'seed-c-1',
        roomId: 'room-happy-family',
        userId: 'user-arjun',
        challengeId: happyDaily[0]?.id || 'bb-riddle-map',
        dateKey: today,
        status: 'completed',
        responseText: 'Loved this puzzle!',
        points: happyDaily[0]?.points || 15,
      },
      {
        id: 'seed-c-2',
        roomId: 'room-happy-family',
        userId: 'user-meera',
        challengeId: happyDaily[3]?.id || 'dyk-honey-forever',
        dateKey: today,
        status: 'completed',
        responseText: 'Such a cool fact!',
        points: happyDaily[3]?.points || 10,
      },
      {
        id: 'seed-c-3',
        roomId: 'room-happy-family',
        userId: 'user-meera',
        challengeId: happyDaily[4]?.id || 'ft-childhood-snack',
        dateKey: today,
        status: 'completed',
        responseText: 'Warm masala corn on rainy evenings!',
        points: happyDaily[4]?.points || 15,
      },
    ],
    customRoomChallenges: [
      {
        id: 'custom-seed-1',
        roomId: 'room-happy-family',
        creatorId: 'user-meera',
        categoryId: 'fun_together',
        subtype: 'Custom Room Challenge',
        title: 'Weekend Song Pick',
        prompt: 'What is one cheerful song you would love to play while making dinner together this weekend?',
        interaction: 'share',
        reflectionPrompt: 'Share your song choice with Happy Family:',
        points: 15,
        createdAt: today,
      },
    ],
    mysteryReveals: {},
    mysteryParticipations: [
      {
        roomId: 'room-happy-family',
        dateKey: today,
        mysteryId: happyMystery.mysteryId,
        userId: 'user-arjun',
        selectedIndex: happyMystery.correctIndex,
        isCorrect: true,
        pointsAwarded: happyMystery.points,
        teamBonusAwarded: false,
      },
    ],
    // Interactive Room Answers ("Who Picked What"), Full-Emoji Reactions & Room-Wide Titles
    roomQuestionAnswers: (() => {
      const seeded = []
      const mcqChallenge = happyDaily.find((c) => Array.isArray(c.options) && c.options.length > 0)
      if (mcqChallenge) {
        seeded.push(
          {
            id: 'seed-ans-1',
            roomId: 'room-happy-family',
            userId: 'user-arjun',
            questionId: mcqChallenge.id,
            date: today,
            selectedOption: mcqChallenge.options[0],
            selectedIndex: 0,
          },
          {
            id: 'seed-ans-2',
            roomId: 'room-happy-family',
            userId: 'user-meera',
            questionId: mcqChallenge.id,
            date: today,
            selectedOption: mcqChallenge.options[Math.min(1, mcqChallenge.options.length - 1)],
            selectedIndex: Math.min(1, mcqChallenge.options.length - 1),
          }
        )
      }
      if (Array.isArray(happyMystery?.options) && happyMystery.options.length > 0) {
        seeded.push({
          id: 'seed-ans-mys-1',
          roomId: 'room-happy-family',
          userId: 'user-arjun',
          questionId: happyMystery.mysteryId,
          date: today,
          selectedOption: happyMystery.options[happyMystery.correctIndex] || happyMystery.options[0],
          selectedIndex: happyMystery.correctIndex,
        })
      }
      return seeded
    })(),
    roomReactions: [
      {
        id: 'seed-react-1',
        roomId: 'room-happy-family',
        senderId: 'user-meera',
        senderName: 'Meera Nair',
        recipientId: 'user-arjun',
        targetType: 'member_progress',
        targetId: 'user-arjun',
        emoji: '🔥',
        date: today,
      },
      {
        id: 'seed-react-2',
        roomId: 'room-happy-family',
        senderId: 'user-arjun',
        senderName: 'Arjun Sharma',
        recipientId: 'user-meera',
        targetType: 'member_progress',
        targetId: 'user-meera',
        emoji: '👏',
        date: today,
      },
    ],
    roomMemberTitles: {
      'user-priya': 'Curiosity Keeper',
      'user-arjun': 'Riddle Whiz',
      'user-meera': 'Streak Keeper',
    },
    earnedTitlesByUser: {
      'user-priya': ['Curiosity Keeper'],
      'user-arjun': ['Riddle Whiz'],
      'user-meera': ['Streak Keeper'],
    },
    roomTitleAnnouncements: [],
    // Phase 3: Knowledge Hub
    completedNewsIds: [],
    exploredNewsById: {},
    quizAttempts: [
      {
        id: 'quiz-seed-1',
        userId: 'user-arjun',
        roomId: 'room-happy-family',
        category: 'Mixed Quiz',
        difficulty: 'Beginner',
        score: 4,
        totalQuestions: 5,
        dateKey: today,
        pointsEarned: 25,
      },
    ],
    // Phase 4: Personal Habits & Wellness Trackers (per-user)
    wellnessByUser: {
      'user-priya': buildDefaultUserWellness('user-priya'),
      'user-arjun': buildDefaultUserWellness('user-arjun'),
      'user-meera': buildDefaultUserWellness('user-meera'),
    },
    // Phase 5: Streaks, Rewards Store, Points
    activeDatesByUser: {
      'user-priya': buildRecentDateKeys(7, false),
      'user-arjun': buildRecentDateKeys(5, true),
      'user-meera': buildRecentDateKeys(9, true),
    },
    spentPointsByUser: {},
    ownedRewardsByUser: {
      'user-priya': ['rew-title-curious'],
    },
    equippedRewardsByUser: {
      'user-priya': {
        frame: '',
        title: 'Curiosity Keeper',
        theme: '',
        decoration: '',
      },
    },
    // Phase 6: Notifications, AI Suggestions, Reports
    notifications: [
      {
        id: 'notif-1',
        category: 'mysteryChallenge',
        title: 'Today’s Mystery Awaits!',
        message: 'Happy Family has a fresh Mystery Challenge ready whenever you feel curious.',
        timeLabel: 'Just now',
        read: false,
      },
      {
        id: 'notif-2',
        category: 'dailyNews',
        title: 'Calm Daily Digest Ready',
        message: 'Explore bite-sized science, environment, and community news at your own pace.',
        timeLabel: 'Today',
        read: false,
      },
      {
        id: 'notif-3',
        category: 'sleepCheckIn',
        title: 'Gentle Evening Wind-Down',
        message: 'Remember to rest comfortably tonight—check in whenever you wake up tomorrow.',
        timeLabel: 'Yesterday',
        read: true,
      },
    ],
    rejectedAiIds: [],
    contentReports: [],
  }
}

function buildDemoState(targetUserId = 'user-priya') {
  const initial = buildInitialState()
  return {
    ...initial,
    isDemoMode: true,
    authUserId: null,
    users: INITIAL_USERS.map((u) => ({ ...u, isDemo: true })),
    currentUserId: targetUserId,
  }
}

function loadState() {
  const initial = buildInitialState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initial
    const parsed = JSON.parse(raw)
    const sanitized = sanitizeLoadedState(parsed, initial)
    return rolloverStateToDate(sanitized, getLocalDateKey()).nextState
  } catch {
    return initial
  }
}

function generateUniqueRoomCode(existingRooms) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const existingCodes = new Set(existingRooms.map((r) => r.code.toUpperCase()))
  for (let attempt = 0; attempt < 50; attempt += 1) {
    let code = 'SM'
    for (let i = 0; i < 4; i += 1) {
      code += chars[Math.floor(Math.random() * chars.length)]
    }
    if (!existingCodes.has(code)) return code
  }
  return `SM${Date.now().toString().slice(-4)}`
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [toasts, setToasts] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [autoStepStatus, setAutoStepStatus] = useState('idle') // 'idle' | 'listening' | 'permission_denied' | 'unsupported' | 'no_sensor_data'
  const [sessionAutoSteps, setSessionAutoSteps] = useState(0)
  const stateRef = useRef(state)
  const authActionInProgressRef = useRef(false)
  const motionDetectorRef = useRef(null)
  const motionHandlerRef = useRef(null)
  const motionEventSeenRef = useRef(false)
  const noSignalTimerRef = useRef(null)
  const pendingStepSyncRef = useRef(0)
  const lastStepSyncAtRef = useRef(0)
  const autoStepSupported = isMotionSensorSupported()

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    applyDocumentTheme(state.theme || loadSavedTheme())
  }, [state.theme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state])

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3600)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const syncStepRecordToSupabase = useCallback((userId, dateKey, steps, goal) => {
    if (!isSupabaseConfigured || !supabase || stateRef.current.isDemoMode || !isValidUuid(userId)) {
      return
    }
    Promise.resolve(
      supabase.from('step_records').upsert(
        {
          user_id: userId,
          record_date: dateKey,
          steps: Math.max(0, Math.round(Number(steps) || 0)),
          goal: Math.max(500, Math.round(Number(goal) || 7000)),
        },
        { onConflict: 'user_id,record_date' }
      )
    ).catch(() => {})
  }, [])

  const syncWaterRecordToSupabase = useCallback(
    (userId, dateKey, glasses, goal, goalDisabled = false) => {
      if (!isSupabaseConfigured || !supabase || stateRef.current.isDemoMode || !isValidUuid(userId)) {
        return
      }
      Promise.resolve(
        supabase.from('water_records').upsert(
          {
            user_id: userId,
            record_date: dateKey,
            glasses: Math.max(0, Math.round(Number(glasses) || 0)),
            goal: Math.max(1, Math.round(Number(goal) || 8)),
            goal_disabled: Boolean(goalDisabled),
          },
          { onConflict: 'user_id,record_date' }
        )
      ).catch(() => {})
    },
    []
  )

  const syncSleepRecordToSupabase = useCallback((userId, dateKey, wellness, estimatedHours = null) => {
    if (!isSupabaseConfigured || !supabase || stateRef.current.isDemoMode || !isValidUuid(userId)) {
      return
    }
    const sched = wellness?.sleepSchedule || {}
    const hours =
      estimatedHours ??
      computeSleepDurationHours(sched.actualBedtime, sched.actualWakeup)
    Promise.resolve(
      supabase.from('sleep_records').upsert(
        {
          user_id: userId,
          record_date: dateKey,
          preferred_bedtime: sched.preferredBedtime || null,
          preferred_wakeup: sched.preferredWakeup || null,
          actual_bedtime: sched.actualBedtime || null,
          actual_wakeup: sched.actualWakeup || null,
          estimated_hours: Number(hours) || null,
          followed_schedule: wellness?.sleepScheduleFollowed || null,
        },
        { onConflict: 'user_id,record_date' }
      )
    ).catch(() => {})
  }, [])

  const checkDateRollover = useCallback(
    ({ notifyIfChanged = false } = {}) => {
      const targetDateKey = getLocalDateKey()
      const current = stateRef.current
      const { changed, archivedByUser } = rolloverStateToDate(current, targetDateKey)
      if (!changed) return false

      setState((prev) => rolloverStateToDate(prev, targetDateKey).nextState)

      Object.entries(archivedByUser).forEach(([uid, rec]) => {
        if (!isValidUuid(uid)) return
        syncStepRecordToSupabase(uid, rec.dateKey, rec.steps, rec.stepsGoal)
        syncWaterRecordToSupabase(uid, rec.dateKey, rec.waterGlasses, rec.waterGoal, rec.waterGoalDisabled)
        if (rec.sleepScheduleFollowed) {
          syncSleepRecordToSupabase(
            uid,
            rec.dateKey,
            {
              sleepSchedule: rec.sleepSchedule,
              sleepScheduleFollowed: rec.sleepScheduleFollowed,
            },
            rec.sleepHours
          )
        }
      })

      if (notifyIfChanged && current.currentDateKey && current.currentDateKey !== targetDateKey) {
        addToast(
          `New day (${targetDateKey})! Daily trackers and challenges refreshed automatically.`,
          'info'
        )
      }
      return true
    },
    [addToast, syncSleepRecordToSupabase, syncStepRecordToSupabase, syncWaterRecordToSupabase]
  )

  // Automatic Day-to-Day Reset: on mount, tab focus/visibility, and local midnight timer
  useEffect(() => {
    checkDateRollover({ notifyIfChanged: false })

    const handleFocus = () => checkDateRollover({ notifyIfChanged: true })
    const handleVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        checkDateRollover({ notifyIfChanged: true })
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleFocus)
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility)
    }

    let midnightTimer = null
    const scheduleMidnightCheck = () => {
      const waitMs = getMsUntilNextMidnight()
      midnightTimer = setTimeout(() => {
        checkDateRollover({ notifyIfChanged: true })
        scheduleMidnightCheck()
      }, waitMs)
    }
    scheduleMidnightCheck()

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleFocus)
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility)
      }
      if (midnightTimer) clearTimeout(midnightTimer)
    }
  }, [checkDateRollover])

  const syncRoomMembersFromSupabase = useCallback(async (roomIds) => {
    if (!isSupabaseConfigured || !supabase || !Array.isArray(roomIds) || roomIds.length === 0) {
      return { memberIdsByRoom: {}, memberProfiles: [], memberTitles: {} }
    }

    let { data: memberRows, error: memberErr } = await supabase
      .from('room_members')
      .select('room_id, user_id, role, active_title')
      .in('room_id', roomIds)

    if (memberErr && isMissingColumnError(memberErr, 'active_title')) {
      ;({ data: memberRows, error: memberErr } = await supabase
        .from('room_members')
        .select('room_id, user_id, role')
        .in('room_id', roomIds))
    }

    if (memberErr || !Array.isArray(memberRows)) {
      return { memberIdsByRoom: {}, memberProfiles: [], memberTitles: {} }
    }

    const memberIdsByRoom = {}
    const memberTitles = {}
    const allMemberIds = new Set()
    memberRows.forEach((m) => {
      if (!memberIdsByRoom[m.room_id]) memberIdsByRoom[m.room_id] = []
      memberIdsByRoom[m.room_id].push(m.user_id)
      if (m.active_title) memberTitles[m.user_id] = m.active_title
      allMemberIds.add(m.user_id)
    })

    let memberProfiles = []
    if (allMemberIds.size > 0) {
      const { data: profRows } = await supabase
        .from('profiles')
        .select('*')
        .in('id', Array.from(allMemberIds))
      if (Array.isArray(profRows)) {
        memberProfiles = profRows
          .filter((r) => r && !isDemoProfile(r))
          .map((r) => {
            const mapped = mapSupabaseProfileToUser(r, null, null, getTodayKey())
            if (mapped.activeTitle && !memberTitles[mapped.id]) {
              memberTitles[mapped.id] = mapped.activeTitle
            }
            return mapped
          })
      }
    }

    return { memberIdsByRoom, memberProfiles, memberTitles }
  }, [])

  const loadSupabaseRoomsForUser = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return
    const { data: roomRows, error: roomsErr } = await supabase
      .from('rooms')
      .select('*')
      .order('created_at', { ascending: false })

    if (roomsErr || !Array.isArray(roomRows)) return

    const roomIds = roomRows.map((r) => r.id).filter(Boolean)
    const { memberIdsByRoom, memberProfiles, memberTitles } = await syncRoomMembersFromSupabase(roomIds)
    const mappedRooms = roomRows
      .map((r) => mapSupabaseRoomRow(r, memberIdsByRoom[r.id] || []))
      .filter(Boolean)

    const today = getLocalDateKey()
    const weekKey = `week-${today.slice(0, 7)}`
    let loadedAnswers = []
    let loadedReactions = []
    let loadedCompletions = []
    let loadedSharedItems = []
    if (roomIds.length > 0) {
      const [ansRes, reactRes, compRes, sharedRes] = await Promise.all([
        supabase.from('room_question_answers').select('*').in('room_id', roomIds).eq('date', today),
        supabase.from('room_reactions').select('*').in('room_id', roomIds).eq('reaction_date', today),
        supabase
          .from('challenge_completions')
          .select('*')
          .in('room_id', roomIds)
          .in('date_key', [today, weekKey]),
        supabase
          .from('room_shared_items')
          .select('*')
          .in('room_id', roomIds)
          .order('created_at', { ascending: false })
          .limit(80),
      ])
      if (Array.isArray(ansRes?.data)) {
        loadedAnswers = ansRes.data.map((a) => ({
          id: a.id,
          roomId: a.room_id,
          userId: a.user_id,
          questionId: a.question_id,
          questionType: a.question_type || 'mcq',
          date: a.date,
          selectedOption: a.selected_option,
          selectedIndex: a.selected_index,
          answerText: a.answer_text ?? a.selected_option ?? '',
          isCorrect: typeof a.is_correct === 'boolean' ? a.is_correct : undefined,
        }))
      }
      if (Array.isArray(reactRes?.data)) {
        loadedReactions = reactRes.data.map((r) => {
          const sender = memberProfiles.find((p) => p.id === r.sender_id)
          return {
            id: r.id,
            roomId: r.room_id,
            senderId: r.sender_id,
            senderName: sender?.name || 'Teammate',
            recipientId: r.recipient_id,
            targetType: r.target_type,
            targetId: r.target_id,
            emoji: r.emoji,
            date: r.reaction_date,
          }
        })
      }
      if (Array.isArray(compRes?.data)) {
        loadedCompletions = compRes.data.map((c) => ({
          id: c.id,
          roomId: c.room_id,
          userId: c.user_id,
          challengeId: String(c.challenge_id),
          dateKey: c.date_key || today,
          status: c.status || 'completed',
          responseText: c.response_text || '',
          points: Number(c.points_awarded) || 0,
        }))
      }
      if (Array.isArray(sharedRes?.data)) {
        loadedSharedItems = sharedRes.data.map((s) => ({
          id: s.id,
          roomId: s.room_id,
          sharedBy: s.shared_by,
          sharerName: s.sharer_name || memberProfiles.find((p) => p.id === s.shared_by)?.name || 'Mate',
          category: s.category,
          title: s.title,
          content: s.content,
          note: s.note || '',
          metadata: s.metadata || {},
          createdAt: s.created_at,
        }))
      }
    }

    setState((prev) => {
      const supabaseIds = new Set(mappedRooms.map((r) => r.id))
      const demoOrExtraRooms = prev.rooms.filter(
        (r) => !supabaseIds.has(r.id) && r.id.startsWith('room-')
      )
      const localOnlyAnswers = (prev.roomQuestionAnswers || []).filter(
        (a) => !supabaseIds.has(a.roomId)
      )
      const localOnlyReactions = (prev.roomReactions || []).filter(
        (r) => !supabaseIds.has(r.roomId)
      )
      const localOnlyCompletions = (prev.roomCompletions || []).filter(
        (c) => !supabaseIds.has(c.roomId)
      )
      const localOnlyShared = (prev.roomSharedItems || []).filter(
        (s) => !supabaseIds.has(s.roomId)
      )
      const syncedMysteryFromAnswers = loadedAnswers
        .filter((a) => String(a.questionId || '').startsWith('mystery-'))
        .map((a) => ({
          id: `mys-sync-${a.roomId}-${a.userId}-${a.date}`,
          roomId: a.roomId,
          userId: a.userId,
          mysteryId: a.questionId,
          dateKey: a.date,
          selectedIndex: a.selectedIndex,
          isCorrect: Boolean(a.isCorrect),
          pointsAwarded: 20,
          teamBonusAwarded: false,
        }))
      const existingMystery = (prev.mysteryParticipations || []).filter(
        (p) =>
          !syncedMysteryFromAnswers.some(
            (s) => s.roomId === p.roomId && s.userId === p.userId && s.dateKey === p.dateKey
          )
      )
      return {
        ...prev,
        rooms: [...mappedRooms, ...demoOrExtraRooms],
        roomMemberProfiles: memberProfiles,
        roomMemberTitles: { ...(prev.roomMemberTitles || {}), ...memberTitles },
        roomQuestionAnswers: [...loadedAnswers, ...localOnlyAnswers],
        roomReactions: [...loadedReactions, ...localOnlyReactions],
        roomCompletions: [...loadedCompletions, ...localOnlyCompletions],
        roomSharedItems: [...loadedSharedItems, ...localOnlyShared],
        mysteryParticipations: [...existingMystery, ...syncedMysteryFromAnswers],
      }
    })
  }, [syncRoomMembersFromSupabase])

  const loadAndActivateSupabaseUser = useCallback(
    async (authUser, { showWelcomeToast = false, preferredActiveId = null } = {}) => {
      if (!authUser?.id || !isSupabaseConfigured || !supabase) return null

      let rows = []
      const { data: allRows, error: selectError } = await supabase.from('profiles').select('*')
      if (!selectError && Array.isArray(allRows)) {
        rows = allRows
      } else {
        const { data: ownOnly } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
        if (Array.isArray(ownOnly)) rows = ownOnly
      }

      const todayKey = getTodayKey()
      const { ownProfile, profiles } = selectSupabaseAccountProfiles({
        rows,
        authUser,
        existingUsers: stateRef.current.users,
        todayKey,
      })

      if (ownProfile && !rows.some((r) => r.id === authUser.id)) {
        try {
          await supabase
            .from('profiles')
            .upsert(toSupabaseProfilePayload(ownProfile), { onConflict: 'id' })
        } catch {
          // Ignore profile sync errors if RLS/session is still initializing
        }
      }

      setState((prev) => {
        const rolled = rolloverStateToDate(prev, todayKey).nextState
        const activeId =
          preferredActiveId && profiles.some((p) => p.id === preferredActiveId)
            ? preferredActiveId
            : rolled.currentUserId && profiles.some((p) => p.id === rolled.currentUserId)
              ? rolled.currentUserId
              : ownProfile.id

        const nextActiveDates = { ...rolled.activeDatesByUser }
        const nextWellness = { ...rolled.wellnessByUser }
        profiles.forEach((p) => {
          if (!nextActiveDates[p.id]) nextActiveDates[p.id] = [todayKey]
          if (!nextWellness[p.id]) nextWellness[p.id] = buildDefaultUserWellness(p.id, todayKey)
        })

        const savedTheme = loadSavedTheme()
        const resolvedTheme =
          savedTheme && savedTheme !== 'lavender'
            ? savedTheme
            : ownProfile?.preferredTheme
              ? normalizeThemeId(ownProfile.preferredTheme)
              : rolled.theme || 'lavender'
        saveThemePreference(resolvedTheme)

        return {
          ...rolled,
          theme: resolvedTheme,
          isDemoMode: false,
          authUserId: authUser.id,
          users: profiles,
          currentUserId: activeId,
          activeDatesByUser: nextActiveDates,
          wellnessByUser: nextWellness,
        }
      })

      // Hydrate recent 7-day step_records, water_records, and sleep_records from Supabase
      if (isValidUuid(authUser.id)) {
        Promise.all([
          supabase
            .from('step_records')
            .select('*')
            .eq('user_id', authUser.id)
            .order('record_date', { ascending: false })
            .limit(7),
          supabase
            .from('water_records')
            .select('*')
            .eq('user_id', authUser.id)
            .order('record_date', { ascending: false })
            .limit(7),
          supabase
            .from('sleep_records')
            .select('*')
            .eq('user_id', authUser.id)
            .order('record_date', { ascending: false })
            .limit(7),
          supabase
            .from('notifications')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false })
            .limit(15),
        ])
          .then(([stepRes, waterRes, sleepRes, notifRes]) => {
            const stepRows = Array.isArray(stepRes?.data) ? stepRes.data : []
            const waterRows = Array.isArray(waterRes?.data) ? waterRes.data : []
            const sleepRows = Array.isArray(sleepRes?.data) ? sleepRes.data : []
            const notifRows = Array.isArray(notifRes?.data) ? notifRes.data : []
            if (!stepRows.length && !waterRows.length && !sleepRows.length && !notifRows.length) return
            setState((prev) => {
              const baseW = resolveUserWellness(prev, authUser.id)
              const mergedW = mergeSupabaseWellnessRecords({
                currentWellness: baseW,
                stepRows,
                waterRows,
                sleepRows,
                todayKey,
              })
              const dbNotifs = notifRows.map((n) => ({
                id: `db-${n.id}`,
                category: n.category || 'roomActivities',
                title: n.title,
                message: n.message,
                timeLabel: n.created_at ? String(n.created_at).slice(0, 10) : 'Today',
                read: Boolean(n.is_read),
              }))
              const existingTitles = new Set(dbNotifs.map((n) => n.title))
              const mergedNotifs = [
                ...dbNotifs,
                ...prev.notifications.filter((n) => !existingTitles.has(n.title)),
              ].slice(0, 25)
              return {
                ...prev,
                notifications: notifRows.length ? mergedNotifs : prev.notifications,
                wellnessByUser: {
                  ...prev.wellnessByUser,
                  [authUser.id]: mergedW,
                },
              }
            })
          })
          .catch(() => {})
      }

      if (showWelcomeToast && ownProfile) {
        addToast(`Welcome back, ${ownProfile.name}!`, 'success')
      }

      await loadSupabaseRoomsForUser()

      return ownProfile
    },
    [addToast, loadSupabaseRoomsForUser]
  )

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined
    let active = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        if (data?.session?.user) {
          loadAndActivateSupabaseUser(data.session.user)
        }
      })
      .catch(() => {})

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'SIGNED_OUT') {
        setState((prev) => ({
          ...prev,
          isDemoMode: false,
          authUserId: null,
          currentUserId: null,
          users: prev.users.filter((u) => !isDemoProfile(u)),
        }))
        return
      }
      if (authActionInProgressRef.current) return
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session?.user) {
        loadAndActivateSupabaseUser(session.user)
      }
    })

    return () => {
      active = false
      authListener?.subscription?.unsubscribe()
    }
  }, [loadAndActivateSupabaseUser])

  const switchableUsers = filterSwitchableProfiles({
    users: state.users,
    currentUserId: state.currentUserId,
    authUserId: state.authUserId,
    isDemoMode: state.isDemoMode,
  })
  const allRoomUsers = (() => {
    const byId = new Map()
    ;(state.roomMemberProfiles || []).forEach((u) => {
      if (u?.id) byId.set(u.id, u)
    })
    state.users.forEach((u) => {
      if (u?.id) byId.set(u.id, u)
    })
    return Array.from(byId.values())
  })()
  const currentUser = switchableUsers.find((u) => u.id === state.currentUserId) || null
  const language = currentUser?.preferredLanguage || state.language || 'en'
  const theme = normalizeThemeId(state.theme || currentUser?.preferredTheme || loadSavedTheme())
  const currentWellness = resolveUserWellness(state, currentUser?.id)
  const getWellnessForUser = (userId) => resolveUserWellness(state, userId)
  const userRooms = currentUser
    ? state.rooms.filter((r) => r.memberIds.includes(currentUser.id))
    : []

  const setAppTheme = useCallback(
    (nextTheme) => {
      const normalized = saveThemePreference(nextTheme)
      applyDocumentTheme(normalized)
      let updatedProfileToSync = null
      setState((prev) => {
        const nextUsers = prev.currentUserId
          ? prev.users.map((u) => {
              if (u.id !== prev.currentUserId) return u
              updatedProfileToSync = { ...u, preferredTheme: normalized }
              return updatedProfileToSync
            })
          : prev.users
        return {
          ...prev,
          theme: normalized,
          users: nextUsers,
        }
      })
      if (
        updatedProfileToSync &&
        isSupabaseConfigured &&
        supabase &&
        !stateRef.current.isDemoMode &&
        !isDemoProfile(updatedProfileToSync) &&
        isValidUuid(updatedProfileToSync.id)
      ) {
        Promise.resolve(
          supabase
            .from('profiles')
            .upsert(toSupabaseProfilePayload(updatedProfileToSync), { onConflict: 'id' })
        ).catch(() => {})
      }
      const meta = getThemeMeta(normalized)
      addToast(`${meta.emoji} Theme switched to ${meta.name}!`, 'info')
    },
    [addToast]
  )

  const setLanguage = (nextLang) => {
    const normalized = nextLang === 'te' ? 'te' : 'en'
    setState((prev) => ({
      ...prev,
      language: normalized,
      users: prev.currentUserId
        ? prev.users.map((u) =>
            u.id === prev.currentUserId ? { ...u, preferredLanguage: normalized } : u
          )
        : prev.users,
    }))
    addToast(
      normalized === 'te'
        ? 'భాష తెలుగులోకి మార్చబడింది! వార్తలు, ప్రశ్నలు & పొడుపుకథలు ఇప్పుడు తెలుగులో కనిపిస్తాయి.'
        : 'Language switched to English!',
      'info'
    )
  }

  const signUp = async ({ name, email, password, category, interests, avatarId, bio, preferredLanguage }) => {
    const trimmedName = (name || '').trim()
    const trimmedEmail = (email || '').trim().toLowerCase()

    if (!trimmedName || trimmedName.length < 2) {
      return { ok: false, error: 'Please enter your display name (at least 2 characters).' }
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' }
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'Password should be at least 6 characters long.' }
    }

    if (!isSupabaseConfigured) {
      const exists = state.users.some(
        (u) => !isDemoProfile(u) && u.email.toLowerCase() === trimmedEmail
      )
      if (exists) {
        return { ok: false, error: 'An account with this email already exists. Try logging in instead.' }
      }
    }

    const todayKey = getTodayKey()
    const resolvedCategory = category || 'Individual'
    const resolvedAvatarId = avatarId || 'av-sun'
    const resolvedLanguage = preferredLanguage || state.language || 'en'
    const resolvedBio =
      (bio || '').trim() || 'Excited to explore daily knowledge and build calm habits!'
    const resolvedInterests =
      interests && interests.length ? interests : ['news', 'puzzles', 'general_knowledge']

    setIsLoading(true)
    authActionInProgressRef.current = true
    try {
      let supabaseAuthUser = null
      let supabaseSession = null

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              display_name: trimmedName,
              category: resolvedCategory,
              avatar_id: resolvedAvatarId,
              preferred_language: resolvedLanguage,
              bio: resolvedBio,
              interests: resolvedInterests,
            },
          },
        })
        if (error) {
          return { ok: false, error: error.message }
        }
        if (data?.user?.identities && data.user.identities.length === 0) {
          return { ok: false, error: 'An account with this email already exists. Try logging in instead.' }
        }
        supabaseAuthUser = data?.user || null
        supabaseSession = data?.session || null
      }

      const newUser = {
        id: supabaseAuthUser?.id || `user-${Date.now()}`,
        name: trimmedName,
        email: trimmedEmail,
        category: resolvedCategory,
        avatarId: resolvedAvatarId,
        preferredLanguage: resolvedLanguage,
        bio: resolvedBio,
        interests: resolvedInterests,
        points: 20,
        weeklyPoints: 20,
        currentStreak: 1,
        longestStreak: 1,
        lastStreakDate: todayKey,
        streakPaused: false,
        notificationPrefs: DEFAULT_NOTIFICATION_PREFS,
        privacyPrefs: DEFAULT_PRIVACY_PREFS,
        badges: ['Getting Started'],
        parentUserId: null,
        isChildProfile: false,
        isDemo: false,
      }

      if (isSupabaseConfigured && supabase && supabaseAuthUser && supabaseSession) {
        try {
          await supabase
            .from('profiles')
            .upsert(toSupabaseProfilePayload(newUser), { onConflict: 'id' })
        } catch {
          // Non-fatal: local profile state still activates immediately
        }
      }

      setState((prev) => {
        const linkedChildren = prev.users.filter(
          (u) => !isDemoProfile(u) && u.id !== newUser.id && getLinkedParentId(u) === newUser.id
        )
        return {
          ...prev,
          isDemoMode: false,
          authUserId: newUser.id,
          users: [newUser, ...linkedChildren],
          currentUserId: newUser.id,
          activeDatesByUser: {
            ...prev.activeDatesByUser,
            [newUser.id]: [todayKey],
          },
          wellnessByUser: {
            ...prev.wellnessByUser,
            [newUser.id]: buildDefaultUserWellness(newUser.id),
          },
        }
      })
      addToast(`Welcome to StreakMates, ${newUser.name}!`, 'success')
      return { ok: true, user: newUser }
    } finally {
      authActionInProgressRef.current = false
      setIsLoading(false)
    }
  }

  const logIn = async ({ email, password }) => {
    const trimmedEmail = (email || '').trim().toLowerCase()
    if (!trimmedEmail || !password) {
      return { ok: false, error: 'Please enter both email and password.' }
    }

    setIsLoading(true)
    authActionInProgressRef.current = true
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        })
        if (error) {
          return { ok: false, error: error.message }
        }
        if (!data?.user) {
          return { ok: false, error: 'Unable to verify your Supabase session. Please try again.' }
        }
        const ownProfile = await loadAndActivateSupabaseUser(data.user, {
          showWelcomeToast: true,
          preferredActiveId: data.user.id,
        })
        return { ok: true, user: ownProfile }
      }

      const found = state.users.find(
        (u) => !isDemoProfile(u) && u.email.toLowerCase() === trimmedEmail
      )
      if (!found) {
        return {
          ok: false,
          error: 'No matching account found in this browser. You can sign up or try one of the quick demo profiles below.',
        }
      }

      const ownerId = getLinkedParentId(found) || found.id
      setState((prev) => ({
        ...prev,
        isDemoMode: false,
        authUserId: ownerId,
        users: prev.users.filter(
          (u) => !isDemoProfile(u) && (u.id === ownerId || getLinkedParentId(u) === ownerId)
        ),
        currentUserId: found.id,
      }))
      addToast(`Welcome back, ${found.name}!`, 'success')
      return { ok: true, user: found }
    } finally {
      authActionInProgressRef.current = false
      setIsLoading(false)
    }
  }

  const enterDemoMode = async (userId = 'user-priya') => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {})
    }
    const target = INITIAL_USERS.find((u) => u.id === userId) || INITIAL_USERS[0]
    setState((prev) => {
      const demo = buildDemoState(target.id)
      const existingRoomIds = new Set(demo.rooms.map((r) => r.id))
      const extraRooms = prev.rooms.filter((r) => !existingRoomIds.has(r.id))
      return {
        ...prev,
        ...demo,
        language: prev.language || 'en',
        rooms: [...demo.rooms, ...extraRooms],
      }
    })
    addToast(`Signed in as ${target.name} (${target.category})`, 'info')
  }

  const switchProfile = (userId) => {
    const target = switchableUsers.find((u) => u.id === userId)
    if (!target) return
    setState((prev) => ({ ...prev, currentUserId: target.id }))
    addToast(`Switched to ${target.name} (${target.category})`, 'info')
  }

  const switchDemoUser = (userId) => {
    if (isDemoProfile({ id: userId })) {
      enterDemoMode(userId)
      return
    }
    switchProfile(userId)
  }

  const logOut = async () => {
    authActionInProgressRef.current = false
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut()
      } catch {
        // Ignore signOut network errors
      }
    }
    setState((prev) => ({
      ...prev,
      isDemoMode: false,
      authUserId: null,
      currentUserId: null,
      users: prev.users.filter((u) => !isDemoProfile(u)),
    }))
    addToast('You have signed out. See you soon!', 'info')
  }

  const updateProfile = (updates) => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' }
    if (updates.name !== undefined && updates.name.trim().length < 2) {
      return { ok: false, error: 'Name must be at least 2 characters.' }
    }
    const updatedUser = {
      ...currentUser,
      ...updates,
      name: updates.name !== undefined ? updates.name.trim() : currentUser.name,
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? updatedUser : u)),
    }))
    if (
      isSupabaseConfigured &&
      supabase &&
      !state.isDemoMode &&
      !isDemoProfile(updatedUser) &&
      (updatedUser.id === state.authUserId || getLinkedParentId(updatedUser) === state.authUserId)
    ) {
      Promise.resolve(
        supabase.from('profiles').upsert(toSupabaseProfilePayload(updatedUser), { onConflict: 'id' })
      ).catch(() => {})
    }
    addToast('Profile updated cleanly!', 'success')
    return { ok: true }
  }

  const ensureSupabaseProfileRow = async (authUser, fallbackUser) => {
    const { data: existingProf } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', authUser.id)
      .maybeSingle()

    if (existingProf?.id) return { ok: true }

    const profileSeed =
      fallbackUser && fallbackUser.id === authUser.id
        ? fallbackUser
        : mapSupabaseProfileToUser(null, authUser, null, getTodayKey())

    const { error: upsertErr } = await supabase
      .from('profiles')
      .upsert(toSupabaseProfilePayload(profileSeed), { onConflict: 'id' })

    if (upsertErr) {
      return { ok: false, error: upsertErr.message }
    }
    return { ok: true }
  }

  const createRoom = async ({ name, type, description, autoSelectCategories, selectedCategories }) => {
    if (!currentUser) return { ok: false, error: 'Please sign in to create a room.' }
    const trimmedName = (name || '').trim()
    if (trimmedName.length < 2) {
      return { ok: false, error: 'Room name must be at least 2 characters.' }
    }

    const categories =
      selectedCategories && selectedCategories.length
        ? selectedCategories
        : CHALLENGE_CATEGORIES.map((c) => c.id)

    const code = generateUniqueRoomCode(state.rooms)
    const roomType = type || 'Family Room'
    const cleanDescription =
      (description || '').trim() ||
      'A warm private StreakMates space for shared daily discovery and gentle habits.'

    if (isSupabaseConfigured && supabase && !state.isDemoMode) {
      const { data: sessionData, error: sessionErr } = await supabase.auth.getSession()
      const sessionUser = sessionData?.session?.user
      if (sessionErr || !sessionUser?.id) {
        const msg = sessionErr?.message || 'Your Supabase session expired. Please sign in again.'
        addToast(msg, 'error')
        return { ok: false, error: msg }
      }

      const profileCheck = await ensureSupabaseProfileRow(sessionUser, currentUser)
      if (!profileCheck.ok) {
        addToast(profileCheck.error, 'error')
        return { ok: false, error: profileCheck.error }
      }

      let codeColumn = 'room_code'
      let { data: insertedRoom, error: roomInsertError } = await supabase
        .from('rooms')
        .insert(
          toSupabaseRoomInsertPayload({
            name: trimmedName,
            type: roomType,
            code,
            creatorId: sessionUser.id,
            description: cleanDescription,
            autoSelectCategories,
            selectedCategories: categories,
            codeColumn,
          })
        )
        .select('*')
        .single()

      if (roomInsertError && isMissingColumnError(roomInsertError, 'room_code')) {
        codeColumn = 'invite_code'
        ;({ data: insertedRoom, error: roomInsertError } = await supabase
          .from('rooms')
          .insert(
            toSupabaseRoomInsertPayload({
              name: trimmedName,
              type: roomType,
              code,
              creatorId: sessionUser.id,
              description: cleanDescription,
              autoSelectCategories,
              selectedCategories: categories,
              codeColumn,
            })
          )
          .select('*')
          .single())
      }

      if (roomInsertError || !insertedRoom?.id) {
        const msg = roomInsertError?.message || 'Failed to save room to Supabase.'
        addToast(msg, 'error')
        return { ok: false, error: msg }
      }

      const { data: insertedMember, error: memberInsertError } = await supabase
        .from('room_members')
        .insert({
          room_id: insertedRoom.id,
          user_id: sessionUser.id,
          role: 'creator',
        })
        .select('*')
        .single()

      if (memberInsertError || !insertedMember?.id) {
        // Roll back orphaned room row when creator membership insert fails
        try {
          await supabase.from('rooms').delete().eq('id', insertedRoom.id)
        } catch {
          // Ignore rollback error
        }
        const msg =
          memberInsertError?.message || 'Failed to register room creator in room_members.'
        addToast(msg, 'error')
        return { ok: false, error: msg }
      }

      const mappedRoom = mapSupabaseRoomRow(insertedRoom, [sessionUser.id])
      setState((prev) => ({
        ...prev,
        rooms: upsertRoomInList(prev.rooms, mappedRoom),
      }))
      addToast(
        `Room "${mappedRoom.name}" created! Share code ${mappedRoom.code} to invite others.`,
        'success'
      )
      return { ok: true, room: mappedRoom }
    }

    const newRoom = {
      id: `room-${Date.now()}`,
      name: trimmedName,
      type: roomType,
      code,
      creatorId: currentUser.id,
      createdAt: new Date().toISOString().slice(0, 10),
      isPaused: false,
      roomStreakEnabled: true,
      currentStreak: 1,
      longestStreak: 1,
      autoSelectCategories: autoSelectCategories ?? true,
      selectedCategories: categories,
      memberIds: [currentUser.id],
      totalPoints: 0,
      completedCount: 0,
      achievements: ['Getting Started'],
      description: cleanDescription,
    }

    setState((prev) => ({
      ...prev,
      rooms: [newRoom, ...prev.rooms],
    }))
    addToast(`Room "${newRoom.name}" created! Share code ${code} to invite others.`, 'success')
    return { ok: true, room: newRoom }
  }

  const joinRoomByCode = async (rawCode) => {
    if (!currentUser) return { ok: false, error: 'Please sign in first.' }
    const normalized = normalizeRoomCode(rawCode)
    if (!normalized) {
      return { ok: false, error: 'Please enter a room code (e.g., FAM2026).' }
    }

    if (isSupabaseConfigured && supabase && !state.isDemoMode) {
      const { data: sessionData, error: sessionErr } = await supabase.auth.getSession()
      const sessionUser = sessionData?.session?.user
      if (sessionErr || !sessionUser?.id) {
        const msg = sessionErr?.message || 'Your Supabase session expired. Please sign in again.'
        addToast(msg, 'error')
        return { ok: false, error: msg }
      }

      const profileCheck = await ensureSupabaseProfileRow(sessionUser, currentUser)
      if (!profileCheck.ok) {
        addToast(profileCheck.error, 'error')
        return { ok: false, error: profileCheck.error }
      }

      let { data: foundRoom, error: lookupError } = await supabase
        .from('rooms')
        .select('*')
        .ilike('room_code', normalized)
        .maybeSingle()

      if (lookupError && isMissingColumnError(lookupError, 'room_code')) {
        ;({ data: foundRoom, error: lookupError } = await supabase
          .from('rooms')
          .select('*')
          .ilike('invite_code', normalized)
          .maybeSingle())
      }

      if (lookupError) {
        addToast(lookupError.message, 'error')
        return { ok: false, error: lookupError.message }
      }

      if (foundRoom?.id) {
        const { data: existingMember, error: existingErr } = await supabase
          .from('room_members')
          .select('id')
          .eq('room_id', foundRoom.id)
          .eq('user_id', sessionUser.id)
          .maybeSingle()

        if (existingErr) {
          addToast(existingErr.message, 'error')
          return { ok: false, error: existingErr.message }
        }
        if (existingMember) {
          return { ok: false, error: `You are already a member of "${foundRoom.name}".` }
        }

        const { data: joinedMember, error: joinError } = await supabase
          .from('room_members')
          .insert({
            room_id: foundRoom.id,
            user_id: sessionUser.id,
            role: 'member',
          })
          .select('*')
          .single()

        if (joinError || !joinedMember?.id) {
          const msg =
            joinError?.code === '23505'
              ? `You are already a member of "${foundRoom.name}".`
              : joinError?.message || 'Could not join room in Supabase.'
          addToast(msg, 'error')
          return { ok: false, error: msg }
        }
      } else {
        // Fallback for strict RLS policies where non-members cannot SELECT rooms directly
        const { data: rpcData, error: rpcError } = await supabase.rpc('join_room_by_code', {
          target_code: normalized,
        })

        if (rpcError) {
          const isMissingRpc =
            rpcError.code === 'PGRST202' ||
            rpcError.code === '42883' ||
            rpcError.message?.toLowerCase().includes('join_room_by_code')
          const msg = isMissingRpc
            ? `No room found with code "${normalized}". Please check and try again.`
            : rpcError.message
          addToast(msg, 'error')
          return { ok: false, error: msg }
        }

        foundRoom = Array.isArray(rpcData) ? rpcData[0] : rpcData
        if (!foundRoom?.id) {
          return {
            ok: false,
            error: `No room found with code "${normalized}". Please check and try again.`,
          }
        }
      }

      const { memberIdsByRoom, memberProfiles } = await syncRoomMembersFromSupabase([foundRoom.id])
      const mappedRoom = mapSupabaseRoomRow(
        foundRoom,
        memberIdsByRoom[foundRoom.id] || [sessionUser.id]
      )

      setState((prev) => {
        const mergedProfiles = new Map(
          (prev.roomMemberProfiles || []).map((p) => [p.id, p])
        )
        memberProfiles.forEach((p) => mergedProfiles.set(p.id, p))
        return {
          ...prev,
          rooms: upsertRoomInList(prev.rooms, mappedRoom),
          roomMemberProfiles: Array.from(mergedProfiles.values()),
        }
      })

      addToast(`Joined "${mappedRoom.name}"! You now share the same daily challenges.`, 'success')
      return { ok: true, room: mappedRoom }
    }

    const room = state.rooms.find((r) => r.code.toUpperCase() === normalized)
    if (!room) {
      return { ok: false, error: `No room found with code "${normalized}". Please check and try again.` }
    }

    if (room.memberIds.includes(currentUser.id)) {
      return { ok: false, error: `You are already a member of "${room.name}".` }
    }

    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === room.id ? { ...r, memberIds: [...r.memberIds, currentUser.id] } : r
      ),
    }))
    addToast(`Joined "${room.name}"! You now share the same daily challenges.`, 'success')
    return { ok: true, room }
  }

  const updateRoomSettings = (roomId, updates) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, ...updates } : r)),
    }))
    if (isSupabaseConfigured && supabase && !state.isDemoMode && !String(roomId).startsWith('room-')) {
      const dbUpdates = {}
      if (updates.name !== undefined) dbUpdates.name = updates.name
      if (updates.isPaused !== undefined) dbUpdates.is_paused = updates.isPaused
      if (updates.roomStreakEnabled !== undefined) dbUpdates.room_streak_enabled = updates.roomStreakEnabled
      if (updates.autoSelectCategories !== undefined) dbUpdates.auto_select_categories = updates.autoSelectCategories
      if (updates.selectedCategories !== undefined) dbUpdates.selected_categories = updates.selectedCategories
      if (updates.description !== undefined) dbUpdates.description = updates.description
      if (Object.keys(dbUpdates).length > 0) {
        Promise.resolve(supabase.from('rooms').update(dbUpdates).eq('id', roomId)).catch(() => {})
      }
    }
    addToast('Room settings saved.', 'success')
  }

  const removeRoomMember = (roomId, memberId) => {
    const room = state.rooms.find((r) => r.id === roomId)
    if (!room) return
    if (memberId === room.creatorId) {
      addToast('The room creator cannot be removed directly.', 'error')
      return
    }
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === roomId
          ? { ...r, memberIds: r.memberIds.filter((id) => id !== memberId) }
          : r
      ),
    }))
    if (isSupabaseConfigured && supabase && !state.isDemoMode && !String(roomId).startsWith('room-')) {
      Promise.resolve(
        supabase.from('room_members').delete().eq('room_id', roomId).eq('user_id', memberId)
      ).catch(() => {})
    }
    addToast('Member removed from room.', 'info')
  }

  const leaveRoom = (roomId) => {
    if (!currentUser) return
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === roomId
          ? { ...r, memberIds: r.memberIds.filter((id) => id !== currentUser.id) }
          : r
      ),
    }))
    if (isSupabaseConfigured && supabase && !state.isDemoMode && !String(roomId).startsWith('room-')) {
      Promise.resolve(
        supabase.from('room_members').delete().eq('room_id', roomId).eq('user_id', currentUser.id)
      ).catch(() => {})
    }
    addToast('You left the room cleanly.', 'info')
  }

  const updateCurrentWellness = (updater, extraStateUpdater) => {
    const uid = currentUser?.id || 'default'
    setState((prev) => {
      const currentW = resolveUserWellness(prev, uid)
      const nextW = typeof updater === 'function' ? updater(currentW) : { ...currentW, ...updater }
      const extra = extraStateUpdater ? extraStateUpdater(prev, nextW) : {}
      return {
        ...prev,
        ...extra,
        wellnessByUser: {
          ...prev.wellnessByUser,
          [uid]: nextW,
        },
      }
    })
  }

  // Phase 1 & Phase 4 live habit / wellness helpers
  const toggleHabitStatus = (habitId, nextStatus) => {
    const today = getTodayKey()
    const wasAwardedToday = currentWellness.habitPointDates?.[habitId] === today
    const shouldAward = nextStatus === 'completed' && !wasAwardedToday

    updateCurrentWellness(
      (w) => {
        const nextHabits = w.habits.map((h) => (h.id === habitId ? { ...h, status: nextStatus } : h))
        const completedTotal = nextHabits.filter((h) => !h.paused && h.status === 'completed').length
        const nextHist = upsertHistoryEntry(w.habitWeeklyHistory, today, { completed: completedTotal })
        return {
          ...w,
          lastDateKey: today,
          habits: nextHabits,
          habitWeeklyHistory: nextHist,
          habitPointDates: shouldAward
            ? { ...(w.habitPointDates || {}), [habitId]: today }
            : w.habitPointDates || {},
        }
      },
      (prev) => {
        if (!currentUser || nextStatus !== 'completed') return {}
        return applyUserActivityUpdates(prev, currentUser.id, today, {
          pointsDelta: shouldAward ? 10 : 0,
        })
      }
    )

    if (nextStatus === 'completed') {
      addToast(
        language === 'te'
          ? shouldAward
            ? 'భేష్! అలవాటు పూర్తయింది (+10 పాయింట్లు).'
            : 'అలవాటు పూర్తయినట్లు గుర్తించబడింది!'
          : shouldAward
            ? 'Nice! Habit marked complete (+10 pts).'
            : 'Habit marked complete!',
        'success'
      )
    } else if (nextStatus === 'skipped') {
      addToast(
        language === 'te'
          ? 'ఈరోజు ప్రశాంతంగా స్కిప్ చేయబడింది — ఎలాంటి ఒత్తిడి లేదు!'
          : 'Habit skipped for today — no pressure!',
        'info'
      )
    }
  }

  const addWaterGlass = (amount = 1) => {
    const today = getTodayKey()
    const nextGlasses = Math.max(0, currentWellness.waterGlasses + amount)
    const hitGoal =
      !currentWellness.waterGoalDisabled &&
      currentWellness.waterGlasses < currentWellness.waterGoal &&
      nextGlasses >= currentWellness.waterGoal

    updateCurrentWellness(
      (w) => {
        const updated = Math.max(0, w.waterGlasses + amount)
        return {
          ...w,
          lastDateKey: today,
          waterGlasses: updated,
          waterHistory: upsertHistoryEntry(w.waterHistory, today, { glasses: updated }),
        }
      },
      (prev) =>
        currentUser ? applyUserActivityUpdates(prev, currentUser.id, today) : {}
    )

    if (currentUser?.id) {
      syncWaterRecordToSupabase(
        currentUser.id,
        today,
        nextGlasses,
        currentWellness.waterGoal,
        currentWellness.waterGoalDisabled
      )
    }

    addToast(
      hitGoal
        ? language === 'te'
          ? '🎉 నేటి నీటి లక్ష్యం పూర్తయింది! ఆరోగ్యంగా ఉండండి.'
          : '🎉 Daily hydration goal reached! Great gentle care.'
        : language === 'te'
          ? 'నీటి నమోదు అప్‌డేట్ అయింది!'
          : 'Hydration updated!',
      'success'
    )
  }

  const nextFact = () => {
    setState((prev) => ({
      ...prev,
      factIndex: (prev.factIndex + 1) % DEMO_DASHBOARD_PREVIEW.dailyFacts.length,
    }))
  }

  const toggleSaveFact = (factId) => {
    setState((prev) => {
      const saved = prev.savedFactIds.includes(factId)
      return {
        ...prev,
        savedFactIds: saved
          ? prev.savedFactIds.filter((id) => id !== factId)
          : [...prev.savedFactIds, factId],
      }
    })
  }

  const revealMysteryPreview = () => {
    setState((prev) => ({ ...prev, mysteryRevealedToday: true }))
    addToast('Mystery revealed!', 'info')
  }

  // Phase 2: Shared Room Challenge Actions
  const completeRoomChallenge = ({
    roomId,
    challengeId,
    responseText = '',
    points = 15,
    isWeekly = false,
    selectedOption = null,
    selectedIndex = null,
    questionType = 'mcq',
    isCorrect = undefined,
  }) => {
    if (!currentUser) return
    const room = state.rooms.find((r) => r.id === roomId)
    if (!room) return
    if (room.isPaused) {
      addToast('This room is currently paused. Resume it in Room Settings whenever ready.', 'info')
      return
    }

    const answerValue =
      selectedOption !== null && selectedOption !== undefined
        ? selectedOption
        : responseText.trim() || null
    if (answerValue !== null) {
      submitRoomQuestionAnswer({
        roomId,
        questionId: challengeId,
        selectedOption: answerValue,
        selectedIndex,
        questionType,
        answerText: responseText.trim() || String(answerValue),
        isCorrect,
      })
    }

    const periodKey = isWeekly ? `week-${getTodayKey().slice(0, 7)}` : getTodayKey()
    const alreadyDone = state.roomCompletions.some(
      (c) =>
        c.roomId === roomId &&
        c.userId === currentUser.id &&
        c.challengeId === challengeId &&
        c.dateKey === periodKey &&
        c.status === 'completed'
    )
    if (alreadyDone) return

    const completion = {
      id: `comp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      roomId,
      userId: currentUser.id,
      challengeId,
      dateKey: periodKey,
      status: 'completed',
      responseText: responseText.trim(),
      points,
    }

    setState((prev) => {
      const filtered = prev.roomCompletions.filter(
        (c) =>
          !(
            c.roomId === roomId &&
            c.userId === currentUser.id &&
            c.challengeId === challengeId &&
            c.dateKey === periodKey
          )
      )
      const nextCompletions = [...filtered, completion]

      // Check dynamic room achievements & >=50% room streak
      const todayKey = getTodayKey()
      const roomDailyCount = nextCompletions.filter(
        (c) => c.roomId === roomId && c.status === 'completed'
      ).length
      const todayActiveMembers = new Set([
        ...nextCompletions
          .filter((c) => c.roomId === roomId && c.dateKey === todayKey && c.status === 'completed')
          .map((c) => c.userId),
        ...prev.mysteryParticipations
          .filter((p) => p.roomId === roomId && p.dateKey === todayKey)
          .map((p) => p.userId),
      ])

      const extraBadges = ['Team Player']
      if (challengeId.startsWith('bb-')) extraBadges.push('Brain Master')
      if (challengeId.includes('riddle')) extraBadges.push('Riddle Solver')
      const activityUpdates = applyUserActivityUpdates(prev, currentUser.id, todayKey, {
        pointsDelta: points,
        extraBadges,
      })

      return {
        ...prev,
        roomCompletions: nextCompletions,
        ...activityUpdates,
        rooms: prev.rooms.map((r) => {
          if (r.id !== roomId) return r
          const achievements = new Set(r.achievements || [])
          if (roomDailyCount >= 3) achievements.add('Growing Together')
          if (roomDailyCount >= 5) achievements.add('Team Spirit')
          if (roomDailyCount >= 8) achievements.add('5-Category Explorers')
          const hitsFiftyPct =
            r.roomStreakEnabled &&
            r.memberIds.length > 0 &&
            todayActiveMembers.size / r.memberIds.length >= 0.5
          const shouldIncrementRoomStreak = hitsFiftyPct && r.lastStreakDate !== todayKey
          const nextRoomStreak = shouldIncrementRoomStreak ? r.currentStreak + 1 : r.currentStreak
          return {
            ...r,
            totalPoints: r.totalPoints + points,
            completedCount: r.completedCount + 1,
            currentStreak: nextRoomStreak,
            longestStreak: Math.max(r.longestStreak || 0, nextRoomStreak),
            lastStreakDate: shouldIncrementRoomStreak ? todayKey : r.lastStreakDate,
            achievements: Array.from(achievements),
          }
        }),
      }
    })

    if (
      isSupabaseConfigured &&
      supabase &&
      !stateRef.current.isDemoMode &&
      isValidUuid(currentUser.id) &&
      isValidUuid(roomId)
    ) {
      Promise.resolve(
        supabase.from('challenge_completions').upsert(
          {
            room_id: roomId,
            user_id: currentUser.id,
            challenge_id: String(challengeId),
            date_key: periodKey,
            status: 'completed',
            response_text: responseText.trim(),
            points_awarded: points,
          },
          { onConflict: 'room_id,user_id,challenge_id,date_key' }
        )
      ).catch(() => {})
    }

    addToast(`Awesome! Completed shared challenge (+${points} pts for you & ${room.name}).`, 'success')
  }

  const skipRoomChallenge = ({ roomId, challengeId, isWeekly = false }) => {
    if (!currentUser) return
    const periodKey = isWeekly ? `week-${getTodayKey().slice(0, 7)}` : getTodayKey()
    setState((prev) => {
      const filtered = prev.roomCompletions.filter(
        (c) =>
          !(
            c.roomId === roomId &&
            c.userId === currentUser.id &&
            c.challengeId === challengeId &&
            c.dateKey === periodKey
          )
      )
      return {
        ...prev,
        roomCompletions: [
          ...filtered,
          {
            id: `skip-${Date.now()}`,
            roomId,
            userId: currentUser.id,
            challengeId,
            dateKey: periodKey,
            status: 'skipped',
            responseText: '',
            points: 0,
          },
        ],
      }
    })
    if (
      isSupabaseConfigured &&
      supabase &&
      !stateRef.current.isDemoMode &&
      isValidUuid(currentUser.id) &&
      isValidUuid(roomId)
    ) {
      Promise.resolve(
        supabase.from('challenge_completions').upsert(
          {
            room_id: roomId,
            user_id: currentUser.id,
            challenge_id: String(challengeId),
            date_key: periodKey,
            status: 'skipped',
            response_text: '',
            points_awarded: 0,
          },
          { onConflict: 'room_id,user_id,challenge_id,date_key' }
        )
      ).catch(() => {})
    }
    addToast('Skipped gently for today — no penalties!', 'info')
  }

  const createCustomChallenge = ({ roomId, title, categoryId, prompt, points = 15 }) => {
    if (!currentUser) return { ok: false, error: 'Please sign in first.' }
    const cleanTitle = (title || '').trim()
    const cleanPrompt = (prompt || '').trim()
    if (cleanTitle.length < 3) {
      return { ok: false, error: 'Please enter a challenge title (at least 3 characters).' }
    }
    if (cleanPrompt.length < 5) {
      return { ok: false, error: 'Please enter a short prompt or question for your room.' }
    }

    const newChallenge = {
      id: `custom-${Date.now()}`,
      roomId,
      creatorId: currentUser.id,
      categoryId: categoryId || 'fun_together',
      subtype: 'Custom Room Challenge',
      title: cleanTitle,
      prompt: cleanPrompt,
      interaction: 'share',
      reflectionPrompt: 'Share your answer with the room:',
      points: Number(points) || 15,
      createdAt: getTodayKey(),
    }

    setState((prev) => {
      const targetRoom = prev.rooms.find((r) => r.id === roomId)
      const nextNotifications = createGentleNotification(prev, currentUser, {
        category: 'roomActivities',
        title: `✨ New Challenge in ${targetRoom?.name || 'Your Room'}`,
        message: `"${cleanTitle}" was added for every member to enjoy anytime!`,
      })
      return {
        ...prev,
        customRoomChallenges: [newChallenge, ...prev.customRoomChallenges],
        notifications: nextNotifications,
        rooms: prev.rooms.map((r) => {
          if (r.id !== roomId) return r
          const achievements = new Set(r.achievements || [])
          achievements.add('Custom Creator')
          return { ...r, achievements: Array.from(achievements) }
        }),
      }
    })
    addToast(`Added "${cleanTitle}" for everyone in this room!`, 'success')
    return { ok: true, challenge: newChallenge }
  }

  const revealRoomMystery = (roomId) => {
    if (!currentUser) return
    const key = `${currentUser.id}:${roomId}:${getTodayKey()}`
    setState((prev) => ({
      ...prev,
      mysteryReveals: { ...prev.mysteryReveals, [key]: true },
      mysteryRevealedToday: true,
    }))
  }

  const participateRoomMystery = ({ roomId, mysteryId, selectedIndex, selectedOption = '', isCorrect, points = 20, teamBonus = 15 }) => {
    if (!currentUser) return
    const room = state.rooms.find((r) => r.id === roomId)
    if (!room) return
    if (room.isPaused) {
      addToast('This room is currently paused. Resume it to participate.', 'info')
      return
    }

    if (selectedOption) {
      submitRoomQuestionAnswer({
        roomId,
        questionId: mysteryId,
        selectedOption,
        selectedIndex,
        questionType: 'mystery',
        answerText: selectedOption,
        isCorrect,
      })
    }

    const today = getTodayKey()
    const already = state.mysteryParticipations.some(
      (p) => p.roomId === roomId && p.dateKey === today && p.userId === currentUser.id
    )
    if (already) return

    setState((prev) => {
      const existingToday = prev.mysteryParticipations.filter(
        (p) => p.roomId === roomId && p.dateKey === today
      )
      const nextParticipantCount = existingToday.length + 1
      const qualifiesForTeamBonus =
        room.memberIds.length >= 2 &&
        nextParticipantCount / room.memberIds.length >= 0.5
      const alreadyAwardedTeamBonus = existingToday.some((p) => p.teamBonusAwarded)
      const grantBonusNow = qualifiesForTeamBonus && !alreadyAwardedTeamBonus

      const newEntry = {
        roomId,
        dateKey: today,
        mysteryId,
        userId: currentUser.id,
        selectedIndex,
        isCorrect,
        pointsAwarded: points,
        teamBonusAwarded: qualifiesForTeamBonus,
      }

      const updatedParticipations = [
        ...prev.mysteryParticipations.map((p) =>
          p.roomId === roomId && p.dateKey === today && qualifiesForTeamBonus
            ? { ...p, teamBonusAwarded: true }
            : p
        ),
        newEntry,
      ]

      const bonusRecipients = new Set(
        grantBonusNow
          ? [...existingToday.map((p) => p.userId), currentUser.id]
          : alreadyAwardedTeamBonus
            ? [currentUser.id]
            : []
      )

      const activityUpdates = applyUserActivityUpdates(prev, currentUser.id, today, {
        extraBadges: ['Mystery Challenge Master'],
      })
      const updatedUsers = activityUpdates.users.map((u) => {
        let delta = 0
        if (u.id === currentUser.id) delta += points
        if (bonusRecipients.has(u.id)) delta += teamBonus
        if (!delta) return u
        return { ...u, points: u.points + delta, weeklyPoints: u.weeklyPoints + delta }
      })

      const roomTotalDelta = points + (grantBonusNow ? teamBonus * bonusRecipients.size : alreadyAwardedTeamBonus ? teamBonus : 0)
      const nextNotifications = grantBonusNow
        ? createGentleNotification(
            { ...prev, notifications: activityUpdates.notifications },
            currentUser,
            {
              category: 'mysteryChallenge',
              title: `🎉 ${room.name} Team Bonus Unlocked!`,
              message: `50%+ participation on today's Mystery Challenge earned everyone a +${teamBonus} pt bonus.`,
            }
          )
        : activityUpdates.notifications

      return {
        ...prev,
        mysteryParticipations: updatedParticipations,
        activeDatesByUser: activityUpdates.activeDatesByUser,
        notifications: nextNotifications,
        users: updatedUsers,
        rooms: prev.rooms.map((r) => {
          if (r.id !== roomId) return r
          const achievements = new Set(r.achievements || [])
          achievements.add('Mystery Explorers')
          if (qualifiesForTeamBonus) achievements.add('Team Spirit')
          return {
            ...r,
            totalPoints: r.totalPoints + roomTotalDelta,
            completedCount: r.completedCount + 1,
            achievements: Array.from(achievements),
          }
        }),
      }
    })

    const nextCount =
      state.mysteryParticipations.filter((p) => p.roomId === roomId && p.dateKey === today).length + 1
    const teamBonusHit = room.memberIds.length >= 2 && nextCount / room.memberIds.length >= 0.5
    addToast(
      teamBonusHit
        ? `Mystery solved! +${points} pts AND +${teamBonus} Team Bonus unlocked for ${room.name}!`
        : `Great curiosity! Earned +${points} pts on today’s Mystery Challenge.`,
      'success'
    )
  }

  const getRoomProgress = (roomId) => {
    const room = state.rooms.find((r) => r.id === roomId)
    if (!room) return null
    const today = getTodayKey()
    const { dailyChallenges } = getRoomChallengesForDate(
      room,
      today,
      state.customRoomChallenges
    )
    const todayCompletions = state.roomCompletions.filter(
      (c) => c.roomId === roomId && c.dateKey === today && c.status === 'completed'
    )
    const todayMystery = state.mysteryParticipations.filter(
      (p) => p.roomId === roomId && p.dateKey === today
    )

    const members = room.memberIds
      .map((memberId) => {
        const user = allRoomUsers.find((u) => u.id === memberId)
        if (!user) return null
        const memberComps = todayCompletions.filter((c) => c.userId === memberId)
        const mysteryDone = todayMystery.some((p) => p.userId === memberId)
        const todayRoomPts =
          memberComps.reduce((sum, c) => sum + c.points, 0) +
          (mysteryDone ? todayMystery.find((p) => p.userId === memberId).pointsAwarded : 0)

        return {
          ...user,
          completedTodayCount: memberComps.length,
          participatedMystery: mysteryDone,
          todayRoomPts,
        }
      })
      .filter(Boolean)

    const totalPossible = Math.max(1, dailyChallenges.length * Math.max(1, members.length))
    const completedSlots = members.reduce((sum, m) => sum + m.completedTodayCount, 0)
    const completionPct = Math.min(100, Math.round((completedSlots / totalPossible) * 100))

    return {
      dailyChallenges,
      members,
      completedSlots,
      totalPossible,
      completionPct,
      mysteryParticipants: todayMystery,
      teamBonusUnlocked:
        members.length >= 2 && todayMystery.length / members.length >= 0.5,
    }
  }

  const setSleepCheckIn = (choice) => {
    const today = getTodayKey()
    const hours = computeSleepDurationHours(
      currentWellness.sleepSchedule?.actualBedtime,
      currentWellness.sleepSchedule?.actualWakeup
    )
    updateCurrentWellness(
      (w) => ({
        ...w,
        lastDateKey: today,
        sleepScheduleFollowed: choice,
        sleepHistory: upsertHistoryEntry(w.sleepHistory, today, {
          hours,
          followed: choice === 'Yes, mostly',
        }),
      }),
      (prev) =>
        currentUser
          ? applyUserActivityUpdates(prev, currentUser.id, today, {
              extraBadges: choice === 'Yes, mostly' ? ['Sleep Routine Champion'] : [],
            })
          : {}
    )
    if (currentUser?.id) {
      syncSleepRecordToSupabase(
        currentUser.id,
        today,
        { ...currentWellness, sleepScheduleFollowed: choice },
        hours
      )
    }
    addToast(
      language === 'te'
        ? 'ఈరోజు నిద్ర చెక్-ఇన్ సేవ్ చేసినందుకు ధన్యవాదాలు!'
        : 'Thanks for checking in on your rest today!',
      'success'
    )
  }

  const toggleStreakPause = () => {
    if (!currentUser) return
    const nextPaused = !currentUser.streakPaused
    updateProfile({ streakPaused: nextPaused })
    addToast(
      nextPaused
        ? 'Streak tracking paused. Your earned badges stay safe!'
        : 'Streak tracking resumed!',
      'info'
    )
  }

  // Phase 3: Knowledge Hub Actions
  const markNewsExplored = (articleOrId, headlineFallback = '') => {
    if (!currentUser) return
    const articleId = typeof articleOrId === 'string' ? articleOrId : articleOrId?.id
    const headline =
      typeof articleOrId === 'object' && articleOrId?.headline ? articleOrId.headline : headlineFallback
    if (!articleId) return
    if (state.completedNewsIds.includes(articleId)) {
      addToast('You already explored this news digest!', 'info')
      return
    }
    const today = getTodayKey()
    setState((prev) => {
      const activityUpdates = applyUserActivityUpdates(prev, currentUser.id, today, {
        pointsDelta: 10,
        extraBadges: ['News Reader'],
      })
      return {
        ...prev,
        completedNewsIds: [...prev.completedNewsIds, articleId],
        exploredNewsById: headline
          ? { ...(prev.exploredNewsById || {}), [articleId]: headline }
          : prev.exploredNewsById || {},
        ...activityUpdates,
      }
    })
    addToast('Article explored! Earned +10 pts & News Reader progress.', 'success')
  }

  const recordQuizAttempt = ({ roomId = null, category, difficulty, score, totalQuestions }) => {
    if (!currentUser) return
    const today = getTodayKey()
    const pointsEarned = Math.max(10, score * 5 + 5)
    const attempt = {
      id: `quiz-${Date.now()}`,
      userId: currentUser.id,
      roomId,
      category,
      difficulty,
      score,
      totalQuestions,
      dateKey: today,
      pointsEarned,
    }

    setState((prev) => {
      const extraBadges = ['Knowledge Explorer']
      if (category === 'Science') extraBadges.push('Science Explorer')
      if (category === 'History') extraBadges.push('History Expert')
      const activityUpdates = applyUserActivityUpdates(prev, currentUser.id, today, {
        pointsDelta: pointsEarned,
        extraBadges,
      })
      return {
        ...prev,
        quizAttempts: [attempt, ...prev.quizAttempts],
        ...activityUpdates,
        rooms: roomId
          ? prev.rooms.map((r) =>
              r.id === roomId
                ? {
                    ...r,
                    totalPoints: r.totalPoints + pointsEarned,
                    completedCount: r.completedCount + 1,
                  }
                : r
            )
          : prev.rooms,
      }
    })
    addToast(`Quiz finished! Earned +${pointsEarned} pts (zero negative marking).`, 'success')
  }

  // Phase 4: Personal Habits & Wellness Actions
  const addHabit = ({ title, category }) => {
    const clean = (title || '').trim()
    if (clean.length < 2) {
      return {
        ok: false,
        error:
          language === 'te'
            ? 'దయచేసి అలవాటు పేరు రాయండి (కనీసం 2 అక్షరాలు).'
            : 'Please enter a habit name (at least 2 characters).',
      }
    }
    const newHabit = {
      id: `hab-${Date.now()}`,
      title: clean,
      category: category || 'Personal',
      status: 'pending',
      paused: false,
    }
    updateCurrentWellness((w) => ({ ...w, habits: [newHabit, ...w.habits] }))
    addToast(
      language === 'te'
        ? `మీ అలవాట్లలో "${clean}" చేర్చబడింది.`
        : `Added "${clean}" to your habits.`,
      'success'
    )
    return { ok: true }
  }

  const editHabit = (habitId, updates) => {
    updateCurrentWellness((w) => ({
      ...w,
      habits: w.habits.map((h) => (h.id === habitId ? { ...h, ...updates } : h)),
    }))
    addToast(language === 'te' ? 'అలవాటు అప్‌డేట్ అయింది.' : 'Habit updated.', 'success')
  }

  const deleteHabit = (habitId) => {
    updateCurrentWellness((w) => ({
      ...w,
      habits: w.habits.filter((h) => h.id !== habitId),
    }))
    addToast(language === 'te' ? 'అలవాటు తొలగించబడింది.' : 'Habit removed cleanly.', 'info')
  }

  const logSteps = (stepsValue) => {
    const today = getTodayKey()
    const num = Math.max(0, Math.round(Number(stepsValue) || 0))
    updateCurrentWellness(
      (w) => ({
        ...w,
        lastDateKey: today,
        stepsToday: num,
        stepHistory: upsertHistoryEntry(w.stepHistory, today, { steps: num }),
      }),
      (prev, nextW) => {
        if (!currentUser) return {}
        return applyUserActivityUpdates(prev, currentUser.id, today, {
          extraBadges: num >= nextW.stepsGoal ? ['Walking Star'] : [],
        })
      }
    )
    if (currentUser?.id) {
      syncStepRecordToSupabase(currentUser.id, today, num, currentWellness.stepsGoal)
    }
    addToast(
      language === 'te'
        ? `ఈరోజు ${num.toLocaleString()} అడుగులు నమోదయ్యాయి!`
        : `Logged ${num.toLocaleString()} steps today!`,
      'success'
    )
  }

  const recordAutoStepIncrement = useCallback(() => {
    const today = getLocalDateKey()
    const uid = stateRef.current.currentUserId
    if (!uid) return

    let syncedSteps = 0
    let syncedGoal = 7000
    let reachedGoalNow = false

    setState((prev) => {
      const rolled = rolloverStateToDate(prev, today).nextState
      const w = resolveUserWellness(rolled, uid)
      const nextSteps = (Number(w.stepsToday) || 0) + 1
      syncedSteps = nextSteps
      syncedGoal = w.stepsGoal || 7000
      reachedGoalNow = (Number(w.stepsToday) || 0) < syncedGoal && nextSteps >= syncedGoal

      const nextW = {
        ...w,
        lastDateKey: today,
        stepsToday: nextSteps,
        stepHistory: upsertHistoryEntry(w.stepHistory, today, { steps: nextSteps }),
      }

      const activityUpdates = applyUserActivityUpdates(rolled, uid, today, {
        extraBadges: nextSteps >= syncedGoal ? ['Walking Star'] : [],
      })

      return {
        ...rolled,
        ...activityUpdates,
        wellnessByUser: {
          ...rolled.wellnessByUser,
          [uid]: nextW,
        },
      }
    })

    if (reachedGoalNow) {
      addToast(
        language === 'te'
          ? '🎉 ఈరోజు అడుగుల లక్ష్యం పూర్తయింది!'
          : '🎉 Daily step goal reached while walking!',
        'success'
      )
    }

    pendingStepSyncRef.current += 1
    const now = Date.now()
    if (pendingStepSyncRef.current >= 5 || now - lastStepSyncAtRef.current >= 4000) {
      pendingStepSyncRef.current = 0
      lastStepSyncAtRef.current = now
      syncStepRecordToSupabase(uid, today, syncedSteps, syncedGoal)
    }
  }, [addToast, language, syncStepRecordToSupabase])

  const disableAutoStepSensor = useCallback(() => {
    if (typeof window !== 'undefined' && motionHandlerRef.current) {
      window.removeEventListener('devicemotion', motionHandlerRef.current)
    }
    motionHandlerRef.current = null
    if (noSignalTimerRef.current) {
      clearTimeout(noSignalTimerRef.current)
      noSignalTimerRef.current = null
    }
    const uid = stateRef.current.currentUserId
    if (uid) {
      const w = resolveUserWellness(stateRef.current, uid)
      syncStepRecordToSupabase(uid, getLocalDateKey(), w.stepsToday, w.stepsGoal)
    }
    pendingStepSyncRef.current = 0
    setAutoStepStatus('idle')
  }, [syncStepRecordToSupabase])

  const enableAutoStepSensor = async () => {
    if (!isMotionSensorSupported()) {
      setAutoStepStatus('unsupported')
      addToast(
        language === 'te'
          ? 'ఈ బ్రౌజర్‌లో మోషన్ సెన్సార్ అందుబాటులో లేదు — +500 లేదా మాన్యువల్ నమోదు వాడండి.'
          : 'Motion sensors are unavailable in this browser — use +500 or manual entry.',
        'info'
      )
      return { ok: false, status: 'unsupported' }
    }

    // Must invoke requestPermission synchronously inside the user gesture on iOS Safari
    if (needsIOSMotionPermission()) {
      try {
        const perm = await window.DeviceMotionEvent.requestPermission()
        if (perm !== 'granted') {
          setAutoStepStatus('permission_denied')
          addToast(
            language === 'te'
              ? 'మోషన్ సెన్సార్ అనుమతి నిరాకరించబడింది. మాన్యువల్ లేదా +500 వాడండి.'
              : 'Motion permission was declined. You can still use +500 or manual entry.',
            'info'
          )
          return { ok: false, status: 'permission_denied' }
        }
      } catch {
        setAutoStepStatus('permission_denied')
        return { ok: false, status: 'permission_denied' }
      }
    }

    if (motionHandlerRef.current && typeof window !== 'undefined') {
      window.removeEventListener('devicemotion', motionHandlerRef.current)
    }
    if (noSignalTimerRef.current) {
      clearTimeout(noSignalTimerRef.current)
    }

    motionEventSeenRef.current = false
    const detector = createStepPeakDetector({
      onStep: () => {
        setSessionAutoSteps((s) => s + 1)
        recordAutoStepIncrement()
      },
    })
    motionDetectorRef.current = detector

    const onMotion = (ev) => {
      const mag = extractAccelerationMagnitude(ev)
      if (mag === null) return
      if (!motionEventSeenRef.current) {
        motionEventSeenRef.current = true
        setAutoStepStatus('listening')
      }
      detector.processSample(mag, Date.now())
    }

    motionHandlerRef.current = onMotion
    window.addEventListener('devicemotion', onMotion)
    setAutoStepStatus('listening')
    setSessionAutoSteps(0)

    noSignalTimerRef.current = setTimeout(() => {
      if (!motionEventSeenRef.current) {
        setAutoStepStatus('no_sensor_data')
      }
    }, 2500)

    addToast(
      language === 'te'
        ? 'ఆటో స్టెప్ సెన్సార్ ఆన్ అయింది! ఫోన్ జేబులో లేదా చేతిలో ఉంచి నడవండి.'
        : 'Auto Step Sensor enabled! Walk with your phone to count steps automatically.',
      'success'
    )
    return { ok: true, status: 'listening' }
  }

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && motionHandlerRef.current) {
        window.removeEventListener('devicemotion', motionHandlerRef.current)
      }
      if (noSignalTimerRef.current) clearTimeout(noSignalTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!currentUser && autoStepStatus !== 'idle') {
      disableAutoStepSensor()
    }
  }, [currentUser, autoStepStatus, disableAutoStepSensor])

  const updateStepsGoal = (goal) => {
    const today = getTodayKey()
    const num = Math.max(500, Number(goal) || 7000)
    updateCurrentWellness({ stepsGoal: num })
    if (currentUser?.id) {
      syncStepRecordToSupabase(currentUser.id, today, currentWellness.stepsToday, num)
    }
    addToast(
      language === 'te'
        ? `రోజువారీ అడుగుల లక్ష్యం ${num.toLocaleString()} కి సెట్ చేయబడింది.`
        : `Daily step goal set to ${num.toLocaleString()}.`,
      'success'
    )
  }

  const updateWaterSettings = (updates) => {
    const today = getTodayKey()
    updateCurrentWellness(updates)
    if (currentUser?.id) {
      syncWaterRecordToSupabase(
        currentUser.id,
        today,
        currentWellness.waterGlasses,
        updates.waterGoal ?? currentWellness.waterGoal,
        updates.waterGoalDisabled ?? currentWellness.waterGoalDisabled
      )
    }
    addToast(
      language === 'te' ? 'నీటి ట్రాకర్ సెట్టింగ్స్ సేవ్ అయ్యాయి.' : 'Water tracker settings saved.',
      'success'
    )
  }

  const logSleepEntry = ({ preferredBedtime, preferredWakeup, actualBedtime, actualWakeup, goalHours, followed }) => {
    const today = getTodayKey()
    const durationHours = computeSleepDurationHours(actualBedtime, actualWakeup)
    const nextSchedule = {
      preferredBedtime,
      preferredWakeup,
      actualBedtime,
      actualWakeup,
      goalHours: Number(goalHours) || 8,
    }

    updateCurrentWellness(
      (w) => ({
        ...w,
        lastDateKey: today,
        sleepSchedule: nextSchedule,
        sleepScheduleFollowed: followed,
        sleepHistory: upsertHistoryEntry(w.sleepHistory, today, {
          hours: durationHours,
          followed: followed === 'Yes, mostly',
        }),
      }),
      (prev) => {
        if (!currentUser) return {}
        return applyUserActivityUpdates(prev, currentUser.id, today, {
          extraBadges: followed === 'Yes, mostly' ? ['Sleep Routine Champion'] : [],
        })
      }
    )
    if (currentUser?.id) {
      syncSleepRecordToSupabase(
        currentUser.id,
        today,
        { sleepSchedule: nextSchedule, sleepScheduleFollowed: followed },
        durationHours
      )
    }
    addToast(
      language === 'te'
        ? `నిద్ర లాగ్ సేవ్ అయింది (~${durationHours} గం). జాగ్రత్తగా విశ్రాంతి తీసుకోండి!`
        : `Sleep log saved (~${durationHours}h rest). Take gentle care!`,
      'success'
    )
  }

  const resetDailyWellness = () => {
    updateCurrentWellness((w) => ({
      ...w,
      habits: w.habits.map((h) => (h.paused ? h : { ...h, status: 'pending' })),
      waterGlasses: 0,
      stepsToday: 0,
      sleepScheduleFollowed: null,
    }))
    addToast(
      language === 'te'
        ? 'కొత్త రోజు కోసం నేటి అలవాట్లు & ట్రాకర్లు రీసెట్ అయ్యాయి — మీ బ్యాడ్జ్‌లు భద్రంగా ఉన్నాయి!'
        : 'Started a fresh day for habits & trackers — your badges and history stay safe!',
      'info'
    )
  }

  // Phase 5: Digital Reward Store Actions
  const getAvailableStorePoints = () => {
    if (!currentUser) return 0
    const spent = state.spentPointsByUser?.[currentUser.id] || 0
    return Math.max(0, currentUser.points - spent)
  }

  const purchaseReward = (reward) => {
    if (!currentUser) return
    const owned = state.ownedRewardsByUser?.[currentUser.id] || []
    if (owned.includes(reward.id)) {
      addToast('You already own this reward!', 'info')
      return
    }
    const available = getAvailableStorePoints()
    if (available < reward.cost) {
      addToast(`You need ${reward.cost - available} more points to unlock this.`, 'error')
      return
    }

    setState((prev) => {
      const prevOwned = prev.ownedRewardsByUser?.[currentUser.id] || []
      const prevSpent = prev.spentPointsByUser?.[currentUser.id] || 0
      const updatedUsers =
        reward.type === 'badge'
          ? prev.users.map((u) =>
              u.id === currentUser.id
                ? { ...u, badges: Array.from(new Set([...(u.badges || []), reward.value])) }
                : u
            )
          : prev.users

      const nextNotifications = createGentleNotification(prev, currentUser, {
        category: 'achievements',
        title: `${reward.preview} Reward Unlocked!`,
        message: `You unlocked "${reward.name}" with your earned StreakMates points.`,
      })

      return {
        ...prev,
        users: updatedUsers,
        notifications: nextNotifications,
        spentPointsByUser: {
          ...prev.spentPointsByUser,
          [currentUser.id]: prevSpent + reward.cost,
        },
        ownedRewardsByUser: {
          ...prev.ownedRewardsByUser,
          [currentUser.id]: [...prevOwned, reward.id],
        },
      }
    })
    addToast(`Unlocked "${reward.name}"! Tap Equip anytime.`, 'success')
  }

  const syncActiveTitleForUser = useCallback(
    (userId, nextTitle, explicitUserName = '') => {
      if (!userId || !nextTitle) return
      const current = stateRef.current
      const prevTitle =
        current.roomMemberTitles?.[userId] ||
        current.users.find((u) => u.id === userId)?.activeTitle ||
        ''
      if (prevTitle === nextTitle) return

      const resolvedName =
        explicitUserName ||
        current.users.find((u) => u.id === userId)?.name ||
        current.roomMemberProfiles?.find((u) => u.id === userId)?.name ||
        'A teammate'

      const affectedRoomIds = (current.rooms || [])
        .filter((r) => Array.isArray(r.memberIds) && r.memberIds.includes(userId))
        .map((r) => r.id)

      setState((prev) => {
        const newAnnouncements = affectedRoomIds.map((rid) => ({
          id: `title-ann-${Date.now()}-${rid}-${Math.random().toString(36).slice(2, 5)}`,
          roomId: rid,
          userId,
          userName: resolvedName,
          title: nextTitle,
          createdAt: Date.now(),
        }))
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === userId ? { ...u, activeTitle: nextTitle } : u)),
          roomMemberProfiles: (prev.roomMemberProfiles || []).map((u) =>
            u.id === userId ? { ...u, activeTitle: nextTitle } : u
          ),
          roomMemberTitles: {
            ...(prev.roomMemberTitles || {}),
            [userId]: nextTitle,
          },
          roomTitleAnnouncements: [...newAnnouncements, ...(prev.roomTitleAnnouncements || [])].slice(0, 12),
        }
      })

      if (isSupabaseConfigured && supabase && !current.isDemoMode && isValidUuid(userId)) {
        Promise.resolve(
          supabase.from('profiles').update({ active_title: nextTitle }).eq('id', userId)
        ).catch(() => {})
        Promise.resolve(
          supabase.from('room_members').update({ active_title: nextTitle }).eq('user_id', userId)
        ).catch(() => {})
      }
    },
    []
  )

  const submitRoomQuestionAnswer = useCallback(
    ({
      roomId,
      questionId,
      selectedOption,
      selectedIndex = null,
      questionType = 'mcq',
      answerText = null,
      isCorrect = undefined,
    }) => {
      const uid = stateRef.current.currentUserId
      if (!uid || !roomId || !questionId || selectedOption === undefined || selectedOption === null) {
        return
      }
      const today = getLocalDateKey()
      const cleanOption = String(selectedOption)
      const cleanAnswerText = answerText !== null && answerText !== undefined ? String(answerText) : cleanOption

      setState((prev) => {
        const filtered = (prev.roomQuestionAnswers || []).filter(
          (a) =>
            !(
              a.roomId === roomId &&
              a.userId === uid &&
              a.questionId === questionId &&
              a.date === today
            )
        )
        return {
          ...prev,
          roomQuestionAnswers: [
            ...filtered,
            {
              id: `ans-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              roomId,
              userId: uid,
              questionId,
              questionType,
              date: today,
              selectedOption: cleanOption,
              selectedIndex,
              answerText: cleanAnswerText,
              isCorrect,
            },
          ],
        }
      })

      if (
        isSupabaseConfigured &&
        supabase &&
        !stateRef.current.isDemoMode &&
        isValidUuid(uid) &&
        isValidUuid(roomId)
      ) {
        Promise.resolve(
          supabase
            .from('room_question_answers')
            .upsert(
              {
                room_id: roomId,
                user_id: uid,
                question_id: questionId,
                question_type: questionType || 'mcq',
                date: today,
                selected_option: cleanOption,
                selected_index: typeof selectedIndex === 'number' ? selectedIndex : null,
                answer_text: cleanAnswerText,
                is_correct: typeof isCorrect === 'boolean' ? isCorrect : null,
              },
              { onConflict: 'room_id,user_id,question_id,date' }
            )
        ).catch(() => {})
      }
    },
    []
  )

  const shareKnowledgeItemToRooms = useCallback(
    async ({ roomIds = [], category = 'did_you_know', title = '', content = '', note = '', metadata = {} }) => {
      const sender =
        stateRef.current.users.find((u) => u.id === stateRef.current.currentUserId) || null
      if (!sender || !Array.isArray(roomIds) || roomIds.length === 0 || !title || !content) {
        return { ok: false, error: 'Please select at least one room.' }
      }

      const cleanNote = String(note || '').trim()
      const nowIso = new Date().toISOString()
      const localEntries = roomIds.map((rid) => ({
        id: `shared-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${rid.slice(0, 6)}`,
        roomId: rid,
        sharedBy: sender.id,
        sharerName: sender.name || 'Mate',
        category,
        title,
        content,
        note: cleanNote,
        metadata: metadata || {},
        createdAt: nowIso,
      }))

      setState((prev) => ({
        ...prev,
        roomSharedItems: [...localEntries, ...(prev.roomSharedItems || [])].slice(0, 120),
      }))

      const supabaseRoomIds = roomIds.filter((rid) => isValidUuid(rid))
      if (
        isSupabaseConfigured &&
        supabase &&
        !stateRef.current.isDemoMode &&
        isValidUuid(sender.id) &&
        supabaseRoomIds.length > 0
      ) {
        const rows = supabaseRoomIds.map((rid) => ({
          room_id: rid,
          shared_by: sender.id,
          sharer_name: sender.name || 'Mate',
          category,
          title,
          content,
          note: cleanNote || null,
          metadata: metadata || {},
        }))
        const { data, error } = await supabase.from('room_shared_items').insert(rows).select()
        if (!error && Array.isArray(data) && data.length > 0) {
          setState((prev) => {
            const localIds = new Set(localEntries.map((e) => e.id))
            const mapped = data.map((s) => ({
              id: s.id,
              roomId: s.room_id,
              sharedBy: s.shared_by,
              sharerName: s.sharer_name || sender.name || 'Mate',
              category: s.category,
              title: s.title,
              content: s.content,
              note: s.note || '',
              metadata: s.metadata || {},
              createdAt: s.created_at,
            }))
            return {
              ...prev,
              roomSharedItems: [
                ...mapped,
                ...(prev.roomSharedItems || []).filter((item) => !localIds.has(item.id)),
              ].slice(0, 120),
            }
          })
        }
      }

      return { ok: true, count: roomIds.length }
    },
    []
  )

  const sendRoomReaction = useCallback(
    ({ roomId, targetType = 'member_progress', targetId, recipientUserId = null, emoji }) => {
      const cleanEmoji = extractFirstEmojiOrChar(emoji)
      const sender =
        stateRef.current.users.find((u) => u.id === stateRef.current.currentUserId) || null
      if (!sender || !roomId || !targetId || !cleanEmoji) return

      const today = getLocalDateKey()
      const reactionId = `react-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const room = stateRef.current.rooms.find((r) => r.id === roomId)

      const existingOwn = (stateRef.current.roomReactions || []).find(
        (r) =>
          r.roomId === roomId &&
          r.targetType === targetType &&
          r.targetId === targetId &&
          r.senderId === sender.id &&
          r.emoji === cleanEmoji &&
          r.date === today
      )

      if (existingOwn) {
        setState((prev) => ({
          ...prev,
          roomReactions: (prev.roomReactions || []).filter((r) => r.id !== existingOwn.id),
        }))

        if (
          isSupabaseConfigured &&
          supabase &&
          !stateRef.current.isDemoMode &&
          isValidUuid(sender.id) &&
          isValidUuid(roomId)
        ) {
          Promise.resolve(
            supabase
              .from('room_reactions')
              .delete()
              .eq('room_id', roomId)
              .eq('sender_id', sender.id)
              .eq('target_type', targetType)
              .eq('target_id', String(targetId))
              .eq('emoji', cleanEmoji)
              .eq('reaction_date', today)
          ).catch(() => {})
        }
        return
      }

      setState((prev) => {
        const nextNotifications =
          recipientUserId && recipientUserId !== sender.id && prev.isDemoMode
            ? [
                {
                  id: `notif-react-${reactionId}`,
                  targetUserId: recipientUserId,
                  category: 'roomActivities',
                  title: `${sender.name.split(' ')[0]} sent you ${cleanEmoji} in ${room?.name || 'your room'}`,
                  message: `${sender.name} reacted with ${cleanEmoji} in ${room?.name || 'your room'}.`,
                  timeLabel: 'Just now',
                  read: false,
                },
                ...prev.notifications,
              ].slice(0, 25)
            : prev.notifications

        return {
          ...prev,
          notifications: nextNotifications,
          roomReactions: [
            ...(prev.roomReactions || []),
            {
              id: reactionId,
              roomId,
              senderId: sender.id,
              senderName: sender.name,
              recipientId: recipientUserId,
              targetType,
              targetId,
              emoji: cleanEmoji,
              date: today,
            },
          ],
        }
      })

      if (
        isSupabaseConfigured &&
        supabase &&
        !stateRef.current.isDemoMode &&
        isValidUuid(sender.id) &&
        isValidUuid(roomId)
      ) {
        Promise.resolve(
          supabase.from('room_reactions').insert({
            room_id: roomId,
            sender_id: sender.id,
            recipient_id: isValidUuid(recipientUserId) ? recipientUserId : null,
            target_type: targetType,
            target_id: String(targetId),
            emoji: cleanEmoji,
            reaction_date: today,
          })
        ).catch(() => {})
      }

      if (recipientUserId && recipientUserId !== sender.id) {
        const recUser =
          stateRef.current.users.find((u) => u.id === recipientUserId) ||
          stateRef.current.roomMemberProfiles?.find((u) => u.id === recipientUserId)
        addToast(
          `Sent ${cleanEmoji} to ${recUser?.name?.split(' ')[0] || 'teammate'} in ${room?.name || 'room'}!`,
          'success'
        )
      }
    },
    [addToast]
  )

  const dismissRoomAnnouncement = useCallback((annId) => {
    setState((prev) => ({
      ...prev,
      roomTitleAnnouncements: (prev.roomTitleAnnouncements || []).filter((a) => a.id !== annId),
    }))
  }, [])

  // Auto-detect earned titles (Step Master, Hydration Hero, Riddle Whiz, Streak Keeper) & sync room-wide
  useEffect(() => {
    if (!currentUser?.id) return
    const equippedTitle = state.equippedRewardsByUser?.[currentUser.id]?.title || ''
    const knownEarned = state.earnedTitlesByUser?.[currentUser.id] || []
    const activityTitles = getActivityEarnedTitles({
      user: currentUser,
      wellness: currentWellness,
      roomCompletions: state.roomCompletions,
      mysteryParticipations: state.mysteryParticipations,
    })
    const newlyUnlocked = activityTitles.filter((t) => !knownEarned.includes(t))
    if (newlyUnlocked.length > 0) {
      setState((prev) => ({
        ...prev,
        earnedTitlesByUser: {
          ...(prev.earnedTitlesByUser || {}),
          [currentUser.id]: Array.from(
            new Set([...(prev.earnedTitlesByUser?.[currentUser.id] || []), ...newlyUnlocked])
          ),
        },
      }))
      syncActiveTitleForUser(currentUser.id, newlyUnlocked[0], currentUser.name)
      return
    }
    const earned = resolveEarnedTitleFromActivity({
      user: currentUser,
      wellness: currentWellness,
      roomCompletions: state.roomCompletions,
      mysteryParticipations: state.mysteryParticipations,
      equippedTitle,
      knownEarnedTitles: knownEarned,
    })
    if (earned && !(state.roomMemberTitles?.[currentUser.id] || currentUser.activeTitle)) {
      syncActiveTitleForUser(currentUser.id, earned, currentUser.name)
    }
  }, [
    currentUser,
    currentWellness,
    state.equippedRewardsByUser,
    state.roomCompletions,
    state.mysteryParticipations,
    state.roomMemberTitles,
    state.earnedTitlesByUser,
    syncActiveTitleForUser,
  ])

  // Supabase Realtime subscriptions for Who Picked What, Emoji Reactions + Bell, and Room Titles
  useEffect(() => {
    if (
      !isSupabaseConfigured ||
      !supabase ||
      state.isDemoMode ||
      !state.authUserId ||
      !isValidUuid(state.authUserId)
    ) {
      return undefined
    }

    const channel = supabase
      .channel(`streakmates-live-${state.authUserId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'room_question_answers' },
        (payload) => {
          const row = payload.new
          if (!row?.room_id) return
          const isMyRoom = stateRef.current.rooms.some((r) => r.id === row.room_id)
          if (!isMyRoom) return
          setState((prev) => {
            const filtered = (prev.roomQuestionAnswers || []).filter(
              (a) =>
                !(
                  a.roomId === row.room_id &&
                  a.userId === row.user_id &&
                  a.questionId === row.question_id &&
                  a.date === row.date
                )
            )
            return {
              ...prev,
              roomQuestionAnswers: [
                ...filtered,
                {
                  id: row.id,
                  roomId: row.room_id,
                  userId: row.user_id,
                  questionId: row.question_id,
                  questionType: row.question_type || 'mcq',
                  date: row.date,
                  selectedOption: row.selected_option,
                  selectedIndex: row.selected_index,
                  answerText: row.answer_text ?? row.selected_option ?? '',
                  isCorrect: typeof row.is_correct === 'boolean' ? row.is_correct : undefined,
                },
              ],
              mysteryParticipations:
                String(row.question_id || '').startsWith('mystery-') &&
                !prev.mysteryParticipations.some(
                  (p) => p.roomId === row.room_id && p.userId === row.user_id && p.dateKey === row.date
                )
                  ? [
                      ...prev.mysteryParticipations,
                      {
                        id: `mys-rt-${row.id}`,
                        roomId: row.room_id,
                        userId: row.user_id,
                        mysteryId: row.question_id,
                        dateKey: row.date,
                        selectedIndex: row.selected_index,
                        isCorrect: Boolean(row.is_correct),
                        pointsAwarded: 20,
                        teamBonusAwarded: false,
                      },
                    ]
                  : prev.mysteryParticipations,
            }
          })
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'challenge_completions' },
        (payload) => {
          const row = payload.new
          if (!row?.room_id) return
          const isMyRoom = stateRef.current.rooms.some((r) => r.id === row.room_id)
          if (!isMyRoom) return
          const dateKey = row.date_key || getLocalDateKey()
          setState((prev) => {
            const filtered = (prev.roomCompletions || []).filter(
              (c) =>
                !(
                  c.roomId === row.room_id &&
                  c.userId === row.user_id &&
                  String(c.challengeId) === String(row.challenge_id) &&
                  c.dateKey === dateKey
                )
            )
            return {
              ...prev,
              roomCompletions: [
                ...filtered,
                {
                  id: row.id,
                  roomId: row.room_id,
                  userId: row.user_id,
                  challengeId: String(row.challenge_id),
                  dateKey,
                  status: row.status || 'completed',
                  responseText: row.response_text || '',
                  points: Number(row.points_awarded) || 0,
                },
              ],
            }
          })
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'room_shared_items' },
        (payload) => {
          const row = payload.new
          if (!row?.room_id) return
          const isMyRoom = stateRef.current.rooms.some((r) => r.id === row.room_id)
          if (!isMyRoom) return
          setState((prev) => {
            if ((prev.roomSharedItems || []).some((item) => item.id === row.id)) return prev
            return {
              ...prev,
              roomSharedItems: [
                {
                  id: row.id,
                  roomId: row.room_id,
                  sharedBy: row.shared_by,
                  sharerName: row.sharer_name || 'Mate',
                  category: row.category,
                  title: row.title,
                  content: row.content,
                  note: row.note || '',
                  metadata: row.metadata || {},
                  createdAt: row.created_at,
                },
                ...(prev.roomSharedItems || []),
              ].slice(0, 120),
            }
          })
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'room_reactions' },
        (payload) => {
          const row = payload.new
          if (!row?.room_id) return
          const room = stateRef.current.rooms.find((r) => r.id === row.room_id)
          if (!room) return

          const senderProfile =
            stateRef.current.users.find((u) => u.id === row.sender_id) ||
            stateRef.current.roomMemberProfiles?.find((u) => u.id === row.sender_id)
          const senderName = senderProfile?.name || 'A teammate'

          setState((prev) => {
            const already = (prev.roomReactions || []).some(
              (r) =>
                r.id === row.id ||
                (r.roomId === row.room_id &&
                  r.senderId === row.sender_id &&
                  r.targetId === row.target_id &&
                  r.emoji === row.emoji &&
                  r.date === row.reaction_date)
            )
            const nextReactions = already
              ? prev.roomReactions
              : [
                  ...(prev.roomReactions || []),
                  {
                    id: row.id,
                    roomId: row.room_id,
                    senderId: row.sender_id,
                    senderName,
                    recipientId: row.recipient_id,
                    targetType: row.target_type,
                    targetId: row.target_id,
                    emoji: row.emoji,
                    date: row.reaction_date,
                  },
                ]

            const isForMe =
              row.recipient_id === stateRef.current.currentUserId &&
              row.sender_id !== stateRef.current.currentUserId
            const notifId = `reaction-${row.id}`
            const alreadyNotif = prev.notifications.some((n) => n.id === notifId)
            const nextNotifs =
              isForMe && !alreadyNotif
                ? [
                    {
                      id: notifId,
                      category: 'roomActivities',
                      title: `${senderName.split(' ')[0]} sent you ${row.emoji} in ${room.name}`,
                      message: `${senderName} reacted with ${row.emoji} in ${room.name}.`,
                      timeLabel: 'Just now',
                      read: false,
                    },
                    ...prev.notifications,
                  ].slice(0, 25)
                : prev.notifications

            return {
              ...prev,
              roomReactions: nextReactions,
              notifications: nextNotifs,
            }
          })

          if (
            row.recipient_id === stateRef.current.currentUserId &&
            row.sender_id !== stateRef.current.currentUserId
          ) {
            addToast(`${senderName.split(' ')[0]} sent you ${row.emoji} in ${room.name}`, 'info')
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'room_reactions' },
        (payload) => {
          const oldId = payload.old?.id
          if (!oldId) return
          setState((prev) => ({
            ...prev,
            roomReactions: (prev.roomReactions || []).filter((r) => r.id !== oldId),
          }))
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'room_members' },
        (payload) => {
          const row = payload.new
          if (!row?.user_id || !row?.active_title) return
          const prevTitle = stateRef.current.roomMemberTitles?.[row.user_id]
          if (prevTitle === row.active_title) return
          const member =
            stateRef.current.users.find((u) => u.id === row.user_id) ||
            stateRef.current.roomMemberProfiles?.find((u) => u.id === row.user_id)
          const memberName = member?.name || 'A teammate'
          setState((prev) => ({
            ...prev,
            roomMemberTitles: {
              ...(prev.roomMemberTitles || {}),
              [row.user_id]: row.active_title,
            },
            roomTitleAnnouncements: [
              {
                id: `rt-title-${Date.now()}-${row.user_id}`,
                roomId: row.room_id,
                userId: row.user_id,
                userName: memberName,
                title: row.active_title,
                createdAt: Date.now(),
              },
              ...(prev.roomTitleAnnouncements || []),
            ].slice(0, 12),
          }))
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles' },
        (payload) => {
          const row = payload.new
          if (!row?.id || !row?.active_title) return
          const prevTitle = stateRef.current.roomMemberTitles?.[row.id]
          if (prevTitle === row.active_title) return
          const member =
            stateRef.current.users.find((u) => u.id === row.id) ||
            stateRef.current.roomMemberProfiles?.find((u) => u.id === row.id)
          if (!member) return
          const affectedRooms = (stateRef.current.rooms || []).filter((r) =>
            (r.memberIds || []).includes(row.id)
          )
          setState((prev) => ({
            ...prev,
            roomMemberProfiles: (prev.roomMemberProfiles || []).map((p) =>
              p.id === row.id ? { ...p, activeTitle: row.active_title } : p
            ),
            roomMemberTitles: {
              ...(prev.roomMemberTitles || {}),
              [row.id]: row.active_title,
            },
            roomTitleAnnouncements: [
              ...affectedRooms.map((r) => ({
                id: `prof-title-${Date.now()}-${r.id}-${row.id}`,
                roomId: r.id,
                userId: row.id,
                userName: row.display_name || member.name,
                title: row.active_title,
                createdAt: Date.now(),
              })),
              ...(prev.roomTitleAnnouncements || []),
            ].slice(0, 12),
          }))
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'room_members' },
        () => {
          loadSupabaseRoomsForUser()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${state.authUserId}`,
        },
        (payload) => {
          const row = payload.new
          if (!row?.id) return
          setState((prev) => {
            const notifId = `db-${row.id}`
            if (
              prev.notifications.some(
                (n) => n.id === notifId || (n.title === row.title && n.timeLabel === 'Just now')
              )
            ) {
              return prev
            }
            return {
              ...prev,
              notifications: [
                {
                  id: notifId,
                  category: row.category || 'roomActivities',
                  title: row.title,
                  message: row.message,
                  timeLabel: 'Just now',
                  read: Boolean(row.is_read),
                },
                ...prev.notifications,
              ].slice(0, 25),
            }
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [state.isDemoMode, state.authUserId, addToast, loadSupabaseRoomsForUser])

  const equipReward = (reward) => {
    if (!currentUser) return
    if (reward.type === 'avatar') {
      updateProfile({ avatarId: reward.value })
      return
    }
    if (reward.type === 'badge') {
      addToast('Special badge is already showcased on your profile!', 'info')
      return
    }
    let nextTitleValue = ''
    setState((prev) => {
      const currentEquipped = prev.equippedRewardsByUser?.[currentUser.id] || {}
      const isSame = currentEquipped[reward.type] === reward.value
      const nextVal = isSame ? '' : reward.value
      if (reward.type === 'title') nextTitleValue = nextVal
      return {
        ...prev,
        equippedRewardsByUser: {
          ...prev.equippedRewardsByUser,
          [currentUser.id]: {
            ...currentEquipped,
            [reward.type]: nextVal,
          },
        },
      }
    })
    if (reward.type === 'title' && nextTitleValue) {
      syncActiveTitleForUser(currentUser.id, nextTitleValue, currentUser.name)
    }
    addToast(`Updated your equipped ${reward.type}!`, 'success')
  }

  // Phase 6: Notifications, AI Suggestions & Content Reports
  const markNotificationRead = (notifId) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }))
  }

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }))
  }

  const rejectAiSuggestion = (sugId) => {
    setState((prev) => ({
      ...prev,
      rejectedAiIds: [...prev.rejectedAiIds, sugId],
    }))
    addToast('Skipped suggestion — showing fresh ideas!', 'info')
  }

  const submitContentReport = ({ targetType, targetId, reason, details }) => {
    if (!currentUser) return
    setState((prev) => ({
      ...prev,
      contentReports: [
        ...prev.contentReports,
        {
          id: `rep-${Date.now()}`,
          reporterId: currentUser.id,
          targetType,
          targetId,
          reason,
          details,
          createdAt: new Date().toISOString(),
        },
      ],
    }))
    addToast('Thank you! Your report has been saved for review.', 'success')
  }

  const resetDemoData = () => {
    const fresh = buildDemoState('user-priya')
    setState(fresh)
    addToast('Demo data has been reset to defaults.', 'info')
  }

  return (
    <AppContext.Provider
      value={{
        state,
        todayKey: state.currentDateKey || getTodayKey(),
        language,
        setLanguage,
        theme,
        setAppTheme,
        currentUser,
        syncActiveTitleForUser,
        switchableUsers,
        allRoomUsers,
        currentWellness,
        getWellnessForUser,
        userRooms,
        toasts,
        isLoading,
        isSupabaseConfigured,
        autoStepSupported,
        autoStepStatus,
        sessionAutoSteps,
        enableAutoStepSensor,
        disableAutoStepSensor,
        addToast,
        dismissToast,
        signUp,
        logIn,
        enterDemoMode,
        switchProfile,
        switchDemoUser,
        logOut,
        updateProfile,
        createRoom,
        joinRoom: joinRoomByCode,
        joinRoomByCode,
        updateRoomSettings,
        removeRoomMember,
        leaveRoom,
        toggleHabitStatus,
        addWaterGlass,
        nextFact,
        toggleSaveFact,
        revealMysteryPreview,
        completeRoomChallenge,
        skipRoomChallenge,
        createCustomChallenge,
        revealRoomMystery,
        participateRoomMystery,
        submitRoomQuestionAnswer,
        shareKnowledgeItemToRooms,
        sendRoomReaction,
        dismissRoomAnnouncement,
        getRoomProgress,
        setSleepCheckIn,
        toggleStreakPause,
        markNewsExplored,
        recordQuizAttempt,
        addHabit,
        editHabit,
        deleteHabit,
        logSteps,
        updateStepsGoal,
        updateWaterSettings,
        logSleepEntry,
        resetDailyWellness,
        getAvailableStorePoints,
        purchaseReward,
        equipReward,
        markNotificationRead,
        markAllNotificationsRead,
        rejectAiSuggestion,
        submitContentReport,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
