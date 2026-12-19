import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import {
  getRoomChallengesForDate,
  getRoomMysteryForDate,
  getTodayKey,
} from '../src/data/challengesData.js'
import {
  buildQuizQuestions,
  DAILY_FACTS_BANK,
  DAILY_RIDDLES_BANK,
  DEMO_NEWS_ARTICLES,
  QUIZ_QUESTIONS_BANK,
} from '../src/data/knowledgeHubData.js'
import {
  decodeHtmlEntities,
  getLocalFactsForDate,
  getLocalNewsForDate,
  getLocalRiddlesForDate,
  mapDevToArticles,
  mapOpenTdbQuestions,
  mapRiddleApi,
  mapSpaceflightArticles,
  mapUselessFact,
  mapWikipediaOnThisDay,
} from '../src/lib/dailyContentService.js'
import {
  getMsUntilNextMidnight,
  mergeSupabaseWellnessRecords,
  rolloverStateToDate,
} from '../src/lib/dailyResetHelpers.js'
import { createStepPeakDetector } from '../src/lib/stepPedometer.js'
import {
  STREAK_MILESTONES,
  ALL_BADGES,
  DIGITAL_REWARD_STORE,
  AI_SUGGESTION_POOL,
} from '../src/data/rewardsAndStoreData.js'
import { UI_STRINGS, t, getLocalizedLabel, localizeItem } from '../src/data/i18n.js'
import { INITIAL_USERS } from '../src/data/demoData.js'
import {
  filterSwitchableProfiles,
  isDemoProfile,
  sanitizeLoadedState,
  selectSupabaseAccountProfiles,
} from '../src/lib/profileHelpers.js'
import {
  buildFriendsLeaderboard,
  buildWhoPickedWhatBreakdown,
  extractFirstEmojiOrChar,
  getActivityEarnedTitles,
  getFamilyRoleMeta,
  groupReactionsByEmoji,
  isMissingColumnError,
  mapSupabaseRoomRow,
  normalizeRoomCode,
  normalizeRoomType,
  resolveEarnedTitleFromActivity,
  resolveMemberActiveTitle,
  toSupabaseRoomInsertPayload,
  upsertRoomInList,
} from '../src/lib/roomHelpers.js'
import {
  APP_THEMES,
  getThemeMeta,
  normalizeThemeId,
} from '../src/lib/themeHelpers.js'
import {
  getInstallMode,
  isIosDevice,
  isIosSafariBrowser,
} from '../src/lib/pwaHelpers.js'

test('Shared room challenges are identical for all members on the same date', () => {
  const room = {
    id: 'room-happy-family',
    autoSelectCategories: true,
    selectedCategories: ['brain_boost', 'knowledge_corner', 'news_explorer', 'did_you_know', 'fun_together'],
  }
  const dateKey = '2026-12-17'
  const setA = getRoomChallengesForDate(room, dateKey, [], 'en')
  const setB = getRoomChallengesForDate(room, dateKey, [], 'en')
  assert.deepEqual(
    setA.dailyChallenges.map((c) => c.id),
    setB.dailyChallenges.map((c) => c.id)
  )
  assert.equal(setA.dailyChallenges.length, 5)
  assert.equal(setA.weeklyChallenge.id, setB.weeklyChallenge.id)

  const teSet = getRoomChallengesForDate(room, dateKey, [], 'te')
  assert.deepEqual(
    setA.dailyChallenges.map((c) => c.id),
    teSet.dailyChallenges.map((c) => c.id)
  )
  assert.notEqual(teSet.dailyChallenges[0].title, setA.dailyChallenges[0].title)
})

test('Mystery Challenge of the Day is deterministic per room & date and supports EN/TE', () => {
  const room = { id: 'room-happy-family' }
  const mEn1 = getRoomMysteryForDate(room, '2026-12-17', 'en')
  const mEn2 = getRoomMysteryForDate(room, '2026-12-17', 'en')
  const mTe = getRoomMysteryForDate(room, '2026-12-17', 'te')
  assert.equal(mEn1.mysteryId, mEn2.mysteryId)
  assert.equal(mEn1.id, mTe.id)
  assert.ok(Array.isArray(mEn1.options) && mEn1.options.length >= 2)
  assert.ok(typeof mEn1.correctIndex === 'number')
})

