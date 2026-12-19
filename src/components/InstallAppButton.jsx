import React, { useState } from 'react'
import { Download, Smartphone, Share, PlusSquare, CheckCircle2, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { getInstallMode } from '../lib/pwaHelpers'

export function InstallAppButton({ variant = 'header' }) {
  const {
    installPromptEvent,
    isAppInstalled,
    isIosInstallEligible,
    triggerAppInstall,
  } = useApp()
  const [guideOpen, setGuideOpen] = useState(false)

  const mode = getInstallMode({
    hasDeferredPrompt: Boolean(installPromptEvent),
    isStandalone: isAppInstalled,
    isIos: isIosInstallEligible,
  })

  const handleInstallClick = async () => {
    if (mode === 'prompt') {
      const res = await triggerAppInstall()
      if (!res.ok && res.outcome === 'unavailable') {
        setGuideOpen(true)
      }
      return
    }
    setGuideOpen((v) => !v)
  }

  if (variant === 'card') {
    return (
      <div className="cozy-card p-6 border-2 border-indigo-200/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-purple-950">Install StreakMates App</h2>
              <p className="text-xs font-medium text-purple-900/75 mt-0.5">
                Add StreakMates to your phone home screen &amp; app drawer for instant full-screen launch.
              </p>
            </div>
          </div>

          {mode === 'installed' ? (
            <span className="sticker-badge inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EEFDF5] text-emerald-800 border-2 border-emerald-200 text-xs font-extrabold shrink-0 self-start sm:self-center">
              <CheckCircle2 className="w-4 h-4" /> Installed on Device
            </span>
          ) : (
            <button
              type="button"
              onClick={handleInstallClick}
              className="cozy-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 text-white text-xs sm:text-sm font-extrabold shadow-md cursor-pointer shrink-0 self-start sm:self-center"
            >
              <Download className="w-4 h-4" />
              Install App
            </button>
          )}
        </div>

        {(mode === 'ios-guide' || guideOpen) && mode !== 'installed' && (
          <div className="animate-pop-in p-4 rounded-3xl bg-[#F7F3FF] border-2 border-purple-200 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="font-extrabold text-purple-950">
                {isIosInstallEligible
                  ? 'Install on iPhone / iPad (Safari):'
                  : 'Install StreakMates on Your Device:'}
              </p>
              {guideOpen && (
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="p-1 rounded-full hover:bg-[#FFFDF9] cursor-pointer"
                  aria-label="Close install instructions"
                >
                  <X className="w-3.5 h-3.5 text-purple-900" />
                </button>
              )}
            </div>

            {isIosInstallEligible ? (
              <ol className="space-y-1.5 font-bold text-purple-900/85">
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#FFFDF9] border border-purple-200 inline-flex items-center justify-center text-[11px] font-extrabold text-violet-700 shrink-0">
                    1
                  </span>
                  <Share className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                  <span>Tap the Share button in Safari&apos;s toolbar.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#FFFDF9] border border-purple-200 inline-flex items-center justify-center text-[11px] font-extrabold text-violet-700 shrink-0">
                    2
                  </span>
                  <PlusSquare className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                  <span>Scroll and tap &ldquo;Add to Home Screen&rdquo;.</span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-1.5 font-bold text-purple-900/85">
                <li>1. Open your browser menu (⋮ in Chrome or Edge).</li>
                <li>2. Tap &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;.</li>
              </ol>
            )}
          </div>
        )}
      </div>
    )
  }

  // Header variant
  if (mode === 'installed') return null

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleInstallClick}
        className="cozy-btn inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs font-extrabold shadow-xs cursor-pointer"
        title="Install StreakMates App"
        aria-label="Install StreakMates App"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">Install App</span>
      </button>

      {guideOpen && (
        <div className="animate-pop-in absolute right-0 top-11 w-72 max-w-[calc(100vw-2rem)] bg-[#FFFDF9] border-2 border-purple-200 rounded-3xl shadow-2xl p-4 space-y-2.5 z-50 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-extrabold text-purple-950">
              {isIosInstallEligible ? 'Install on iPhone (Safari)' : 'Install StreakMates'}
            </span>
            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="p-1 rounded-full hover:bg-[#FFF5F8] cursor-pointer"
              aria-label="Close install tip"
            >
              <X className="w-4 h-4 text-purple-900" />
            </button>
          </div>
          {isIosInstallEligible ? (
            <div className="space-y-2 font-semibold text-purple-900/85">
              <p className="flex items-center gap-2">
                <Share className="w-4 h-4 text-violet-600 shrink-0" />
                <span>1. Tap <strong>Share</strong> in Safari</span>
              </p>
              <p className="flex items-center gap-2">
                <PlusSquare className="w-4 h-4 text-violet-600 shrink-0" />
                <span>2. Tap <strong>Add to Home Screen</strong></span>
              </p>
            </div>
          ) : (
            <p className="font-semibold text-purple-900/80 leading-relaxed">
              Open your browser menu (<strong>⋮</strong>) and tap{' '}
              <strong>Install app</strong> or <strong>Add to Home screen</strong>.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
