import React, { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { ToastContainer } from './components/ToastContainer'
import { AutoTeluguTranslator } from './components/AutoTeluguTranslator'
import { LandingPage } from './pages/LandingPage'
import { AuthPage } from './pages/AuthPage'
import { Layout } from './components/Layout'
import { DashboardPage } from './pages/DashboardPage'
import { RoomsPage } from './pages/RoomsPage'
import { KnowledgeHubPage } from './pages/KnowledgeHubPage'
import { WellnessPage } from './pages/WellnessPage'
import { StreaksRewardsPage } from './pages/StreaksRewardsPage'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { ProfilePage } from './pages/ProfilePage'

function StreakMatesShell() {
  const { currentUser, enterDemoMode, toasts, dismissToast } = useApp()
  const [guestScreen, setGuestScreen] = useState('landing') // 'landing' | 'auth'
  const [authMode, setAuthMode] = useState('signup')
  const [activeTab, setActiveTab] = useState('dashboard')
  const [requestedRoomId, setRequestedRoomId] = useState(null)
  const [roomsResetSignal, setRoomsResetSignal] = useState(0)

  const handleNavigate = (tab, roomId = null) => {
    setActiveTab(tab)
    if (tab === 'rooms') {
      if (roomId) {
        setRequestedRoomId(roomId)
      } else {
        setRequestedRoomId(null)
        setRoomsResetSignal((n) => n + 1)
      }
    }
  }

  if (!currentUser) {
    if (guestScreen === 'auth') {
      return (
        <>
          <AuthPage initialMode={authMode} onBack={() => setGuestScreen('landing')} />
          <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </>
      )
    }

    return (
      <>
        <LandingPage
          onGetStarted={(mode) => {
            setAuthMode(mode || 'signup')
            setGuestScreen('auth')
          }}
          onQuickDemo={() => enterDemoMode('user-priya')}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  return (
    <>
      <Layout activeTab={activeTab} onSelectTab={(tab) => handleNavigate(tab)}>
        {activeTab === 'dashboard' && <DashboardPage onNavigate={handleNavigate} />}
        {activeTab === 'rooms' && (
          <RoomsPage
            key={currentUser.id}
            initialRoomId={requestedRoomId}
            resetSignal={roomsResetSignal}
          />
        )}
        {activeTab === 'knowledge' && <KnowledgeHubPage key={currentUser.id} />}
        {activeTab === 'wellness' && <WellnessPage key={currentUser.id} />}
        {activeTab === 'streaks' && (
          <StreaksRewardsPage key={currentUser.id} onNavigate={handleNavigate} />
        )}
        {activeTab === 'analytics' && <AnalyticsPage key={currentUser.id} />}
        {activeTab === 'profile' && <ProfilePage key={currentUser.id} />}
      </Layout>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AutoTeluguTranslator />
      <StreakMatesShell />
    </AppProvider>
  )
}
