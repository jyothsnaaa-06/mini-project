// Daily updating content service: CORS-friendly live APIs + 60+ item deterministic YYYY-MM-DD local pools.
import {
  DEMO_NEWS_ARTICLES,
  DAILY_FACTS_BANK,
  DAILY_RIDDLES_BANK,
  TODAY_IN_HISTORY_EVENTS,
  DAILY_HISTORY_POOL,
  buildQuizQuestions,
  rotatePoolByDate,
  hashDateKey,
} from '../data/knowledgeHubData.js'
import { localizeItem } from '../data/i18n.js'
import { getLocalDateKey } from './dailyResetHelpers.js'
import { translateListToTelugu } from './translateService.js'

const CACHE_PREFIX = 'sm_daily_cache_v2'

const NAMED_HTML_ENTITIES = {
  quot: '"',
  apos: "'",
  amp: '&',
  lt: '<',
  gt: '>',
  nbsp: ' ',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  eacute: 'é',
  egrave: 'è',
  aacute: 'á',
  agrave: 'à',
  ouml: 'ö',
  uuml: 'ü',
  ntilde: 'ñ',
  deg: '°',
  copy: '©',
  reg: '®',
  trade: '™',
}

export function decodeHtmlEntities(input = '') {
  if (typeof input !== 'string' || !input) return ''
  return input
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec)
      return Number.isFinite(code) ? String.fromCodePoint(code) : _
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16)
      return Number.isFinite(code) ? String.fromCodePoint(code) : _
    })
    .replace(/&([a-z]+);/gi, (full, name) => {
      const key = name.toLowerCase()
      return NAMED_HTML_ENTITIES[key] !== undefined ? NAMED_HTML_ENTITIES[key] : full
    })
}

export function formatReadableDateKey(dateKey = getLocalDateKey(), lang = 'en') {
  const parts = String(dateKey).split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateKey
  const dt = new Date(parts[0], parts[1] - 1, parts[2])
  return dt.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatMonthDayFromDateKey(dateKey = getLocalDateKey(), lang = 'en') {
  const parts = String(dateKey).split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { mm: '01', dd: '01', label: 'Today' }
  }
  const dt = new Date(parts[0], parts[1] - 1, parts[2])
  return {
    mm: String(parts[1]).padStart(2, '0'),
    dd: String(parts[2]).padStart(2, '0'),
    label: dt.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-US', {
      month: 'long',
      day: 'numeric',
    }),
  }
}

async function fetchJsonWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

function readDayCache(slotKey, dateKey) {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(`${CACHE_PREFIX}:${slotKey}`)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.dateKey !== dateKey) return null
    return parsed.payload ?? null
  } catch {
    return null
  }
}

function writeDayCache(slotKey, dateKey, payload) {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(`${CACHE_PREFIX}:${slotKey}`, JSON.stringify({ dateKey, payload }))
  } catch {
    // Ignore storage quota errors
  }
}

// --- Pure Mappers ---

export function mapSpaceflightArticles(results = [], dateKey = getLocalDateKey()) {
  if (!Array.isArray(results)) return []
  return results
    .filter((item) => item?.title)
    .map((item) => ({
      id: `sf-${item.id || hashDateKey(item.title)}`,
      category: 'Science and Technology',
      headline: decodeHtmlEntities(item.title),
      summary:
        decodeHtmlEntities(item.summary || '').trim() ||
        'Latest space & science exploration update from Spaceflight News.',
      whyItMatters: 'Space science expands Earth observation, weather safety, and human curiosity.',
      date: item.published_at ? item.published_at.slice(0, 10) : dateKey,
      source: item.news_site || 'Spaceflight News',
      readUrl: item.url || '#live',
      isDemo: false,
    }))
}

