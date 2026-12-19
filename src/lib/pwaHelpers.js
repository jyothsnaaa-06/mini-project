export function isIosDevice(userAgent = '', platform = '', maxTouchPoints = 0) {
  const ua = String(userAgent || '')
  const plat = String(platform || '')
  if (/iPad|iPhone|iPod/i.test(ua)) return true
  if (plat === 'MacIntel' && Number(maxTouchPoints) > 1) return true
  return false
}

export function isIosSafariBrowser(userAgent = '', platform = '', maxTouchPoints = 0) {
  if (!isIosDevice(userAgent, platform, maxTouchPoints)) return false
  const ua = String(userAgent || '')
  // Exclude Chrome/Firefox/Edge on iOS when detecting Safari specifically, or treat all iOS browsers as using Share -> Add to Home Screen
  const isCriOS = /CriOS/i.test(ua)
  const isFxiOS = /FxiOS/i.test(ua)
  const isEdgiOS = /EdgiOS/i.test(ua)
  const isSafari = /Safari/i.test(ua) && !isCriOS && !isFxiOS && !isEdgiOS
  return isSafari || isIosDevice(userAgent, platform, maxTouchPoints)
}

export function isRunningStandalone(win = typeof window !== 'undefined' ? window : null) {
  if (!win) return false
  try {
    if (win.navigator?.standalone === true) return true
    if (typeof win.matchMedia === 'function') {
      return win.matchMedia('(display-mode: standalone)').matches
    }
  } catch {
    return false
  }
  return false
}

export function getInstallMode({ hasDeferredPrompt = false, isStandalone = false, isIos = false } = {}) {
  if (isStandalone) return 'installed'
  if (hasDeferredPrompt) return 'prompt'
  if (isIos) return 'ios-guide'
  return 'manual-guide'
}
