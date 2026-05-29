import { useState } from 'react'
import api from '../services/apiClient'

function SettingsPage({ user }) {
  const [name, setName] = useState(user?.name || '')
  const [org, setOrg] = useState(user?.organizationId || '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)

  const handleSave = async () => {
    setError(null)
    setMessage(null)

    // Password Validation
    if (password && password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    try {
      setLoading(true)

      await api.put('/users/profile', {
        name,
        organizationId: org,
        ...(password ? { password } : {}),
      })

      setMessage('Settings updated successfully! 🎉')
      setPassword('')
      setConfirmPassword('')

    } catch (err) {
      setError(
        err.response?.data?.message || 'Update failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col w-full max-w-7xl pb-12 mx-auto space-y-8">
      {/* Hero Header - Slate/Gray Gradient Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 p-8 shadow-2xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium text-white border border-white/30">
                ⚙️ Settings
              </span>
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              Account Settings
            </h1>
            <p className="mt-2 text-slate-300 text-lg">
              Manage your profile, security, and account preferences.
            </p>
          </div>
          
          {/* Stats Pills */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-green-500/20 backdrop-blur-md rounded-full text-sm font-medium text-green-300 border border-green-400/30">
              ✓ Account Active
            </div>
            <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium text-white/80 border border-white/20 capitalize">
              {user?.role}
            </div>
          </div>
        </div>
      </section>

      {/* Notifications */}
      {error && (
        <div className="px-4 py-3 text-sm text-red-600 border rounded-xl bg-red-50 border-red-200">
          {error}
        </div>
      )}

      {message && (
        <div className="px-4 py-3 text-sm text-green-600 border rounded-xl bg-green-50 border-green-200">
          {message}
        </div>
      )}

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Settings Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Settings Card */}
          <div className="group relative overflow-hidden p-8 bg-white rounded-xl border border-slate-200 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-blue-300">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 rounded-lg bg-blue-600 text-white">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-slate-900">Profile Settings</h2>
              </div>
              <p className="text-sm text-slate-600 mb-6">
                Update your account information and personal preferences.
              </p>

              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                {/* Account Information */}
                <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-700 mb-4">Account Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-600">Email Address</label>
                      <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-medium">
                        {user?.email}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-600">Account Type</label>
                      <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 capitalize">
                          {user?.role}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-600">Account ID</label>
                      <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg">
                        <code className="text-xs text-slate-600">{user?._id?.substring(0, 8)}...</code>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-600">Member Since</label>
                      <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900">
                        {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Editable Fields */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Display Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 text-sm border-2 rounded-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Organization ID</label>
                    <input
                      type="text"
                      value={org}
                      onChange={(e) => setOrg(e.target.value)}
                      className="w-full px-4 py-3 text-sm border-2 rounded-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      placeholder="Enter organization identifier"
                    />
                  </div>
                </div>

                {/* Password Section */}
                <div className="p-6 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="p-1.5 rounded-lg bg-amber-600 text-white">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <h3 className="text-sm font-semibold text-amber-900">Change Password</h3>
                  </div>
                  <p className="text-xs text-amber-700 mb-4">Leave blank to keep current password</p>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-amber-800">New Password</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 text-sm border-2 rounded-lg bg-white border-amber-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                        placeholder="Enter new password (optional)"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-amber-800">Confirm New Password</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-3 text-sm border-2 rounded-lg bg-white border-amber-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={loading}
                    className="px-6 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {loading ? (
                      <>
                        <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Saving Changes…
                      </>
                    ) : (
                      <>
                        Save Changes
                        <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </>
                    )}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setName(user?.name || '')
                      setOrg(user?.organizationId || '')
                      setPassword('')
                      setConfirmPassword('')
                      setError(null)
                      setMessage(null)
                    }}
                    className="px-6 py-3 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 border border-slate-200 transition-all duration-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Side Panels */}
        <div className="space-y-6">
          
          {/* Quick Stats Card */}
          <div className="group relative overflow-hidden p-6 bg-white rounded-xl border border-slate-200 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-green-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-green-600 text-white">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Account Stats</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Member Since</span>
                <span className="text-sm font-medium text-slate-900">
                  {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Account Type</span>
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 capitalize">
                  {user?.role}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Storage Used</span>
                <span className="text-sm font-medium text-slate-900">2.4 MB / 1 GB</span>
              </div>
            </div>
          </div>

          {/* Security Tips Card */}
          <div className="group relative overflow-hidden p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-blue-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-blue-600 text-white">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Security Tips</h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>Use a strong password with at least 8 characters</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>Keep your profile information up to date</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>Use Organization ID for team collaboration</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}

export default SettingsPage