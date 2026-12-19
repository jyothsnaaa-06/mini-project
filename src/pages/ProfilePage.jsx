import React, { useState } from 'react'
import { Save, Bell, Shield, RotateCcw, Check, Languages, Palette } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { AVATAR_OPTIONS, INTEREST_OPTIONS, USER_CATEGORIES } from '../data/demoData'
import { SUPPORTED_LANGUAGES, localizeItem, t } from '../data/i18n'
import { AvatarBadge } from '../components/AvatarBadge'
import { ThemeSelector } from '../components/ThemeSelector'
import { InstallAppButton } from '../components/InstallAppButton'

export function ProfilePage() {
  const { state, currentUser, language, setLanguage, updateProfile, resetDemoData } = useApp()
  const equipped = state.equippedRewardsByUser?.[currentUser.id] || {}

  const [name, setName] = useState(currentUser.name)
  const [bio, setBio] = useState(currentUser.bio || '')
  const [category, setCategory] = useState(currentUser.category)
  const [avatarId, setAvatarId] = useState(currentUser.avatarId)
  const [interests, setInterests] = useState(currentUser.interests || [])
  const [notifPrefs, setNotifPrefs] = useState(currentUser.notificationPrefs)
  const [privacyPrefs, setPrivacyPrefs] = useState(currentUser.privacyPrefs)

  const toggleInterest = (id) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleNotifCat = (key) => {
    setNotifPrefs((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [key]: !prev.categories[key],
      },
    }))
  }

  const handleSave = (e) => {
    e.preventDefault()
    updateProfile({
      name,
      bio,
      category,
      avatarId,
      preferredLanguage: language,
      interests,
      notificationPrefs: notifPrefs,
      privacyPrefs,
    })
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="cozy-card p-6 border-2 border-pink-200/80 bg-gradient-to-r from-[#FFFDF9] via-[#FFF5F8] to-[#F7F3FF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AvatarBadge
            avatarId={avatarId}
            size="xl"
            name={name}
            frameClass={equipped.frame || ''}
          />
          <div>
            <h1 className="text-2xl font-extrabold text-purple-950">{currentUser.name}</h1>
            <p className="text-sm text-purple-900/70 font-semibold">
              {currentUser.email} • {category}
              {equipped.title ? ` • ${equipped.title}` : ''}
            </p>
            {equipped.decoration && (
              <span className="mt-1 inline-block text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                {equipped.decoration}
              </span>
            )}
          </div>
        </div>
        <button
          type="submit"
          className="cozy-btn inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold text-sm shadow-md shadow-pink-200/70 cursor-pointer"
        >
          <Save className="w-4 h-4" /> {t('saveAllPreferences', language)}
        </button>
      </div>

      {/* Preferred Language */}
      <section className="cozy-card p-6 border-2 border-purple-200/80 space-y-3">
        <div className="flex items-center gap-2">
          <Languages className="w-5 h-5 text-violet-600" />
          <h2 className="text-lg font-extrabold text-purple-950">{t('chooseLanguage', language)}</h2>
        </div>
        <p className="text-xs font-medium text-purple-900/75">{t('languageHelp', language)}</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {SUPPORTED_LANGUAGES.map((langOpt) => {
            const active = language === langOpt.id
            return (
              <button
                key={langOpt.id}
                type="button"
                onClick={() => setLanguage(langOpt.id)}
                className={`cozy-btn p-4 rounded-3xl border-2 text-left cursor-pointer ${
                  active
                    ? 'bg-[#F7F3FF] border-violet-400 ring-2 ring-pink-200/70'
                    : 'bg-[#FAF7F2] border-purple-100 hover:border-pink-200'
                }`}
              >
                <div className="flex items-center justify-between text-base font-extrabold text-purple-950">
                  <span>{langOpt.nativeLabel}</span>
                  {active && <Check className="w-4 h-4 text-violet-600" />}
                </div>
                <p className="text-xs text-purple-900/65 font-semibold mt-0.5">{langOpt.label}</p>
              </button>
            )
          })}
        </div>
      </section>

      {/* App & Room Theme */}
      <section className="cozy-card p-6 border-2 border-purple-200/80 space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-violet-600" />
          <h2 className="text-lg font-extrabold text-purple-950">Visual Theme &amp; Dark Mode</h2>
        </div>
        <p className="text-xs font-medium text-purple-900/75">
          Pick your favorite look across every page, card, modal, and dedicated room view. Saved automatically!
        </p>
        <ThemeSelector variant="cards" />
      </section>

      {/* Install StreakMates PWA */}
      <InstallAppButton variant="card" />

      {/* Basic Profile */}
      <section className="cozy-card p-6 border-2 border-purple-200/80 space-y-5">
        <h2 className="text-lg font-extrabold text-purple-950">{t('profileDetails', language)}</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-purple-950 mb-1.5">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-purple-950 mb-1.5">Short Bio</label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 outline-none text-sm font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-purple-950 mb-2">Category</label>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {USER_CATEGORIES.map((rawCat) => {
              const cat = localizeItem(rawCat, language)
              return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`cozy-btn p-3.5 rounded-3xl border-2 text-left cursor-pointer ${
                  category === cat.id
                    ? 'bg-[#F7F3FF] border-violet-400 ring-2 ring-pink-200/70'
                    : 'bg-[#FAF7F2] border-purple-100'
                }`}
              >
                <div className="flex items-center justify-between text-sm font-extrabold text-purple-950">
                  <span>
                    {cat.emoji} {cat.label}
                  </span>
                  {category === cat.id && <Check className="w-4 h-4 text-violet-600" />}
                </div>
              </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-purple-950 mb-2">Avatar</label>
          <div className="flex flex-wrap gap-2.5">
            {AVATAR_OPTIONS.map((av) => (
              <button
                key={av.id}
                type="button"
                onClick={() => setAvatarId(av.id)}
                className={`cozy-btn p-1 rounded-full cursor-pointer ${
                  avatarId === av.id ? 'ring-3 ring-pink-400 scale-105' : 'opacity-80 hover:opacity-100'
                }`}
              >
                <AvatarBadge avatarId={av.id} size="md" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-purple-950 mb-2">Interests</label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((rawItem) => {
              const item = localizeItem(rawItem, language)
              const active = interests.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleInterest(item.id)}
                  className={`sticker-badge px-3.5 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white border-transparent'
                      : 'bg-[#FAF7F2] text-purple-900 border-purple-100'
                  }`}
                >
                  {item.emoji} {item.label}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="cozy-card p-6 border-2 border-amber-200/80 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-extrabold text-purple-950">{t('notificationPrefsTitle', language)}</h2>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-bold text-purple-950 cursor-pointer">
            <input
              type="checkbox"
              checked={notifPrefs.enabled}
              onChange={(e) => setNotifPrefs((p) => ({ ...p, enabled: e.target.checked }))}
              className="accent-violet-600 w-4 h-4"
            />
            Gentle Reminders Enabled
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-purple-900/70 mb-1">Preferred Time</label>
            <input
              type="time"
              value={notifPrefs.preferredTime}
              onChange={(e) => setNotifPrefs((p) => ({ ...p, preferredTime: e.target.value }))}
              className="w-full px-4 py-2 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-purple-900/70 mb-1">Frequency</label>
            <select
              value={notifPrefs.frequency}
              onChange={(e) => setNotifPrefs((p) => ({ ...p, frequency: e.target.value }))}
              className="w-full px-4 py-2 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-medium"
            >
              <option value="gentle">Gentle (1 calm summary/day)</option>
              <option value="daily">Daily Highlights</option>
              <option value="off">Muted</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(notifPrefs.categories).map(([key, enabled]) => (
            <button
              key={key}
              type="button"
              onClick={() => toggleNotifCat(key)}
              className={`sticker-badge px-3.5 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                enabled
                  ? 'bg-[#EEFDF5] text-emerald-800 border-emerald-200'
                  : 'bg-[#FAF7F2] text-purple-800/60 border-purple-100'
              }`}
            >
              {enabled ? '✓ ' : ''}
              {key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
            </button>
          ))}
        </div>
      </section>

      {/* Privacy Settings */}
      <section className="cozy-card p-6 border-2 border-emerald-200/80 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-extrabold text-purple-950">{t('privacySafetyTitle', language)}</h2>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-purple-900/70 mb-1">
              Profile Visibility
            </label>
            <select
              value={privacyPrefs.profileVisibility}
              onChange={(e) =>
                setPrivacyPrefs((p) => ({ ...p, profileVisibility: e.target.value }))
              }
              className="w-full sm:w-72 px-4 py-2 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-medium"
            >
              <option value="rooms">My Rooms Only (Recommended)</option>
              <option value="public">Public StreakMates Community</option>
              <option value="private">Private (Only Me)</option>
            </select>
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-bold text-purple-950 cursor-pointer">
            <span>Hide my ranking on leaderboards</span>
            <input
              type="checkbox"
              checked={privacyPrefs.hideLeaderboardRank}
              onChange={(e) =>
                setPrivacyPrefs((p) => ({ ...p, hideLeaderboardRank: e.target.checked }))
              }
              className="accent-violet-600 w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-bold text-purple-950 cursor-pointer">
            <span>Allow room invitations via code</span>
            <input
              type="checkbox"
              checked={privacyPrefs.allowRoomInvites}
              onChange={(e) =>
                setPrivacyPrefs((p) => ({ ...p, allowRoomInvites: e.target.checked }))
              }
              className="accent-violet-600 w-4 h-4"
            />
          </label>
        </div>

        {state.isDemoMode && (
          <div className="pt-3 border-t-2 border-emerald-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-900/60">Need a clean slate for demo testing?</span>
            <button
              type="button"
              onClick={resetDemoData}
              className="cozy-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-purple-900 bg-[#FAF7F2] border border-purple-200 hover:bg-[#FFF5F8] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
            </button>
          </div>
        )}
      </section>
    </form>
  )
}