test('Knowledge Hub quiz builder returns requested count and localized items', () => {
  const q5 = buildQuizQuestions({ category: 'Mixed Quiz', difficulty: 'Beginner', count: 5, lang: 'en' })
  assert.equal(q5.length, 5)
  q5.forEach((q) => {
    assert.ok(q.question)
    assert.ok(Array.isArray(q.options) && q.options.length >= 2)
    assert.ok(q.explanation)
  })

  const qTe = buildQuizQuestions({ category: 'Science', difficulty: 'Beginner', count: 5, lang: 'te' })
  assert.equal(qTe.length, 5)
  assert.ok(DEMO_NEWS_ARTICLES.length >= 5)
  assert.ok(DAILY_FACTS_BANK.length >= 5)
})

test('Rewards store, milestones, badges, and AI suggestions have EN + TE localization', () => {
  assert.ok(STREAK_MILESTONES.length >= 6)
  STREAK_MILESTONES.forEach((m) => {
    assert.ok(m.te?.badge && m.te?.desc)
  })
  ALL_BADGES.forEach((b) => {
    assert.ok(b.te?.name && b.te?.desc)
  })
  DIGITAL_REWARD_STORE.forEach((item) => {
    assert.ok(item.cost > 0)
    assert.ok(item.te?.name && item.te?.desc)
  })
  AI_SUGGESTION_POOL.forEach((sug) => {
    assert.ok(sug.te?.title && sug.te?.prompt)
  })
})

test('i18n has full key parity between English and Telugu and interpolates variables', () => {
  const enKeys = Object.keys(UI_STRINGS.en)
  const teKeys = Object.keys(UI_STRINGS.te)
  const missingInTe = enKeys.filter((k) => !teKeys.includes(k))
  assert.deepEqual(missingInTe, [])

  assert.equal(t('welcomeBackName', 'en', { name: 'Priya' }), 'Welcome back, Priya!')
  assert.equal(getLocalizedLabel('Science', 'te'), 'విజ్ఞానం')
  const localized = localizeItem({ title: 'Hello', te: { title: 'నమస్కారం' } }, 'te')
  assert.equal(localized.title, 'నమస్కారం')
  assert.match(getTodayKey(), /^\d{4}-\d{2}-\d{2}$/)
})

test('Supabase schema enables Row Level Security on every public table', () => {
  const schemaPath = path.resolve(process.cwd(), 'supabase', 'schema.sql')
  const sql = fs.readFileSync(schemaPath, 'utf8')
  const createdTables = [...sql.matchAll(/create table if not exists public\.([a-z_]+)/g)].map(
    (m) => m[1]
  )
  const rlsTables = [...sql.matchAll(/alter table public\.([a-z_]+) enable row level security/g)].map(
    (m) => m[1]
  )
  assert.ok(createdTables.length >= 28)
  createdTables.forEach((tbl) => {
    assert.ok(rlsTables.includes(tbl), `Missing RLS enable statement for table public.${tbl}`)
  })
  assert.match(sql, /set search_path = public/)
})

test('Profile switching hides demo profiles for real users unless Try Live Demo is active', () => {
  const realParent = {
    id: 'supa-user-1',
    name: 'Kavita Rao',
    email: 'kavita@example.com',
    category: 'Parent',
    isDemo: false,
  }
  const linkedChild = {
    id: 'supa-child-1',
    name: 'Rohan Rao',
    email: '',
    category: 'Family Member',
    parentUserId: 'supa-user-1',
    isDemo: false,
  }
  const unrelatedAdult = {
    id: 'supa-other-99',
    name: 'Room Co-Member',
    email: 'other@example.com',
    category: 'Friend',
    isDemo: false,
  }

  // Even if demo profiles and other users are present in state, real user sees ONLY own + linked child
  const mixedUsers = [...INITIAL_USERS, realParent, linkedChild, unrelatedAdult]

  const visibleToParent = filterSwitchableProfiles({
    users: mixedUsers,
    currentUserId: realParent.id,
    authUserId: realParent.id,
    isDemoMode: false,
  })
  assert.deepEqual(
    visibleToParent.map((u) => u.id),
    ['supa-user-1', 'supa-child-1']
  )

  // When switched to the linked child profile, parent + child remain available
  const visibleWhileChildActive = filterSwitchableProfiles({
    users: mixedUsers,
    currentUserId: linkedChild.id,
    authUserId: realParent.id,
    isDemoMode: false,
  })
  assert.deepEqual(
    visibleWhileChildActive.map((u) => u.id),
    ['supa-user-1', 'supa-child-1']
  )

  // Explicit Try Live Demo mode exposes demo profiles
  const demoVisible = filterSwitchableProfiles({
    users: INITIAL_USERS,
    currentUserId: 'user-priya',
    authUserId: null,
    isDemoMode: true,
  })
  assert.equal(demoVisible.length, INITIAL_USERS.length)
  assert.ok(demoVisible.every((u) => isDemoProfile(u)))
})

