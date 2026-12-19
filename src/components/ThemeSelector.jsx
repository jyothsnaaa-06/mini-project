import React, { useState, useRef, useEffect } from 'react'
import { Palette, Check, ChevronDown } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { APP_THEMES, getThemeMeta } from '../lib/themeHelpers'

export function ThemeSelector({ variant = 'dropdown' }) {
  const { theme, setAppTheme } = useApp()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const activeMeta = getThemeMeta(theme)

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open])

  if (variant === 'cards') {
    return (
      <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="App visual theme">
        {APP_THEMES.map((item) => {
          const active = theme === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setAppTheme(item.id)}
              role="radio"
              aria-checked={active}
              className={`cozy-btn p-4 rounded-3xl border-2 text-left cursor-pointer space-y-2 ${
                active
                  ? 'bg-[#F7F3FF] border-violet-400 ring-2 ring-pink-200/70'
                  : 'bg-[#FAF7F2] border-purple-100 hover:border-pink-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg" aria-hidden="true">{item.emoji}</span>
                  <span className="font-extrabold text-sm text-purple-950">{item.name}</span>
                </div>
                {active && <Check className="w-4 h-4 text-violet-600 shrink-0" />}
              </div>
              <p className="text-xs text-purple-900/70 font-medium">{item.description}</p>
              <div className="flex items-center gap-1.5 pt-1">
                {item.swatches.map((hex) => (
                  <span
                    key={hex}
                    className="w-5 h-5 rounded-full border border-purple-200 shadow-xs"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="cozy-btn inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#FFFDF9] border-2 border-purple-200 text-xs font-extrabold text-purple-950 cursor-pointer"
        aria-label="Choose app theme"
        aria-expanded={open}
        title={`Theme: ${activeMeta.name}`}
      >
        <Palette className="w-3.5 h-3.5 text-violet-600 shrink-0" />
        <span className="hidden md:inline">{activeMeta.emoji} {activeMeta.name}</span>
        <span className="md:hidden">{activeMeta.emoji}</span>
        <ChevronDown className="w-3 h-3 text-purple-800/60" />
      </button>

      {open && (
        <div className="animate-pop-in absolute right-0 top-11 w-64 bg-[#FFFDF9] border-2 border-purple-200 rounded-3xl shadow-2xl p-2.5 space-y-1.5 z-50">
          <p className="px-2 py-1 text-[11px] font-extrabold uppercase tracking-wider text-purple-800/60">
            Select Theme
          </p>
          {APP_THEMES.map((item) => {
            const active = theme === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAppTheme(item.id)
                  setOpen(false)
                }}
                className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-2xl text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F7F3FF] text-violet-800 font-extrabold border border-purple-200'
                    : 'hover:bg-[#FFF5F8] text-purple-950 font-semibold'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span aria-hidden="true">{item.emoji}</span>
                  <div className="min-w-0">
                    <div className="truncate">{item.name}</div>
                    <div className="flex items-center gap-1 mt-1">
                      {item.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-3 h-3 rounded-full border border-purple-200"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                {active && <Check className="w-4 h-4 text-violet-600 shrink-0" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
