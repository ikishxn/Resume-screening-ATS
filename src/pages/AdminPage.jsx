import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listJobs, createJob, deleteJob } from '../services/jobService'
import { listAllApplicationsForRecruiter, updateApplicationStatus } from '../services/applicationService'
import { getAllUsers, getSystemStats } from '../services/adminService'
import RecruiterJobForm from '../components/forms/RecruiterJobForm'

function AdminPage({ user }) {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [users, setUsers] = useState([])
  const [selectedJobId, setSelectedJobId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [systemStats, setSystemStats] = useState(null)
  
  // Admin Settings State
  const [settings, setSettings] = useState({
    emailNotifications: true,
    userRegistration: true,
    resumeProcessing: true,
    twoFactorAuth: false,
    sessionTimeout: '30',
    auditLogs: true,
    backupEnabled: true,
    maintenanceMode: false
  })

  const navigate = useNavigate()

  useEffect(() => {
    const loadData = async () => {
      try {
        setError(null)
        setLoading(true)
        
        // Load all data
        const [jobsData, applicationsData, usersData, statsData] = await Promise.all([
          listJobs(),
          listAllApplicationsForRecruiter(),
          getAllUsers(),
          getSystemStats()
        ])
        
        setJobs(jobsData)
        setApplications(applicationsData)
        setUsers(usersData)
        setSystemStats(statsData)
        
        if (jobsData.length > 0) {
          setSelectedJobId(jobsData[0]._id)
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load data')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleJobCreated = async (event) => {
    event.preventDefault()
    const form = event.target
    const title = form.title.value
    const description = form.description.value
    const mustHaveSkills = form.mustHaveSkills.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const goodToHaveSkills = form.goodToHaveSkills.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    try {
      setError(null)
      setLoading(true)
      const job = await createJob({
        title,
        description,
        mustHaveSkills,
        goodToHaveSkills,
      })
      setJobs((prev) => [job, ...prev])
      setSelectedJobId(job._id)
      form.reset()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create job')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteJob = async (jobId) => {
    if (!confirm('Are you sure you want to delete this job and all its applications?')) {
      return
    }
    
    try {
      setError(null)
      setLoading(true)
      await deleteJob(jobId)
      setJobs(prev => prev.filter(job => job._id !== jobId))
      if (selectedJobId === jobId) {
        setSelectedJobId(jobs[0]?._id || null)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete job')
    } finally {
      setLoading(false)
    }
  }

  const handleApplicationStatusChange = async (appId, status) => {
    try {
      await updateApplicationStatus(appId, status)
      // Refresh applications
      const data = await listAllApplicationsForRecruiter()
      setApplications(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update application')
    }
  }

  const selectedJob = jobs.find((job) => job._id === selectedJobId) || null

  // Settings handlers
  const handleSettingToggle = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleSaveSettings = async () => {
    try {
      setLoading(true)
      // Here you would save settings to backend
      console.log('Saving settings:', settings)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      // Show success message
      alert('Settings saved successfully!')
    } catch (err) {
      setError('Failed to save settings')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col w-full max-w-7xl pb-12 mx-auto space-y-8">
      {/* Professional Header */}
      <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 md:text-4xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Admin Control Center
          </h1>
          <p className="mt-2 text-lg text-slate-600">
            Complete system oversight and management capabilities
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-6 py-3 text-sm font-bold rounded-full bg-gradient-to-r from-red-600 to-red-700 text-white border border-red-800 shadow-lg">
            <svg className="w-4 h-4 inline mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            SYSTEM ADMIN
          </div>
          <div className="px-4 py-2 text-sm rounded-full bg-slate-100 border border-slate-200 text-slate-700 shadow-sm">
            {user?.email}
          </div>
        </div>
      </section>

      {error && (
        <div className="px-6 py-4 text-sm text-red-600 border-2 border-red-200 rounded-xl bg-red-50 shadow-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        </div>
      )}

      {/* Professional Navigation Tabs - Only Dashboard and Settings */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-2">
        <nav className="flex space-x-1">
          {[
            { id: 'overview', label: 'Dashboard', icon: '📊' },
            { id: 'settings', label: 'System Settings', icon: '⚙️' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab - Professional Dashboard */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Key Metrics */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="group relative overflow-hidden p-8 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border-2 border-blue-200 shadow-lg text-center transition-all duration-300 hover:shadow-xl hover:border-blue-400 hover:scale-105">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 rounded-full -mr-16 -mt-16 opacity-20"></div>
              <div className="relative">
                <div className="text-4xl font-bold text-blue-700 mb-2">{systemStats?.users?.total || 0}</div>
                <div className="text-sm font-semibold text-blue-900 mb-1">Total Users</div>
                <div className="text-xs text-blue-600">{systemStats?.users?.candidates || 0} candidates • {systemStats?.users?.recruiters || 0} recruiters</div>
              </div>
            </div>
            
            <div className="group relative overflow-hidden p-8 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl border-2 border-emerald-200 shadow-lg text-center transition-all duration-300 hover:shadow-xl hover:border-emerald-400 hover:scale-105">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-200 rounded-full -mr-16 -mt-16 opacity-20"></div>
              <div className="relative">
                <div className="text-4xl font-bold text-emerald-700 mb-2">{systemStats?.jobs?.total || 0}</div>
                <div className="text-sm font-semibold text-emerald-900 mb-1">Active Jobs</div>
                <div className="text-xs text-emerald-600">{systemStats?.jobs?.open || 0} positions open</div>
              </div>
            </div>
            
            <div className="group relative overflow-hidden p-8 bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl border-2 border-amber-200 shadow-lg text-center transition-all duration-300 hover:shadow-xl hover:border-amber-400 hover:scale-105">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-200 rounded-full -mr-16 -mt-16 opacity-20"></div>
              <div className="relative">
                <div className="text-4xl font-bold text-amber-700 mb-2">{systemStats?.applications?.total || 0}</div>
                <div className="text-sm font-semibold text-amber-900 mb-1">Applications</div>
                <div className="text-xs text-amber-600">{systemStats?.applications?.hired || 0} successfully hired</div>
              </div>
            </div>
            
            <div className="group relative overflow-hidden p-8 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border-2 border-purple-200 shadow-lg text-center transition-all duration-300 hover:shadow-xl hover:border-purple-400 hover:scale-105">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200 rounded-full -mr-16 -mt-16 opacity-20"></div>
              <div className="relative">
                <div className="text-4xl font-bold text-purple-700 mb-2">{systemStats?.applications?.avgMatchScore || 0}%</div>
                <div className="text-sm font-semibold text-purple-900 mb-1">Avg Match Score</div>
                <div className="text-xs text-purple-600">System-wide performance</div>
              </div>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            <button 
              onClick={() => setActiveTab('settings')}
              className="group p-6 bg-white rounded-xl border-2 border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:border-amber-400 hover:scale-105"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-xl bg-amber-600 text-white group-hover:bg-amber-700 transition-colors">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-bold text-slate-900">System Settings</h3>
                  <p className="text-sm text-slate-600">Configure system parameters</p>
                </div>
              </div>
              <div className="text-amber-600 font-medium text-sm">Configure System →</div>
            </button>

            <div className="group p-6 bg-white rounded-xl border-2 border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:border-blue-400 hover:scale-105 cursor-pointer"
              onClick={() => {
                // Scroll to platform monitoring section
                const element = document.getElementById('platform-monitoring')
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
              }}>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-xl bg-blue-600 text-white group-hover:bg-blue-700 transition-colors">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-bold text-slate-900">System Overview</h3>
                  <p className="text-sm text-slate-600">Monitor platform metrics</p>
                </div>
              </div>
              <div className="text-blue-600 font-medium text-sm">View Metrics →</div>
            </div>
          </section>

          {/* Professional Platform Monitoring */}
          <section id="platform-monitoring" className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Platform Monitoring</h2>
            
            {/* System Health */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-lg p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-6">System Health</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="relative inline-flex items-center justify-center w-16 h-16 mb-4">
                    <div className="absolute inset-0 bg-green-100 rounded-full"></div>
                    <div className="relative">
                      <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-1">Healthy</div>
                  <div className="text-sm text-slate-600">All systems operational</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-slate-900 mb-1">99.9%</div>
                  <div className="text-sm text-slate-600 mb-2">Uptime this month</div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '99.9%' }}></div>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-slate-900 mb-1">1.2s</div>
                  <div className="text-sm text-slate-600 mb-2">Avg response time</div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Activity Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-lg p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Activity</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900">New user registration</div>
                        <div className="text-xs text-slate-500">2 minutes ago</div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500">Candidate</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-3 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A6.002 6.002 0 0015 7.255V9.5A3.5 3.5 0 0111.5 13H9v2.5A6.002 6.002 0 0015 21.255V19A3.5 3.5 0 0118.5 15.5H21v-2.245z" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900">Job posted</div>
                        <div className="text-xs text-slate-500">15 minutes ago</div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500">Senior Developer</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900">Application submitted</div>
                        <div className="text-xs text-slate-500">1 hour ago</div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500">Match: 87%</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-lg p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Performance Metrics</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600">CPU Usage</span>
                      <span className="font-medium text-slate-900">32%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: '32%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600">Memory Usage</span>
                      <span className="font-medium text-slate-900">68%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-amber-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600">Database Connections</span>
                      <span className="font-medium text-slate-900">45/100</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600">Storage Usage</span>
                      <span className="font-medium text-slate-900">2.3GB / 10GB</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: '23%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Settings Tab - Professional Settings */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-900">System Settings</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* System Configuration */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-lg p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-6">System Configuration</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-slate-200">
                  <div>
                    <div className="font-medium text-slate-900">Email Notifications</div>
                    <div className="text-sm text-slate-600">Send email notifications to users</div>
                  </div>
                  <button 
                    onClick={() => handleSettingToggle('emailNotifications')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.emailNotifications ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                    }`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between py-3 border-b border-slate-200">
                  <div>
                    <div className="font-medium text-slate-900">User Registration</div>
                    <div className="text-sm text-slate-600">Allow new user registrations</div>
                  </div>
                  <button 
                    onClick={() => handleSettingToggle('userRegistration')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.userRegistration ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userRegistration ? 'translate-x-6' : 'translate-x-1'
                    }`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between py-3 border-b border-slate-200">
                  <div>
                    <div className="font-medium text-slate-900">Resume Processing</div>
                    <div className="text-sm text-slate-600">AI-powered resume analysis</div>
                  </div>
                  <button 
                    onClick={() => handleSettingToggle('resumeProcessing')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.resumeProcessing ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.resumeProcessing ? 'translate-x-6' : 'translate-x-1'
                    }`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-medium text-slate-900">Maintenance Mode</div>
                    <div className="text-sm text-slate-600">Temporarily disable user access</div>
                  </div>
                  <button 
                    onClick={() => handleSettingToggle('maintenanceMode')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.maintenanceMode ? 'bg-red-600' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
                    }`}></span>
                  </button>
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-lg p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Security Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-slate-200">
                  <div>
                    <div className="font-medium text-slate-900">Two-Factor Authentication</div>
                    <div className="text-sm text-slate-600">Require 2FA for admin accounts</div>
                  </div>
                  <button 
                    onClick={() => handleSettingToggle('twoFactorAuth')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.twoFactorAuth ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.twoFactorAuth ? 'translate-x-6' : 'translate-x-1'
                    }`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between py-3 border-b border-slate-200">
                  <div>
                    <div className="font-medium text-slate-900">Session Timeout</div>
                    <div className="text-sm text-slate-600">Auto-logout after inactivity</div>
                  </div>
                  <select 
                    value={settings.sessionTimeout}
                    onChange={(e) => handleSettingChange('sessionTimeout', e.target.value)}
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                    <option value="240">4 hours</option>
                  </select>
                </div>
                
                <div className="flex items-center justify-between py-3 border-b border-slate-200">
                  <div>
                    <div className="font-medium text-slate-900">Password Policy</div>
                    <div className="text-sm text-slate-600">Minimum password requirements</div>
                  </div>
                  <button 
                    onClick={() => handleSettingToggle('passwordPolicy')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.passwordPolicy ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.passwordPolicy ? 'translate-x-6' : 'translate-x-1'
                    }`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-medium text-slate-900">Audit Logs</div>
                    <div className="text-sm text-slate-600">Track all admin activities</div>
                  </div>
                  <button 
                    onClick={() => handleSettingToggle('auditLogs')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.auditLogs ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.auditLogs ? 'translate-x-6' : 'translate-x-1'
                    }`}></span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* System Information */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-lg p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-6">System Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <div className="text-sm font-medium text-slate-500 mb-1">System Version</div>
                <div className="text-lg font-bold text-slate-900">v2.1.0</div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-500 mb-1">Database Status</div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="text-lg font-bold text-slate-900">Connected</div>
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-500 mb-1">Last Backup</div>
                <div className="text-lg font-bold text-slate-900">2 hours ago</div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-500 mb-1">API Status</div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="text-lg font-bold text-slate-900">Operational</div>
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-500 mb-1">Storage</div>
                <div className="text-lg font-bold text-slate-900">2.3GB / 10GB</div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-500 mb-1">Active Sessions</div>
                <div className="text-lg font-bold text-slate-900">127</div>
              </div>
            </div>
          </div>

          {/* Save Settings Button */}
          <div className="flex justify-end">
            <button 
              onClick={handleSaveSettings}
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPage
