import React from 'react'
import { useApp } from '../context/AppContext'
import { t } from '../data/i18n'

export function Logo({ compact = false }) {
  const { language } = useApp()

  return (
    <div className="flex items-center gap-2.5 select-none group">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 via-pink-400 to-amber-300 flex items-center justify-center shadow-sm shadow-pink-200/80 shrink-0 transition-transform duration-200 group-hover:scale-105 group-hover:rotate-3">
        <svg viewBox="0 0 32 32" className="w-6 h-6 text-[#FFFDF9]" fill="none">
          <path
            d="M16 4C16 4 22.5 10.2 22.5 16.5C22.5 20.5 19.6 23.8 16 23.8C12.4 23.8 9.5 20.5 9.5 16.5C9.5 13.8 10.9 11.1 12.6 9.1C12.9 11.4 14.3 12.6 15.5 12.6C14.8 9.9 15.2 6.8 16 4Z"
            fill="currentColor"
            fillOpacity="0.96"
          />
          <circle cx="16" cy="26.5" r="2" fill="#D1FAE5" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="font-extrabold text-lg tracking-tight text-purple-950 block">
            Streak<span className="text-pink-500">Mates</span>
          </span>
          <span className="text-[11px] font-semibold text-purple-700/70 block">
            {t('appTagline', language)}
          </span>
        </div>
      )}
    </div>
  )
}