test('Supabase account profile selection keeps only own profile and linked child profiles', () => {
  const authUser = {
    id: 'uuid-real-123',
    email: 'ananya@example.com',
    user_metadata: {
      display_name: 'Ananya',
      category: 'Parent',
      avatar_id: 'av-lotus',
      preferred_language: 'en',
    },
  }

  const rowsFromRls = [
    {
      id: 'uuid-real-123',
      display_name: 'Ananya',
      category: 'Parent',
      avatar_id: 'av-lotus',
    },
    {
      id: 'uuid-child-456',
      display_name: 'Diya',
      category: 'Family Member',
      parent_id: 'uuid-real-123',
    },
    {
      id: 'uuid-roommate-789',
      display_name: 'Vikram (Co-member)',
      category: 'Friend',
    },
  ]

  const { ownProfile, profiles } = selectSupabaseAccountProfiles({
    rows: rowsFromRls,
    authUser,
    existingUsers: INITIAL_USERS,
    todayKey: '2026-12-18',
  })

  assert.equal(ownProfile.id, 'uuid-real-123')
  assert.deepEqual(
    profiles.map((p) => p.id),
    ['uuid-real-123', 'uuid-child-456']
  )

  // New signup before DB row exists still builds and activates the Supabase profile immediately
  const freshSignup = selectSupabaseAccountProfiles({
    rows: [],
    authUser,
    existingUsers: [],
    todayKey: '2026-12-18',
  })
  assert.equal(freshSignup.ownProfile.id, 'uuid-real-123')
  assert.equal(freshSignup.ownProfile.name, 'Ananya')
  assert.equal(freshSignup.profiles.length, 1)
  assert.equal(isDemoProfile(freshSignup.ownProfile), false)
})

test('sanitizeLoadedState strips stale demo profiles unless isDemoMode is explicitly true', () => {
  const initialState = { isDemoMode: false, authUserId: null, users: [], currentUserId: null }

  const staleNonDemo = sanitizeLoadedState(
    {
      users: INITIAL_USERS,
      currentUserId: 'user-priya',
    },
    initialState
  )
  assert.equal(staleNonDemo.isDemoMode, false)
  assert.deepEqual(staleNonDemo.users, [])
  assert.equal(staleNonDemo.currentUserId, null)

  const explicitDemo = sanitizeLoadedState(
    {
      isDemoMode: true,
      users: INITIAL_USERS,
      currentUserId: 'user-priya',
    },
    initialState
  )
  assert.equal(explicitDemo.isDemoMode, true)
  assert.equal(explicitDemo.users.length, INITIAL_USERS.length)
  assert.equal(explicitDemo.currentUserId, 'user-priya')
})

