import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import DashboardLayout from './components/layout/DashboardLayout'
import OverviewPage from './pages/OverviewPage'
import JobsPage from './pages/JobsPage'
import CandidatesPage from './pages/CandidatesPage'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'
import AdminPage from './pages/AdminPage'
import { clearAuth, getStoredUser } from './services/authService'
import './styles/animations.css'

function App() {
  const [user, setUser] = useState(() => {
    const storedUser = getStoredUser()
    console.log('👤 Initial user from storage:', storedUser)
    return storedUser
  })

  const handleSignOut = () => {
    console.log('🚪 Signing out')
    clearAuth()
    setUser(null)
  }

  const handleAuthenticated = (userData) => {
    console.log('🔐 Authentication callback received:', userData)
    setUser(userData)
  }

  console.log('🔄 App render, current user:', user)

  if (!user) {
    return (
      <Router>
        <Routes>
          <Route path="/auth" element={<AuthPage onAuthenticated={handleAuthenticated} />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="*" element={<Navigate to="/auth" replace />} />
        </Routes>
      </Router>
    )
  }

  // Determine default route based on user role
  const getDefaultRoute = () => {
    if (user?.role === 'admin') {
      return '/dashboard/admin'
    }
    return '/dashboard/overview'
  }

  return (
    <Router>
      <Routes>
        <Route path="/auth" element={<Navigate to={getDefaultRoute()} replace />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
        <Route path="/dashboard" element={<Navigate to={getDefaultRoute()} replace />} />
        
        <Route path="/dashboard" element={<DashboardLayout user={user} onSignOut={handleSignOut} />}>
          <Route path="overview" element={<OverviewPage user={user} />} />
          <Route path="jobs" element={<JobsPage user={user} />} />
          <Route path="candidates" element={<CandidatesPage user={user} />} />
          <Route path="reports" element={<ReportsPage user={user} />} />
          <Route path="settings" element={<SettingsPage user={user} />} />
          <Route path="admin" element={<AdminPage user={user} />} />
        </Route>
        
        <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
      </Routes>
    </Router>
  )
}

export default App
