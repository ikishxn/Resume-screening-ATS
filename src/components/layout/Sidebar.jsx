import React from 'react'
import { NavLink } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'

function Sidebar({ user }) {
  const { toggleTheme, isDark } = useTheme()
  const items = [
    { label: 'Overview', path: '/dashboard/overview' },
    { label: 'Candidates', path: '/dashboard/candidates' },
    { label: 'Jobs', path: '/dashboard/jobs' },
    { label: 'Reports', path: '/dashboard/reports' },
    { label: 'Settings', path: '/dashboard/settings' }
  ]

  return (
    <aside className="hidden md:flex w-64 flex-col bg-gradient-to-b from-slate-900 to-slate-950 dark:from-slate-950 dark:to-slate-900 text-slate-100 shadow-inner">
      <div className="flex items-center gap-2 px-6 h-16 border-b border-slate-800/60 dark:border-slate-700/60">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white text-sm font-semibold">
          ATS
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-100">SkillSync</div>
          <div className="text-xs text-slate-400">Resume Screening</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 text-sm">
        {items.map((item) => (
          <NavItem
            key={item.label}
            label={item.label}
            path={item.path}
          />
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-slate-800/60 dark:border-slate-700/60 text-xs text-slate-400 space-y-3">
        <div>
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-700 dark:border-slate-600 bg-slate-800 dark:bg-slate-700 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 00-6.646-2.354M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
        <div>Signed in as {user?.email}</div>
      </div>
    </aside>
  )
}

function NavItem({ label, path }) {
  return (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `flex w-full items-center rounded-lg px-3 py-2 text-left transition ${
          isActive
            ? 'bg-slate-800 dark:bg-slate-700 text-slate-50'
            : 'text-slate-300 hover:bg-slate-800/60 hover:text-white dark:text-slate-300 dark:hover:bg-slate-700/60'
        }`
      }
    >
      <span className="text-sm">{label}</span>
    </NavLink>
  )
}

export default Sidebar
