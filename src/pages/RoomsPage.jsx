import React, { useEffect, useState } from 'react'
import {
  Users,
  Plus,
  KeyRound,
  Copy,
  Check,
  Settings,
  PauseCircle,
  PlayCircle,
  UserMinus,
  LogOut,
  Flame,
  Trophy,
  Sparkles,
  X,
  AlertCircle,
  Gift,
  CalendarHeart,
  BarChart2,
  ListChecks,
  ArrowLeft,
  ArrowRight,
  HeartHandshake,
  Crown,
  Palette,
  Lightbulb,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { CHALLENGE_CATEGORIES, ROOM_TYPES } from '../data/demoData'
import { localizeItem, t } from '../data/i18n'
import {
  getRoomChallengesForDate,
  getRoomMysteryForDate,
} from '../data/challengesData'
import {
  buildFriendsLeaderboard,
  getFamilyRoleMeta,
  normalizeRoomType,
  resolveMemberActiveTitle,
} from '../lib/roomHelpers'
import { AvatarBadge } from '../components/AvatarBadge'
import { GreetingBuddyMascot } from '../components/CuteMascots'
import { ChallengeCard } from '../components/ChallengeCard'
import { MysteryChallengePanel } from '../components/MysteryChallengePanel'
import { AiChallengeSuggestions } from '../components/AiChallengeSuggestions'
import { ReportContentModal } from '../components/ReportContentModal'
import { MemberTitleBadge } from '../components/MemberTitleBadge'
import { EmojiReactionBar } from '../components/EmojiReactionBar'
import { ThemeSelector } from '../components/ThemeSelector'

export function RoomsPage({ initialRoomId = null, resetSignal = 0 }) {
  const {
    state,
    todayKey,
    language,
    currentUser,
    allRoomUsers,
    userRooms,
    getWellnessForUser,
    createRoom,
    joinRoomByCode,
    updateRoomSettings,
    removeRoomMember,
    leaveRoom,
    completeRoomChallenge,
    skipRoomChallenge,
    createCustomChallenge,
    revealRoomMystery,
    participateRoomMystery,
    sendRoomReaction,
    dismissRoomAnnouncement,
    getRoomProgress,
    addToast,
  } = useApp()

  // Dedicated room view state: null = Room Directory ("YOUR ROOMS"), string = Dedicated Room Page
  const [activeRoomId, setActiveRoomId] = useState(initialRoomId || null)
  const [roomTab, setRoomTab] = useState('challenges') // 'challenges' | 'mystery' | 'weekly' | 'progress'
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [revealedSharedRiddles, setRevealedSharedRiddles] = useState({})
  const [joinCode, setJoinCode] = useState('')
  const [joinError, setJoinError] = useState('')

  // Create Room Modal
  const [createOpen, setCreateOpen] = useState(false)
  const [roomName, setRoomName] = useState('')
  const [roomType, setRoomType] = useState('Family Room')
  const [roomDesc, setRoomDesc] = useState('')
  const [autoCategories, setAutoCategories] = useState(true)
  const [selectedCats, setSelectedCats] = useState(CHALLENGE_CATEGORIES.map((c) => c.id))
  const [createError, setCreateError] = useState('')

  // Settings Modal
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editCats, setEditCats] = useState([])
  const [editAuto, setEditAuto] = useState(true)
  const [editRoomStreakEnabled, setEditRoomStreakEnabled] = useState(true)

  // Custom Challenge Form
  const [customTitle, setCustomTitle] = useState('')
  const [customCategory, setCustomCategory] = useState('fun_together')
  const [customPrompt, setCustomPrompt] = useState('')
  const [customError, setCustomError] = useState('')

  const [copiedCode, setCopiedCode] = useState('')
  const [reportTarget, setReportTarget] = useState(null)
  const [roomBusy, setRoomBusy] = useState(false)

  useEffect(() => {
    if (initialRoomId) {
      setActiveRoomId(initialRoomId)
      setRoomTab('challenges')
    }
  }, [initialRoomId])

  useEffect(() => {
    if (resetSignal > 0) {
      setActiveRoomId(null)
    }
  }, [resetSignal])

  const activeRoom = activeRoomId
    ? userRooms.find((r) => r.id === activeRoomId) || null
    : null

  const openDedicatedRoom = (roomId) => {
    setActiveRoomId(roomId)
    setRoomTab('challenges')
    setCategoryFilter('all')
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const today = todayKey
  const weeklyKey = `week-${today.slice(0, 7)}`

  const toggleCategory = (list, setter, catId) => {
    setter(list.includes(catId) ? list.filter((id) => id !== catId) : [...list, catId])
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    if (roomBusy) return
    setCreateError('')
    setRoomBusy(true)
    try {
      const res = await createRoom({
        name: roomName,
        type: roomType,
        description: roomDesc,
        autoSelectCategories: autoCategories,
        selectedCategories: selectedCats,
      })
      if (!res.ok) {
        setCreateError(res.error)
        return
      }
      setRoomName('')
      setRoomDesc('')
      setCreateOpen(false)
      openDedicatedRoom(res.room.id)
    } finally {
      setRoomBusy(false)
    }
  }

  const handleJoinSubmit = async (e) => {
    e.preventDefault()
    if (roomBusy) return
    setJoinError('')
    setRoomBusy(true)
    try {
      const res = await joinRoomByCode(joinCode)
      if (!res.ok) {
        setJoinError(res.error)
        return
      }
      setJoinCode('')
      openDedicatedRoom(res.room.id)
    } finally {
      setRoomBusy(false)
    }
  }

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      addToast(`Copied room code ${code}! Share it with family or friends.`, 'success')
      setTimeout(() => setCopiedCode(''), 2000)
    } catch {
      addToast(`Room code: ${code}`, 'info')
    }
  }

  const openSettings = (room) => {
    setEditName(room.name)
    setEditCats(room.selectedCategories)
    setEditAuto(room.autoSelectCategories)
    setEditRoomStreakEnabled(room.roomStreakEnabled)
    setSettingsOpen(true)
  }

  const handleSaveSettings = (e) => {
    e.preventDefault()
    if (!activeRoom) return
    if (editName.trim().length < 2) {
      addToast('Room name must be at least 2 characters.', 'error')
      return
    }
    updateRoomSettings(activeRoom.id, {
      name: editName.trim(),
      selectedCategories: editCats.length ? editCats : CHALLENGE_CATEGORIES.map((c) => c.id),
      autoSelectCategories: editAuto,
      roomStreakEnabled: editRoomStreakEnabled,
    })
    setSettingsOpen(false)
  }

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    if (!activeRoom) return
    setCustomError('')
    const res = createCustomChallenge({
      roomId: activeRoom.id,
      title: customTitle,
      categoryId: customCategory,
      prompt: customPrompt,
      points: 15,
    })
    if (!res.ok) {
      setCustomError(res.error)
      return
    }
    setCustomTitle('')
    setCustomPrompt('')
    setRoomTab('challenges')
  }

  const handleLeaveRoom = (roomId) => {
    leaveRoom(roomId)
    setActiveRoomId(null)
  }

  // Active Room Computed Data (only when inside a dedicated room page)
  const roomChallengesData = activeRoom
    ? getRoomChallengesForDate(activeRoom, today, state.customRoomChallenges, language)
    : null
  const roomMystery = activeRoom ? getRoomMysteryForDate(activeRoom, today, language) : null
  const roomProgress = activeRoom ? getRoomProgress(activeRoom.id) : null
  const roomKind = activeRoom ? normalizeRoomType(activeRoom.type) : 'family'

  const isMysteryRevealed = activeRoom
    ? Boolean(state.mysteryReveals[`${currentUser.id}:${activeRoom.id}:${today}`])
    : false

  const filteredDailyChallenges = roomChallengesData
    ? roomChallengesData.dailyChallenges.filter(
        (c) => categoryFilter === 'all' || c.categoryId === categoryFilter
      )
    : []

  const weeklyCompletion =
    activeRoom && roomChallengesData
      ? state.roomCompletions.find(
          (c) =>
            c.roomId === activeRoom.id &&
            c.userId === currentUser.id &&
            c.challengeId === roomChallengesData.weeklyChallenge.id &&
            c.dateKey === weeklyKey
        )
      : null

  const roomAnnouncements = activeRoom
    ? (state.roomTitleAnnouncements || []).filter((a) => a.roomId === activeRoom.id)
    : []
  const roomSharedFeed = activeRoom
    ? (state.roomSharedItems || []).filter((item) => item.roomId === activeRoom.id)
    : []

  const todayReactionsInRoom = activeRoom
    ? (state.roomReactions || []).filter(
        (r) => r.roomId === activeRoom.id && r.date === today
      )
    : []

  const todayAnswersInRoom = activeRoom
    ? (state.roomQuestionAnswers || []).filter(
        (a) => a.roomId === activeRoom.id && a.date === today
      )
    : []

  const roomTypeVisuals = {
    family: {
      badge: '🏠 Family Room',
      gradient: 'from-[#FFF5F8] via-[#FFFDF9] to-[#FFFBEB]',
      border: 'border-pink-200',
      accentText: 'text-pink-700',
    },
    friends: {
      badge: '🎉 Friends Room',
      gradient: 'from-[#F7F3FF] via-[#FFFDF9] to-[#FFF5F8]',
      border: 'border-violet-300',
      accentText: 'text-violet-700',
    },
    custom: {
      badge: '✨ Custom Room',
      gradient: 'from-[#EEFDF5] via-[#FFFDF9] to-[#F7F3FF]',
      border: 'border-emerald-200',
      accentText: 'text-emerald-700',
    },
  }[roomKind]

  const renderMemberReactions = (member) => {
    if (!activeRoom) return null
    const reactions = todayReactionsInRoom.filter(
      (r) => r.targetType === 'member_progress' && r.targetId === member.id
    )
    return (
      <EmojiReactionBar
        compact
        label={member.id === currentUser.id ? 'Cheers:' : 'Cheer / Nudge:'}
        reactions={reactions}
        currentUserId={currentUser.id}
        onSendEmoji={(emoji) =>
          sendRoomReaction({
            roomId: activeRoom.id,
            targetType: 'member_progress',
            targetId: member.id,
            recipientUserId: member.id,
            emoji,
          })
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* =====================================================================
          VIEW A: ROOM DIRECTORY ("YOUR ROOMS" + Join/Create Form)
         ===================================================================== */}
      {!activeRoom && (
        <>
          <div className="cozy-card p-6 border-2 border-pink-200/80 bg-gradient-to-r from-[#FFFDF9] via-[#FFF5F8] to-[#F7F3FF] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <GreetingBuddyMascot className="w-14 h-14 hidden sm:block" />
              <div className="space-y-1">
                <span className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
                  {t('friendsFamilyTogether', language)}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">
                  {t('myPrivateRooms', language)}
                </h1>
                <p className="text-sm text-purple-900/75 max-w-2xl font-medium">
                  {t('roomsSubtitle', language)}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <form onSubmit={handleJoinSubmit} className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <KeyRound className="w-4 h-4 text-violet-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => {
                      setJoinCode(e.target.value.toUpperCase())
                      setJoinError('')
                    }}
                    placeholder="Code (e.g. FAM2026)"
                    className="pl-9 pr-3 py-2.5 rounded-full bg-[#FFFDF9] border-2 border-purple-200 focus:border-pink-300 outline-none text-sm font-mono font-bold uppercase w-full min-w-0 sm:w-52 text-purple-950"
                  />
                </div>
                <button
                  type="submit"
                  disabled={roomBusy}
                  className="cozy-btn px-4 sm:px-5 py-2.5 rounded-full bg-[#EEFDF5] hover:bg-emerald-100 text-emerald-800 border-2 border-emerald-200 font-bold text-sm cursor-pointer shrink-0 disabled:opacity-60"
                >
                  {t('joinBtn', language)}
                </button>
              </form>

              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="cozy-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold text-sm shadow-md shadow-pink-200/70 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> {t('createRoomBtn', language)}
              </button>
            </div>
          </div>

          {joinError && (
            <div className="p-4 rounded-3xl bg-[#FFF5F7] border-2 border-pink-200 text-rose-800 text-sm font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{joinError}</span>
            </div>
          )}

          {userRooms.length === 0 ? (
            <div className="cozy-card p-10 border-2 border-purple-200 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#F7F3FF] border-2 border-purple-200 flex items-center justify-center mx-auto">
                <Users className="w-8 h-8 text-violet-600" />
              </div>
              <h2 className="text-xl font-extrabold text-purple-950">No rooms joined yet</h2>
              <p className="text-sm text-purple-900/75 max-w-md mx-auto font-medium">
                Create your first private Family, Friends, or Custom room, or try joining demo rooms with code{' '}
                <span className="font-mono font-extrabold text-violet-700">FAM2026</span> or{' '}
                <span className="font-mono font-extrabold text-violet-700">FRD2026</span>.
              </p>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="cozy-btn px-6 py-3 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white font-bold text-sm cursor-pointer"
              >
                Create Your First Room
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-purple-800/60">
                  YOUR ROOMS ({userRooms.length})
                </p>
                <span className="text-xs font-semibold text-purple-900/65">
                  Tap any room card to open its dedicated space
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {userRooms.map((room) => {
                  const prog = getRoomProgress(room.id)
                  const kind = normalizeRoomType(room.type)
                  const typeEmoji = kind === 'friends' ? '🎉' : kind === 'custom' ? '✨' : '🏠'
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => openDedicatedRoom(room.id)}
                      className="cozy-card cozy-btn w-full text-left p-5 rounded-3xl border-2 border-purple-200/80 hover:border-pink-300 flex flex-col justify-between gap-4 cursor-pointer"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span className="sticker-badge inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
                            <span>{typeEmoji}</span>
                            <span>{room.type}</span>
                          </span>
                          {room.isPaused ? (
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF7F2] text-purple-800 border border-purple-200">
                              Paused
                            </span>
                          ) : (
                            <span className="sticker-badge text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                              🔥 {room.currentStreak}d
                            </span>
                          )}
                        </div>

                        <h2 className="font-extrabold text-xl text-purple-950 truncate">{room.name}</h2>
                        <p className="text-xs text-purple-900/70 font-medium line-clamp-2">
                          {room.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-purple-100 flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-purple-900/70">
                          {room.memberIds.length} {room.memberIds.length === 1 ? 'member' : 'members'} •{' '}
                          {prog?.completionPct || 0}% today
                        </span>
                        <span className="inline-flex items-center gap-1 font-extrabold text-violet-700">
                          Open <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* =====================================================================
          VIEW B: DEDICATED FULL-SCREEN ROOM PAGE (CUSTOMIZED BY ROOM TYPE)
         ===================================================================== */}
      {activeRoom && roomChallengesData && roomMystery && roomProgress && (
        <div className="space-y-5 animate-pop-in">
          {/* Top Navigation Bar inside Dedicated Room */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveRoomId(null)}
              className="cozy-btn inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFDF9] border-2 border-purple-200 text-sm font-extrabold text-purple-950 hover:bg-[#F7F3FF] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-violet-600" />
              Back to Rooms
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openSettings(activeRoom)}
                className="cozy-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFFDF9] border-2 border-purple-200 text-xs font-extrabold text-violet-700 hover:bg-[#F7F3FF] cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5" /> Theme &amp; Room Settings
              </button>
            </div>
          </div>

          {/* Real-time Room Title Achievement Highlight Banner */}
          {roomAnnouncements.length > 0 && (
            <div className="space-y-2">
              {roomAnnouncements.slice(0, 2).map((ann) => (
                <div
                  key={ann.id}
                  className="animate-pop-in p-3.5 rounded-3xl bg-gradient-to-r from-[#FFFBEB] via-[#FFF5F8] to-[#F7F3FF] border-2 border-amber-200 flex items-center justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm font-extrabold text-purple-950">
                    <span className="text-lg" aria-hidden="true">🎉</span>
                    <span>
                      {ann.userName.split(' ')[0]} earned the title:{' '}
                      <span className="text-violet-700">{ann.title}</span>!
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissRoomAnnouncement(ann.id)}
                    className="p-1.5 rounded-full hover:bg-[#FFFDF9] text-purple-800/70 cursor-pointer"
                    aria-label="Dismiss announcement"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Dedicated Room Header Card (Customized by Room Type) */}
          <div
            className={`cozy-card p-6 border-2 ${roomTypeVisuals.border} bg-gradient-to-br ${roomTypeVisuals.gradient} space-y-5`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#FFFDF9] border border-purple-200 ${roomTypeVisuals.accentText}`}
                  >
                    {roomTypeVisuals.badge}
                  </span>
                  {activeRoom.isPaused && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                      Activities Paused
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">
                  {activeRoom.name}
                </h1>
                <p className="text-sm text-purple-900/75 font-medium">{activeRoom.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyCode(activeRoom.code)}
                  className="cozy-btn inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFDF9] hover:bg-purple-100 text-violet-800 border-2 border-purple-200 text-xs font-bold cursor-pointer"
                >
                  {copiedCode === activeRoom.code ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  Code: <span className="font-mono">{activeRoom.code}</span>
                </button>

                {activeRoom.creatorId === currentUser.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        updateRoomSettings(activeRoom.id, { isPaused: !activeRoom.isPaused })
                      }
                      className="cozy-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 border-amber-200 bg-[#FFFBEB] text-xs font-bold text-amber-900 cursor-pointer"
                    >
                      {activeRoom.isPaused ? (
                        <>
                          <PlayCircle className="w-4 h-4 text-emerald-600" /> Resume
                        </>
                      ) : (
                        <>
                          <PauseCircle className="w-4 h-4 text-amber-600" /> Pause
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openSettings(activeRoom)}
                      className="cozy-btn p-2 rounded-full border-2 border-purple-200 bg-[#FFFDF9] hover:bg-[#F7F3FF] text-violet-700 cursor-pointer"
                      title="Room Settings"
                      aria-label="Room Settings"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleLeaveRoom(activeRoom.id)}
                    className="cozy-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 border-pink-200 bg-[#FFF5F8] text-rose-700 text-xs font-bold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Leave Room
                  </button>
                )}
              </div>
            </div>

            {/* Compact Room KPIs */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-3xl bg-[#FFFDF9] border-2 border-purple-100">
                <div className="flex items-center gap-1 text-[11px] font-bold text-violet-700">
                  <Sparkles className="w-3.5 h-3.5" /> Room Points
                </div>
                <p className="text-xl sm:text-2xl font-extrabold text-purple-950 mt-0.5">
                  {activeRoom.totalPoints}
                </p>
              </div>
              <div className="p-3.5 rounded-3xl bg-[#FFFBEB] border-2 border-amber-100">
                <div className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                  <Flame className="w-3.5 h-3.5" /> Room Streak
                </div>
                <p className="text-xl sm:text-2xl font-extrabold text-purple-950 mt-0.5">
                  {activeRoom.roomStreakEnabled
                    ? `${activeRoom.currentStreak} ${activeRoom.currentStreak === 1 ? 'day' : 'days'}`
                    : 'Off'}
                </p>
              </div>
              <div className="p-3.5 rounded-3xl bg-[#EEFDF5] border-2 border-emerald-100">
                <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                  <Trophy className="w-3.5 h-3.5" /> Team Progress
                </div>
                <p className="text-xl sm:text-2xl font-extrabold text-purple-950 mt-0.5">
                  {roomProgress.completionPct}%
                </p>
              </div>
            </div>

            {/* Room Sub-Tabs */}
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { id: 'challenges', label: t('tabDailyChallenges', language), icon: ListChecks },
                { id: 'mystery', label: t('tabMysteryChallenge', language), icon: Gift },
                { id: 'weekly', label: t('tabWeeklyCustom', language), icon: CalendarHeart },
                { id: 'progress', label: t('tabProgressMembers', language), icon: BarChart2 },
              ].map((tab) => {
                const Icon = tab.icon
                const active = roomTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoomTab(tab.id)}
                    className={`cozy-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold border-2 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white border-transparent shadow-sm'
                        : 'bg-[#FFFDF9] text-purple-900 border-purple-100 hover:border-pink-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* =================================================================
              TAILORED ROOM-TYPE SPOTLIGHT SECTION
             ================================================================= */}
          {roomKind === 'family' && (
            <section className="grid lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 cozy-card p-5 border-2 border-pink-200/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="w-5 h-5 text-pink-600" />
                    <h2 className="text-base font-extrabold text-purple-950">
                      Family Roles &amp; Gentle Routine Check-Ins
                    </h2>
                  </div>
                  <span className="text-[11px] font-extrabold text-pink-700 bg-[#FFF5F8] px-3 py-1 rounded-full border border-pink-200">
                    Warm Family Space
                  </span>
                </div>

                <div className="space-y-2.5">
                  {roomProgress.members.map((member) => {
                    const roleMeta = getFamilyRoleMeta(member, activeRoom)
                    const activeTitle = resolveMemberActiveTitle({
                      member,
                      roomMemberTitles: state.roomMemberTitles,
                      equippedRewardsByUser: state.equippedRewardsByUser,
                    })
                    const w = getWellnessForUser(member.id)
                    const checkedInToday =
                      member.completedTodayCount > 0 ||
                      member.participatedMystery ||
                      Boolean(w?.sleepScheduleFollowed)

                    return (
                      <div
                        key={member.id}
                        className="p-3 rounded-2xl bg-[#FAF7F2] border border-purple-100 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <AvatarBadge avatarId={member.avatarId} size="sm" name={member.name} />
                            <span className="font-extrabold text-sm text-purple-950">
                              {member.name}
                            </span>
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFF5F8] text-pink-700 border border-pink-200">
                              {roleMeta.badge}
                            </span>
                            <MemberTitleBadge title={activeTitle} compact />
                          </div>
                          <span
                            className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                              checkedInToday
                                ? 'bg-[#EEFDF5] text-emerald-800 border-emerald-200'
                                : 'bg-[#FFFBEB] text-amber-800 border-amber-200'
                            }`}
                          >
                            {checkedInToday
                              ? `✓ ${member.completedTodayCount} activities today`
                              : 'Gentle check-in ready'}
                          </span>
                        </div>
                        {renderMemberReactions(member)}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 cozy-card p-5 border-2 border-amber-200/80 bg-gradient-to-br from-[#FFFBEB] to-[#FFFDF9] flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                    🏡 Shared Family Milestones
                  </span>
                  <h3 className="text-lg font-extrabold text-purple-950">
                    Growing Together at Home
                  </h3>
                  <p className="text-xs text-purple-900/75 font-medium leading-relaxed">
                    Every family riddle, water sip, and evening chat keeps your shared{' '}
                    <span className="font-extrabold text-amber-800">
                      {activeRoom.currentStreak}-day streak
                    </span>{' '}
                    glowing with zero stress.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeRoom.achievements.map((ach) => (
                      <span
                        key={ach}
                        className="sticker-badge text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#FFFDF9] text-amber-900 border border-amber-200"
                      >
                        🏆 {ach}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-[#FFFDF9] border border-amber-200 text-xs font-bold text-purple-950">
                  Team Goal Today: {roomProgress.completedSlots}/{roomProgress.totalPossible} shared activities ({roomProgress.completionPct}%)
                </div>
              </div>
            </section>
          )}

          {roomKind === 'friends' && (
            <section className="cozy-card p-5 border-2 border-violet-300 bg-gradient-to-r from-[#F7F3FF] via-[#FFFDF9] to-[#FFF5F8] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-500" />
                  <div>
                    <h2 className="text-base font-extrabold text-purple-950">
                      Live Friends Leaderboard &amp; Head-to-Head Progress
                    </h2>
                    <p className="text-xs text-purple-900/70 font-medium">
                      Ranked by today&apos;s room points, streaks &amp; total score — cheer or nudge your crew!
                    </p>
                  </div>
                </div>
                <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                  ⚡ Friendly Competition
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                {buildFriendsLeaderboard(roomProgress.members).map((member, idx) => {
                  const activeTitle = resolveMemberActiveTitle({
                    member,
                    roomMemberTitles: state.roomMemberTitles,
                    equippedRewardsByUser: state.equippedRewardsByUser,
                  })
                  const pct = Math.min(
                    100,
                    Math.round(
                      (member.completedTodayCount /
                        Math.max(1, roomProgress.dailyChallenges.length)) *
                        100
                    )
                  )
                  const rankMedal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`

                  return (
                    <div
                      key={member.id}
                      className={`p-4 rounded-3xl border-2 space-y-2.5 ${
                        idx === 0
                          ? 'bg-[#FFFDF9] border-amber-300 shadow-sm'
                          : 'bg-[#FAF7F2] border-purple-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-lg font-extrabold shrink-0">{rankMedal}</span>
                          <AvatarBadge avatarId={member.avatarId} size="sm" name={member.name} />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-extrabold text-sm text-purple-950 truncate">
                                {member.name}
                              </span>
                              <MemberTitleBadge title={activeTitle} compact />
                            </div>
                            <p className="text-[11px] font-bold text-purple-900/65">
                              🔥 {member.currentStreak || 0}d streak • {member.points || 0} total pts
                            </p>
                          </div>
                        </div>
                        <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200 shrink-0">
                          +{member.todayRoomPts} today
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold text-purple-900/70">
                          <span>Head-to-Head Daily Progress</span>
                          <span>
                            {member.completedTodayCount}/{roomProgress.dailyChallenges.length} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#FFFDF9] border border-purple-100 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-violet-500 to-pink-400 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {renderMemberReactions(member)}
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {roomKind === 'custom' && (
            <section className="grid lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 cozy-card p-5 border-2 border-emerald-200 bg-gradient-to-br from-[#EEFDF5] to-[#FFFDF9] space-y-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  ✨ Custom Room Focus
                </span>
                <h2 className="text-lg font-extrabold text-purple-950">{activeRoom.name}</h2>
                <p className="text-xs text-purple-900/80 font-medium leading-relaxed">
                  {activeRoom.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(activeRoom.selectedCategories || []).map((catId) => {
                    const cat = CHALLENGE_CATEGORIES.find((c) => c.id === catId)
                    if (!cat) return null
                    return (
                      <span
                        key={cat.id}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FFFDF9] border border-emerald-200 text-emerald-800"
                      >
                        {cat.emoji} {cat.name}
                      </span>
                    )
                  })}
                </div>
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setRoomTab('weekly')}
                    className="cozy-btn px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-white text-xs font-bold cursor-pointer"
                  >
                    + Add Custom Challenge ({state.customRoomChallenges.filter((c) => c.roomId === activeRoom.id).length})
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 cozy-card p-5 border-2 border-purple-200/80 space-y-3">
                <h2 className="text-base font-extrabold text-purple-950">
                  Active Member Check-Ins ({roomProgress.members.length})
                </h2>
                <div className="space-y-2.5">
                  {roomProgress.members.map((member) => {
                    const activeTitle = resolveMemberActiveTitle({
                      member,
                      roomMemberTitles: state.roomMemberTitles,
                      equippedRewardsByUser: state.equippedRewardsByUser,
                    })
                    return (
                      <div
                        key={member.id}
                        className="p-3 rounded-2xl bg-[#FAF7F2] border border-purple-100 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <AvatarBadge avatarId={member.avatarId} size="sm" name={member.name} />
                            <span className="font-extrabold text-sm text-purple-950">
                              {member.name}
                            </span>
                            <MemberTitleBadge title={activeTitle} compact />
                          </div>
                          <span className="text-xs font-extrabold text-violet-700">
                            {member.completedTodayCount} done • +{member.todayRoomPts} pts
                          </span>
                        </div>
                        {renderMemberReactions(member)}
                      </div>
                    )
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Shared by Mates — Knowledge Feed */}
          <section className="cozy-card p-5 border-2 border-purple-200/80 bg-gradient-to-br from-[#FFFDF9] via-[#F7F3FF]/60 to-[#FFF5F8]/60 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                <div>
                  <h2 className="text-base font-extrabold text-purple-950 leading-relaxed">
                    {t('sharedByMatesTitle', language)}
                  </h2>
                  <p className="text-xs text-purple-900/70 font-medium leading-relaxed">
                    {t('sharedByMatesSub', language)}
                  </p>
                </div>
              </div>
              <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
                {roomSharedFeed.length} {t('sharedItemsCount', language)}
              </span>
            </div>

            {roomSharedFeed.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-purple-100 text-xs font-semibold text-purple-900/70 leading-relaxed">
                {t('noSharedItemsYet', language)}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-3">
                {roomSharedFeed.slice(0, 6).map((item) => {
                  const sharer = allRoomUsers.find((u) => u.id === item.sharedBy)
                  const sharerDisplay = sharer?.name || item.sharerName || 'Mate'
                  const catLabel =
                    item.category === 'news'
                      ? t('khTabNews', language)
                      : item.category === 'riddle'
                        ? t('dailyRiddleTitle', language)
                        : t('khTabFacts', language)
                  const itemReactions = todayReactionsInRoom.filter(
                    (r) => r.targetType === 'shared_item' && r.targetId === item.id
                  )
                  const quickEmojis = ['❤️', '🤯', '💡']
                  const isRiddleOpen = Boolean(revealedSharedRiddles[item.id])

                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-3xl bg-[#FFFDF9] border-2 border-purple-100 space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <AvatarBadge
                              avatarId={sharer?.avatarId || 'av-lotus'}
                              size="sm"
                              name={sharerDisplay}
                            />
                            <span className="text-xs font-extrabold text-purple-950 truncate">
                              {sharerDisplay.split(' ')[0]}
                            </span>
                          </div>
                          <span className="sticker-badge text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFF5F8] text-pink-700 border border-pink-200 shrink-0">
                            {catLabel}
                          </span>
                        </div>

                        <h3 className="text-sm font-extrabold text-purple-950 leading-relaxed">
                          {item.title}
                        </h3>
                        <p className="text-xs text-purple-900/80 font-medium leading-relaxed">
                          {item.content}
                        </p>

                        {item.note && (
                          <p className="text-xs font-semibold text-violet-900 bg-[#F7F3FF] px-3 py-2 rounded-2xl border border-purple-100 leading-relaxed">
                            💬 &ldquo;{item.note}&rdquo;
                          </p>
                        )}

                        {item.metadata?.answer && (
                          <div>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedSharedRiddles((prev) => ({
                                  ...prev,
                                  [item.id]: !prev[item.id],
                                }))
                              }
                              className="text-[11px] font-extrabold text-emerald-700 hover:underline cursor-pointer"
                            >
                              {isRiddleOpen
                                ? `${t('answerLabel', language)} ${item.metadata.answer}`
                                : t('revealAnswer', language)}
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-purple-100/80">
                        <div className="flex items-center gap-1.5">
                          {quickEmojis.map((emoji) => {
                            const count = itemReactions.filter((r) => r.emoji === emoji).length
                            const mine = itemReactions.some(
                              (r) => r.emoji === emoji && r.senderId === currentUser.id
                            )
                            return (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() =>
                                  sendRoomReaction({
                                    roomId: activeRoom.id,
                                    targetType: 'shared_item',
                                    targetId: item.id,
                                    recipientUserId:
                                      item.sharedBy !== currentUser.id ? item.sharedBy : null,
                                    emoji,
                                  })
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                  mine
                                    ? 'bg-[#FFF5F8] border-pink-300 text-pink-700'
                                    : 'bg-[#FAF7F2] border-purple-100 text-purple-900 hover:border-purple-300'
                                }`}
                              >
                                <span>{emoji}</span>
                                {count > 0 && <span className="text-[10px]">{count}</span>}
                              </button>
                            )
                          })}
                        </div>
                        <span className="text-[10px] font-semibold text-purple-900/50">
                          {item.createdAt ? String(item.createdAt).slice(0, 10) : today}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Paused Notice */}
          {activeRoom.isPaused && (
            <div className="p-4 rounded-3xl bg-[#FFFBEB] border-2 border-amber-200 text-amber-900 text-sm font-semibold">
              This room&apos;s activities are gently paused right now. Everyone&apos;s streaks and
              badges stay completely safe until you resume!
            </div>
          )}

          {/* TAB 1: Shared Daily Challenges (All 5 Categories) */}
          {roomTab === 'challenges' && (
            <div className="space-y-4">
              <div className="p-4 rounded-3xl bg-gradient-to-r from-[#F7F3FF] via-[#FFF5F8] to-[#EEFDF5] border-2 border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-bold text-purple-950">
                  Identical challenge set shared by all {activeRoom.memberIds.length} members of{' '}
                  <span className="text-violet-700">{activeRoom.name}</span> today.
                </p>
                <span className="text-xs font-extrabold text-pink-700">
                  Recommended: Pick 2–3 • All optional
                </span>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`sticker-badge px-3.5 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                    categoryFilter === 'all'
                      ? 'bg-purple-950 text-white border-purple-950'
                      : 'bg-[#FFFDF9] text-purple-900 border-purple-100'
                  }`}
                >
                  {t('allCategories', language)} ({roomChallengesData.dailyChallenges.length})
                </button>
                {CHALLENGE_CATEGORIES.map((rawCat) => {
                  const cat = localizeItem(rawCat, language)
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      className={`sticker-badge px-3.5 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                        categoryFilter === cat.id
                          ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white border-transparent'
                          : 'bg-[#FFFDF9] text-purple-900 border-purple-100'
                      }`}
                    >
                      {cat.emoji} {cat.name}
                    </button>
                  )
                })}
              </div>

              {/* Challenge Cards */}
              <div className="space-y-4">
                {filteredDailyChallenges.length === 0 ? (
                  <div className="cozy-card p-8 border-2 border-purple-100 text-center text-sm font-semibold text-purple-900/70">
                    No challenges in this filter today. Try selecting &ldquo;All Categories&rdquo; or add a custom challenge!
                  </div>
                ) : (
                  filteredDailyChallenges.map((challenge) => {
                    const memberComps = state.roomCompletions.filter(
                      (c) =>
                        c.roomId === activeRoom.id &&
                        c.challengeId === challenge.id &&
                        c.dateKey === today
                    )
                    const myComp = memberComps.find((c) => c.userId === currentUser.id)
                    const qAnswers = todayAnswersInRoom.filter((a) => a.questionId === challenge.id)
                    const qReactions = todayReactionsInRoom.filter(
                      (r) => r.targetType === 'challenge' && r.targetId === challenge.id
                    )

                    return (
                      <ChallengeCard
                        key={challenge.id}
                        challenge={challenge}
                        roomId={activeRoom.id}
                        currentUserId={currentUser.id}
                        language={language}
                        roomPaused={activeRoom.isPaused}
                        completion={myComp}
                        memberCompletions={memberComps}
                        questionAnswers={qAnswers}
                        reactions={qReactions}
                        roomMemberTitles={state.roomMemberTitles}
                        equippedRewardsByUser={state.equippedRewardsByUser}
                        users={allRoomUsers}
                        onComplete={({
                          challengeId,
                          responseText,
                          points,
                          selectedOption,
                          selectedIndex,
                        }) =>
                          completeRoomChallenge({
                            roomId: activeRoom.id,
                            challengeId,
                            responseText,
                            selectedOption,
                            selectedIndex,
                            points,
                          })
                        }
                        onSkip={(challengeId) =>
                          skipRoomChallenge({ roomId: activeRoom.id, challengeId })
                        }
                        onSendReaction={sendRoomReaction}
                        onReport={(ch) =>
                          setReportTarget({
                            targetType: ch.isCustom ? 'Custom Room Challenge' : 'Room Challenge',
                            targetId: ch.id,
                          })
                        }
                      />
                    )
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Mystery Challenge of the Day */}
          {roomTab === 'mystery' && (
            <MysteryChallengePanel
              room={activeRoom}
              mystery={roomMystery}
              language={language}
              isRevealed={isMysteryRevealed}
              participants={roomProgress.mysteryParticipants}
              questionAnswers={todayAnswersInRoom.filter(
                (a) => a.questionId === roomMystery.mysteryId
              )}
              reactions={todayReactionsInRoom.filter(
                (r) => r.targetType === 'mystery' && r.targetId === roomMystery.mysteryId
              )}
              roomMemberTitles={state.roomMemberTitles}
              equippedRewardsByUser={state.equippedRewardsByUser}
              users={allRoomUsers}
              currentUserId={currentUser.id}
              onReveal={() => revealRoomMystery(activeRoom.id)}
              onParticipate={participateRoomMystery}
              onSendReaction={sendRoomReaction}
            />
          )}

          {/* TAB 3: Weekly Challenge + Create Custom Challenge */}
          {roomTab === 'weekly' && (
            <div className="space-y-5">
              {/* Weekly Challenge Card */}
              <div className="cozy-card p-6 border-2 border-amber-200 bg-gradient-to-br from-[#FFFBEB] to-[#FFFDF9] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#FEF3C7] text-amber-900 border border-amber-200">
                    🗓️ Weekly Shared Challenge
                  </span>
                  <span className="text-xs font-extrabold text-amber-800">
                    +{roomChallengesData.weeklyChallenge.points} pts
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-purple-950">
                  {roomChallengesData.weeklyChallenge.title}
                </h3>
                <p className="text-sm text-purple-950/80 font-medium">
                  {roomChallengesData.weeklyChallenge.description}
                </p>

                {weeklyCompletion?.status === 'completed' ? (
                  <div className="p-3.5 rounded-2xl bg-[#EEFDF5] border-2 border-emerald-200 text-xs font-extrabold text-emerald-800 inline-flex items-center gap-2">
                    <Check className="w-4 h-4" /> Completed this week! Wonderful teamwork.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={activeRoom.isPaused}
                      onClick={() =>
                        completeRoomChallenge({
                          roomId: activeRoom.id,
                          challengeId: roomChallengesData.weeklyChallenge.id,
                          responseText: 'Enjoyed this weekly challenge!',
                          points: roomChallengesData.weeklyChallenge.points,
                          isWeekly: true,
                        })
                      }
                      className="cozy-btn px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
                    >
                      Mark Weekly Challenge Complete
                    </button>
                  </div>
                )}
              </div>

              {/* Create Custom Room Challenge */}
              <form
                onSubmit={handleCustomSubmit}
                className="cozy-card p-6 border-2 border-purple-200/90 space-y-4"
              >
                <div>
                  <h3 className="text-lg font-extrabold text-purple-950">
                    Create a Custom Challenge for {activeRoom.name}
                  </h3>
                  <p className="text-xs font-medium text-purple-900/70">
                    Any custom question, riddle, or family prompt you add here appears for every member of this room!
                  </p>
                </div>

                {customError && (
                  <div className="p-3 rounded-2xl bg-[#FFF5F7] border border-pink-200 text-xs font-bold text-rose-800">
                    {customError}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-purple-950 mb-1">
                      Challenge Title
                    </label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="e.g. Share a Favorite Monsoon Memory"
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-purple-950 mb-1">
                      Category
                    </label>
                    <select
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-medium"
                    >
                      {CHALLENGE_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.emoji} {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-purple-950 mb-1">
                    Prompt or Question
                  </label>
                  <textarea
                    rows={2}
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="Write a warm, fun prompt for your room..."
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="cozy-btn px-6 py-2.5 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white text-sm font-bold cursor-pointer"
                >
                  ✨ Add Shared Custom Challenge
                </button>
              </form>

              <AiChallengeSuggestions room={activeRoom} />
            </div>
          )}

          {/* TAB 4: Individual & Combined Progress + Members + Titles + Emoji Cheers + Achievements */}
          {roomTab === 'progress' && (
            <div className="space-y-5">
              {/* Combined Room Progress */}
              <div className="cozy-card p-6 border-2 border-emerald-200 bg-gradient-to-r from-[#EEFDF5] via-[#FFFDF9] to-[#F7F3FF] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-purple-950">
                    Combined Room Progress Today
                  </h3>
                  <span className="text-sm font-extrabold text-emerald-700">
                    {roomProgress.completedSlots} / {roomProgress.totalPossible} activities ({roomProgress.completionPct}%)
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[#FFFDF9] border border-emerald-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 via-teal-400 to-violet-400 rounded-full transition-all"
                    style={{ width: `${roomProgress.completionPct}%` }}
                  />
                </div>
                <p className="text-xs font-bold text-emerald-800">
                  🌟 Great teamwork! Your room explored new facts, solved challenges, and grew together today.
                </p>
              </div>

              {/* Individual Member Progress with Room-Wide Titles & Emoji Reactions */}
              <div className="cozy-card p-6 border-2 border-purple-200/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-purple-950">
                    Individual Member Progress ({roomProgress.members.length})
                  </h3>
                  <span className="text-xs font-semibold text-purple-900/60">
                    Share code{' '}
                    <span className="font-mono font-extrabold text-violet-700">
                      {activeRoom.code}
                    </span>{' '}
                    to invite
                  </span>
                </div>

                <div className="space-y-3">
                  {roomProgress.members.map((member) => {
                    const isCreator = member.id === activeRoom.creatorId
                    const canRemove = activeRoom.creatorId === currentUser.id && !isCreator
                    const activeTitle = resolveMemberActiveTitle({
                      member,
                      roomMemberTitles: state.roomMemberTitles,
                      equippedRewardsByUser: state.equippedRewardsByUser,
                    })

                    return (
                      <div
                        key={member.id}
                        className="p-4 rounded-3xl bg-[#FAF7F2] border-2 border-purple-100 space-y-2.5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <AvatarBadge avatarId={member.avatarId} size="md" name={member.name} />
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-extrabold text-sm text-purple-950 truncate">
                                  {member.name}
                                </p>
                                {isCreator && (
                                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFF5F8] text-pink-700 border border-pink-200">
                                    Creator
                                  </span>
                                )}
                                <MemberTitleBadge title={activeTitle} />
                              </div>
                              <p className="text-xs font-semibold text-purple-900/65">
                                {member.category} • {member.completedTodayCount} challenges today •{' '}
                                {member.participatedMystery ? '🎁 Mystery ✓' : 'Mystery optional'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-2">
                            <span className="sticker-badge text-xs font-extrabold px-3 py-1 rounded-full bg-[#F7F3FF] text-violet-800 border border-purple-200">
                              +{member.todayRoomPts} pts today
                            </span>
                            {canRemove && (
                              <button
                                type="button"
                                onClick={() => removeRoomMember(activeRoom.id, member.id)}
                                className="cozy-btn p-2 rounded-full text-purple-700/60 hover:text-rose-600 hover:bg-[#FFF5F8] cursor-pointer"
                                title={`Remove ${member.name}`}
                              >
                                <UserMinus className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {renderMemberReactions(member)}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Room Achievements */}
              <div className="cozy-card p-6 border-2 border-amber-200/80 space-y-3">
                <h3 className="text-base font-extrabold text-purple-950">
                  Room Achievements ({activeRoom.achievements.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {activeRoom.achievements.map((ach) => (
                    <span
                      key={ach}
                      className="sticker-badge text-xs font-extrabold px-4 py-2 rounded-full bg-[#FFFBEB] text-amber-900 border-2 border-amber-200"
                    >
                      🏆 {ach}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Room Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/35 backdrop-blur-xs">
          <form
            onSubmit={handleCreateSubmit}
            className="cozy-card max-w-lg w-full p-6 border-2 border-pink-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-pop-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-purple-950">Create a Private Room</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-2 rounded-full hover:bg-[#FFF5F8] cursor-pointer"
              >
                <X className="w-5 h-5 text-purple-900" />
              </button>
            </div>

            {createError && (
              <div className="p-3 rounded-2xl bg-[#FFF5F7] border-2 border-pink-200 text-rose-800 text-xs font-semibold">
                {createError}
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-purple-950 mb-1.5">Room Name</label>
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g. Sunday Chai Circle"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-purple-950 mb-2">Room Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {ROOM_TYPES.map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => setRoomType(rt.id)}
                    className={`cozy-btn p-3 rounded-2xl border-2 text-left cursor-pointer ${
                      roomType === rt.id
                        ? 'bg-[#F7F3FF] border-violet-400 ring-2 ring-pink-200/70'
                        : 'bg-[#FAF7F2] border-purple-100'
                    }`}
                  >
                    <div className="font-extrabold text-xs text-purple-950">
                      {rt.emoji} {rt.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-purple-950 mb-1.5">
                Description (optional)
              </label>
              <input
                type="text"
                value={roomDesc}
                onChange={(e) => setRoomDesc(e.target.value)}
                placeholder="A cozy space to share daily challenges"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-purple-950">
                  Challenge Categories (All 5 available)
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoCategories}
                    onChange={(e) => setAutoCategories(e.target.checked)}
                    className="rounded accent-violet-600"
                  />
                  Auto daily selection
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {CHALLENGE_CATEGORIES.map((cat) => {
                  const active = selectedCats.includes(cat.id)
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(selectedCats, setSelectedCats, cat.id)}
                      className={`sticker-badge px-3.5 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white border-transparent'
                          : 'bg-[#FAF7F2] text-purple-900 border-purple-100'
                      }`}
                    >
                      {cat.emoji} {cat.name}
                    </button>
                  )
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={roomBusy}
              className="cozy-btn w-full py-3 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold text-sm shadow-md shadow-pink-200/70 cursor-pointer disabled:opacity-60"
            >
              {roomBusy ? 'Creating Room...' : 'Generate Unique Code & Create Room'}
            </button>
          </form>
        </div>
      )}

      {/* Room Settings & Theme Modal */}
      {settingsOpen && activeRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/35 backdrop-blur-xs">
          <form
            onSubmit={handleSaveSettings}
            className="cozy-card max-w-lg w-full p-6 border-2 border-purple-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-pop-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-purple-950">Room Settings &amp; Theme</h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-2 rounded-full hover:bg-[#FFF5F8] cursor-pointer"
              >
                <X className="w-5 h-5 text-purple-900" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-purple-950">App &amp; Room Theme</label>
              <ThemeSelector variant="cards" />
            </div>

            {activeRoom.creatorId === currentUser.id && (
              <>
                <div>
                  <label className="block text-sm font-bold text-purple-950 mb-1.5">Room Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-purple-950">Categories</label>
                  <div className="flex flex-wrap gap-2">
                    {CHALLENGE_CATEGORIES.map((cat) => {
                      const active = editCats.includes(cat.id)
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(editCats, setEditCats, cat.id)}
                          className={`sticker-badge px-3 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                            active
                              ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white border-transparent'
                              : 'bg-[#FAF7F2] text-purple-900 border-purple-100'
                          }`}
                        >
                          {cat.emoji} {cat.name}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F7F3FF] border border-purple-100 text-sm font-bold text-purple-950 cursor-pointer">
                  <span>Automatic daily selection</span>
                  <input
                    type="checkbox"
                    checked={editAuto}
                    onChange={(e) => setEditAuto(e.target.checked)}
                    className="accent-violet-600 w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FFFBEB] border border-amber-100 text-sm font-bold text-purple-950 cursor-pointer">
                  <span>Enable shared room streak</span>
                  <input
                    type="checkbox"
                    checked={editRoomStreakEnabled}
                    onChange={(e) => setEditRoomStreakEnabled(e.target.checked)}
                    className="accent-violet-600 w-4 h-4"
                  />
                </label>

                <button
                  type="submit"
                  className="cozy-btn w-full py-3 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white font-bold text-sm cursor-pointer"
                >
                  Save Room Changes
                </button>
              </>
            )}
          </form>
        </div>
      )}

      {/* Report Content Modal */}
      <ReportContentModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType={reportTarget?.targetType}
        targetId={reportTarget?.targetId}
      />
    </div>
  )
}
