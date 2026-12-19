import { INITIAL_USERS } from '../data/demoData.js'

export const DEMO_USER_IDS = new Set(INITIAL_USERS.map((u) => u.id))

export const DEFAULT_NOTIFICATION_PREFS = {
  enabled: true,
  preferredTime: '08:30',
  frequency: 'gentle',
  categories: {
    dailyChallenges: true,
    mysteryChallenge: true,
    dailyNews: true,
    didYouKnow: true,
    roomActivities: true,
    quizzes: true,
    sleepCheckIn: true,
    achievements: true,
    streakMilestones: true,
  },
}

export const DEFAULT_PRIVACY_PREFS = {
  profileVisibility: 'rooms',
  hideLeaderboardRank: false,
  allowRoomInvites: true,
}

export function isDemoProfile(user) {
  if (!user) return false
  if (user.isDemo === true) return true
  if (DEMO_USER_IDS.has(user.id)) return true
  if (typeof user.email === 'string' && user.email.trim().toLowerCase().endsWith('@streakmates.demo')) {
    return true
  }
  return false
}

export function getLinkedParentId(profileOrRow) {
  if (!profileOrRow) return null
  const candidate =
    profileOrRow.parentUserId ??
    profileOrRow.parentId ??
    profileOrRow.parent_id ??
    profileOrRow.parent_user_id ??
    profileOrRow.guardian_id ??
    profileOrRow.guardianId ??
    profileOrRow.owner_id ??
    profileOrRow.ownerId ??
    profileOrRow.linked_parent_id ??
    profileOrRow.linkedParentId ??
    profileOrRow.account_id ??
    profileOrRow.accountId ??
    null
  if (typeof candidate !== 'string') return candidate || null
  const trimmed = candidate.trim()
  return trimmed || null
}

export function mapSupabaseProfileToUser(row, authUser, existingUser = null, todayKey = '') {
  const meta = authUser?.user_metadata || {}
  const id = row?.id || authUser?.id
  const email =
    row?.email ||
    (authUser?.id && id === authUser.id ? authUser.email : '') ||
    existingUser?.email ||
    ''
  const name =
    row?.display_name ||
    row?.name ||
    meta.display_name ||
    meta.name ||
    existingUser?.name ||
    (email ? email.split('@')[0] : 'StreakMates Member')

  const parentUserId = getLinkedParentId(row) || getLinkedParentId(existingUser)

  return {
    id,
    name,
    email,
    category: row?.category || meta.category || existingUser?.category || 'Individual',
    avatarId: row?.avatar_id || meta.avatar_id || existingUser?.avatarId || 'av-lotus',
    preferredLanguage:
      row?.preferred_language || meta.preferred_language || existingUser?.preferredLanguage || 'en',
    preferredTheme:
      row?.preferred_theme ||
      row?.notification_prefs?.theme ||
      meta.preferred_theme ||
      existingUser?.preferredTheme ||
      'lavender',
    bio:
      row?.bio ??
      meta.bio ??
      existingUser?.bio ??
      'Excited to explore daily knowledge and build calm habits!',
    interests:
      Array.isArray(row?.interests) && row.interests.length
        ? row.interests
        : Array.isArray(meta.interests) && meta.interests.length
          ? meta.interests
          : existingUser?.interests || ['news', 'puzzles', 'general_knowledge'],
    points: existingUser?.points ?? 20,
    weeklyPoints: existingUser?.weeklyPoints ?? 20,
    currentStreak: existingUser?.currentStreak ?? 1,
    longestStreak: existingUser?.longestStreak ?? 1,
    lastStreakDate: existingUser?.lastStreakDate ?? todayKey,
    streakPaused: existingUser?.streakPaused ?? false,
    notificationPrefs:
      row?.notification_prefs && Object.keys(row.notification_prefs).length
        ? { ...DEFAULT_NOTIFICATION_PREFS, ...row.notification_prefs }
        : existingUser?.notificationPrefs || DEFAULT_NOTIFICATION_PREFS,
    privacyPrefs:
      row?.privacy_prefs && Object.keys(row.privacy_prefs).length
        ? { ...DEFAULT_PRIVACY_PREFS, ...row.privacy_prefs }
        : existingUser?.privacyPrefs || DEFAULT_PRIVACY_PREFS,
    badges: existingUser?.badges || ['Getting Started'],
    activeTitle: row?.active_title || existingUser?.activeTitle || '',
    parentUserId,
    isChildProfile: Boolean(parentUserId || row?.is_child || row?.is_child_profile || existingUser?.isChildProfile),
    isDemo: false,
  }
}

