import { useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext'

const TE_CACHE_KEY = 'te_cache_v2'
const MAX_CACHE_ENTRIES = 1000
const CHUNK_SIZE = 16
const CHUNK_SEP = '\n|||\n'
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'SVG', 'TEXTAREA', 'INPUT'])

function hasTeluguChars(text = '') {
  return /[\u0C00-\u0C7F]/.test(String(text))
}

function hasTranslatableEnglish(text = '') {
  const trimmed = String(text || '').trim()
  if (!trimmed || trimmed.length < 2) return false
  if (hasTeluguChars(trimmed)) return false
  // Skip pure numbers, symbols, URLs, room codes like #FAM123, or 2-letter language badges like EN
  if (/^(EN|TE|SM|https?:\/\/\S+|#[A-Z0-9_-]+)$/i.test(trimmed)) return false
  return /[A-Za-z]{2,}/.test(trimmed)
}

function readTeCache() {
  try {
    if (typeof localStorage === 'undefined') return {}
    const raw = localStorage.getItem(TE_CACHE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const valid = {}
    let dirty = false
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v.trim() && hasTeluguChars(v)) {
        valid[k] = v
      } else {
        dirty = true
      }
    }
    if (dirty) {
      localStorage.setItem(TE_CACHE_KEY, JSON.stringify(valid))
    }
    return valid
  } catch {
    return {}
  }
}

function writeTeCache(cache) {
  try {
    if (typeof localStorage === 'undefined') return
    const entries = Object.entries(cache).filter(
      ([, v]) => typeof v === 'string' && v.trim() && hasTeluguChars(v)
    )
    const trimmed = Object.fromEntries(entries.slice(-MAX_CACHE_ENTRIES))
    localStorage.setItem(TE_CACHE_KEY, JSON.stringify(trimmed))
  } catch {
    // Ignore storage quota errors
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchTranslate(text, timeoutMs = 6500) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=te&dt=t&q=${encodeURIComponent(text)}`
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

function isNodeSkipped(node) {
  let parent = node.parentElement
  while (parent) {
    if (SKIP_TAGS.has(parent.tagName)) return true
    if (parent.hasAttribute('data-no-translate')) return true
    parent = parent.parentElement
  }
  return false
}

export function AutoTeluguTranslator() {
  const { language } = useApp()
  const trackedNodesRef = useRef(new Set())
  const originalMapRef = useRef(new WeakMap())
  const isApplyingRef = useRef(false)
  const scanTimerRef = useRef(null)
  const languageRef = useRef(language)
  languageRef.current = language

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.lang = language === 'te' ? 'te' : 'en'
  }, [language])

  useEffect(() => {
    if (typeof document === 'undefined') return undefined

    const restoreEnglish = () => {
      isApplyingRef.current = true
      try {
        trackedNodesRef.current.forEach((node) => {
          if (!node?.isConnected) {
            trackedNodesRef.current.delete(node)
            return
          }
          const rec = originalMapRef.current.get(node)
          if (rec && node.nodeValue !== rec.original) {
            node.nodeValue = rec.original
          }
        })
      } finally {
        isApplyingRef.current = false
      }
    }

    if (language !== 'te') {
      restoreEnglish()
      return undefined
    }

    let cancelled = false

    const applyTranslationToNode = (node, originalRaw, trimmedOrig, translatedTrimmed) => {
      if (!node?.isConnected || !translatedTrimmed || !hasTeluguChars(translatedTrimmed)) return
      const leading = originalRaw.match(/^\s*/)?.[0] || ''
      const trailing = originalRaw.match(/\s*$/)?.[0] || ''
      const nextVal = `${leading}${translatedTrimmed}${trailing}`
      if (node.nodeValue === nextVal) return

      isApplyingRef.current = true
      try {
        originalMapRef.current.set(node, { original: originalRaw, translated: nextVal })
        trackedNodesRef.current.add(node)
        node.nodeValue = nextVal
      } finally {
        isApplyingRef.current = false
      }
    }

    const scanAndTranslate = async () => {
      if (cancelled || languageRef.current !== 'te' || !document.body) return

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !hasTranslatableEnglish(node.nodeValue)) {
            return NodeFilter.FILTER_REJECT
          }
          if (isNodeSkipped(node)) {
            return NodeFilter.FILTER_REJECT
          }
          return NodeFilter.FILTER_ACCEPT
        },
      })

      const pendingNodes = []
      const uniqueStrings = []
      const cache = readTeCache()

      let currentNode = walker.nextNode()
      while (currentNode) {
        const raw = currentNode.nodeValue || ''
        const trimmed = raw.trim()
        const tracked = originalMapRef.current.get(currentNode)

        if (tracked && raw === tracked.translated) {
          currentNode = walker.nextNode()
          continue
        }

        if (cache[trimmed] && hasTeluguChars(cache[trimmed])) {
          applyTranslationToNode(currentNode, raw, trimmed, cache[trimmed])
        } else {
          pendingNodes.push({ node: currentNode, raw, trimmed })
          if (!uniqueStrings.includes(trimmed)) {
            uniqueStrings.push(trimmed)
          }
        }
        currentNode = walker.nextNode()
      }

      if (uniqueStrings.length === 0 || cancelled) return

      // Batch uncached strings into chunks of 15-20 separated by \n|||\n
      const chunks = []
      let buf = []
      let bufLen = 0
      for (const str of uniqueStrings) {
        if (buf.length >= CHUNK_SIZE || bufLen + str.length > 1600) {
          if (buf.length > 0) chunks.push(buf)
          buf = [str]
          bufLen = str.length
        } else {
          buf.push(str)
          bufLen += str.length + CHUNK_SEP.length
        }
      }
      if (buf.length > 0) chunks.push(buf)

      for (let i = 0; i < chunks.length; i += 1) {
        if (cancelled || languageRef.current !== 'te') return
        const chunk = chunks[i]
        if (i > 0) await sleep(140)

        const joined = chunk.join(CHUNK_SEP)
        const translatedBatch = await fetchTranslate(joined)

        if (translatedBatch) {
          const parts = translatedBatch.split(/\s*\|\|\|\s*/g)
          if (parts.length === chunk.length) {
            for (let j = 0; j < chunk.length; j += 1) {
              const orig = chunk[j]
              const te = (parts[j] || '').trim()
              if (te && hasTeluguChars(te)) {
                cache[orig] = te
              }
            }
            writeTeCache(cache)
          }
        }

        // Sequential fallback for any item in this chunk still missing from cache
        for (const orig of chunk) {
          if (cancelled || languageRef.current !== 'te') return
          if (cache[orig] && hasTeluguChars(cache[orig])) continue
          await sleep(110)
          const single = await fetchTranslate(orig)
          if (single && hasTeluguChars(single)) {
            cache[orig] = single
            writeTeCache(cache)
          }
        }

        // Apply newly cached translations to matching DOM nodes immediately
        if (!cancelled && languageRef.current === 'te') {
          pendingNodes.forEach(({ node, raw, trimmed }) => {
            if (cache[trimmed] && hasTeluguChars(cache[trimmed])) {
              applyTranslationToNode(node, raw, trimmed, cache[trimmed])
            }
          })
        }
      }
    }

    const scheduleScan = () => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current)
      scanTimerRef.current = setTimeout(() => {
        scanAndTranslate()
      }, 120)
    }

    // Initial scan
    scheduleScan()

    const observer = new MutationObserver(() => {
      if (isApplyingRef.current || languageRef.current !== 'te') return
      scheduleScan()
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    return () => {
      cancelled = true
      observer.disconnect()
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current)
    }
  }, [language])

  return null
}
