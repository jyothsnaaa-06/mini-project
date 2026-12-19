import React from 'react'
import { Eye, Lock, CheckCircle2 } from 'lucide-react'
import { buildWhoPickedWhatBreakdown, resolveMemberActiveTitle } from '../lib/roomHelpers'
import { AvatarBadge } from './AvatarBadge'
import { MemberTitleBadge } from './MemberTitleBadge'

export function WhoPickedWhatBreakdown({
  options = [],
  answers = [],
  users = [],
  currentUserId,
  roomMemberTitles = {},
  equippedRewardsByUser = {},
  correctIndex = undefined,
  forceUnlocked = false,
  textResponses = [],
}) {
  const breakdown = buildWhoPickedWhatBreakdown({
    options,
    answers,
    users,
    currentUserId,
    roomMemberTitles,
    equippedRewardsByUser,
  })

  const hasAnswered = breakdown.hasUserAnswered || forceUnlocked
  const totalCount = options.length > 0 ? breakdown.totalAnswers : Math.max(breakdown.totalAnswers, textResponses.length)

  if (!hasAnswered) {
    return (
      <div className="p-3 rounded-2xl bg-[#F7F3FF] border border-purple-200 flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-violet-800">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          {totalCount === 0
            ? 'No members answered yet — be the first!'
            : `${totalCount} ${totalCount === 1 ? 'member' : 'members'} answered — answer to reveal Who Picked What`}
        </span>
        <span className="text-[11px] font-extrabold text-pink-600 shrink-0">Spoiler-free</span>
      </div>
    )
  }

  if (options.length === 0) {
    const resolvedEntries =
      textResponses.length > 0
        ? textResponses
        : answers.map((a) => ({
            id: a.id,
            userId: a.userId,
            responseText: a.selectedOption,
            user: users.find((u) => u.id === a.userId),
          }))

    if (resolvedEntries.length === 0) return null

    return (
      <div className="animate-pop-in p-4 rounded-3xl bg-[#F7F3FF] border-2 border-purple-200 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-800">
            <Eye className="w-3.5 h-3.5" />
            Who Picked What ({resolvedEntries.length})
          </span>
        </div>
        <div className="space-y-2">
          {resolvedEntries.map((entry) => {
            const member = entry.user || users.find((u) => u.id === entry.userId)
            const name = member?.name || 'Member'
            const title = member
              ? resolveMemberActiveTitle({ member, roomMemberTitles, equippedRewardsByUser })
              : ''
            return (
              <div
                key={entry.id || entry.userId}
                className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FFFDF9] border border-purple-100 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AvatarBadge avatarId={member?.avatarId || 'av-lotus'} size="sm" name={name} />
                  <span className="font-extrabold text-purple-950 truncate">{name.split(' ')[0]}</span>
                  <MemberTitleBadge title={title} compact />
                </div>
                <span className="font-semibold text-purple-900/80 break-words">
                  &ldquo;{entry.responseText || 'Completed ✓'}&rdquo;
                </span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="animate-pop-in p-4 rounded-3xl bg-[#F7F3FF] border-2 border-purple-200 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-800">
          <Eye className="w-3.5 h-3.5" />
          Who Picked What ({breakdown.totalAnswers} {breakdown.totalAnswers === 1 ? 'vote' : 'votes'})
        </span>
        <span className="text-[11px] font-bold text-purple-900/65">Live room breakdown</span>
      </div>

      <div className="space-y-2.5">
        {breakdown.buckets.map((bucket) => {
          const isUserPick =
            breakdown.userAnswer &&
            (typeof breakdown.userAnswer.selectedIndex === 'number'
              ? breakdown.userAnswer.selectedIndex === bucket.index
              : String(breakdown.userAnswer.selectedOption || '').trim() ===
                String(bucket.optionText).trim())
          const isCorrect = typeof correctIndex === 'number' && bucket.index === correctIndex

          return (
            <div
              key={`${bucket.index}-${bucket.optionText}`}
              className={`p-3 rounded-2xl border-2 space-y-2 ${
                isUserPick
                  ? 'bg-[#FFFDF9] border-pink-300'
                  : isCorrect
                    ? 'bg-[#EEFDF5] border-emerald-200'
                    : 'bg-[#FFFDF9] border-purple-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-extrabold text-purple-950 min-w-0">
                  {isCorrect && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  <span className="truncate">{bucket.optionText}</span>
                  {isUserPick && (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFF5F8] text-pink-700 border border-pink-200 shrink-0">
                      Your pick
                    </span>
                  )}
                </div>
                <span className="font-extrabold text-violet-700 shrink-0">
                  {bucket.count} ({bucket.pct}%)
                </span>
              </div>

              {/* Visual Count Bar */}
              <div className="h-2 rounded-full bg-[#FAF7F2] border border-purple-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isCorrect
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                      : isUserPick
                        ? 'bg-gradient-to-r from-violet-500 to-pink-400'
                        : 'bg-gradient-to-r from-violet-400 to-purple-300'
                  }`}
                  style={{ width: `${bucket.pct}%` }}
                />
              </div>

              {/* Member Names + Earned Title Badges */}
              {bucket.members.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {bucket.members.map((m) => (
                    <div
                      key={m.userId}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-purple-100 text-[11px]"
                    >
                      <AvatarBadge avatarId={m.avatarId} size="sm" name={m.name} />
                      <span className="font-extrabold text-purple-950">
                        {m.isCurrentUser ? `${m.name.split(' ')[0]} (You)` : m.name.split(' ')[0]}
                      </span>
                      <MemberTitleBadge title={m.activeTitle} compact />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
