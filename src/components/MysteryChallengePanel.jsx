import React, { useEffect, useState } from 'react'
import { Clock, Gift, Sparkles, Check, Users, Lightbulb } from 'lucide-react'
import { MysteryBoxMascot } from './CuteMascots'
import { AvatarBadge } from './AvatarBadge'
import { MemberTitleBadge } from './MemberTitleBadge'
import { WhoPickedWhatBreakdown } from './WhoPickedWhatBreakdown'
import { EmojiReactionBar } from './EmojiReactionBar'
import { resolveMemberActiveTitle } from '../lib/roomHelpers'
import { t } from '../data/i18n'

function getTimeLeftUntilMidnight() {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  const diff = Math.max(0, midnight.getTime() - now.getTime())
  const hrs = Math.floor(diff / 3600000)
  const mins = Math.floor((diff % 3600000) / 60000)
  const secs = Math.floor((diff % 60000) / 1000)
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`
}

export function MysteryChallengePanel({
  room,
  mystery,
  language = 'en',
  isRevealed,
  participants = [],
  questionAnswers = [],
  reactions = [],
  roomMemberTitles = {},
  equippedRewardsByUser = {},
  users = [],
  currentUserId,
  onReveal,
  onParticipate,
  onSendReaction,
}) {
  const [countdown, setCountdown] = useState(getTimeLeftUntilMidnight)
  const [visibleClues, setVisibleClues] = useState(1)
  const [justRevealed, setJustRevealed] = useState(false)

  useEffect(() => {
    const id = setInterval(() => setCountdown(getTimeLeftUntilMidnight()), 1000)
    return () => clearInterval(id)
  }, [])

  const myParticipation = participants.find((p) => p.userId === currentUserId)
  const totalMembers = Math.max(1, room.memberIds.length)
  const teamBonusThreshold = Math.max(2, Math.ceil(totalMembers * 0.5))
  const teamBonusHit =
    room.memberIds.length >= 2 && participants.length / room.memberIds.length >= 0.5

  const handleRevealClick = () => {
    setJustRevealed(true)
    onReveal()
  }

  return (
    <div className="cozy-card p-6 border-2 border-pink-200 bg-gradient-to-br from-[#F7F3FF] via-[#FFFDF9] to-[#FFF5F8] space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <MysteryBoxMascot className="w-14 h-14" revealed={isRevealed} />
          <div>
            <span className="sticker-badge inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full bg-[#FFF5F8] text-pink-700 border border-pink-200">
              <Gift className="w-3.5 h-3.5" /> {t('signatureDailyFeature', language)}
            </span>
            <h2 className="text-xl font-extrabold text-purple-950 mt-1">
              {t('mysteryTitle', language)}
            </h2>
            <p className="text-xs font-semibold text-purple-900/65">
              {language === 'te'
                ? `${room.name} లోని అందరికీ ఒకే ఆశ్చర్యం • పాల్గొనడం ఐచ్ఛికం`
                : `Same surprise shared across all members of ${room.name} • Participation optional`}
            </p>
          </div>
        </div>

        <div className="sticker-badge inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFBEB] border-2 border-amber-200 text-amber-800 text-xs font-extrabold self-start sm:self-center">
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          {t('newMysteryIn', language)} {countdown}
        </div>
      </div>

      {/* Hidden State vs Revealed State */}
      {!isRevealed ? (
        <div className="rounded-3xl bg-[#FFFDF9] border-2 border-dashed border-purple-300 p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F7F3FF] text-violet-800 text-xs font-bold border border-purple-200">
            <Users className="w-3.5 h-3.5" />
            {participants.length} of {room.memberIds.length} members have participated today
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-purple-950">
            Today&apos;s {room.name} Mystery Is Wrapped and Waiting!
          </h3>
          <p className="text-sm text-purple-900/75 max-w-md mx-auto font-medium">
            Could it be a riddle, an animal clue game, an invention, or an unusual science question?
            Tap below to unwrap it together!
          </p>
          <button
            type="button"
            disabled={room.isPaused}
            onClick={handleRevealClick}
            className="cozy-btn px-7 py-3.5 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-pink-200/70 inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-5 h-5" />
            {t('revealMystery', language)}
          </button>
        </div>
      ) : (
        <div className={`space-y-4 ${justRevealed ? 'animate-pop-in' : ''}`}>
          <div className="rounded-3xl bg-[#FFFDF9] border-2 border-purple-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
                {mystery.emoji} {mystery.archetype}
              </span>
              <span className="text-xs font-extrabold text-pink-700 bg-[#FFF5F8] px-3 py-1 rounded-full border border-pink-200">
                +{mystery.points} pts (+{mystery.teamBonus} Team Bonus)
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl font-extrabold text-purple-950">{mystery.title}</h3>
              <p className="text-sm sm:text-base text-purple-950/85 font-semibold leading-relaxed">
                {mystery.prompt}
              </p>
            </div>

            {/* Progressive Clues */}
            {mystery.clues?.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-800 inline-flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5" /> {t('helpfulClues', language)} ({visibleClues}/{mystery.clues.length})
                  </span>
                  {visibleClues < mystery.clues.length && (
                    <button
                      type="button"
                      onClick={() => setVisibleClues((v) => Math.min(mystery.clues.length, v + 1))}
                      className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                    >
                      {t('revealNextClue', language)}
                    </button>
                  )}
                </div>
                <div className="space-y-1.5">
                  {mystery.clues.slice(0, visibleClues).map((clue) => (
                    <div
                      key={clue}
                      className="animate-pop-in px-3.5 py-2 rounded-2xl bg-[#FFFBEB] border border-amber-200 text-xs font-semibold text-amber-950"
                    >
                      {clue}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Answer Choices */}
            <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
              {mystery.options.map((opt, idx) => {
                const isPicked = myParticipation?.selectedIndex === idx
                const isAnswer = idx === mystery.correctIndex
                let style =
                  'bg-[#FAF7F2] border-purple-100 hover:border-pink-300 hover:bg-[#FFF5F8] text-purple-950'
                if (myParticipation) {
                  if (isAnswer) {
                    style = 'bg-[#EEFDF5] border-emerald-400 text-emerald-950 font-extrabold'
                  } else if (isPicked) {
                    style = 'bg-[#FFFBEB] border-amber-300 text-amber-950'
                  } else {
                    style = 'bg-[#FAF7F2] border-purple-100 opacity-65'
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(myParticipation) || room.isPaused}
                      onClick={() =>
                      onParticipate({
                        roomId: room.id,
                        mysteryId: mystery.mysteryId,
                        selectedIndex: idx,
                        selectedOption: opt,
                        isCorrect: idx === mystery.correctIndex,
                        points: mystery.points,
                        teamBonus: mystery.teamBonus,
                      })
                    }
                    className={`cozy-btn p-3.5 rounded-2xl border-2 text-left text-sm font-bold cursor-pointer disabled:cursor-default ${style}`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>

            {/* Post-Participation Explanation */}
            {myParticipation && (
              <div className="animate-pop-in p-4 rounded-3xl bg-[#EEFDF5] border-2 border-emerald-200 space-y-1">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800">
                  <Check className="w-4 h-4" />
                  {myParticipation.isCorrect
                    ? `Spot on! You earned +${mystery.points} points.`
                    : `Thanks for exploring! You still earned +${mystery.points} curiosity points (zero negative marking!).`}
                </div>
                <p className="text-xs text-purple-950/80 font-medium leading-relaxed">
                  {mystery.explanation}
                </p>
              </div>
            )}

            {/* Who Picked What Breakdown */}
            <WhoPickedWhatBreakdown
              options={mystery.options || []}
              answers={questionAnswers}
              users={users}
              currentUserId={currentUserId}
              roomMemberTitles={roomMemberTitles}
              equippedRewardsByUser={equippedRewardsByUser}
              correctIndex={mystery.correctIndex}
              forceUnlocked={Boolean(myParticipation)}
              language={language}
            />

            {onSendReaction && (
              <div className="pt-1">
                <EmojiReactionBar
                  compact
                  label="React:"
                  reactions={reactions}
                  currentUserId={currentUserId}
                  onSendEmoji={(emoji) => {
                    const otherUser = participants.find((p) => p.userId !== currentUserId)?.userId || null
                    onSendReaction({
                      roomId: room.id,
                      targetType: 'mystery',
                      targetId: mystery.mysteryId,
                      recipientUserId: otherUser,
                      emoji,
                    })
                  }}
                />
              </div>
            )}
          </div>

          {/* Participation Tracker & Team Bonus Status */}
          <div className="rounded-3xl bg-[#FFFDF9] border-2 border-purple-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-purple-950">
                {t('whoParticipated', language)} ({participants.length}/{room.memberIds.length})
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {participants.length === 0 ? (
                  <span className="text-xs text-purple-900/60 font-medium">
                    Be the first in {room.name} to try today&apos;s mystery!
                  </span>
                ) : (
                  participants.map((p) => {
                    const member = users.find((u) => u.id === p.userId)
                    if (!member) return null
                    const title = resolveMemberActiveTitle({
                      member,
                      roomMemberTitles,
                      equippedRewardsByUser,
                    })
                    return (
                      <div
                        key={p.userId}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7F3FF] border border-purple-200 text-xs font-bold text-purple-950"
                      >
                        <AvatarBadge avatarId={member.avatarId} size="sm" name={member.name} />
                        <span>{member.name.split(' ')[0]}</span>
                        <MemberTitleBadge title={title} compact />
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            <div
              className={`px-4 py-2 rounded-2xl border-2 text-xs font-extrabold shrink-0 ${
                teamBonusHit
                  ? 'bg-[#EEFDF5] border-emerald-200 text-emerald-800'
                  : 'bg-[#FFFBEB] border-amber-200 text-amber-800'
              }`}
            >
              {teamBonusHit
                ? `🎉 +${mystery.teamBonus} ${t('teamBonusUnlocked', language)}`
                : room.memberIds.length < 2
                  ? 'Invite 1+ member to unlock Team Bonuses'
                  : `${Math.max(0, teamBonusThreshold - participants.length)} more for +${mystery.teamBonus} Team Bonus`}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
