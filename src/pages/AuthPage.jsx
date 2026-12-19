import React, { useState } from 'react'
import { ArrowLeft, Sparkles, Check, AlertCircle, Loader2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { AVATAR_OPTIONS, INITIAL_USERS, INTEREST_OPTIONS, USER_CATEGORIES } from '../data/demoData'
import { Logo } from '../components/Logo'
import { AvatarBadge } from '../components/AvatarBadge'
import { GreetingBuddyMascot } from '../components/CuteMascots'
import { LanguageSwitcher } from '../components/LanguageSwitcher'
import { ThemeSelector } from '../components/ThemeSelector'
import { SUPPORTED_LANGUAGES, localizeItem, t } from '../data/i18n'

export function AuthPage({ initialMode = 'signup', onBack }) {
  const { language, setLanguage, signUp, logIn, enterDemoMode, isLoading } = useApp()
  const [mode, setMode] = useState(initialMode)
  const [error, setError] = useState('')

  // Login state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Signup state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [category, setCategory] = useState('Parent')
  const [avatarId, setAvatarId] = useState('av-lotus')
  const [interests, setInterests] = useState(['news', 'puzzles', 'general_knowledge'])
  const [bio, setBio] = useState('')

  const toggleInterest = (id) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const res = await logIn({ email: loginEmail, password: loginPassword })
    if (!res.ok) setError(res.error)
  }

  const handleSignupSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const res = await signUp({
      name,
      email,
      password,
      category,
      interests,
      avatarId,
      bio,
      preferredLanguage: language,
    })
    if (!res.ok) setError(res.error)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF7F2] via-[#FFF5F8] to-[#F7F3FF] py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={onBack}
            className="cozy-btn inline-flex items-center gap-2 text-sm font-bold text-purple-900 hover:text-violet-700 px-4 py-2 rounded-full bg-[#FFFDF9] border border-purple-200 shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> {t('backToHome', language)}
          </button>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeSelector variant="dropdown" />
            <LanguageSwitcher />
            <Logo />
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Main Auth Form */}
          <div className="lg:col-span-8 cozy-card border-2 border-pink-200/80 p-6 sm:p-8">
            <div className="flex p-1.5 bg-[#F7F3FF] rounded-full mb-6 border-2 border-purple-100">
              <button
                type="button"
                onClick={() => {
                  setMode('signup')
                  setError('')
                }}
                className={`flex-1 py-2.5 text-sm font-bold rounded-full transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#FFFDF9] text-violet-700 shadow-sm border border-purple-200'
                    : 'text-purple-900/60 hover:text-purple-950'
                }`}
              >
                {t('createProfileBtn', language)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login')
                  setError('')
                }}
                className={`flex-1 py-2.5 text-sm font-bold rounded-full transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#FFFDF9] text-violet-700 shadow-sm border border-purple-200'
                    : 'text-purple-900/60 hover:text-purple-950'
                }`}
              >
                {t('logIn', language)}
              </button>
            </div>

            {error && (
              <div className="mb-5 p-3.5 rounded-3xl bg-[#FFF5F7] border-2 border-pink-200 text-rose-800 text-sm flex items-start gap-2.5 font-semibold">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="flex items-center gap-3">
                  <GreetingBuddyMascot className="w-12 h-12" />
                  <div>
                    <h2 className="text-xl font-extrabold text-purple-950">{t('authWelcomeBack', language)}</h2>
                    <p className="text-sm text-purple-900/70 font-medium">
                      {t('authWelcomeSub', language)}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-950 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 focus:bg-[#FFFDF9] outline-none text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-950 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 focus:bg-[#FFFDF9] outline-none text-sm font-medium"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="cozy-btn w-full py-3.5 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold shadow-md shadow-pink-200/70 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Log In
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-5">
                <div className="flex items-center gap-3">
                  <GreetingBuddyMascot className="w-12 h-12" />
                  <div>
                    <h2 className="text-xl font-extrabold text-purple-950">{t('authCreateTitle', language)}</h2>
                    <p className="text-sm text-purple-900/70 font-medium">
                      {t('authCreateSub', language)}
                    </p>
                  </div>
                </div>

                {/* Language Selector inside Signup */}
                <div>
                  <label className="block text-sm font-bold text-purple-950 mb-2">
                    {t('chooseLanguage', language)}
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {SUPPORTED_LANGUAGES.map((langOpt) => {
                      const active = language === langOpt.id
                      return (
                        <button
                          key={langOpt.id}
                          type="button"
                          onClick={() => setLanguage(langOpt.id)}
                          className={`cozy-btn p-3 rounded-2xl border-2 text-left cursor-pointer ${
                            active
                              ? 'bg-[#F7F3FF] border-violet-400 ring-2 ring-pink-200/70'
                              : 'bg-[#FAF7F2] border-purple-100 hover:border-pink-200'
                          }`}
                        >
                          <div className="flex items-center justify-between text-sm font-extrabold text-purple-950">
                            <span>{langOpt.nativeLabel}</span>
                            {active && <Check className="w-4 h-4 text-violet-600" />}
                          </div>
                          <p className="text-[11px] text-purple-900/65 font-semibold">{langOpt.label}</p>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-purple-950 mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Kavita Rao"
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 focus:bg-[#FFFDF9] outline-none text-sm font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-purple-950 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 focus:bg-[#FFFDF9] outline-none text-sm font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-950 mb-1.5">
                    Password (min 6 characters)
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Choose a secure password"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 focus:bg-[#FFFDF9] outline-none text-sm font-medium"
                  />
                </div>

                {/* Category Selection (Parent, Friend, Family Member, Individual) */}
                <div>
                  <label className="block text-sm font-bold text-purple-950 mb-2">
                    How will you use StreakMates?
                  </label>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {USER_CATEGORIES.map((rawCat) => {
                      const cat = localizeItem(rawCat, language)
                      const active = category === cat.id
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategory(cat.id)}
                          className={`cozy-btn text-left p-3.5 rounded-3xl border-2 cursor-pointer ${
                            active
                              ? 'bg-[#F7F3FF] border-violet-400 ring-2 ring-pink-200/70'
                              : 'bg-[#FAF7F2] border-purple-100 hover:border-pink-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-sm text-purple-950">
                              {cat.emoji} {cat.label}
                            </span>
                            {active && <Check className="w-4 h-4 text-violet-600" />}
                          </div>
                          <p className="text-xs text-purple-900/65 mt-1 leading-snug font-medium">{cat.description}</p>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Avatar Picker */}
                <div>
                  <label className="block text-sm font-bold text-purple-950 mb-2">
                    Pick a Friendly Avatar
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {AVATAR_OPTIONS.map((av) => {
                      const selected = avatarId === av.id
                      return (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => setAvatarId(av.id)}
                          className={`cozy-btn p-1 rounded-full cursor-pointer ${
                            selected ? 'ring-3 ring-pink-400 scale-105' : 'opacity-80 hover:opacity-100'
                          }`}
                        >
                          <AvatarBadge avatarId={av.id} size="md" />
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Interests */}
                <div>
                  <label className="block text-sm font-bold text-purple-950 mb-2">
                    Choose Your Interests
                  </label>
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
                              : 'bg-[#FAF7F2] text-purple-900 border-purple-100 hover:border-pink-200'
                          }`}
                        >
                          {item.emoji} {item.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-purple-950 mb-1.5">
                    Short Bio (optional)
                  </label>
                  <input
                    type="text"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="e.g. Enjoy morning walks and family trivia!"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 focus:border-pink-300 focus:bg-[#FFFDF9] outline-none text-sm font-medium"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="cozy-btn w-full py-3.5 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold shadow-md shadow-pink-200/70 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {t('startUsingBtn', language)}
                </button>
              </form>
            )}
          </div>

          {/* Demo Account Quick Switcher */}
          <div className="lg:col-span-4 cozy-card border-2 border-amber-200/80 p-5 space-y-4">
            <div className="flex items-center gap-2 text-pink-600">
              <Sparkles className="w-5 h-5" />
              <h3 className="font-extrabold text-base text-purple-950">{t('quickDemoProfiles', language)}</h3>
            </div>
            <p className="text-xs text-purple-900/70 leading-relaxed font-medium">
              {t('quickDemoDesc', language)}
            </p>
            <div className="space-y-2.5">
              {INITIAL_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => enterDemoMode(u.id)}
                  className="cozy-btn w-full flex items-center gap-3 p-3 rounded-3xl border-2 border-purple-100 bg-[#FAF7F2] hover:border-pink-300 hover:bg-[#FFF5F8] text-left cursor-pointer"
                >
                  <AvatarBadge avatarId={u.avatarId} size="md" name={u.name} />
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold text-sm text-purple-950 truncate">{u.name}</p>
                    <p className="text-xs text-purple-700/75 font-semibold">
                      {u.category} • {u.points} pts
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
