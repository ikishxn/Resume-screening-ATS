import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

function TopNavbar({ user, onSignOut }) {
  const navigate = useNavigate()
  
  // Dynamic navigation items based on user role
  const getNavItems = () => {
    // Admin users only see Admin and Settings
    if (user?.role === 'admin') {
      return [
        { label: 'Admin', path: '/dashboard/admin' },
        { label: 'Settings', path: '/dashboard/settings' }
      ]
    }
    
    // Candidate and Recruiter users see all tabs
    return [
      { label: 'Overview', path: '/dashboard/overview' },
      { label: 'Candidates', path: '/dashboard/candidates' },
      { label: 'Jobs', path: '/dashboard/jobs' },
      { label: 'Reports', path: '/dashboard/reports' },
      { label: 'Settings', path: '/dashboard/settings' }
    ]
  }
  
  const items = getNavItems()

  const handlePostNewRole = () => {
    navigate('/dashboard/jobs')
    // Scroll to the form after navigation with retry
    const attemptScroll = (attempts = 0) => {
      if (attempts > 20) return
      setTimeout(() => {
        const element = document.getElementById('post-new-role')
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        } else {
          attemptScroll(attempts + 1)
        }
      }, 100)
    }
    attemptScroll()
  }

  return (
    <>
      {/* Main Navigation Bar - Simple Color Theme */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-200 shadow-lg backdrop-blur-xl">
        <div className="relative overflow-hidden bg-white">
          {/* Simple animated background pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0 bg-gray-100 animate-pulse"></div>
          </div>
          
          <div className="relative z-10 px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              
              {/* Logo - Simple Design */}
              <div className="flex items-center gap-4">
                <div className="relative group">
                  <div className="absolute transition-all duration-300 bg-gray-200 opacity-0 -inset-1 rounded-2xl group-hover:opacity-100"></div>
                  <div className="relative flex items-center justify-center px-6 py-3 transition-all duration-300 bg-gray-900 shadow-md rounded-2xl group-hover:shadow-lg">
                    <span className="text-2xl font-bold text-white">
                      SkillSync
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation Links - Simple Design */}
              <nav className="flex flex-wrap items-center justify-center gap-2">
                {items.map((item) => (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    className={({ isActive }) =>
                      `relative px-6 py-3 text-sm font-medium transition-all duration-300 rounded-xl ${
                        isActive
                          ? 'text-white bg-gray-900 shadow-md'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="relative z-10 font-semibold">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>

              {/* User Actions - Simple Design */}
              <div className="flex items-center gap-3">
                {/* Post New Role Button - Only for recruiters */}
                {user?.role === 'recruiter' && (
                  <button
                    onClick={handlePostNewRole}
                    className="relative px-6 py-3 overflow-hidden text-sm font-semibold text-white transition-all duration-300 shadow-md group rounded-xl hover:shadow-lg"
                  >
                    <div className="absolute inset-0 transition-colors duration-300 bg-blue-600 group-hover:bg-blue-700"></div>
                    <div className="absolute inset-0 bg-white translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 opacity-20"></div>
                    <span className="relative z-10 flex items-center gap-2">
                      <svg className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Post New Role
                    </span>
                  </button>
                )}
                
                {/* Sign Out Button - Simple Design */}
                <button 
                  onClick={onSignOut}
                  className="relative px-6 py-3 overflow-hidden text-sm font-semibold text-white transition-all duration-300 shadow-md group rounded-xl hover:shadow-lg"
                >
                  <div className="absolute inset-0 transition-colors duration-300 bg-red-600 group-hover:bg-red-700"></div>
                  <div className="absolute inset-0 bg-white translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 opacity-20"></div>
                  <span className="relative z-10 flex items-center gap-2">
                    <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign Out
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Navigation Bar - Simple Design */}
        <div className="border-t border-gray-200 bg-gray-50">
          <div className="relative z-10 px-6 py-3">
            <div className="flex items-center justify-between">
              
              {/* Resume Screening Shortcut - Only for Recruiters */}
              {user?.role === 'recruiter' && (
                <button
                  onClick={() => {
                    window.location.href = '/dashboard/overview'
                    setTimeout(() => {
                      const uploadSection = document.querySelector('[data-upload-section="true"]')
                      if (uploadSection) {
                        uploadSection.scrollIntoView({ behavior: 'smooth', block: 'center' })
                        uploadSection.classList.add('ring-4', 'ring-blue-400', 'ring-opacity-50')
                        setTimeout(() => {
                          uploadSection.classList.remove('ring-4', 'ring-blue-400', 'ring-opacity-50')
                        }, 2000)
                      } else {
                        const element = document.querySelector('[data-screening-widget="true"]')
                        if (element) {
                          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }
                      }
                    }, 100)
                  }}
                  className="relative inline-flex items-center gap-3 px-6 py-3 overflow-hidden text-sm font-semibold text-white transition-all duration-300 shadow-md group rounded-xl hover:shadow-lg"
                >
                  <div className="absolute inset-0 transition-colors duration-300 bg-emerald-600 group-hover:bg-emerald-700"></div>
                  <div className="absolute inset-0 bg-white translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 opacity-20"></div>
                  <span className="relative z-10 flex items-center gap-2">
                    <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <span className="font-bold">
                      Upload & Screen Resumes
                    </span>
                  </span>
                </button>
              )}
              
              {/* User Info Display - Simple Design */}
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm font-semibold text-gray-900">{user?.name || 'User'}</div>
                  <div className="text-xs text-gray-500 capitalize">{user?.role === 'candidate' ? 'Candidate' : user?.role === 'recruiter' ? 'Recruiter' : 'Administrator'}</div>
                </div>
                <div className="relative group">
                  <div className="absolute transition-all duration-300 bg-gray-200 rounded-full opacity-0 -inset-1 group-hover:opacity-100"></div>
                  <div className="relative flex items-center justify-center w-10 h-10 font-bold text-white bg-gray-900 border-2 border-white rounded-full shadow-md">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}

export default TopNavbar