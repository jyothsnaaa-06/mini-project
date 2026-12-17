import React, { useEffect, useState, useCallback } from 'react'
import { Sparkles, Check, X, Pencil, RefreshCw } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { AI_SUGGESTION_POOL } from '../data/rewardsAndStoreData'
import { CHALLENGE_CATEGORIES } from '../data/demoData'
import { localizeItem, t } from '../data/i18n'
import { isLiveAiConfigured, fetchAiChallengeSuggestions } from '../lib/liveIntegrations'

export function AiChallengeSuggestions({ room }) {
  const { state, currentUser, language, createCustomChallenge, rejectAiSuggestion } = useApp()
  const [difficulty, setDifficulty] = useState('Beginner')
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editPrompt, setEditPrompt] = useState('')
  const [liveSuggestions, setLiveSuggestions] = useState([])
  const [loadingLive, setLoadingLive] = useState(false)
  const [usingLive, setUsingLive] = useState(false)

  const loadLiveAi = useCallback(async () => {
    if (!isLiveAiConfigured) {
      setUsingLive(false)
      setLiveSuggestions([])
      return
    }
    setLoadingLive(true)
    const res = await fetchAiChallengeSuggestions({
      interests: currentUser.interests || [],
      difficulty,
      language,
    })
    setLoadingLive(false)
    if (res.ok && res.suggestions.length > 0) {
      setLiveSuggestions(res.suggestions)
      setUsingLive(true)
    } else {
      setUsingLive(false)
      setLiveSuggestions([])
    }
  }, [currentUser.interests, difficulty, language])

  useEffect(() => {
    loadLiveAi()
  }, [loadLiveAi])

  // Match up to 2 suggestions tailored to user interests & difficulty, avoiding rejected/already added
  const existingTitles = new Set(state.customRoomChallenges.map((c) => c.title.toLowerCase()))
  const sourcePool = usingLive ? liveSuggestions : AI_SUGGESTION_POOL
  const suggestions = sourcePool
    .filter(
      (s) =>
        !state.rejectedAiIds.includes(s.id) &&
        !existingTitles.has((s.title || '').toLowerCase()) &&
        (usingLive ||
          s.difficulty === difficulty ||
          (s.interests || []).some((i) => (currentUser.interests || []).includes(i)))
    )
    .slice(0, 2)
    .map((s) => localizeItem(s, language))

  const handleAccept = (sug, customTitle = sug.title, customPrompt = sug.prompt) => {
    if (!room) return
    createCustomChallenge({
      roomId: room.id,
      title: customTitle,
      categoryId: sug.categoryId,
      prompt: customPrompt,
      points: sug.points,
    })
    setEditingId(null)
  }

  return (
    <div className="cozy-card p-5 border-2 border-purple-200/90 bg-gradient-to-br from-[#F7F3FF] via-[#FFFDF9] to-[#FFF5F8] space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="sticker-badge inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full bg-[#FFFDF9] text-violet-700 border border-purple-200">
            <Sparkles className="w-3.5 h-3.5 text-pink-500" />
            {usingLive ? t('aiAssistantTag', language) : t('aiDemoTag', language)}
          </span>
          <h3 className="text-base font-extrabold text-purple-950 mt-1">
            {t('tailoredIdeasFor', language, { room: room ? room.name : 'Your Day' })}
          </h3>
        </div>

        <div className="flex items-center gap-2 self-start">
          {isLiveAiConfigured && (
            <button
              type="button"
              onClick={loadLiveAi}
              disabled={loadingLive}
              className="cozy-btn p-2 rounded-full bg-[#FFFDF9] border border-purple-200 text-violet-700 cursor-pointer disabled:opacity-50"
              title="Refresh AI ideas"
              aria-label="Refresh AI ideas"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingLive ? 'animate-spin' : ''}`} />
            </button>
          )}
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-[#FFFDF9] border border-purple-200 text-xs font-bold text-purple-950"
            aria-label="Preferred suggestion difficulty"
          >
            <option value="Beginner">Gentle (Beginner)</option>
            <option value="Intermediate">Curious (Intermediate)</option>
            <option value="Advanced">Brainy (Advanced)</option>
          </select>
        </div>
      </div>

      {suggestions.length === 0 ? (
        <p className="text-xs font-semibold text-purple-900/70">
          You&apos;ve explored or added all current suggestions for this filter—try another difficulty or create your own!
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {suggestions.map((sug) => {
            const rawCat = CHALLENGE_CATEGORIES.find((c) => c.id === sug.categoryId)
            const cat = rawCat ? localizeItem(rawCat, language) : null
            const isEditing = editingId === sug.id
            return (
              <div
                key={sug.id}
                className="p-4 rounded-3xl bg-[#FFFDF9] border-2 border-purple-100 flex flex-col justify-between gap-3"
              >
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-purple-200 text-xs font-bold"
                    />
                    <textarea
                      rows={2}
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-purple-200 text-xs font-medium"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleAccept(sug, editTitle, editPrompt)}
                        className="px-3 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                      >
                        {t('saveAndAddBtn', language)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                      >
                        {t('cancelBtn', language)}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1">
                      <span className="text-[11px] font-extrabold text-pink-600">
                        {cat?.emoji} {cat?.name} • {sug.difficulty}
                      </span>
                      <h4 className="font-extrabold text-sm text-purple-950">{sug.title}</h4>
                      <p className="text-xs text-purple-900/75 font-medium leading-relaxed">
                        {sug.prompt}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-purple-100">
                      <button
                        type="button"
                        disabled={!room}
                        onClick={() => handleAccept(sug)}
                        className="cozy-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" /> {t('acceptBtn', language)}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(sug.id)
                          setEditTitle(sug.title)
                          setEditPrompt(sug.prompt)
                        }}
                        className="cozy-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 text-xs font-bold cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" /> {t('customizeBtn', language)}
                      </button>
                      <button
                        type="button"
                        onClick={() => rejectAiSuggestion(sug.id)}
                        className="cozy-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFF5F8] text-rose-700 border border-pink-200 text-xs font-bold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> {t('skipBtn', language)}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
