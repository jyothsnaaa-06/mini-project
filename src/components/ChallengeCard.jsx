import React, { useState } from 'react'
import { Check, SkipForward, Lightbulb, Sparkles, Flag } from 'lucide-react'
import { CHALLENGE_CATEGORIES } from '../data/demoData'
import { localizeItem, t } from '../data/i18n'
import { WhoPickedWhatBreakdown } from './WhoPickedWhatBreakdown'
import { EmojiReactionBar } from './EmojiReactionBar'

function PicturePuzzleShape({ shape }) {
  if (shape === 'circle-pink') {
    return (
      <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9] border-2 border-pink-200 flex items-center justify-center shadow-xs">
        <svg viewBox="0 0 32 32" className="w-7 h-7">
          <circle cx="16" cy="16" r="10" fill="#F9A8D4" stroke="#EC4899" strokeWidth="2" />
        </svg>
      </div>
    )
  }
  if (shape === 'star-butter') {
    return (
      <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9] border-2 border-amber-200 flex items-center justify-center shadow-xs">
        <svg viewBox="0 0 32 32" className="w-7 h-7">
          <path
            d="M16 4L19.5 11.8L28 12.8L21.7 18.6L23.4 27L16 22.8L8.6 27L10.3 18.6L4 12.8L12.5 11.8L16 4Z"
            fill="#FDE68A"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    )
  }
  return (
    <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9] border-2 border-purple-200 flex items-center justify-center shadow-xs">
      <svg viewBox="0 0 32 32" className="w-7 h-7">
        <path
          d="M16 26C16 26 6 19.8 6 12.6C6 8.8 9 6 12.4 6C14.3 6 15.6 7 16 8.2C16.4 7 17.7 6 19.6 6C23 6 26 8.8 26 12.6C26 19.8 16 26 16 26Z"
          fill="#DDD6FE"
          stroke="#8B5CF6"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