test('Room helpers normalize codes, build schema-aligned Supabase payloads, and map rows', () => {
  assert.equal(normalizeRoomCode('  sm4k9p '), 'SM4K9P')

  const payload = toSupabaseRoomInsertPayload({
    name: 'Sunday Chai Circle',
    type: 'Family Room',
    code: 'sm4k9p',
    creatorId: 'uuid-creator-1',
    description: 'Cozy family circle',
    autoSelectCategories: true,
    selectedCategories: ['brain_boost', 'fun_together'],
  })
  assert.equal(payload.room_code, 'SM4K9P')
  assert.equal(payload.room_type, 'Family Room')
  assert.equal(payload.creator_id, 'uuid-creator-1')
  assert.deepEqual(payload.selected_categories, ['brain_boost', 'fun_together'])

  const mapped = mapSupabaseRoomRow(
    {
      id: 'uuid-room-1',
      name: 'Sunday Chai Circle',
      room_type: 'Family Room',
      room_code: 'SM4K9P',
      creator_id: 'uuid-creator-1',
      created_at: '2026-12-18T06:00:00Z',
      is_paused: false,
      room_streak_enabled: true,
      auto_select_categories: true,
      selected_categories: ['brain_boost'],
      description: 'Cozy family circle',
    },
    ['uuid-member-2']
  )
  assert.equal(mapped.id, 'uuid-room-1')
  assert.equal(mapped.code, 'SM4K9P')
  assert.deepEqual(mapped.memberIds, ['uuid-creator-1', 'uuid-member-2'])

  assert.equal(
    isMissingColumnError({ code: '42703', message: 'column rooms.room_code does not exist' }, 'room_code'),
    true
  )
  assert.equal(
    isMissingColumnError({ code: '23505', message: 'duplicate key value' }, 'room_code'),
    false
  )

  const updatedList = upsertRoomInList([mapped], { ...mapped, memberIds: ['uuid-creator-1', 'uuid-member-2', 'uuid-member-3'] })
  assert.equal(updatedList.length, 1)
  assert.equal(updatedList[0].memberIds.length, 3)

  const schemaSql = fs.readFileSync(path.resolve(process.cwd(), 'supabase', 'schema.sql'), 'utf8')
  assert.match(schemaSql, /create or replace function public\.join_room_by_code/)
  assert.match(schemaSql, /create or replace function public\.room_exists/)
})

test('Automatic day-to-day rollover archives yesterday stats and resets daily trackers idempotently', () => {
  const prevState = {
    currentDateKey: '2026-12-18',
    mysteryRevealedToday: true,
    stepsToday: 6200,
    waterGlasses: 7,
    sleepScheduleFollowed: 'Yes, mostly',
    wellnessByUser: {
      'uuid-11111111-1111-4111-8111-111111111111': {
        lastDateKey: '2026-12-18',
        habits: [
          { id: 'h1', title: 'Walk', status: 'completed', paused: false },
          { id: 'h2', title: 'Stretch', status: 'completed', paused: true },
        ],
        habitWeeklyHistory: [{ day: 'Thu', completed: 1 }],
        stepsToday: 6200,
        stepsGoal: 7000,
        stepHistory: [{ day: 'Thu', steps: 5000 }],
        waterGlasses: 7,
        waterGoal: 8,
        waterGoalDisabled: false,
        waterHistory: [{ day: 'Thu', glasses: 6 }],
        sleepScheduleFollowed: 'Yes, mostly',
        sleepSchedule: {
          preferredBedtime: '22:30',
          preferredWakeup: '06:30',
          actualBedtime: '22:30',
          actualWakeup: '06:30',
          goalHours: 8,
        },
        sleepHistory: [{ day: 'Thu', hours: 7.5, followed: true }],
      },
    },
  }

  const { changed, nextState, archivedByUser } = rolloverStateToDate(prevState, '2026-12-19')
  assert.equal(changed, true)
  assert.equal(nextState.currentDateKey, '2026-12-19')
  assert.equal(nextState.mysteryRevealedToday, false)

  const uid = 'uuid-11111111-1111-4111-8111-111111111111'
  const rolledW = nextState.wellnessByUser[uid]
  assert.equal(rolledW.lastDateKey, '2026-12-19')
  assert.equal(rolledW.stepsToday, 0)
  assert.equal(rolledW.waterGlasses, 0)
  assert.equal(rolledW.sleepScheduleFollowed, null)
  assert.equal(rolledW.habits[0].status, 'pending')
  assert.equal(rolledW.habits[1].paused, true)
  assert.equal(rolledW.habits[1].status, 'completed')

  // Yesterday's archived record ready for Supabase step_records, water_records, sleep_records
  assert.equal(archivedByUser[uid].dateKey, '2026-12-18')
  assert.equal(archivedByUser[uid].steps, 6200)
  assert.equal(archivedByUser[uid].waterGlasses, 7)
  assert.equal(archivedByUser[uid].sleepHours, 8)

  // Step & water history retained yesterday and initialized today at 0
  assert.equal(rolledW.stepHistory.some((s) => s.dateKey === '2026-12-18' && s.steps === 6200), true)
  assert.equal(rolledW.stepHistory.some((s) => s.dateKey === '2026-12-19' && s.steps === 0), true)
  assert.equal(rolledW.waterHistory.some((w) => w.dateKey === '2026-12-18' && w.glasses === 7), true)
  assert.equal(rolledW.sleepHistory.some((s) => s.dateKey === '2026-12-18' && s.hours === 8), true)

  // Idempotent on same day
  const repeat = rolloverStateToDate(nextState, '2026-12-19')
  assert.equal(repeat.changed, false)

  // Midnight ms calculation
  const almostMidnight = new Date(2026, 11, 19, 23, 59, 50, 0)
  assert.equal(getMsUntilNextMidnight(almostMidnight), 12000)

  // Merging Supabase wellness records hydrates today's counts
  const merged = mergeSupabaseWellnessRecords({
    currentWellness: rolledW,
    stepRows: [{ record_date: '2026-12-19', steps: 1450, goal: 7500 }],
    waterRows: [{ record_date: '2026-12-19', glasses: 3, goal: 8, goal_disabled: false }],
    sleepRows: [{ record_date: '2026-12-19', estimated_hours: 7.5, followed_schedule: 'Yes, mostly' }],
    todayKey: '2026-12-19',
  })
  assert.equal(merged.stepsToday, 1450)
  assert.equal(merged.stepsGoal, 7500)
  assert.equal(merged.waterGlasses, 3)
  assert.equal(merged.sleepScheduleFollowed, 'Yes, mostly')
})

