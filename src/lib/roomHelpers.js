import { CHALLENGE_CATEGORIES } from '../data/demoData.js'

export function normalizeRoomCode(rawCode) {
  return (rawCode || '').trim().toUpperCase()
}

export function isMissingColumnError(error, columnName) {
  if (!error) return false
  const msg = `${error.message || ''} ${error.details || ''} ${error.hint || ''}`.toLowerCase()
  const code = String(error.code || '').toUpperCase()
  const col = (columnName || '').toLowerCase()
  if (code === '42703' || code === 'PGRST204') {
    return !col || msg.includes(col)
  }
  return Boolean(col && msg.includes(col) && (msg.includes('column') || msg.includes('schema cache')))
}

export function toSupabaseRoomInsertPayload({
  name,
  type,
  code,
  creatorId,
  description,
  autoSelectCategories,
  selectedCategories,
  codeColumn = 'room_code',
}) {
  const categories =
    Array.isArray(selectedCategories) && selectedCategories.length
      ? selectedCategories
      : CHALLENGE_CATEGORIES.map((c) => c.id)

  return {
    name: (name || '').trim(),
    room_type: type || 'Family Room',
    [codeColumn]: normalizeRoomCode(code),
    creator_id: creatorId,
    description:
      (description || '').trim() ||
      'A warm private StreakMates space for shared daily discovery and gentle habits.',
    is_paused: false,
    room_streak_enabled: true,
    auto_select_categories: autoSelectCategories ?? true,
    selected_categories: categories,
  }
}

export function mapSupabaseRoomRow(row, memberIds = []) {
  if (!row) return null
  const code = normalizeRoomCode(row.room_code || row.invite_code || '')
  const normalizedMembers = Array.from(
    new Set([row.creator_id, ...(Array.isArray(memberIds) ? memberIds : [])].filter(Boolean))
  )

  return {
    id: row.id,
    name: row.name || 'StreakMates Room',
    type: row.room_type || row.type || 'Family Room',
    code,
    creatorId: row.creator_id,
    createdAt: row.created_at ? String(row.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10),
    isPaused: Boolean(row.is_paused),
    roomStreakEnabled: row.room_streak_enabled ?? true,
    currentStreak: row.current_streak ?? 1,
    longestStreak: row.longest_streak ?? 1,
    autoSelectCategories: row.auto_select_categories ?? true,
    selectedCategories:
      Array.isArray(row.selected_categories) && row.selected_categories.length
        ? row.selected_categories
        : CHALLENGE_CATEGORIES.map((c) => c.id),
    memberIds: normalizedMembers,
    totalPoints: row.total_points ?? 0,
    completedCount: row.completed_count ?? 0,
    achievements: Array.isArray(row.achievements) && row.achievements.length
      ? row.achievements
      : ['Getting Started'],
    description:
      row.description ||
      'A warm private StreakMates space for shared daily discovery and gentle habits.',
  }
}

export function upsertRoomInList(rooms = [], room) {
  if (!room?.id) return rooms
  const exists = rooms.some((r) => r.id === room.id)
  if (!exists) return [room, ...rooms]
  return rooms.map((r) => (r.id === room.id ? { ...r, ...room } : r))
}

export function normalizeRoomType(rawType = '') {
  const lower = String(rawType || '').trim().toLowerCase()
  if (lower.includes('friend')) return 'friends'
  if (lower.includes('custom')) return 'custom'
  return 'family'
}

export function getActivityEarnedTitles({
  user,
  wellness,
  roomCompletions = [],
  mysteryParticipations = [],
} = {}) {
  const earned = []
  if (wellness && Number(wellness.stepsToday) >= Number(wellness.stepsGoal || 7000)) {
    earned.push('Step Master')
  }
  if (
    wellness &&
    !wellness.waterGoalDisabled &&
    Number(wellness.waterGlasses) >= Number(wellness.waterGoal || 8)
  ) {
    earned.push('Hydration Hero')
  }
  const solvedRiddle =
    (user?.badges || []).includes('Riddle Solver') ||
    mysteryParticipations.some((p) => p.userId === user?.id) ||
    roomCompletions.some(
      (c) => c.userId === user?.id && c.status === 'completed' && String(c.challengeId).includes('riddle')
    )
  if (solvedRiddle) earned.push('Riddle Whiz')
  if ((user?.currentStreak || 0) >= 3) earned.push('Streak Keeper')
  if ((user?.badges || []).includes('Walking Star') && !earned.includes('Step Master')) {
    earned.push('Step Master')
  }
  if ((user?.badges || []).includes('Knowledge Explorer')) {
    earned.push('Knowledge Explorer')
  }
  return earned
}

export function resolveEarnedTitleFromActivity({
  user,
  wellness,
  roomCompletions = [],
  mysteryParticipations = [],
  equippedTitle = '',
  knownEarnedTitles = [],
} = {}) {
  const activityTitles = getActivityEarnedTitles({
    user,
    wellness,
    roomCompletions,
    mysteryParticipations,
  })
  const newlyUnlocked = activityTitles.find((t) => !knownEarnedTitles.includes(t))
  if (newlyUnlocked) return newlyUnlocked
  if (equippedTitle) return equippedTitle
  if (user?.activeTitle) return user.activeTitle
  return activityTitles[0] || ''
}

