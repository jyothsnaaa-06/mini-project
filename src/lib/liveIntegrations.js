// Live integrations for News APIs & AI Challenge Suggestions.
// Supports zero-key CORS-friendly news feeds (Spaceflight News, Dev.to, Hacker News) plus optional GNews API key.
import { fetchDailyNews } from './dailyContentService.js'

export const isLiveNewsConfigured = true
export const isLiveAiConfigured = Boolean(import.meta.env.VITE_AI_SUGGESTIONS_ENDPOINT)

export async function fetchLiveNewsArticles({
  category = 'All',
  language = 'en',
  dateKey,
  forceRefresh = false,
  offset = 0,
} = {}) {
  const apiKey = import.meta.env.VITE_NEWS_API_KEY
  if (apiKey) {
    try {
      const query = category === 'All' ? 'science OR environment OR education' : category
      const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=${language === 'te' ? 'te' : 'en'}&max=6&apikey=${encodeURIComponent(apiKey)}`
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 6000)
      const res = await fetch(url, { signal: controller.signal })
      clearTimeout(timer)

      if (res.ok) {
        const data = await res.json()
        const items = (data.articles || []).map((art, idx) => ({
          id: `live-news-${idx}-${Date.now()}`,
          category: category === 'All' ? 'Science and Technology' : category,
          headline: art.title || 'Daily Update',
          summary: art.description || art.content || 'Read the full story from the publisher.',
          whyItMatters: 'Live curated news digest brought cleanly into StreakMates.',
          date: art.publishedAt ? art.publishedAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
          source: art.source?.name || 'Live News',
          readUrl: art.url || '#live',
          isDemo: false,
        }))
        if (items.length > 0) {
          return { ok: true, articles: items, hasLive: true }
        }
      }
    } catch {
      // Fall through to CORS-friendly keyless feeds
    }
  }

  const digest = await fetchDailyNews({ category, language, dateKey, forceRefresh, offset })
  return {
    ok: true,
    articles: digest.articles,
    hasLive: digest.hasLive,
  }
}

export async function fetchAiChallengeSuggestions({
  interests = [],
  difficulty = 'Beginner',
  language = 'en',
} = {}) {
  const endpoint = import.meta.env.VITE_AI_SUGGESTIONS_ENDPOINT
  if (!endpoint) return { ok: false, reason: 'not_configured', suggestions: [] }

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 6000)
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interests, difficulty, language }),
      signal: controller.signal,
    })
    clearTimeout(timer)

    if (!res.ok) return { ok: false, reason: `http_${res.status}`, suggestions: [] }
    const data = await res.json()
    const list = Array.isArray(data?.suggestions) ? data.suggestions : []
    return { ok: true, suggestions: list }
  } catch {
    return { ok: false, reason: 'network_error', suggestions: [] }
  }
}
