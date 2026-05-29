import { Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import TopNavbar from './TopNavbar'
import { ThemeProvider, useTheme } from '../../contexts/ThemeContext'

function DashboardLayoutContent({ user, onSignOut }) {
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
      console.log('Scroll Y:', window.scrollY, 'Opacity:', Math.min(window.scrollY / 500, 1))
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // Set initial scroll position

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Calculate background opacity based on scroll position
  const maxScroll = 300 // Reduced scroll distance for faster transition
  const scrollProgress = Math.min(scrollY / maxScroll, 1)
  const darkBackgroundOpacity = scrollProgress

  return (
    <div className="relative min-h-screen text-slate-900 transition-colors">
      {/* White base background */}
      <div className="fixed inset-0 -z-30 bg-white" />
      
      {/* Dark gradient background that appears on scroll */}
      <div 
        className="fixed inset-0 -z-20 transition-all duration-500 ease-out"
        style={{
          background: `linear-gradient(135deg, 
            rgba(17, 24, 39, ${darkBackgroundOpacity * 0.95}) 0%, 
            rgba(31, 41, 55, ${darkBackgroundOpacity * 0.9}) 25%, 
            rgba(55, 65, 81, ${darkBackgroundOpacity * 0.85}) 50%, 
            rgba(31, 41, 55, ${darkBackgroundOpacity * 0.9}) 75%, 
            rgba(17, 24, 39, ${darkBackgroundOpacity * 0.95}) 100%)`
        }}
      />
      
      {/* Circular patterns that appear on scroll */}
      <div 
        className="absolute inset-0 pointer-events-none -z-10 transition-opacity duration-500 ease-out"
        style={{ opacity: darkBackgroundOpacity }}
      >
        <div 
          className="absolute inset-0"
          style={{
            background: `radial-gradient(800px circle at 20% 20%, rgba(139, 92, 246, ${0.25 * darkBackgroundOpacity}), transparent 60%), 
                       radial-gradient(600px circle at 80% 30%, rgba(59, 130, 246, ${0.20 * darkBackgroundOpacity}), transparent 65%), 
                       radial-gradient(700px circle at 40% 70%, rgba(16, 185, 129, ${0.18 * darkBackgroundOpacity}), transparent 62%), 
                       radial-gradient(500px circle at 70% 80%, rgba(245, 158, 11, ${0.15 * darkBackgroundOpacity}), transparent 68%)`
          }}
        />
      </div>
      <div className="flex min-h-screen">
        <main className="flex flex-col flex-1">
          <TopNavbar user={user} onSignOut={onSignOut} />
          <div className="px-4 py-6 space-y-6 md:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

function DashboardLayout({ user, onSignOut }) {
  return (
    <ThemeProvider>
      <DashboardLayoutContent user={user} onSignOut={onSignOut} />
    </ThemeProvider>
  )
}

export default DashboardLayout