export function resolveMemberActiveTitle({
  member,
  roomMemberTitles = {},
  equippedRewardsByUser = {},
} = {}) {
  if (!member?.id) return ''
  return (
    roomMemberTitles?.[member.id] ||
    member.activeTitle ||
    equippedRewardsByUser?.[member.id]?.title ||
    ''
  )
}

export function getFamilyRoleMeta(member, room) {
  const cat = String(member?.category || '').toLowerCase()
  const isCreator = member?.id === room?.creatorId
  if (cat === 'parent') {
    return { label: 'Parent', badge: '🏡 Parent', tone: 'rose' }
  }
  if (member?.isChildProfile || cat === 'family member') {
    return { label: member?.isChildProfile ? 'Child' : 'Family Member', badge: '🌱 Family Member', tone: 'emerald' }
  }
  if (isCreator) {
    return { label: 'Organizer', badge: '💜 Family Host', tone: 'violet' }
  }
  return { label: member?.category || 'Family', badge: '💜 Family', tone: 'violet' }
}

export function buildFriendsLeaderboard(members = []) {
  return [...members]
    .filter((m) => !m?.privacyPrefs?.hideLeaderboardRank)
    .map((m) => ({
      ...m,
      leaderboardScore: (m.todayRoomPts || 0) * 2 + (m.weeklyPoints || m.points || 0),
    }))
    .sort((a, b) => {
      if (b.todayRoomPts !== a.todayRoomPts) return (b.todayRoomPts || 0) - (a.todayRoomPts || 0)
      if ((b.currentStreak || 0) !== (a.currentStreak || 0)) {
        return (b.currentStreak || 0) - (a.currentStreak || 0)
      }
      return (b.points || 0) - (a.points || 0)
    })
}

export function buildWhoPickedWhatBreakdown({
  options = [],
  answers = [],
  users = [],
  currentUserId = null,
  roomMemberTitles = {},
  equippedRewardsByUser = {},
} = {}) {
  const list = Array.isArray(answers) ? answers : []
  const userAnswer = list.find((a) => a.userId === currentUserId) || null
  const totalAnswers = list.length

  const buckets = (Array.isArray(options) ? options : []).map((optText, idx) => {
    const matching = list.filter((a) => {
      if (typeof a.selectedIndex === 'number') return a.selectedIndex === idx
      return String(a.selectedOption || '').trim() === String(optText).trim()
    })
    const members = matching.map((a) => {
      const u = users.find((usr) => usr.id === a.userId)
      const name = u?.name || a.userName || 'Member'
      const activeTitle = u
        ? resolveMemberActiveTitle({ member: u, roomMemberTitles, equippedRewardsByUser })
        : a.activeTitle || ''
      return {
        userId: a.userId,
        name,
        avatarId: u?.avatarId || 'av-lotus',
        activeTitle,
        isCurrentUser: a.userId === currentUserId,
      }
    })
    const count = members.length
    const pct = totalAnswers > 0 ? Math.round((count / totalAnswers) * 100) : 0
    return {
      index: idx,
      optionText: optText,
      count,
      pct,
      members,
    }
  })

  return {
    totalAnswers,
    hasUserAnswered: Boolean(userAnswer),
    userAnswer,
    buckets,
  }
}

export const QUICK_REACTION_EMOJIS = ['👏', '🔥', '❤️', '🎉', '💪', '👋']

export const EXTENDED_REACTION_EMOJIS = [
  '👏', '🔥', '❤️', '🎉', '💪', '👋',
  '🥳', '🌟', '🙌', '🤩', '🏆', '✨',
  '🌈', '🌻', '☕', '🚀', '🧠', '💡',
  '🎯', '🫶', '🤗', '😊', '😎', '⚡',
  '💐', '🪷', '🎶', '🍀', '🌞', '🌙',
  '💧', '👟', '📚', '🎁', '🥇', '💯',
]

export function extractFirstEmojiOrChar(input = '') {
  const trimmed = String(input || '').trim()
  if (!trimmed) return ''
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    const iter = seg.segment(trimmed)[Symbol.iterator]()
    const first = iter.next()
    return first?.value?.segment || ''
  }
  return Array.from(trimmed)[0] || ''
}

export function groupReactionsByEmoji(reactions = [], currentUserId = null) {
  const map = new Map()
  ;(Array.isArray(reactions) ? reactions : []).forEach((r) => {
    if (!r?.emoji) return
    const existing = map.get(r.emoji) || {
      emoji: r.emoji,
      count: 0,
      userReacted: false,
      senders: [],
    }
    existing.count += 1
    if (r.senderId === currentUserId) existing.userReacted = true
    if (r.senderName && !existing.senders.includes(r.senderName)) {
      existing.senders.push(r.senderName)
    }
    map.set(r.emoji, existing)
  })
  return Array.from(map.values()).sort((a, b) => b.count - a.count)
}
