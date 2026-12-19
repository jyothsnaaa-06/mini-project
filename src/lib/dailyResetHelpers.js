// Pure helpers for automatic local-calendar-date (YYYY-MM-DD) rollover and wellness history persistence.

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value.trim())
}

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getWeekdayShort(dateKey) {
  if (!dateKey || typeof dateKey !== 'string') return 'Day'
  const parts = dateKey.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 'Day'
  const [y, m, d] = parts
  const dt = new Date(y, m - 1, d)
  return WEEKDAYS_SHORT[dt.getDay()] || 'Day'
}

export function getMsUntilNextMidnight(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2, 0)
  return Math.max(1000, next.getTime() - now.getTime())
}

export function computeSleepDurationHours(actualBedtime = '22:45', actualWakeup = '06:40') {
  const parseMins = (hhmm) => {
    const [h, m] = (hhmm || '22:30').split(':').map(Number)
    return (h || 0) * 60 + (m || 0)
  }
  let start = parseMins(actualBedtime)
  let end = parseMins(actualWakeup)
  if (end <= start) end += 24 * 60
  return Number(((end - start) / 60).toFixed(1))
}

export function upsertHistoryEntry(historyList = [], dateKey, fields, maxItems = 7) {
  const list = Array.isArray(historyList) ? [...historyList] : []
  const dayLabel = getWeekdayShort(dateKey)
  const existingIdx = list.findIndex((item) => item?.dateKey === dateKey)

  if (existingIdx >= 0) {
    list[existingIdx] = { ...list[existingIdx], day: dayLabel, dateKey, ...fields }
  } else {
    // If legacy trailing item has no dateKey, stamp it only if list is non-empty and we are archiving
    list.push({ day: dayLabel, dateKey, ...fields })
  }

  return list.slice(-maxItems)
}

function finalizeTrailingDayInHistory(historyList = [], archiveDateKey, fields, maxItems = 7) {
  const list = Array.isArray(historyList) ? [...historyList] : []
  const dayLabel = getWeekdayShort(archiveDateKey)
  const existingIdx = list.findIndex((item) => item?.dateKey === archiveDateKey)

  if (existingIdx >= 0) {
    list[existingIdx] = { ...list[existingIdx], day: dayLabel, dateKey: archiveDateKey, ...fields }
    return list.slice(-maxItems)
  }

  // Replace untagged trailing seed slot so the 7-day chart accurately reflects yesterday's final value
  if (list.length > 0 && !list[list.length - 1]?.dateKey) {
    list[list.length - 1] = { ...list[list.length - 1], day: dayLabel, dateKey: archiveDateKey, ...fields }
    return list.slice(-maxItems)
  }

  list.push({ day: dayLabel, dateKey: archiveDateKey, ...fields })
  return list.slice(-maxItems)
}

export function rolloverUserWellness(wellness, prevDateKey, newDateKey) {
  if (!wellness || !newDateKey) {
    return { wellness, archivedRecord: null }
  }
  if (wellness.lastDateKey === newDateKey) {
    return { wellness, archivedRecord: null }
  }

  const archiveDateKey = wellness.lastDateKey || prevDateKey
  const habits = Array.isArray(wellness.habits) ? wellness.habits : []
  const completedHabitsCount = habits.filter((h) => !h.paused && h.status === 'completed').length
  const stepsVal = Math.max(0, Number(wellness.stepsToday) || 0)
  const waterVal = Math.max(0, Number(wellness.waterGlasses) || 0)
  const sleepHours = computeSleepDurationHours(
    wellness.sleepSchedule?.actualBedtime,
    wellness.sleepSchedule?.actualWakeup
  )

  let nextStepHistory = Array.isArray(wellness.stepHistory) ? [...wellness.stepHistory] : []
  let nextWaterHistory = Array.isArray(wellness.waterHistory) ? [...wellness.waterHistory] : []
  let nextHabitHistory = Array.isArray(wellness.habitWeeklyHistory)
    ? [...wellness.habitWeeklyHistory]
    : []
  let nextSleepHistory = Array.isArray(wellness.sleepHistory) ? [...wellness.sleepHistory] : []

  let archivedRecord = null

  if (archiveDateKey && archiveDateKey !== newDateKey) {
    nextStepHistory = finalizeTrailingDayInHistory(nextStepHistory, archiveDateKey, { steps: stepsVal })
    nextWaterHistory = finalizeTrailingDayInHistory(nextWaterHistory, archiveDateKey, {
      glasses: waterVal,
    })
    nextHabitHistory = finalizeTrailingDayInHistory(nextHabitHistory, archiveDateKey, {
      completed: completedHabitsCount,
    })

    if (wellness.sleepScheduleFollowed !== null && wellness.sleepScheduleFollowed !== undefined) {
      nextSleepHistory = finalizeTrailingDayInHistory(nextSleepHistory, archiveDateKey, {
        hours: sleepHours,
        followed: wellness.sleepScheduleFollowed === 'Yes, mostly',
      })
    }

    archivedRecord = {
      dateKey: archiveDateKey,
      steps: stepsVal,
      stepsGoal: Math.max(500, Number(wellness.stepsGoal) || 7000),
      waterGlasses: waterVal,
      waterGoal: Math.max(1, Number(wellness.waterGoal) || 8),
      waterGoalDisabled: Boolean(wellness.waterGoalDisabled),
      sleepScheduleFollowed: wellness.sleepScheduleFollowed || null,
      sleepSchedule: wellness.sleepSchedule || null,
      sleepHours,
    }
  }

  // Ensure today's fresh 0-initialized entry sits at the end of daily charts
  nextStepHistory = upsertHistoryEntry(nextStepHistory, newDateKey, { steps: 0 })
  nextWaterHistory = upsertHistoryEntry(nextWaterHistory, newDateKey, { glasses: 0 })
  nextHabitHistory = upsertHistoryEntry(nextHabitHistory, newDateKey, { completed: 0 })

  const resetHabits = habits.map((h) => (h.paused ? h : { ...h, status: 'pending' }))

  return {
    wellness: {
      ...wellness,
      lastDateKey: newDateKey,
      habits: resetHabits,
      stepsToday: 0,
      waterGlasses: 0,
      sleepScheduleFollowed: null,
      stepHistory: nextStepHistory,
      waterHistory: nextWaterHistory,
      habitWeeklyHistory: nextHabitHistory,
      sleepHistory: nextSleepHistory,
    },
    archivedRecord,
  }
}

