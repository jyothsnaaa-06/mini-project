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
