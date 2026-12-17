import React from 'react'
import { Languages } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { SUPPORTED_LANGUAGES } from '../data/i18n'

export function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage } = useApp()

  return (
    <div
      className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FFFDF9] border-2 border-purple-200 shadow-xs"
      role="group"
      aria-label="Language switcher"
    >
      <Languages className="w-3.5 h-3.5 text-violet-600 ml-1.5 hidden sm:block" />
      {SUPPORTED_LANGUAGES.map((langOpt) => {
        const active = language === langOpt.id
        return (
          <button
            key={langOpt.id}
            type="button"
            onClick={() => setLanguage(langOpt.id)}
            className={`px-2.5 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
              active
                ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white shadow-xs'
                : 'text-purple-900/75 hover:bg-[#F7F3FF]'
            }`}
            title={`Switch to ${langOpt.label}`}
          >
            {compact ? langOpt.shortLabel : langOpt.nativeLabel}
          </button>
        )
      })}
    </div>
  )
}
