export const THEME_STORAGE_KEY = 'streakmates_theme'

export const APP_THEMES = [
  {
    id: 'lavender',
    name: 'Lavender Glow',
    emoji: '💜',
    description: 'Pastel purple, blush pink, and cozy warm cream.',
    swatches: ['#FAF7F2', '#8B5CF6', '#F472B6'],
    isDark: false,
  },
  {
    id: 'midnight',
    name: 'Midnight Dark',
    emoji: '🌙',
    description: 'Sleek deep slate dark mode with soft glowing accents.',
    swatches: ['#0B1120', '#818CF8', '#38BDF8'],
    isDark: true,
  },
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    emoji: '🌊',
    description: 'Calm seafoam teal, crisp mist, and airy sky blue.',
    swatches: ['#F0F9FF', '#0D9488', '#0284C7'],
    isDark: false,
  },
  {
    id: 'sunset',
    name: 'Sunset Peach',
    emoji: '🌅',
    description: 'Warm coral rose, sunlit cream, and golden amber.',
    swatches: ['#FFF7ED', '#F97316', '#F59E0B'],
    isDark: false,
  },
]

const VALID_THEME_IDS = new Set(APP_THEMES.map((t) => t.id))

export function normalizeThemeId(raw) {
  const val = String(raw || '').trim().toLowerCase()
  return VALID_THEME_IDS.has(val) ? val : 'lavender'
}

export function getThemeMeta(themeId) {
  const id = normalizeThemeId(themeId)
  return APP_THEMES.find((t) => t.id === id) || APP_THEMES[0]
}

export function loadSavedTheme() {
  try {
    if (typeof localStorage === 'undefined') return 'lavender'
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    return normalizeThemeId(raw)
  } catch {
    return 'lavender'
  }
}

export function saveThemePreference(themeId) {
  const normalized = normalizeThemeId(themeId)
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, normalized)
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
  return normalized
}

export function applyDocumentTheme(themeId) {
  const normalized = normalizeThemeId(themeId)
  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement
    root.setAttribute('data-theme', normalized)
    root.classList.toggle('dark', normalized === 'midnight')
    root.style.colorScheme = normalized === 'midnight' ? 'dark' : 'light'
  }
  return normalized
}
