import React, { useState } from 'react'
import { Plus, Send, SmilePlus, X } from 'lucide-react'
import {
  EXTENDED_REACTION_EMOJIS,
  QUICK_REACTION_EMOJIS,
  extractFirstEmojiOrChar,
  groupReactionsByEmoji,
} from '../lib/roomHelpers'

export function EmojiReactionBar({
  reactions = [],
  currentUserId,
  onSendEmoji,
  label = '',
  compact = false,
}) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const [customInput, setCustomInput] = useState('')

  const grouped = groupReactionsByEmoji(reactions, currentUserId)

  const handlePick = (emoji) => {
    const clean = extractFirstEmojiOrChar(emoji)
    if (!clean) return
    onSendEmoji(clean)
  }

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    const clean = extractFirstEmojiOrChar(customInput)
    if (!clean) return
    onSendEmoji(clean)
    setCustomInput('')
    setPickerOpen(false)
  }

  return (
    <div className="relative space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {label && (
          <span className="text-[11px] font-bold text-purple-900/65 mr-0.5">{label}</span>
        )}

        {/* Active Grouped Reaction Counts */}
        {grouped.map((g) => (
          <button
            key={g.emoji}
            type="button"
            onClick={() => handlePick(g.emoji)}
            title={g.senders.length ? `From: ${g.senders.join(', ')}` : 'Tap to toggle'}
            className={`cozy-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold border cursor-pointer ${
              g.userReacted
                ? 'bg-[#FFF5F8] border-pink-300 text-pink-700 ring-1 ring-pink-200'
                : 'bg-[#FFFDF9] border-purple-200 text-purple-950 hover:bg-[#F7F3FF]'
            }`}
          >
            <span>{g.emoji}</span>
            <span>{g.count}</span>
          </button>
        ))}

        {/* Quick-Tap Preset Emojis */}
        <div className="inline-flex flex-wrap items-center gap-1">
          {QUICK_REACTION_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => handlePick(emoji)}
              title={`Send ${emoji}`}
              aria-label={`React with ${emoji}`}
              className={`cozy-btn rounded-full bg-[#FAF7F2] hover:bg-[#FFF5F8] border border-purple-100 hover:border-pink-200 cursor-pointer flex items-center justify-center ${
                compact ? 'w-7 h-7 text-xs' : 'w-8 h-8 text-sm'
              }`}
            >
              {emoji}
            </button>
          ))}

          {/* + Button to open full emoji picker & native phone emoji input */}
          <button
            type="button"
            onClick={() => setPickerOpen((v) => !v)}
            title="Pick any emoji"
            aria-label="Open full emoji picker"
            className={`cozy-btn rounded-full bg-[#F7F3FF] hover:bg-purple-100 border border-purple-200 text-violet-700 cursor-pointer inline-flex items-center justify-center gap-0.5 font-extrabold ${
              compact ? 'h-7 px-2 text-xs' : 'h-8 px-2.5 text-xs'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <SmilePlus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Full Emoji Picker + Native Emoji Input */}
      {pickerOpen && (
        <div className="animate-pop-in p-3.5 rounded-3xl bg-[#FFFDF9] border-2 border-purple-200 shadow-xl space-y-3 z-30 max-w-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-purple-950">
              Pick or Type Any Emoji
            </span>
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="p-1 rounded-full hover:bg-[#FFF5F8] cursor-pointer"
              aria-label="Close emoji picker"
            >
              <X className="w-3.5 h-3.5 text-purple-900" />
            </button>
          </div>

          <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Tap to type any phone emoji..."
              className="flex-1 min-w-0 px-3 py-1.5 rounded-full bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-xs font-medium text-purple-950"
            />
            <button
              type="submit"
              className="cozy-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              <Send className="w-3 h-3" /> Send
            </button>
          </form>

          <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5 max-h-40 overflow-y-auto pt-1">
            {EXTENDED_REACTION_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  handlePick(em)
                  setPickerOpen(false)
                }}
                className="cozy-btn h-8 rounded-xl bg-[#FAF7F2] hover:bg-[#FFF5F8] border border-purple-100 text-base flex items-center justify-center cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