export function ChallengeCard({
  challenge,
  roomId = '',
  currentUserId = null,
  language = 'en',
  roomPaused = false,
  completion,
  memberCompletions = [],
  questionAnswers = [],
  reactions = [],
  roomMemberTitles = {},
  equippedRewardsByUser = {},
  users = [],
  onComplete,
  onSkip,
  onReport,
  onSendReaction,
}) {
  const rawCategory =
    CHALLENGE_CATEGORIES.find((c) => c.id === challenge.categoryId) || CHALLENGE_CATEGORIES[0]
  const category = localizeItem(rawCategory, language)

  const [showHint, setShowHint] = useState(false)
  const [selectedOption, setSelectedOption] = useState(null)
  const [guessText, setGuessText] = useState('')
  const [shareText, setShareText] = useState('')
  const [revealedAnswer, setRevealedAnswer] = useState(false)

  const isCompleted = completion?.status === 'completed'
  const isSkipped = completion?.status === 'skipped'

  const handleOptionSelect = (idx) => {
    if (isCompleted || roomPaused) return
    setSelectedOption(idx)
    onComplete({
      challengeId: challenge.id,
      responseText: challenge.options[idx],
      selectedOption: challenge.options[idx],
      selectedIndex: idx,
      questionType: challenge.interaction || 'mcq',
      isCorrect:
        typeof challenge.correctIndex === 'number' ? idx === challenge.correctIndex : undefined,
      points: challenge.points,
    })
  }

  const handleGuessSubmit = (e) => {
    e.preventDefault()
    if (isCompleted || roomPaused) return
    const normalized = guessText.trim().toLowerCase()
    const matched = (challenge.acceptedKeywords || []).some((kw) => normalized.includes(kw))
    const finalAnswer = guessText.trim() || challenge.answerDisplay || 'Answered'
    setRevealedAnswer(true)
    onComplete({
      challengeId: challenge.id,
      responseText: finalAnswer,
      selectedOption: finalAnswer,
      questionType: 'riddle',
      isCorrect: matched,
      points: challenge.points,
    })
  }

  const handleShareSubmit = (e) => {
    e.preventDefault()
    if (isCompleted || roomPaused) return
    const note = shareText.trim() || 'Shared a warm thought!'
    onComplete({
      challengeId: challenge.id,
      responseText: note,
      selectedOption: note,
      questionType: challenge.interaction || 'reflect',
      points: challenge.points,
    })
  }

  const completedUsers = memberCompletions
    .filter((c) => c.status === 'completed')
    .map((c) => ({
      ...c,
      user: users.find((u) => u.id === c.userId),
    }))
    .filter((item) => item.user)

  return (
    <div
      className={`cozy-card p-5 border-2 transition-all space-y-4 ${
        isCompleted
          ? 'bg-gradient-to-br from-[#EEFDF5] to-[#FFFDF9] border-emerald-200'
          : isSkipped
            ? 'bg-[#FAF7F2] border-purple-100 opacity-80'
            : 'border-purple-200/80'
      }`}
    >
      {/* Top Tags */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`sticker-badge text-xs font-bold px-3 py-1 rounded-full border ${category.color}`}>
            {category.emoji} {category.name}
          </span>
          {challenge.isCustom ? (
            <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFF5F8] text-pink-700 border border-pink-200">
              {t('customChallengeBadge', language)}
            </span>
          ) : challenge.isRecommended ? (
            <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
              {t('recommendedBadge', language)}
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F7F3FF] text-purple-700 border border-purple-200">
              {t('bonusOptionalBadge', language)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {onReport && (
            <button
              type="button"
              onClick={() => onReport(challenge)}
              className="p-1.5 rounded-full text-purple-700/50 hover:text-rose-600 hover:bg-[#FFF5F8] cursor-pointer"
              title={t('reportContent', language)}
              aria-label={t('reportContent', language)}
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
          )}
          <span className="text-xs font-extrabold text-violet-700 bg-[#F7F3FF] px-3 py-1 rounded-full border border-purple-200">
            +{challenge.points} pts
          </span>
        </div>
      </div>

      {/* Title & Prompt */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-purple-700/70">
          {challenge.subtype}
        </p>
        <h3 className="text-lg font-extrabold text-purple-950">{challenge.title}</h3>
        <p className="text-sm text-purple-950/80 leading-relaxed font-medium">{challenge.prompt}</p>
      </div>

      {/* Picture Puzzle Visual Sequence */}
      {challenge.interaction === 'picture_puzzle' && challenge.svgSequence && (
        <div className="flex flex-wrap items-center gap-2.5 p-3.5 rounded-3xl bg-[#FAF7F2] border-2 border-purple-100">
          {challenge.svgSequence.map((shape, idx) => (
            <PicturePuzzleShape key={`${shape}-${idx}`} shape={shape} />
          ))}
          <div className="w-12 h-12 rounded-2xl bg-[#F7F3FF] border-2 border-dashed border-violet-300 flex items-center justify-center font-extrabold text-lg text-violet-600">
            ?
          </div>
        </div>
      )}

      {/* Hint toggle */}
      {challenge.hint && !isCompleted && (
        <div>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-900 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            {showHint ? t('hideHint', language) : t('needHint', language)}
          </button>
          {showHint && (
            <p className="animate-pop-in mt-1.5 text-xs font-semibold text-amber-900 bg-[#FFFBEB] border border-amber-200 rounded-2xl px-3.5 py-2">
              {challenge.hint}
            </p>
          )}
        </div>
      )}

      {/* Interactive Controls */}
      {!isCompleted && !isSkipped && (
        <div className="space-y-3">
          {(challenge.interaction === 'mcq' || challenge.interaction === 'picture_puzzle') && (
            <div className="grid sm:grid-cols-2 gap-2">
              {challenge.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  disabled={roomPaused}
                  onClick={() => handleOptionSelect(idx)}
                  className="cozy-btn p-3 rounded-2xl border-2 border-purple-100 bg-[#FAF7F2] hover:border-pink-300 hover:bg-[#FFF5F8] text-left text-xs sm:text-sm font-bold text-purple-950 cursor-pointer disabled:opacity-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {challenge.interaction === 'text_guess' && (
            <form onSubmit={handleGuessSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                disabled={roomPaused}
                value={guessText}
                onChange={(e) => setGuessText(e.target.value)}
                placeholder={t('typeGuessPlaceholder', language)}
                className="flex-1 px-4 py-2.5 rounded-full bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
              />
              <button
                type="submit"
                disabled={roomPaused}
                className="cozy-btn px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                {t('checkAndComplete', language)}
              </button>
            </form>
          )}

          {(challenge.interaction === 'reflect' || challenge.interaction === 'share') && (
            <form onSubmit={handleShareSubmit} className="space-y-2.5">
              {challenge.sampleTakeaways && (
                <div className="flex flex-wrap gap-1.5">
                  {challenge.sampleTakeaways.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setShareText(chip)}
                      className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 hover:bg-purple-100 cursor-pointer"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  disabled={roomPaused}
                  value={shareText}
                  onChange={(e) => setShareText(e.target.value)}
                  placeholder={challenge.reflectionPrompt || 'Share a short note...'}
                  className="flex-1 px-4 py-2.5 rounded-full bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
                />
                <button
                  type="submit"
                  disabled={roomPaused}
                  className="cozy-btn px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
                >
                  {t('completeAndShare', language)}
                </button>
              </div>
            </form>
          )}

          {challenge.interaction === 'acknowledge' && (
            <button
              type="button"
              disabled={roomPaused}
              onClick={() =>
                onComplete({
                  challengeId: challenge.id,
                  responseText: challenge.actionLabel || 'Completed!',
                  selectedOption: challenge.actionLabel || 'Completed!',
                  questionType: 'checkin',
                  points: challenge.points,
                })
              }
              className="cozy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-white text-sm font-bold shadow-xs cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {challenge.actionLabel || t('markComplete', language)}
            </button>
          )}
        </div>
      )}

      {/* Completed / Explanation Banner */}
      {isCompleted && (
        <div className="animate-pop-in p-3.5 rounded-3xl bg-[#FFFDF9] border-2 border-emerald-200 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700">
            <Check className="w-4 h-4" />
            {t('completedBanner', language)}{' '}
            {challenge.answerDisplay ? `${t('answerLabel', language)} ${challenge.answerDisplay}` : ''}
            {selectedOption !== null &&
              challenge.correctIndex !== undefined &&
              selectedOption !== challenge.correctIndex &&
              (language === 'te' ? ' (నెగటివ్ మార్కులు లేవు — నేర్చుకోవడం ముఖ్యం!)' : ' (No negative marking — learning counts!)')}
            {revealedAnswer && !challenge.answerDisplay && ' Noted!'}
          </div>
          {challenge.explanation && (
            <p className="text-xs text-purple-950/80 font-medium leading-relaxed">
              {challenge.explanation}
            </p>
          )}
        </div>
      )}

      {isSkipped && (
        <div className="p-3 rounded-2xl bg-[#FFFDF9] border border-purple-200 text-xs font-semibold text-purple-800/70">
          {t('skippedGently', language)}
        </div>
      )}

      {/* Who Picked What Breakdown (hidden until current user answers, then revealed live) */}
      {(Array.isArray(challenge.options) && challenge.options.length > 0) ||
      questionAnswers.length > 0 ||
      completedUsers.length > 0 ? (
        <WhoPickedWhatBreakdown
          options={challenge.options || []}
          answers={questionAnswers}
          users={users}
          currentUserId={currentUserId}
          roomMemberTitles={roomMemberTitles}
          equippedRewardsByUser={equippedRewardsByUser}
          correctIndex={challenge.correctIndex}
          forceUnlocked={isCompleted}
          textResponses={completedUsers}
          language={language}
        />
      ) : null}

      {/* Interactive Emoji Cheers & Reactions on Challenge Progress */}
      {onSendReaction && (
        <div className="pt-2 border-t border-purple-100/70">
          <EmojiReactionBar
            compact
            label="Cheer:"
            reactions={reactions}
            currentUserId={currentUserId}
            onSendEmoji={(emoji) => {
              const otherResponder =
                completedUsers.find((c) => c.userId !== currentUserId)?.userId ||
                questionAnswers.find((a) => a.userId !== currentUserId)?.userId ||
                null
              onSendReaction({
                roomId,
                targetType: 'challenge',
                targetId: challenge.id,
                recipientUserId: otherResponder,
                emoji,
              })
            }}
          />
        </div>
      )}

      {/* Footer Actions */}
      {!isCompleted && !isSkipped && (
        <div className="flex items-center justify-between pt-2 border-t border-purple-100/70 text-xs">
          <span className="text-purple-900/60 font-semibold">
            {completedUsers.length}{' '}
            {completedUsers.length === 1 ? t('memberCompleted', language) : t('membersCompleted', language)}
          </span>
          <button
            type="button"
            disabled={roomPaused}
            onClick={() => onSkip(challenge.id)}
            className="cozy-btn inline-flex items-center gap-1 px-3 py-1 rounded-full text-purple-800/70 hover:bg-[#FFF5F8] hover:text-pink-700 font-bold cursor-pointer disabled:opacity-50"
          >
            <SkipForward className="w-3.5 h-3.5" /> {t('skipToday', language)}
          </button>
        </div>
      )}
    </div>
  )
}