export function rolloverStateToDate(state, targetDateKey = getLocalDateKey()) {
  if (!state || !targetDateKey) {
    return { changed: false, nextState: state, archivedByUser: {} }
  }

  const prevDateKey = state.currentDateKey || targetDateKey
  const wellnessEntries = Object.entries(state.wellnessByUser || {})
  const anyUserNeedsRollover = wellnessEntries.some(([, w]) => w?.lastDateKey !== targetDateKey)

  if (prevDateKey === targetDateKey && !anyUserNeedsRollover) {
    return { changed: false, nextState: state, archivedByUser: {} }
  }

  const isNewCalendarDay = prevDateKey !== targetDateKey
  const nextWellnessByUser = {}
  const archivedByUser = {}

  wellnessEntries.forEach(([uid, w]) => {
    const { wellness: updatedW, archivedRecord } = rolloverUserWellness(w, prevDateKey, targetDateKey)
    nextWellnessByUser[uid] = updatedW
    if (archivedRecord) {
      archivedByUser[uid] = archivedRecord
    }
  })

  const nextState = {
    ...state,
    currentDateKey: targetDateKey,
    wellnessByUser: nextWellnessByUser,
    ...(isNewCalendarDay
      ? {
          stepsToday: 0,
          waterGlasses: 0,
          sleepScheduleFollowed: null,
          mysteryRevealedToday: false,
          habits: Array.isArray(state.habits)
            ? state.habits.map((h) => (h.paused ? h : { ...h, status: 'pending' }))
            : state.habits,
        }
      : {}),
  }

  return { changed: true, nextState, archivedByUser }
}

export function mergeSupabaseWellnessRecords({
  currentWellness,
  stepRows = [],
  waterRows = [],
  sleepRows = [],
  todayKey = getLocalDateKey(),
}) {
  if (!currentWellness) return currentWellness

  let next = { ...currentWellness, lastDateKey: todayKey }

  if (Array.isArray(stepRows) && stepRows.length > 0) {
    const sorted = [...stepRows].sort((a, b) => String(a.record_date).localeCompare(String(b.record_date)))
    let hist = Array.isArray(next.stepHistory) ? [...next.stepHistory] : []
    sorted.forEach((row) => {
      if (!row?.record_date) return
      hist = upsertHistoryEntry(hist, row.record_date, { steps: Math.max(0, Number(row.steps) || 0) })
    })
    const todayRow = sorted.find((r) => r.record_date === todayKey)
    next.stepHistory = hist
    if (todayRow) {
      next.stepsToday = Math.max(0, Number(todayRow.steps) || 0)
      if (todayRow.goal) next.stepsGoal = Math.max(500, Number(todayRow.goal) || 7000)
    }
  }

  if (Array.isArray(waterRows) && waterRows.length > 0) {
    const sorted = [...waterRows].sort((a, b) => String(a.record_date).localeCompare(String(b.record_date)))
    let hist = Array.isArray(next.waterHistory) ? [...next.waterHistory] : []
    sorted.forEach((row) => {
      if (!row?.record_date) return
      hist = upsertHistoryEntry(hist, row.record_date, {
        glasses: Math.max(0, Number(row.glasses) || 0),
      })
    })
    const todayRow = sorted.find((r) => r.record_date === todayKey)
    next.waterHistory = hist
    if (todayRow) {
      next.waterGlasses = Math.max(0, Number(todayRow.glasses) || 0)
      if (todayRow.goal) next.waterGoal = Math.max(1, Number(todayRow.goal) || 8)
      if (typeof todayRow.goal_disabled === 'boolean') {
        next.waterGoalDisabled = todayRow.goal_disabled
      }
    }
  }

  if (Array.isArray(sleepRows) && sleepRows.length > 0) {
    const sorted = [...sleepRows].sort((a, b) => String(a.record_date).localeCompare(String(b.record_date)))
    let hist = Array.isArray(next.sleepHistory) ? [...next.sleepHistory] : []
    sorted.forEach((row) => {
      if (!row?.record_date) return
      hist = upsertHistoryEntry(hist, row.record_date, {
        hours: Number(row.estimated_hours) || 7.5,
        followed: row.followed_schedule === 'Yes, mostly',
      })
    })
    const todayRow = sorted.find((r) => r.record_date === todayKey)
    next.sleepHistory = hist
    if (todayRow) {
      next.sleepScheduleFollowed = todayRow.followed_schedule || null
      next.sleepSchedule = {
        ...next.sleepSchedule,
        preferredBedtime: todayRow.preferred_bedtime?.slice(0, 5) || next.sleepSchedule.preferredBedtime,
        preferredWakeup: todayRow.preferred_wakeup?.slice(0, 5) || next.sleepSchedule.preferredWakeup,
        actualBedtime: todayRow.actual_bedtime?.slice(0, 5) || next.sleepSchedule.actualBedtime,
        actualWakeup: todayRow.actual_wakeup?.slice(0, 5) || next.sleepSchedule.actualWakeup,
      }
    }
  }

  return next
}
