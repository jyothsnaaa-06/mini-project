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