export function mapDevToArticles(list = [], dateKey = getLocalDateKey()) {
  if (!Array.isArray(list)) return []
  return list
    .filter((item) => item?.title)
    .map((item) => {
      const tags = Array.isArray(item.tag_list)
        ? item.tag_list.map((t) => String(t).toLowerCase())
        : []
      let category = 'Science and Technology'
      if (tags.some((t) => ['ai', 'machinelearning', 'llm', 'genai'].includes(t))) {
        category = 'Artificial Intelligence'
      } else if (tags.some((t) => ['beginners', 'tutorial', 'learning', 'career'].includes(t))) {
        category = 'Education'
      }
      return {
        id: `devto-${item.id || hashDateKey(item.title)}`,
        category,
        headline: decodeHtmlEntities(item.title),
        summary:
          decodeHtmlEntities(item.description || '').trim() ||
          'Community engineering and technology story curated from Dev.to.',
        whyItMatters: 'Practical open knowledge helps families and learners stay curious about tech.',
        date: item.published_at ? item.published_at.slice(0, 10) : dateKey,
        source: `Dev.to • ${item.user?.name || 'Community'}`,
        readUrl: item.url || '#live',
        isDemo: false,
      }
    })
}

export function mapHackerNewsStories(items = [], dateKey = getLocalDateKey()) {
  if (!Array.isArray(items)) return []
  return items
    .filter((item) => item?.title && item.type === 'story')
    .map((item) => {
      const lower = item.title.toLowerCase()
      let category = 'Science and Technology'
      if (lower.includes('ai ') || lower.includes('llm') || lower.includes('model')) {
        category = 'Artificial Intelligence'
      } else if (lower.includes('climate') || lower.includes('solar') || lower.includes('ocean')) {
        category = 'Environment'
      } else if (lower.includes('economy') || lower.includes('market')) {
        category = 'Economy'
      }
      return {
        id: `hn-${item.id}`,
        category,
        headline: decodeHtmlEntities(item.title),
        summary: `Trending technology & science discussion on Hacker News (${item.score || 0} points).`,
        whyItMatters: 'Highlights thoughtful engineering, science, and open-source conversations.',
        date: item.time ? new Date(item.time * 1000).toISOString().slice(0, 10) : dateKey,
        source: 'Hacker News',
        readUrl: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
        isDemo: false,
      }
    })
}

export function mapWikipediaOnThisDay(events = [], dateKey = getLocalDateKey(), monthDayLabel = '') {
  if (!Array.isArray(events)) return []
  const displayDate = monthDayLabel || formatMonthDayFromDateKey(dateKey, 'en').label
  return events
    .filter((ev) => ev?.text)
    .slice(0, 12)
    .map((ev, idx) => {
      const firstPage = Array.isArray(ev.pages) ? ev.pages[0] : null
      const pageTitle = firstPage?.titles?.normalized || firstPage?.title || ''
      const extract = firstPage?.extract || ''
      return {
        id: `wiki-${dateKey}-${ev.year || idx}-${idx}`,
        date: displayDate,
        region: ev.year ? `Year ${ev.year}` : 'World History',
        title: pageTitle ? `${ev.year}: ${pageTitle}` : `${ev.year || 'History'}: ${ev.text.slice(0, 72)}`,
        explanation: decodeHtmlEntities(ev.text),
        whyImportant:
          decodeHtmlEntities(extract).slice(0, 180) ||
          'Historical milestones help us see how curiosity and courage shaped today.',
        source: 'Wikipedia On This Day',
        readUrl: firstPage?.content_urls?.desktop?.page || '',
        isLive: true,
      }
    })
}

export function mapUselessFact(data, dateKey = getLocalDateKey()) {
  if (!data?.text) return null
  return {
    id: `uf-${data.id || hashDateKey(data.text)}`,
    category: 'General',
    title: `Daily Discovery (${dateKey})`,
    explanation: decodeHtmlEntities(data.text),
    source: data.source || 'Useless Facts API',
    readUrl: data.permalink || data.source_url || '',
    isLive: true,
  }
}

export function mapRiddleApi(data, dateKey = getLocalDateKey()) {
  if (!data?.riddle || !data?.answer) return null
  return {
    id: `rid-live-${hashDateKey(data.riddle)}-${dateKey}`,
    category: 'Live Riddle',
    riddle: decodeHtmlEntities(data.riddle),
    hint: 'Take a relaxed guess before tapping Reveal Answer!',
    answer: decodeHtmlEntities(data.answer),
    isLive: true,
  }
}