test('Step peak detector counts walking peaks accurately and ignores flat noise', () => {
  const detector = createStepPeakDetector({ minStepIntervalMs: 320, peakThreshold: 1.45, valleyThreshold: 0.45 })

  // Steady gravity baseline
  for (let i = 0; i < 15; i += 1) {
    assert.equal(detector.processSample(9.81, 1000 + i * 50), false)
  }
  assert.equal(detector.getStepCount(), 0)

  // Simulate 3 walking strides separated by 500ms with return to valley
  const strides = [1000, 1500, 2000]
  strides.forEach((t0) => {
    detector.processSample(12.8, t0 + 100)
    detector.processSample(13.2, t0 + 150)
    detector.processSample(12.9, t0 + 200)
    detector.processSample(9.6, t0 + 300)
    detector.processSample(9.5, t0 + 350)
    detector.processSample(9.7, t0 + 400)
  })
  assert.equal(detector.getStepCount(), 3)

  // Rapid spike inside refractory period (< 320ms) should not double-count
  detector.processSample(13.5, 2200)
  assert.equal(detector.getStepCount(), 3)
})

test('60+ local pools rotate deterministically by YYYY-MM-DD and CORS API mappers decode cleanly', () => {
  assert.ok(DAILY_FACTS_BANK.length >= 60, `Expected >=60 facts, got ${DAILY_FACTS_BANK.length}`)
  assert.ok(DAILY_RIDDLES_BANK.length >= 60, `Expected >=60 riddles, got ${DAILY_RIDDLES_BANK.length}`)
  assert.ok(QUIZ_QUESTIONS_BANK.length >= 60, `Expected >=60 quiz questions, got ${QUIZ_QUESTIONS_BANK.length}`)

  const factsDayA = getLocalFactsForDate({ dateKey: '2026-12-19' })
  const factsDayB = getLocalFactsForDate({ dateKey: '2026-12-20' })
  assert.notEqual(factsDayA[0].id, factsDayB[0].id)
  assert.equal(factsDayA[0].id, getLocalFactsForDate({ dateKey: '2026-12-19' })[0].id)

  const riddlesDayA = getLocalRiddlesForDate({ dateKey: '2026-12-19' })
  const riddlesDayB = getLocalRiddlesForDate({ dateKey: '2026-12-20' })
  assert.notEqual(riddlesDayA[0].id, riddlesDayB[0].id)

  const newsDayA = getLocalNewsForDate({ dateKey: '2026-12-19' })
  const newsDayB = getLocalNewsForDate({ dateKey: '2026-12-20' })
  assert.notEqual(newsDayA[0].id, newsDayB[0].id)

  const quizDayA = buildQuizQuestions({ dateKey: '2026-12-19', count: 5 })
  const quizDayB = buildQuizQuestions({ dateKey: '2026-12-20', count: 5 })
  assert.equal(quizDayA.length, 5)
  assert.notDeepEqual(
    quizDayA.map((q) => q.id),
    quizDayB.map((q) => q.id)
  )

  // HTML entity decoding & CORS API mappers
  assert.equal(decodeHtmlEntities('What&#039;s &quot;A &amp; B&quot;?'), 'What\'s "A & B"?')

  const otdb = mapOpenTdbQuestions(
    [
      {
        category: 'Science &amp; Nature',
        difficulty: 'easy',
        question: 'Which planet is closest to the Sun?',
        correct_answer: 'Mercury',
        incorrect_answers: ['Venus', 'Mars', 'Earth'],
      },
    ],
    '2026-12-19'
  )
  assert.equal(otdb.length, 1)
  assert.equal(otdb[0].category, 'Science & Nature')
  assert.equal(otdb[0].options[otdb[0].correctIndex], 'Mercury')

  const sf = mapSpaceflightArticles([{ id: 1, title: 'Lunar Relay Test', summary: 'Orbit', news_site: 'NASA' }], '2026-12-19')
  assert.equal(sf[0].source, 'NASA')
  const dev = mapDevToArticles([{ id: 2, title: 'Local AI Voice', tag_list: ['ai'], user: { name: 'Ada' } }], '2026-12-19')
  assert.equal(dev[0].category, 'Artificial Intelligence')
  const wiki = mapWikipediaOnThisDay([{ year: 1969, text: 'Historic step', pages: [{ title: 'Apollo' }] }], '2026-12-19', 'December 19')
  assert.equal(wiki[0].date, 'December 19')
  const uf = mapUselessFact({ id: 'u1', text: 'Honey never spoils.' }, '2026-12-19')
  assert.equal(uf.isLive, true)
  const rid = mapRiddleApi({ riddle: 'What has keys?', answer: 'A piano' }, '2026-12-19')
  assert.equal(rid.answer, 'A piano')
})

