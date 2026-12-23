import React, { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  Users,
  BookOpen,
  HeartPulse,
  Flame,
  BarChart3,
  UserCircle,
  Sparkles,
  LogOut,
  Menu,
  X,
  Database,
  Repeat,
  Bell,
  Download,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Logo } from './Logo'
import { AvatarBadge } from './AvatarBadge'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeSelector } from './ThemeSelector'
import { t } from '../data/i18n'

export function Layout({ activeTab, onSelectTab, children }) {
  const {
    currentUser,
    switchableUsers,
    state,
    language,
    switchProfile,
    logOut,
    markNotificationRead,
    markAllNotificationsRead,
    isSupabaseConfigured,
  } = useApp()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [installPrompt, setInstallPrompt] = useState(null)

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    const handleAppInstalled = () => {
      setInstallPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') {
      setInstallPrompt(null)
    }
  }

  const navItems = [
    { id: 'dashboard', label: t('navDashboard', language), shortLabel: t('navDashboardShort', language), icon: LayoutDashboard },
    { id: 'rooms', label: t('navRooms', language), shortLabel: t('navRoomsShort', language), icon: Users },
    { id: 'knowledge', label: t('navKnowledge', language), shortLabel: t('navKnowledgeShort', language), icon: BookOpen },
    { id: 'wellness', label: t('navWellness', language), shortLabel: t('navWellnessShort', language), icon: HeartPulse },
    { id: 'streaks', label: t('navStreaks', language), shortLabel: t('navStreaksShort', language), icon: Flame },
    { id: 'analytics', label: t('navAnalytics', language), shortLabel: t('navAnalyticsShort', language), icon: BarChart3 },
    { id: 'profile', label: t('navProfile', language), shortLabel: t('navProfileShort', language), icon: UserCircle },
  ]

  const bottomNavItems = navItems.slice(0, 5)
  const equipped = currentUser ? state.equippedRewardsByUser?.[currentUser.id] || {} : {}

  const notifEnabled =
    currentUser?.notificationPrefs?.enabled !== false &&
    currentUser?.notificationPrefs?.frequency !== 'off'
  const visibleNotifications = notifEnabled
    ? state.notifications.filter(
        (n) =>
          (!n.targetUserId || n.targetUserId === currentUser?.id) &&
          currentUser?.notificationPrefs?.categories?.[n.category] !== false
      )
    : []
  const unreadCount = visibleNotifications.filter((n) => !n.read).length

  const handleNav = (id) => {
    onSelectTab(id)
    setMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 bg-[#FFFDF9] border-r-2 border-purple-100/80 p-5 justify-between sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-5">
          <Logo />

          <nav className="space-y-1.5" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`cozy-btn w-full flex items-center gap-3 px-4 py-2.5 rounded-full font-bold text-sm cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white shadow-md shadow-purple-200/70'
                      : 'text-purple-950/75 hover:bg-[#F7F3FF] hover:text-violet-700'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Cozy Status Note */}
          <div className="p-3.5 rounded-3xl bg-gradient-to-br from-[#F7F3FF] via-[#FFF5F8] to-[#EEFDF5] border-2 border-purple-100 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-violet-700">
              <Database className="w-3.5 h-3.5" />
              {isSupabaseConfigured && !state.isDemoMode
                ? t('supabaseConnected', language)
                : t('localDemoMode', language)}
            </div>
            <p className="text-[11px] text-purple-900/70 leading-relaxed font-medium">
              {isSupabaseConfigured && !state.isDemoMode
                ? t('supabaseDesc', language)
                : t('localDemoDesc', language)}
            </p>
          </div>
        </div>

        {/* User Footer Card */}
        {currentUser && (
          <div className="space-y-2 pt-4 border-t-2 border-purple-100/70 mt-4">
            <div className="flex items-center gap-3 p-2.5 rounded-3xl bg-[#F7F3FF] border border-purple-100">
              <AvatarBadge
                avatarId={currentUser.avatarId}
                size="md"
                name={currentUser.name}
                frameClass={equipped.frame || ''}
              />
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-sm text-purple-950 truncate">{currentUser.name}</p>
                <p className="text-[11px] text-pink-600 font-bold truncate">
                  {equipped.title ? `${equipped.title} • ${currentUser.category}` : currentUser.category}
                </p>
              </div>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setSwitcherOpen((v) => !v)}
                className="cozy-btn w-full flex items-center justify-center gap-2 px-3 py-2 rounded-full border-2 border-purple-200/80 bg-[#FFFDF9] text-xs font-bold text-purple-900 hover:bg-[#F7F3FF] cursor-pointer"
              >
                <Repeat className="w-3.5 h-3.5 text-violet-500" /> {t('switchProfile', language)} ({switchableUsers.length})
              </button>

              {switcherOpen && (
                <div className="animate-pop-in absolute bottom-11 left-0 right-0 bg-[#FFFDF9] border-2 border-purple-200 rounded-3xl shadow-xl shadow-purple-200/50 p-2 space-y-1 z-40">
                  {switchableUsers.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        switchProfile(u.id)
                        setSwitcherOpen(false)
                      }}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-2xl text-left text-xs transition-colors cursor-pointer ${
                        u.id === currentUser.id
                          ? 'bg-[#F7F3FF] text-violet-800 font-extrabold'
                          : 'hover:bg-[#FFF5F8] text-purple-950/80 font-semibold'
                      }`}
                    >
                      <AvatarBadge avatarId={u.avatarId} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate">{u.name}</div>
                        <div className="text-[11px] text-purple-600/70">{u.category}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={logOut}
              className="cozy-btn w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold text-purple-800/60 hover:text-rose-600 hover:bg-[#FFF5F8] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> {t('signOut', language)}
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-10">
        {/* Top Mobile/Tablet Bar */}
        <header className="sticky top-0 z-20 bg-[#FFFDF9]/90 backdrop-blur-md border-b-2 border-purple-100/80 px-3 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-full hover:bg-[#F7F3FF] text-purple-900 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <Logo compact />
            </div>
            <div className="hidden lg:flex items-center gap-2">
              <span className="sticker-badge text-xs font-bold px-3.5 py-1 rounded-full bg-[#F7F3FF] text-violet-700 border border-purple-200">
                ✨ {t('appTagline', language)}
              </span>
              {(state.isDemoMode || !isSupabaseConfigured) && (
                <span className="sticker-badge text-xs font-bold px-3.5 py-1 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200">
                  🌼 {t('demoMode', language)}
                </span>
              )}
            </div>
          </div>

          {currentUser && (
            <div className="flex items-center gap-1.5 sm:gap-2.5 relative shrink-0">
              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="cozy-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('installAppBtn', language)}</span>
                </button>
              )}
              <ThemeSelector variant="dropdown" />
              <LanguageSwitcher compact />
              <button
                type="button"
                onClick={() => handleNav('streaks')}
                className="sticker-badge flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#FFFBEB] border-2 border-amber-200 text-amber-800 text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
                <span>{currentUser.streakPaused ? 'Paused' : `${currentUser.currentStreak}d`}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNav('streaks')}
                className="sticker-badge hidden xs:flex sm:flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#FFF5F8] border-2 border-pink-200 text-pink-700 text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-500" />
                <span>{currentUser.points} pts</span>
              </button>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="cozy-btn relative p-2 rounded-full bg-[#F7F3FF] border-2 border-purple-200 text-violet-700 cursor-pointer"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="animate-pop-in absolute right-0 top-12 w-80 max-w-[calc(100vw-2rem)] bg-[#FFFDF9] border-2 border-purple-200 rounded-3xl shadow-2xl p-4 space-y-3 z-50">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-purple-950">{t('gentleReminders', language)}</h3>
                      <button
                        type="button"
                        onClick={() => {
                          markAllNotificationsRead()
                          setNotifOpen(false)
                        }}
                        className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                      >
                        {t('markAllRead', language)}
                      </button>
                    </div>
                    {visibleNotifications.length === 0 ? (
                      <p className="text-xs text-purple-900/65 font-medium">
                        {t('noReminders', language)}
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {visibleNotifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => markNotificationRead(n.id)}
                            className={`w-full text-left p-3 rounded-2xl border text-xs transition-colors cursor-pointer ${
                              n.read
                                ? 'bg-[#FAF7F2] border-purple-100 text-purple-900/70'
                                : 'bg-[#F7F3FF] border-purple-200 text-purple-950'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-extrabold">{n.title}</p>
                              {!n.read && (
                                <span className="w-2 h-2 rounded-full bg-pink-500 shrink-0" />
                              )}
                            </div>
                            <p className="mt-0.5 font-medium">{n.message}</p>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="pt-2 border-t border-purple-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false)
                          handleNav('profile')
                        }}
                        className="text-[11px] font-bold text-purple-700 hover:underline cursor-pointer"
                      >
                        {t('notificationPrefsTitle', language)} →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleNav('profile')}
                className="cozy-btn cursor-pointer rounded-full inline-flex items-center justify-center"
                title="Open Profile & Settings"
                aria-label="Open Profile & Settings"
              >
                <span className="pointer-events-none">
                  <AvatarBadge
                    avatarId={currentUser.avatarId}
                    size="sm"
                    name={currentUser.name}
                    frameClass={equipped.frame || ''}
                  />
                </span>
              </button>
            </div>
          )}
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-purple-950/25 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-[#FFFDF9] h-full p-5 flex flex-col justify-between shadow-2xl rounded-r-3xl overflow-y-auto">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <Logo />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-full hover:bg-[#F7F3FF]"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5 text-purple-900" />
                  </button>
                </div>
                <nav className="space-y-1.5">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    const active = activeTab === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNav(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full font-bold text-sm ${
                          active
                            ? 'bg-gradient-to-r from-violet-500 to-pink-400 text-white'
                            : 'text-purple-950/80 hover:bg-[#F7F3FF]'
                        }`}
                      >
                        <Icon className="w-4.5 h-4.5" />
                        {item.label}
                      </button>
                    )
                  })}
                </nav>

                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-purple-400 mb-2">
                    {state.isDemoMode ? 'Switch Demo Member' : t('switchProfile', language)}
                  </p>
                  <div className="space-y-1.5">
                    {switchableUsers.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          switchProfile(u.id)
                          setMobileMenuOpen(false)
                        }}
                        className={`w-full flex items-center gap-2.5 p-2 rounded-2xl text-left text-xs ${
                          u.id === currentUser?.id
                            ? 'bg-[#F7F3FF] text-violet-800 font-extrabold'
                            : 'hover:bg-[#FFF5F8] text-purple-900 font-semibold'
                        }`}
                      >
                        <AvatarBadge avatarId={u.avatarId} size="sm" />
                        <span>
                          {u.name} ({u.category})
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="pt-2 space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-purple-400 mb-2">
                      {t('chooseLanguage', language)}
                    </p>
                    <LanguageSwitcher />
                    <div className="pt-2">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-purple-400 mb-2">
                        App Theme
                      </p>
                      <ThemeSelector variant="dropdown" />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={logOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 mt-4 rounded-full bg-[#FFF5F8] text-rose-700 border border-pink-200 font-bold text-sm"
              >
                <LogOut className="w-4 h-4" /> {t('signOut', language)}
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">{children}</main>
      </div>

      {/* Mobile Bottom Navigation (5 compact pills) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-md border-t-2 border-purple-100 px-1.5 py-2 flex items-center justify-around">
        {bottomNavItems.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`cozy-btn flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold ${
                active ? 'text-violet-700 bg-[#F7F3FF] border border-purple-200' : 'text-purple-900/60'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              <span>{item.shortLabel}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
