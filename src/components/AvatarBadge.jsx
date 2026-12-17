import React from 'react'
import { AVATAR_OPTIONS } from '../data/demoData'

const STORE_AVATARS = [
  { id: 'av-koala', emoji: '🐨', bg: 'from-slate-100 to-emerald-100', border: 'border-emerald-200' },
  { id: 'av-butterfly', emoji: '🦋', bg: 'from-sky-100 to-pink-100', border: 'border-pink-200' },
]

export function AvatarBadge({ avatarId, size = 'md', name = '', frameClass = '' }) {
  const allAvatars = [...AVATAR_OPTIONS, ...STORE_AVATARS]
  const avatar = allAvatars.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0]
  const sizes = {
    sm: 'w-8 h-8 text-base',
    md: 'w-11 h-11 text-xl',
    lg: 'w-16 h-16 text-3xl',
    xl: 'w-20 h-20 text-4xl',
  }

  return (
    <div
      className={`rounded-full bg-gradient-to-br ${avatar.bg} ${avatar.border} border-2 flex items-center justify-center shrink-0 shadow-xs ${sizes[size] || sizes.md} ${frameClass}`}
      title={name}
      aria-label={name || 'User avatar'}
    >
      <span role="img" aria-hidden="true">
        {avatar.emoji}
      </span>
    </div>
  )
}