test('Room types, Family roles, and Friends leaderboard helpers work cleanly', () => {
  assert.equal(normalizeRoomType('Family Room'), 'family')
  assert.equal(normalizeRoomType('Friends Room'), 'friends')
  assert.equal(normalizeRoomType('Custom Room'), 'custom')

  const parentRole = getFamilyRoleMeta({ id: 'u1', category: 'Parent' }, { creatorId: 'u1' })
  assert.equal(parentRole.label, 'Parent')
  const childRole = getFamilyRoleMeta({ id: 'u2', category: 'Family Member', isChildProfile: true }, { creatorId: 'u1' })
  assert.equal(childRole.label, 'Child')

  const lb = buildFriendsLeaderboard([
    { id: 'a', name: 'Asha', todayRoomPts: 15, currentStreak: 2, points: 100 },
    { id: 'b', name: 'Bala', todayRoomPts: 35, currentStreak: 5, points: 140 },
    { id: 'c', name: 'Hidden', todayRoomPts: 99, privacyPrefs: { hideLeaderboardRank: true } },
  ])
  assert.deepEqual(lb.map((m) => m.id), ['b', 'a'])
})

test('Who Picked What hides specifics before answering and reveals breakdown + titles afterward', () => {
  const options = ['Mercury', 'Venus', 'Mars']
  const users = [
    { id: 'u1', name: 'Jyothsna Priya', avatarId: 'av-lotus', activeTitle: 'Step Master' },
    { id: 'u2', name: 'Arjun', avatarId: 'av-owl', activeTitle: 'Riddle Whiz' },
  ]
  const answersBefore = [
    { userId: 'u2', selectedOption: 'Venus', selectedIndex: 1 },
  ]

  const before = buildWhoPickedWhatBreakdown({
    options,
    answers: answersBefore,
    users,
    currentUserId: 'u1',
  })
  assert.equal(before.hasUserAnswered, false)
  assert.equal(before.totalAnswers, 1)

  const after = buildWhoPickedWhatBreakdown({
    options,
    answers: [...answersBefore, { userId: 'u1', selectedOption: 'Venus', selectedIndex: 1 }],
    users,
    currentUserId: 'u1',
    roomMemberTitles: { u1: 'Step Master', u2: 'Riddle Whiz' },
  })
  assert.equal(after.hasUserAnswered, true)
  assert.equal(after.totalAnswers, 2)
  assert.equal(after.buckets[1].count, 2)
  assert.equal(after.buckets[1].pct, 100)
  assert.deepEqual(
    after.buckets[1].members.map((m) => m.activeTitle),
    ['Riddle Whiz', 'Step Master']
  )
})

