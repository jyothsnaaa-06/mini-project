// Batched & strictly-validated English -> Telugu translation helper for Knowledge Hub items.
// Uses localStorage caching so repeated views/reloads are instantaneous.

const TE_CACHE_KEY = 'sm_te_translate_v2'
const OLD_CACHE_KEY = 'sm_te_translate_v1'
const MAX_CACHE_ENTRIES = 500
const BATCH_SEPARATOR = '\n[[[SM_SEP]]]\n'

export function hasTeluguChars(text = '') {
  return /[\u0C00-\u0C7F]/.test(String(text))
}

function readCache() {
  try {
    if (typeof localStorage === 'undefined') return {}
    // Clean up legacy v1 cache if present
    if (localStorage.getItem(OLD_CACHE_KEY)) {
      localStorage.removeItem(OLD_CACHE_KEY)
    }
    const raw = localStorage.getItem(TE_CACHE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}

    // Strict validation: purge any cached value that does not actually contain Telugu characters
    const cleaned = {}
    let purged = false
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v.trim() && hasTeluguChars(v)) {
        cleaned[k] = v
      } else {
        purged = true
      }
    }
    if (purged) {
      localStorage.setItem(TE_CACHE_KEY, JSON.stringify(cleaned))
    }
    return cleaned
  } catch {
    return {}
  }
}

function writeCache(cache) {
  try {
    if (typeof localStorage === 'undefined') return
    const entries = Object.entries(cache).filter(
      ([, v]) => typeof v === 'string' && v.trim() && hasTeluguChars(v)
    )
    const trimmed = Object.fromEntries(entries.slice(-MAX_CACHE_ENTRIES))
    localStorage.setItem(TE_CACHE_KEY, JSON.stringify(trimmed))
  } catch {
    // Ignore quota errors
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchGoogleTranslate(queryText, timeoutMs = 6000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=te&dt=t&q=${encodeURIComponent(queryText)}`
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return null
    const data = await res.json()
    if (!Array.isArray(data?.[0])) return null
    const joined = data[0].map((seg) => (Array.isArray(seg) ? seg[0] : '')).join('')
    return joined ? joined.trim() : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function translateTextToTelugu(text = '') {
  const clean = String(text || '').trim()
  if (!clean || hasTeluguChars(clean)) return clean

  const cache = readCache()
  if (cache[clean] && hasTeluguChars(cache[clean])) return cache[clean]

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const translated = await fetchGoogleTranslate(clean)
    if (translated && hasTeluguChars(translated)) {
      cache[clean] = translated
      writeCache(cache)
      return translated
    }
    if (attempt === 0) await sleep(200)
  }
  return clean
}

export async function translateBatchTextsToTelugu(texts = []) {
  const cache = readCache()
  const resultMap = new Map()
  const uncached = []

  for (const raw of texts) {
    const clean = String(raw || '').trim()
    if (!clean) continue
    if (hasTeluguChars(clean)) {
      resultMap.set(clean, clean)
      continue
    }
    if (cache[clean] && hasTeluguChars(cache[clean])) {
      resultMap.set(clean, cache[clean])
      continue
    }
    if (!uncached.includes(clean)) {
      uncached.push(clean)
    }
  }

  if (uncached.length === 0) return resultMap

  // Chunk into batches of up to 6 strings or ~1200 chars to avoid URL limits & rate limits
  const chunks = []
  let current = []
  let currentLen = 0
  for (const str of uncached) {
    if (current.length >= 6 || currentLen + str.length > 1200) {
      if (current.length > 0) chunks.push(current)
      current = [str]
      currentLen = str.length
    } else {
      current.push(str)
      currentLen += str.length + BATCH_SEPARATOR.length
    }
  }
  if (current.length > 0) chunks.push(current)

  for (let i = 0; i < chunks.length; i += 1) {
    const chunk = chunks[i]
    if (i > 0) await sleep(150)

    const combined = chunk.join(BATCH_SEPARATOR)
    const translatedCombined = await fetchGoogleTranslate(combined, 7000)

    if (translatedCombined) {
      const parts = translatedCombined.split(/\s*\[\[\[SM_SEP\]\]\]\s*/g)
      if (parts.length === chunk.length) {
        let allValid = true
        for (let j = 0; j < chunk.length; j += 1) {
          const orig = chunk[j]
          const te = (parts[j] || '').trim()
          if (te && hasTeluguChars(te)) {
            cache[orig] = te
            resultMap.set(orig, te)
          } else {
            allValid = false
          }
        }
        if (allValid) {
          writeCache(cache)
          continue
        }
      }
    }

    // Fallback: sequential per-item translation with short delay for any remaining strings in chunk
    for (const orig of chunk) {
      if (resultMap.has(orig)) continue
      await sleep(140)
      const te = await translateTextToTelugu(orig)
      if (te && hasTeluguChars(te)) {
        cache[orig] = te
        resultMap.set(orig, te)
      }
    }
    writeCache(cache)
  }

  return resultMap
}

export async function translateListToTelugu(items = [], fields = [], maxItems = 15) {
  if (!Array.isArray(items) || items.length === 0) return items

  const targetSlice = items.slice(0, maxItems)
  const textsToTranslate = []

  for (const item of targetSlice) {
    if (!item || item.te) continue
    for (const field of fields) {
      const val = item[field]
      if (typeof val === 'string' && val.trim() && !hasTeluguChars(val)) {
        textsToTranslate.push(val.trim())
      }
    }
  }

  if (textsToTranslate.length === 0) return items

  const translatedMap = await translateBatchTextsToTelugu(textsToTranslate)

  const translatedHead = targetSlice.map((item) => {
    if (!item || item.te) return item
    const updates = {}
    let changed = false
    for (const field of fields) {
      const val = typeof item[field] === 'string' ? item[field].trim() : ''
      if (val && translatedMap.has(val)) {
        const teVal = translatedMap.get(val)
        if (teVal && hasTeluguChars(teVal)) {
          updates[field] = teVal
          changed = true
        }
      }
    }
    return changed ? { ...item, ...updates, teTranslated: true } : item
  })

  return [...translatedHead, ...items.slice(maxItems)]
}
