import React from 'react'
import {
  Sparkles,
  Users,
  BookOpen,
  Heart,
  Flame,
  ShieldCheck,
  Smile,
  ArrowRight,
  Gift,
  CheckCircle2,
} from 'lucide-react'
import { Logo } from '../components/Logo'
import { GreetingBuddyMascot, MysteryBoxMascot } from '../components/CuteMascots'
import { LanguageSwitcher } from '../components/LanguageSwitcher'
import { ThemeSelector } from '../components/ThemeSelector'
import { InstallAppButton } from '../components/InstallAppButton'
import { useApp } from '../context/AppContext'
import { t } from '../data/i18n'

export function LandingPage({ onGetStarted, onQuickDemo }) {
  const { language } = useApp()
  const highlights = [
    {
      icon: <Users className="w-6 h-6 text-violet-600" />,
      bg: 'bg-[#F7F3FF] border-purple-200',
      title: 'Friends & Family Rooms',
      desc: 'Create a private cozy room in seconds. Everyone receives the exact same daily challenges and celebrates together.',
    },
    {
      icon: <Gift className="w-6 h-6 text-pink-500" />,
      bg: 'bg-[#FFF5F8] border-pink-200',
      title: 'Mystery Challenge of the Day',
      desc: 'Tap "Reveal Mystery" each day for a surprise riddle, history clue, or puzzle shared by your whole room.',
    },
    {
      icon: <BookOpen className="w-6 h-6 text-amber-600" />,
      bg: 'bg-[#FFFBEB] border-amber-200',
      title: 'Bite-Sized Knowledge Hub',
      desc: 'Explore simple daily news, Did You Know facts, Today in History, and zero-pressure quizzes.',
    },
    {
      icon: <Heart className="w-6 h-6 text-emerald-600" />,
      bg: 'bg-[#EEFDF5] border-emerald-200',
      title: 'Gentle Habits & Wellness',
      desc: 'Track steps, water, sleep routines, and personal habits at your own pace—no photo proofs ever required.',
    },
  ]

  const audiences = [
    { emoji: '🏡', title: 'Parents', text: 'Simple, clean layout with joyful family bonding activities.', tint: 'bg-[#FFF5F8] border-pink-200' },
    { emoji: '🤝', title: 'Friends', text: 'Share riddles, Buddy Quizzes, and friendly team streaks.', tint: 'bg-[#F7F3FF] border-purple-200' },
    { emoji: '💜', title: 'Families', text: 'Across generations—everyone plays the same daily challenges.', tint: 'bg-[#FFFBEB] border-amber-200' },
    { emoji: '🌱', title: 'Individuals', text: 'Learn one interesting thing a day and build calm routines.', tint: 'bg-[#EEFDF5] border-emerald-200' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FAF7F2] via-[#FFFDF9] to-[#FFF5F8] text-purple-950">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9]/90 backdrop-blur-md border-b-2 border-purple-100/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-2.5">
            <InstallAppButton variant="header" />
            <ThemeSelector variant="dropdown" />
            <LanguageSwitcher compact />
            <button
              type="button"
              onClick={() => onGetStarted('login')}
              className="cozy-btn px-5 py-2 text-sm font-bold text-purple-900 hover:text-violet-700 rounded-full hover:bg-[#F7F3FF] cursor-pointer"
            >
              {t('logIn', language)}
            </button>
            <button
              type="button"
              onClick={() => onGetStarted('signup')}
              className="cozy-btn px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 rounded-full shadow-md shadow-pink-200/70 cursor-pointer"
            >
              {t('joinFree', language)}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="sticker-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF5F8] text-pink-700 text-xs sm:text-sm font-bold border-2 border-pink-200">
              <Sparkles className="w-4 h-4 text-pink-500" />
              {t('landingBadge', language)}
            </div>

            <div className="flex items-start gap-4">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-purple-950 leading-[1.15]">
                {t('landingHeroA', language)}{' '}
                <span className="bg-gradient-to-r from-violet-600 via-pink-500 to-amber-500 bg-clip-text text-transparent">
                  {t('landingHeroB', language)}
                </span>
              </h1>
              <GreetingBuddyMascot className="w-16 h-16 hidden sm:block mt-1" />
            </div>

            <p className="text-base sm:text-lg text-purple-900/75 leading-relaxed max-w-2xl font-medium">
              {t('landingSubtitle', language)}{' '}
              <span className="font-extrabold text-purple-950">{t('landingNeverExam', language)}</span>
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onGetStarted('signup')}
                className="cozy-btn inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold shadow-lg shadow-purple-200/70 text-base cursor-pointer"
              >
                {t('createProfileBtn', language)}
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={onQuickDemo}
                className="cozy-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#FFFDF9] hover:bg-[#EEFDF5] text-purple-950 font-bold border-2 border-emerald-200 shadow-sm text-base cursor-pointer"
              >
                {t('tryDemoBtn', language)}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs sm:text-sm font-bold text-purple-900/80">
              <span className="sticker-badge inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EEFDF5] border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> {t('pillZeroNegative', language)}
              </span>
              <span className="sticker-badge inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFBEB] border border-amber-200">
                <CheckCircle2 className="w-4 h-4 text-amber-500" /> {t('pillNoPhoto', language)}
              </span>
              <span className="sticker-badge inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F7F3FF] border border-purple-200">
                <CheckCircle2 className="w-4 h-4 text-violet-500" /> {t('pillPauseAnytime', language)}
              </span>
            </div>
          </div>

          {/* Friendly Interactive Preview Card */}
          <div className="lg:col-span-5">
            <div className="cozy-card p-6 border-2 border-pink-200/80 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
                    Example Room • Code FAM2026
                  </span>
                  <h3 className="text-xl font-extrabold text-purple-950">Happy Family</h3>
                </div>
                <span className="sticker-badge inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFBEB] text-amber-800 border-2 border-amber-200 text-xs font-extrabold">
                  <Flame className="w-3.5 h-3.5 text-amber-500" /> 6-Day Team Streak
                </span>
              </div>

              <div className="p-4 rounded-3xl bg-gradient-to-r from-[#F3E8FF] via-[#FCE7F3] to-[#FEF3C7] border-2 border-purple-100 flex items-center gap-3">
                <MysteryBoxMascot className="w-12 h-12" />
                <div>
                  <p className="text-xs font-extrabold text-violet-800 mb-0.5">Today&apos;s Gentle Rhythm</p>
                  <p className="text-sm font-bold text-purple-950 leading-snug">
                    Pick just 2–3 activities you enjoy today. Every small step counts!
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {[
                  { label: 'Morning Did You Know Fact', tag: 'Bonus', color: 'bg-[#EEFDF5] text-emerald-800 border-emerald-200' },
                  { label: 'Happy Family Mystery Riddle', tag: 'Room Shared', color: 'bg-[#F7F3FF] text-violet-800 border-purple-200' },
                  { label: '15-min Evening Walk & Water', tag: 'Wellness', color: 'bg-[#FFF5F8] text-pink-800 border-pink-200' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF7F2] border border-purple-100"
                  >
                    <span className="text-sm font-bold text-purple-950/85">{item.label}</span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${item.color}`}>
                      {item.tag}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-semibold text-purple-900/60 border-t border-purple-100">
                <span>All 3 members see the same challenges</span>
                <span className="font-extrabold text-emerald-600">Stress-free mode</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Designed For Everyone */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {audiences.map((aud) => (
            <div
              key={aud.title}
              className={`cozy-btn rounded-3xl p-5 border-2 ${aud.tint} shadow-sm`}
            >
              <div className="text-3xl mb-2.5">{aud.emoji}</div>
              <h3 className="font-extrabold text-purple-950 text-base mb-1">{aud.title}</h3>
              <p className="text-sm text-purple-900/75 leading-relaxed font-medium">{aud.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-purple-950 mb-3">
            Designed to Spark Curiosity, Not Pressure
          </h2>
          <p className="text-purple-900/75 font-medium">
            No guilt messages, no badge removal if you take a break, and full control over what you want to explore.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {highlights.map((item) => (
            <div
              key={item.title}
              className={`cozy-btn rounded-3xl p-6 border-2 ${item.bg} shadow-sm`}
            >
              <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9] border border-purple-100 shadow-xs flex items-center justify-center mb-4">
                {item.icon}
              </div>
              <h3 className="text-lg font-extrabold text-purple-950 mb-2">{item.title}</h3>
              <p className="text-sm sm:text-base text-purple-900/75 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cozy Promise Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-[2rem] bg-gradient-to-r from-[#EFE7FF] via-[#FCE7F3] to-[#FEF3C7] border-2 border-pink-200 p-8 sm:p-10 text-purple-950 shadow-lg shadow-pink-100/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 max-w-xl">
            <GreetingBuddyMascot className="w-16 h-16 hidden sm:block" />
            <div className="space-y-2">
              <div className="sticker-badge inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider bg-[#FFFDF9] text-violet-700 border border-purple-200 px-3.5 py-1 rounded-full">
                <ShieldCheck className="w-4 h-4 text-emerald-500" /> Privacy-First &amp; Friendly
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to start your first StreakMates room?</h2>
              <p className="text-purple-900/75 text-sm sm:text-base font-medium">
                Set up your profile in under a minute, invite family or friends with a private code, and enjoy today&apos;s facts together.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onGetStarted('signup')}
            className="cozy-btn px-7 py-3.5 rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 text-white font-bold shadow-md shadow-purple-200 shrink-0 inline-flex items-center gap-2 cursor-pointer"
          >
            <Smile className="w-5 h-5" />
            Get Started Now
          </button>
        </div>
      </section>
    </div>
  )
}