test('Room-wide earned titles detect Step Master, Hydration Hero, Riddle Whiz, Streak Keeper', () => {
  const earned = getActivityEarnedTitles({
    user: { id: 'u1', currentStreak: 4, badges: ['Riddle Solver'] },
    wellness: { stepsToday: 7200, stepsGoal: 7000, waterGlasses: 8, waterGoal: 8 },
  })
  assert.ok(earned.includes('Step Master'))
  assert.ok(earned.includes('Hydration Hero'))
  assert.ok(earned.includes('Riddle Whiz'))
  assert.ok(earned.includes('Streak Keeper'))

  const nextNew = resolveEarnedTitleFromActivity({
    user: { id: 'u1', currentStreak: 4, badges: [] },
    wellness: { stepsToday: 7500, stepsGoal: 7000, waterGlasses: 2, waterGoal: 8 },
    equippedTitle: 'Curiosity Keeper',
    knownEarnedTitles: ['Curiosity Keeper', 'Streak Keeper'],
  })
  assert.equal(nextNew, 'Step Master')

  assert.equal(
    resolveMemberActiveTitle({
      member: { id: 'u1', activeTitle: 'Old' },
      roomMemberTitles: { u1: 'Step Master' },
    }),
    'Step Master'
  )
})

test('Full-emoji extraction and reaction grouping support any emoji', () => {
  assert.equal(extractFirstEmojiOrChar('🥳🎉'), '🥳')
  assert.equal(extractFirstEmojiOrChar('  🔥 '), '🔥')
  const grouped = groupReactionsByEmoji(
    [
      { senderId: 'u1', senderName: 'Jyothsna', emoji: '🔥' },
      { senderId: 'u2', senderName: 'Arjun', emoji: '🔥' },
      { senderId: 'u2', senderName: 'Arjun', emoji: '🥳' },
    ],
    'u1'
  )
  assert.equal(grouped[0].emoji, '🔥')
  assert.equal(grouped[0].count, 2)
  assert.equal(grouped[0].userReacted, true)
  assert.equal(grouped[1].emoji, '🥳')
  assert.equal(grouped[1].count, 1)
  assert.equal(grouped[1].userReacted, false)
})

test('Theme registry includes 4 distinct themes including Midnight Dark', () => {
  assert.equal(APP_THEMES.length, 4)
  assert.deepEqual(
    APP_THEMES.map((th) => th.id),
    ['lavender', 'midnight', 'ocean', 'sunset']
  )
  assert.equal(getThemeMeta('midnight').isDark, true)
  assert.equal(normalizeThemeId('unknown-theme'), 'lavender')
  assert.equal(normalizeThemeId('OCEAN'), 'ocean')

  const schemaSql = fs.readFileSync(path.resolve(process.cwd(), 'supabase', 'schema.sql'), 'utf8')
  assert.match(schemaSql, /room_question_answers/)
  assert.match(schemaSql, /room_reactions/)
  assert.match(schemaSql, /notify_on_room_reaction/)
  assert.match(schemaSql, /active_title/)
  assert.match(schemaSql, /preferred_theme/)
})

test('PWA helpers detect iOS Safari, Android prompt mode, standalone mode, and icons exist', () => {
  assert.equal(isIosDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 'iPhone', 5), true)
  assert.equal(isIosDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8)', 'Linux armv8l', 5), false)
  assert.equal(
    isIosSafariBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', 'iPhone', 5),
    true
  )
  assert.equal(getInstallMode({ hasDeferredPrompt: true, isStandalone: false, isIos: false }), 'prompt')
  assert.equal(getInstallMode({ hasDeferredPrompt: false, isStandalone: false, isIos: true }), 'ios-guide')
  assert.equal(getInstallMode({ hasDeferredPrompt: false, isStandalone: true, isIos: false }), 'installed')

  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'public', 'pwa-192x192.png')), true)
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'public', 'pwa-512x512.png')), true)
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'public', 'apple-touch-icon.png')), true)
})
