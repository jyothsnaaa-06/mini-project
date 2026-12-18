import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import {
  getRoomChallengesForDate,
  getRoomMysteryForDate,
  getTodayKey,
} from '../src/data/challengesData.js'
import { buildQuizQuestions, DAILY_FACTS_BANK, DEMO_NEWS_ARTICLES } from '../src/data/knowledgeHubData.js'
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
  isMissingColumnError,
  mapSupabaseRoomRow,
  normalizeRoomCode,
  toSupabaseRoomInsertPayload,
  upsertRoomInList,
} from '../src/lib/roomHelpers.js'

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