export function mapOpenTdbQuestions(results = [], dateKey = getLocalDateKey()) {
  if (!Array.isArray(results)) return []
  const diffMap = { easy: 'Beginner', medium: 'Intermediate', hard: 'Advanced' }
  return results
    .filter((q) => q?.question && q?.correct_answer && Array.isArray(q?.incorrect_answers))
    .map((q, idx) => {
      const correctText = decodeHtmlEntities(q.correct_answer)
      const incorrect = q.incorrect_answers.map((a) => decodeHtmlEntities(a))
      const allOptions = [correctText, ...incorrect]
      // Deterministic option rotation per question + dateKey so answer isn't always index 0
      const shift = hashDateKey(`${dateKey}:${q.question}:${idx}`) % allOptions.length
      const options = [...allOptions.slice(shift), ...allOptions.slice(0, shift)]
      const correctIndex = options.indexOf(correctText)
      const cleanCat = decodeHtmlEntities(q.category || 'General Knowledge')
      return {
        id: `otdb-${hashDateKey(q.question)}-${idx}`,
        category: cleanCat,
        difficulty: diffMap[q.difficulty] || 'Beginner',
        question: decodeHtmlEntities(q.question),
        options,
        correctIndex,
        explanation: `Correct answer: ${correctText} (${cleanCat}).`,
        isLive: true,
      }
    })
}

// --- Deterministic Date-Rotated Local Getters ---

export function getLocalNewsForDate({
  dateKey = getLocalDateKey(),
  category = 'All',
  offset = 0,
  language = 'en',
} = {}) {
  const readableDate = formatReadableDateKey(dateKey, language)
  const rotated = rotatePoolByDate(DEMO_NEWS_ARTICLES, dateKey, offset)
  const filtered = rotated.filter((a) => category === 'All' || a.category === category)
  const pool = filtered.length > 0 ? filtered : rotated
  return pool.map((a) => {
    const loc = localizeItem(a, language)
    return {
      ...loc,
      date: readableDate,
    }
  })
}

export function getLocalFactsForDate({
  dateKey = getLocalDateKey(),
  category = 'All',
  offset = 0,
  language = 'en',
} = {}) {
  const filtered = DAILY_FACTS_BANK.filter((f) => category === 'All' || f.category === category)
  const rotated = rotatePoolByDate(filtered.length ? filtered : DAILY_FACTS_BANK, dateKey, offset)
  return rotated.map((f) => localizeItem(f, language))
}

export function getLocalRiddlesForDate({
  dateKey = getLocalDateKey(),
  offset = 0,
  language = 'en',
} = {}) {
  return rotatePoolByDate(DAILY_RIDDLES_BANK, dateKey, offset).map((item) =>
    localizeItem(item, language)
  )
}

export function getLocalHistoryForDate({
  dateKey = getLocalDateKey(),
  offset = 0,
  language = 'en',
} = {}) {
  const { label } = formatMonthDayFromDateKey(dateKey, language)
  const combined = [...DAILY_HISTORY_POOL, ...TODAY_IN_HISTORY_EVENTS]
  const rotated = rotatePoolByDate(combined, dateKey, offset)
  return rotated.map((ev) => {
    const loc = localizeItem(ev, language)
    return {
      ...loc,
      date: loc.date && loc.date !== 'December 11' && loc.date !== 'December 10' ? loc.date : label,
    }
  })
}

// --- Live CORS Fetchers with Automatic Daily Rotation & Fallback ---

