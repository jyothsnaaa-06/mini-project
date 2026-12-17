import React from 'react'

export function GreetingBuddyMascot({ className = 'w-16 h-16' }) {
  return (
    <svg viewBox="0 0 80 80" className={`${className} animate-float-slow shrink-0`} fill="none">
      {/* Soft glow */}
      <circle cx="40" cy="42" r="32" fill="#FFF7D6" fillOpacity="0.8" />
      {/* Cute little sprout leaf on top */}
      <path d="M40 16C40 16 33 8 27 12C23 15 29 22 40 20" fill="#86EFAC" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
      <path d="M40 16C40 16 48 8 53 13C57 17 50 22 40 20" fill="#A7F3D0" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
      {/* Plush pastel cloud/star buddy body */}
      <rect x="16" y="21" width="48" height="44" rx="22" fill="#FDE8F1" stroke="#F9A8D4" strokeWidth="2.5" />
      {/* Rosy cheeks */}
      <ellipse cx="27" cy="46" rx="4.5" ry="2.8" fill="#FDA4AF" fillOpacity="0.65" />
      <ellipse cx="53" cy="46" rx="4.5" ry="2.8" fill="#FDA4AF" fillOpacity="0.65" />
      {/* Happy eyes */}
      <circle cx="32" cy="40" r="3" fill="#4C1D95" />
      <circle cx="33" cy="39" r="1" fill="#FFFFFF" />
      <circle cx="48" cy="40" r="3" fill="#4C1D95" />
      <circle cx="49" cy="39" r="1" fill="#FFFFFF" />
      {/* Cute smile */}
      <path d="M35.5 46.5C37.5 49.5 42.5 49.5 44.5 46.5" stroke="#4C1D95" strokeWidth="2.4" strokeLinecap="round" />
      {/* Little sparkles */}
      <path d="M66 20L67.5 23.5L71 25L67.5 26.5L66 30L64.5 26.5L61 25L64.5 23.5L66 20Z" fill="#FBBF24" />
      <circle cx="13" cy="28" r="2.5" fill="#C4B5FD" />
    </svg>
  )
}

export function CozyStreakMascot({ className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 72 72" className={`${className} animate-wiggle-soft shrink-0`} fill="none">
      <circle cx="36" cy="38" r="28" fill="#FEF3C7" fillOpacity="0.85" />
      {/* Cute plump flame shape */}
      <path
        d="M36 10C36 10 54 24 54 40C54 51 46 59 36 59C26 59 18 51 18 40C18 32 22 25 27 20C27.8 25.5 31 28 33.5 28C32 22 33 15 36 10Z"
        fill="#FDE68A"
        stroke="#F59E0B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M36 27C36 27 45 34 45 43C45 49 41 54 36 54C31 54 27 49 27 43C27 37 31 32 36 27Z"
        fill="#FDBA74"
        fillOpacity="0.5"
      />
      {/* Rosy cheeks */}
      <ellipse cx="27.5" cy="44.5" rx="3.2" ry="2" fill="#FB7185" fillOpacity="0.55" />
      <ellipse cx="44.5" cy="44.5" rx="3.2" ry="2" fill="#FB7185" fillOpacity="0.55" />
      {/* Cozy eyes */}
      <circle cx="31" cy="40" r="2.3" fill="#451A03" />
      <circle cx="41" cy="40" r="2.3" fill="#451A03" />
      <path d="M33.5 44.5C35 46.5 37 46.5 38.5 44.5" stroke="#451A03" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function MysteryBoxMascot({ className = 'w-14 h-14', revealed = false }) {
  return (
    <svg viewBox="0 0 72 72" className={`${className} animate-float-slow shrink-0`} fill="none">
      <circle cx="36" cy="38" r="28" fill="#F3E8FF" />
      {/* Gift box base */}
      <rect x="17" y="30" width="38" height="27" rx="9" fill="#DDD6FE" stroke="#8B5CF6" strokeWidth="2.4" />
      {/* Ribbon */}
      <rect x="33" y="30" width="6" height="27" fill="#F9A8D4" />
      {/* Lid */}
      <g transform={revealed ? 'translate(0,-6) rotate(-7 36 26)' : ''}>
        <rect x="14" y="22" width="44" height="10" rx="5" fill="#C4B5FD" stroke="#8B5CF6" strokeWidth="2.4" />
        {/* Bow */}
        <path d="M36 22C36 22 27 13 24 17C21 21 30 23 36 22Z" fill="#F9A8D4" stroke="#EC4899" strokeWidth="1.8" />
        <path d="M36 22C36 22 45 13 48 17C51 21 42 23 36 22Z" fill="#F9A8D4" stroke="#EC4899" strokeWidth="1.8" />
      </g>
      {/* Cute face on the box */}
      <circle cx="26.5" cy="43" r="2.2" fill="#4C1D95" />
      <circle cx="45.5" cy="43" r="2.2" fill="#4C1D95" />
      <path d="M33 47C34.5 49 37.5 49 39 47" stroke="#4C1D95" strokeWidth="2" strokeLinecap="round" />
      {/* Star sparkle */}
      <path d="M58 13L59.5 16.5L63 18L59.5 19.5L58 23L56.5 19.5L53 18L56.5 16.5L58 13Z" fill="#FBBF24" />
    </svg>
  )
}