export function toSupabaseProfilePayload(user) {
  const baseNotifPrefs = user.notificationPrefs || DEFAULT_NOTIFICATION_PREFS
  return {
    id: user.id,
    display_name: user.name,
    category: user.category || 'Individual',
    avatar_id: user.avatarId || 'av-lotus',
    preferred_language: user.preferredLanguage === 'te' ? 'te' : 'en',
    bio: user.bio || '',
    interests: Array.isArray(user.interests) ? user.interests : [],
    active_title: user.activeTitle || '',
    notification_prefs: {
      ...baseNotifPrefs,
      theme: user.preferredTheme || baseNotifPrefs.theme || 'lavender',
    },
    privacy_prefs: user.privacyPrefs || DEFAULT_PRIVACY_PREFS,
  }
}

/**
 * Given raw rows returned from Supabase `profiles` (which under RLS may include
 * co-members from shared rooms), strictly keep ONLY the authenticated user's
 * own profile and any child profiles linked to their account.
 */
export function selectSupabaseAccountProfiles({
  rows = [],
  authUser,
  existingUsers = [],
  pendingProfile = null,
  todayKey = '',
}) {
  if (!authUser?.id) return { ownProfile: null, profiles: [] }

  const safeRows = (rows || []).filter((r) => r && !isDemoProfile(r))
  const ownRow = safeRows.find((r) => r.id === authUser.id) || null
  const childRows = safeRows.filter(
    (r) => r.id !== authUser.id && getLinkedParentId(r) === authUser.id
  )

  const existingOwn =
    (pendingProfile && pendingProfile.id === authUser.id ? pendingProfile : null) ||
    existingUsers.find((u) => !isDemoProfile(u) && u.id === authUser.id) ||
    existingUsers.find(
      (u) =>
        !isDemoProfile(u) &&
        authUser.email &&
        u.email?.toLowerCase() === authUser.email.toLowerCase()
    ) ||
    null

  const ownProfile = mapSupabaseProfileToUser(ownRow, authUser, existingOwn, todayKey)

  const mappedChildren = childRows.map((childRow) => {
    const existingChild = existingUsers.find((u) => !isDemoProfile(u) && u.id === childRow.id) || null
    return mapSupabaseProfileToUser(childRow, null, existingChild, todayKey)
  })

  const seenIds = new Set([ownProfile.id, ...mappedChildren.map((c) => c.id)])
  const localLinkedChildren = existingUsers.filter(
    (u) => !isDemoProfile(u) && !seenIds.has(u.id) && getLinkedParentId(u) === authUser.id
  )

  return {
    ownProfile,
    profiles: [ownProfile, ...mappedChildren, ...localLinkedChildren],
  }
}

/**
 * Returns ONLY the profiles that belong in the Switch Profile menu:
 * - In explicit Demo Mode ('Try Live Demo'): demo profiles.
 * - For a signed-in real user: ONLY their own profile and any child profiles linked to their account.
 */
export function filterSwitchableProfiles({
  users = [],
  currentUserId = null,
  authUserId = null,
  isDemoMode = false,
}) {
  if (isDemoMode) {
    return users
  }

  const nonDemoUsers = (users || []).filter((u) => u && !isDemoProfile(u))
  const activeUser = nonDemoUsers.find((u) => u.id === currentUserId) || null
  const ownerAccountId =
    authUserId || (activeUser ? getLinkedParentId(activeUser) || activeUser.id : null)

  if (!ownerAccountId) return []

  return nonDemoUsers.filter(
    (u) => u.id === ownerAccountId || getLinkedParentId(u) === ownerAccountId
  )
}

/**
 * Sanitizes persisted localStorage state so hardcoded demo profiles never leak
 * into a non-demo session or auto-activate unless the user explicitly clicked Try Live Demo.
 */
export function sanitizeLoadedState(parsed, initialState) {
  if (!parsed || typeof parsed !== 'object') return initialState

  const isDemoMode = parsed.isDemoMode === true
  if (isDemoMode) {
    const demoUsers =
      Array.isArray(parsed.users) && parsed.users.length ? parsed.users : INITIAL_USERS
    const currentUserId = demoUsers.some((u) => u.id === parsed.currentUserId)
      ? parsed.currentUserId
      : null
    return {
      ...initialState,
      ...parsed,
      isDemoMode: true,
      authUserId: null,
      users: demoUsers,
      currentUserId,
    }
  }

  const nonDemoUsers = (Array.isArray(parsed.users) ? parsed.users : []).filter(
    (u) => u && !isDemoProfile(u)
  )
  const validCurrentUserId = nonDemoUsers.some((u) => u.id === parsed.currentUserId)
    ? parsed.currentUserId
    : null

  return {
    ...initialState,
    ...parsed,
    isDemoMode: false,
    authUserId: parsed.authUserId && !DEMO_USER_IDS.has(parsed.authUserId) ? parsed.authUserId : null,
    users: nonDemoUsers,
    currentUserId: validCurrentUserId,
  }
}
