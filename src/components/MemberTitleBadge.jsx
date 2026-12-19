import React from 'react'

const TITLE_ICONS = {
  'Step Master': '👟',
  'Hydration Hero': '💧',
  'Riddle Whiz': '🔮',
  'Streak Keeper': '🔥',
  'Knowledge Explorer': '📚',
  'Curiosity Keeper': '✨',
  'Cozy Riddle Buddy': '🫖',
  'Family Harmony Star': '🏡',
}

export function MemberTitleBadge({ title, compact = false }) {
  if (!title) return null
  const icon = TITLE_ICONS[title] || '🏅'
  return (
    <span
      className={`sticker-badge inline-flex items-center gap-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 font-extrabold shrink-0 ${
        compact ? 'text-[10px] px-2 py-0.5' : 'text-[11px] px-2.5 py-0.5'
      }`}
      title={`Earned Title: ${title}`}
    >
      <span aria-hidden="true">{icon}</span>
      <span>{title}</span>
    </span>
  )
}
