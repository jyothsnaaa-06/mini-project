import React from 'react'
import { Eye, Lock, CheckCircle2 } from 'lucide-react'
import { buildWhoPickedWhatBreakdown, resolveMemberActiveTitle } from '../lib/roomHelpers'
import { t } from '../data/i18n'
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
  language = 'en',
}) {
  const breakdown = buildWhoPickedWhatBreakdown({
    options,
    answers,
    users,
    currentUserId,
    roomMemberTitles,
    equippedRewardsByUser,
  })

  // Merge answers (room_question_answers) and textResponses (challenge_completions) by userId
  // so every question type (MCQ, Riddle, True/False, Poll, Check-in, Open-ended) displays all responders.
  const mergedByUser = new Map()
  ;(Array.isArray(answers) ? answers : []).forEach((a) => {
    if (!a?.userId) return
    mergedByUser.set(a.userId, {
      id: a.id || a.userId,
      userId: a.userId,
      responseText: a.answerText || a.selectedOption || '',
      selectedIndex: a.selectedIndex,
      isCorrect: a.isCorrect,
      user: users.find((u) => u.id === a.userId),
    })
  })
  ;(Array.isArray(textResponses) ? textResponses : []).forEach((tr) => {
    if (!tr?.userId) return
    const existing = mergedByUser.get(tr.userId)
    const fallbackText = tr.responseText || existing?.responseText || 'Completed ✓'
    mergedByUser.set(tr.userId, {
      id: tr.id || existing?.id || tr.userId,
      userId: tr.userId,
      responseText: fallbackText,
      selectedIndex: existing?.selectedIndex,
      isCorrect: existing?.isCorrect ?? tr.isCorrect,
      user: tr.user || existing?.user || users.find((u) => u.id === tr.userId),
    })
  })

  const mergedEntries = Array.from(mergedByUser.values())
  const hasUserInMerged = Boolean(currentUserId && mergedByUser.has(currentUserId))
  const hasAnswered = breakdown.hasUserAnswered || hasUserInMerged || forceUnlocked
  const totalCount =
    options.length > 0 ? Math.max(breakdown.totalAnswers, mergedEntries.length) : mergedEntries.length

  if (!hasAnswered) {
    return (
      <div className="p-3 rounded-2xl bg-[#F7F3FF] border border-purple-200 flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-violet-800 leading-relaxed">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          {totalCount === 0
            ? t('noMembersAnsweredYet', language)
            : t('membersAnsweredReveal', language, { count: totalCount })}
        </span>
        <span className="text-[11px] font-extrabold text-pink-600 shrink-0">
          {t('spoilerFree', language)}
        </span>
      </div>
    )
  }

  if (options.length === 0) {
    if (mergedEntries.length === 0) return null

    return (
      <div className="animate-pop-in p-4 rounded-3xl bg-[#F7F3FF] border-2 border-purple-200 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-800">
            <Eye className="w-3.5 h-3.5" />
            {t('whoPickedWhatTitle', language)} ({mergedEntries.length})
          </span>
          <span className="text-[11px] font-bold text-purple-900/65">
            {t('liveRoomBreakdown', language)}
          </span>
        </div>
        <div className="space-y-2">
          {mergedEntries.map((entry) => {
            const member = entry.user || users.find((u) => u.id === entry.userId)
            const name = member?.name || 'Member'
            const title = member
              ? resolveMemberActiveTitle({ member, roomMemberTitles, equippedRewardsByUser })
              : ''
            const isMe = entry.userId === currentUserId
            return (
              <div
                key={entry.id || entry.userId}
                className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FFFDF9] border border-purple-100 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AvatarBadge avatarId={member?.avatarId || 'av-lotus'} size="sm" name={name} />
                  <span className="font-extrabold text-purple-950 truncate">
                    {isMe ? `${name.split(' ')[0]} (${t('youLabel', language)})` : name.split(' ')[0]}
                  </span>
                  <MemberTitleBadge title={title} compact />
                </div>
                <div className="flex items-center gap-1.5 max-w-full">
                  <span className="font-semibold text-purple-900/85 break-words leading-relaxed">
                    &ldquo;{entry.responseText || 'Completed ✓'}&rdquo;
                  </span>
                  {entry.isCorrect === true && (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#EEFDF5] text-emerald-700 border border-emerald-200 shrink-0">
                      ✓ {t('correctWord', language)}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Also check if any responders submitted a response that didn't match an option bucket
  const bucketedUserIds = new Set(breakdown.buckets.flatMap((b) => b.members.map((m) => m.userId)))
  const unbucketedEntries = mergedEntries.filter((e) => !bucketedUserIds.has(e.userId))

  return (
    <div className="animate-pop-in p-4 rounded-3xl bg-[#F7F3FF] border-2 border-purple-200 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-800">
          <Eye className="w-3.5 h-3.5" />
          {t('whoPickedWhatTitle', language)} ({totalCount}{' '}
          {totalCount === 1 ? t('voteWord', language) : t('votesWord', language)})
        </span>
        <span className="text-[11px] font-bold text-purple-900/65">
          {t('liveRoomBreakdown', language)}
        </span>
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
                      {t('yourPick', language)}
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
                        {m.isCurrentUser ? `${m.name.split(' ')[0]} (${t('youLabel', language)})` : m.name.split(' ')[0]}
                      </span>
                      <MemberTitleBadge title={m.activeTitle} compact />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {unbucketedEntries.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {unbucketedEntries.map((entry) => {
              const member = entry.user || users.find((u) => u.id === entry.userId)
              const name = member?.name || 'Member'
              return (
                <div
                  key={entry.id || entry.userId}
                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FFFDF9] border border-purple-100 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <AvatarBadge avatarId={member?.avatarId || 'av-lotus'} size="sm" name={name} />
                    <span className="font-extrabold text-purple-950">{name.split(' ')[0]}</span>
                  </div>
                  <span className="font-semibold text-purple-900/80">
                    &ldquo;{entry.responseText || 'Completed ✓'}&rdquo;
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
