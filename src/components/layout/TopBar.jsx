import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'

function TopBar({ onSignOut }) {
  const navigate = useNavigate()
  const { theme, toggleTheme, isDark } = useTheme()

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 md:px-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-700">
      <div className="flex items-center gap-3 md:gap-4">
        <button className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-sm">
          Menu
        </button>
        <div>
          <div className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Today
          </div>
          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
            Dashboard overview
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {/* Post New Role Button - Only for recruiters */}
        <button
          type="button"
          onClick={() => navigate('/dashboard/jobs')}
          className="hidden sm:inline-flex items-center rounded-lg bg-sky-600 hover:bg-sky-700 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors"
        >
          + Post New Role
        </button>
        
        {/* Theme Toggle Button */}
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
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
          <span className="ml-1 hidden sm:inline">
            {isDark ? 'Light' : 'Dark'}
          </span>
        </button>
        
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center rounded-full bg-slate-900 dark:bg-slate-700 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
        >
          Sign out
        </button>
      </div>
    </header>
  )
}

export default TopBar