export async function fetchDailyNews({
  category = 'All',
  language = 'en',
  dateKey = getLocalDateKey(),
  forceRefresh = false,
  offset = 0,
} = {}) {
  let liveArticles = forceRefresh ? null : readDayCache('news', dateKey)

  if (!Array.isArray(liveArticles) || liveArticles.length === 0) {
    const [sfRes, devRes, hnIds] = await Promise.all([
      fetchJsonWithTimeout('https://api.spaceflightnewsapi.net/v4/articles/?limit=6', 5000),
      fetchJsonWithTimeout('https://dev.to/api/articles?per_page=8&top=1', 5000),
      fetchJsonWithTimeout('https://hacker-news.firebaseio.com/v0/topstories.json', 4500),
    ])

    let hnItems = []
    if (Array.isArray(hnIds) && hnIds.length > 0) {
      const topIds = hnIds.slice(0, 6)
      const fetched = await Promise.all(
        topIds.map((id) =>
          fetchJsonWithTimeout(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, 4000)
        )
      )
      hnItems = fetched.filter(Boolean)
    }

    const combined = [
      ...mapSpaceflightArticles(sfRes?.results || [], dateKey),
      ...mapDevToArticles(devRes || [], dateKey),
      ...mapHackerNewsStories(hnItems, dateKey),
    ]

    if (combined.length > 0) {
      liveArticles = combined
      writeDayCache('news', dateKey, combined)
    } else {
      liveArticles = []
    }
  }

  const localArticles = getLocalNewsForDate({ dateKey, category, offset, language })
  const rotatedLive = rotatePoolByDate(liveArticles, dateKey, offset)
  const matchingLive =
    category === 'All' ? rotatedLive : rotatedLive.filter((a) => a.category === category)

  // When Telugu is active, keep localized curated stories first while still exposing live headlines
  const merged =
    language === 'te'
      ? [...localArticles, ...matchingLive]
      : [...matchingLive, ...localArticles.filter((l) => !matchingLive.some((m) => m.id === l.id))]

  const sliced = merged.slice(0, 8)
  const finalArticles =
    language === 'te'
      ? await translateListToTelugu(sliced, ['headline', 'summary', 'whyItMatters'], 12)
      : sliced

  return {
    articles: finalArticles,
    hasLive: matchingLive.length > 0,
    dateKey,
  }
}

export async function fetchDailyFacts({
  dateKey = getLocalDateKey(),
  category = 'All',
  offset = 0,
  forceRefresh = false,
  language = 'en',
} = {}) {
  let liveFact = !forceRefresh ? readDayCache('fact', dateKey) : null

  if (!liveFact && category === 'All') {
    const endpoint = forceRefresh
      ? 'https://uselessfacts.jsph.pl/api/v2/facts/random?language=en'
      : 'https://uselessfacts.jsph.pl/api/v2/facts/today?language=en'
    const raw = await fetchJsonWithTimeout(endpoint, 4500)
    const mapped = mapUselessFact(raw, dateKey)
    if (mapped) {
      liveFact = mapped
      if (!forceRefresh) writeDayCache('fact', dateKey, mapped)
    }
  }

  const localFacts = getLocalFactsForDate({ dateKey, category, offset, language })
  const rawFacts =
    liveFact && category === 'All' ? [liveFact, ...localFacts] : localFacts
  const facts =
    language === 'te'
      ? await translateListToTelugu(rawFacts, ['title', 'explanation'], 15)
      : rawFacts

  return {
    featured: facts[0] || localFacts[0],
    facts,
    hasLive: Boolean(liveFact && category === 'All'),
    dateKey,
  }
}

export async function fetchDailyRiddle({
  dateKey = getLocalDateKey(),
  offset = 0,
  forceRefresh = false,
  language = 'en',
} = {}) {
  const localRiddles = getLocalRiddlesForDate({ dateKey, offset, language })
  let liveRiddle = !forceRefresh ? readDayCache('riddle', dateKey) : null

  if (!liveRiddle && (offset === 0 || forceRefresh)) {
    const raw = await fetchJsonWithTimeout('https://riddles-api.vercel.app/random', 4500)
    const mapped = mapRiddleApi(raw, dateKey)
    if (mapped) {
      liveRiddle = mapped
      if (!forceRefresh) writeDayCache('riddle', dateKey, mapped)
    }
  }

  // On offset === 0 or explicit forceRefresh, show live riddle if fetched; otherwise rotate through 62+ local pool
  const useLive = Boolean(liveRiddle && (forceRefresh || offset === 0))
  const rawPool = useLive ? [liveRiddle, ...localRiddles] : localRiddles
  const pool =
    language === 'te'
      ? await translateListToTelugu(rawPool, ['riddle', 'answer', 'hint', 'category'], 12)
      : rawPool
  return {
    riddle: pool[0],
    pool,
    hasLive: useLive,
    dateKey,
  }
}

