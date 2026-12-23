import React, { useState, useEffect } from 'react'
import { X, Send, Check, Users, Sparkles } from 'lucide-react'
import { t, getLocalizedLabel } from '../data/i18n'

export function ShareToRoomModal({
  open,
  onClose,
  item,
  rooms = [],
  language = 'en',
  onShare,
  onToast,
}) {
  const [selectedRoomIds, setSelectedRoomIds] = useState([])
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setSelectedRoomIds(rooms.length === 1 ? [rooms[0].id] : [])
      setNote('')
      setSubmitting(false)
    }
  }, [open, rooms])

  if (!open || !item) return null

  const toggleRoom = (roomId) => {
    setSelectedRoomIds((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (selectedRoomIds.length === 0 || submitting) return
    setSubmitting(true)
    const res = await onShare({
      roomIds: selectedRoomIds,
      category: item.category || 'did_you_know',
      title: item.title || '',
      content: item.content || '',
      note: note.trim(),
      metadata: item.metadata || {},
    })
    setSubmitting(false)
    if (res?.ok) {
      onToast?.(
        t('sharedToRoomsSuccess', language, { count: selectedRoomIds.length }),
        'success'
      )
      onClose()
    } else {
      onToast?.(res?.error || t('selectAtLeastOneRoom', language), 'info')
    }
  }

  const categoryBadgeLabel =
    item.category === 'news'
      ? t('khTabNews', language)
      : item.category === 'riddle'
        ? t('dailyRiddleTitle', language)
        : t('khTabFacts', language)

  return (
    <div className="fixed inset-0 z-50 bg-purple-950/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="cozy-card w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border-2 border-purple-200 bg-[#FFFDF9] p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-pop-in">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="sticker-badge inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
              <Sparkles className="w-3 h-3" /> {categoryBadgeLabel}
            </span>
            <h3 className="text-lg font-extrabold text-purple-950 leading-relaxed">
              {t('shareToRoomTitle', language)}
            </h3>
            <p className="text-xs text-purple-900/70 font-medium leading-relaxed">
              {t('shareToRoomSubtitle', language)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-[#FAF7F2] border border-purple-100 text-purple-800 hover:bg-[#FFF5F8] cursor-pointer"
            aria-label={t('closeBtn', language)}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Item Preview */}
        <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-purple-100 space-y-1">
          <p className="text-xs font-extrabold text-purple-950 leading-relaxed">{item.title}</p>
          <p className="text-xs text-purple-900/75 font-medium line-clamp-3 leading-relaxed">
            {item.content}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-purple-950">
                {t('selectRoomsLabel', language)}
              </label>
              {rooms.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedRoomIds(
                      selectedRoomIds.length === rooms.length ? [] : rooms.map((r) => r.id)
                    )
                  }
                  className="text-[11px] font-bold text-violet-700 hover:underline cursor-pointer"
                >
                  {selectedRoomIds.length === rooms.length
                    ? t('clearSelection', language)
                    : t('selectAllRooms', language)}
                </button>
              )}
            </div>

            {rooms.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#FFF5F8] border border-pink-200 text-xs font-semibold text-pink-900 text-center">
                {t('noRoomsToShare', language)}
              </div>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {rooms.map((room) => {
                  const checked = selectedRoomIds.includes(room.id)
                  const typeLabel = getLocalizedLabel(room.type || 'Family Room', language)
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => toggleRoom(room.id)}
                      className={`w-full flex items-center justify-between gap-3 p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        checked
                          ? 'bg-[#F7F3FF] border-violet-400 shadow-xs'
                          : 'bg-[#FFFDF9] border-purple-100 hover:border-purple-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                            checked
                              ? 'bg-violet-600 border-violet-600 text-white'
                              : 'border-purple-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-purple-950 truncate">
                            {room.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFF5F8] text-pink-700 border border-pink-200">
                              {typeLabel}
                            </span>
                            {room.code && (
                              <span className="text-[10px] font-bold text-purple-800/70">
                                #{room.code}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <Users className="w-4 h-4 text-purple-400 shrink-0" />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-extrabold text-purple-950 mb-1.5">
              {t('optionalNoteLabel', language)}
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={180}
              placeholder={t('optionalNotePlaceholder', language)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="cozy-btn px-4 py-2.5 rounded-full bg-[#FAF7F2] border border-purple-200 text-xs font-bold text-purple-900 cursor-pointer"
            >
              {t('cancelBtn', language)}
            </button>
            <button
              type="submit"
              disabled={selectedRoomIds.length === 0 || submitting}
              className="cozy-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? t('sharingNow', language) : t('shareNowBtn', language)}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