export async function fetchDailyHistory({
  dateKey = getLocalDateKey(),
  offset = 0,
  forceRefresh = false,
  language = 'en',
} = {}) {
  const { mm, dd, label } = formatMonthDayFromDateKey(dateKey, language)
  let liveEvents = !forceRefresh ? readDayCache('history', dateKey) : null

  if (!Array.isArray(liveEvents) || liveEvents.length === 0) {
    const raw = await fetchJsonWithTimeout(
      `https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`,
      5000
    )
    const mapped = mapWikipediaOnThisDay(raw?.events || [], dateKey, label)
    if (mapped.length > 0) {
      liveEvents = mapped
      writeDayCache('history', dateKey, mapped)
    } else {
      liveEvents = []
    }
  }

  const localEvents = getLocalHistoryForDate({ dateKey, offset, language })
  const rotatedLive = rotatePoolByDate(liveEvents, dateKey, offset)
  const events =
    language === 'te' ? [...localEvents, ...rotatedLive] : [...rotatedLive, ...localEvents]

  const slicedEvents = events.slice(0, 8)
  const finalEvents =
    language === 'te'
      ? await translateListToTelugu(slicedEvents, ['title', 'explanation', 'whyImportant'], 12)
      : slicedEvents

  return {
    events: finalEvents,
    hasLive: rotatedLive.length > 0,
    dateLabel: label,
    dateKey,
  }
}

const OPENTDB_CATEGORY_IDS = {
  'General Knowledge': 9,
  Science: 17,
  Technology: 18,
  Geography: 22,
  History: 23,
}

const OPENTDB_DIFFICULTY_MAP = {
  Beginner: 'easy',
  Intermediate: 'medium',
  Advanced: 'hard',
}

export async function fetchDailyQuizQuestions({
  category = 'Mixed Quiz',
  difficulty = 'Beginner',
  count = 5,
  dateKey = getLocalDateKey(),
  offset = 0,
  forceRefresh = false,
  language = 'en',
} = {}) {
  const safeCount = Math.min(10, Math.max(5, Number(count) || 5))
  const cacheSlot = `quiz:${category}:${difficulty}:${safeCount}`
  let liveQuestions = !forceRefresh ? readDayCache(cacheSlot, dateKey) : null

  if ((!Array.isArray(liveQuestions) || liveQuestions.length === 0) && language === 'en') {
    const params = new URLSearchParams({ amount: String(safeCount), type: 'multiple' })
    if (OPENTDB_CATEGORY_IDS[category]) {
      params.set('category', String(OPENTDB_CATEGORY_IDS[category]))
    }
    if (OPENTDB_DIFFICULTY_MAP[difficulty]) {
      params.set('difficulty', OPENTDB_DIFFICULTY_MAP[difficulty])
    }
    const raw = await fetchJsonWithTimeout(`https://opentdb.com/api.php?${params.toString()}`, 5000)
    if (raw?.response_code === 0 && Array.isArray(raw.results) && raw.results.length > 0) {
      liveQuestions = mapOpenTdbQuestions(raw.results, dateKey)
      if (!forceRefresh) writeDayCache(cacheSlot, dateKey, liveQuestions)
    }
  }

  if (Array.isArray(liveQuestions) && liveQuestions.length >= safeCount && language === 'en') {
    return {
      questions: liveQuestions.slice(0, safeCount),
      hasLive: true,
      dateKey,
    }
  }

  const localQuestions = buildQuizQuestions({
    category,
    difficulty,
    count: safeCount,
    lang: language,
    dateKey,
    offset,
  })

  return {
    questions: localQuestions,
    hasLive: false,
    dateKey,
  }
}
