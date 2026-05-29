import { useEffect, useState } from 'react'
import { listJobs } from '../services/jobService'
import { listApplicationsForJob, listMyApplications, getAllApplicationsForRecruiter } from '../services/applicationService'

function ReportsPage({ user }) {
  const [applications, setApplications] = useState([])
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setError(null)
        setLoading(true)
        
        console.log('📊 Loading reports for user:', user?.role, user)
        
        // Load jobs
        const jobsData = await listJobs()
        setJobs(jobsData)
        console.log('📋 Jobs loaded:', jobsData.length)
        
        // Load applications based on user role
        if (user?.role === 'candidate') {
          const myApps = await listMyApplications()
          setApplications(myApps)
          console.log('👤 Candidate applications loaded:', myApps.length)
        } else if (user?.role === 'recruiter') {
          // For recruiters, get all applications at once
          const allApplications = await getAllApplicationsForRecruiter()
          setApplications(allApplications)
          console.log('👔 Recruiter applications loaded:', allApplications.length)
        } else {
          console.warn('⚠️ Unknown user role:', user?.role)
          setApplications([])
        }
      } catch (err) {
        console.error('❌ Error loading report data:', err)
        setError(err.response?.data?.message || 'Unable to load report data')
      } finally {
        setLoading(false)
      }
    }
    
    if (user) {
      loadData()
    } else {
      console.warn('⚠️ No user data available')
    }
  }, [user])

  // Calculate funnel data
  const totalApplications = applications.length
  const shortlistedCount = applications.filter(app => app.status === 'shortlisted').length
  const rejectedCount = applications.filter(app => app.status === 'rejected').length
  const newCount = applications.filter(app => app.status === 'new').length

  // Calculate average match score
  const averageScore = applications.length > 0
    ? Math.round(applications.reduce((sum, app) => sum + (app.matchScore || 0), 0) / applications.length)
    : 0

  // Debug logging
  console.log('📈 Analytics calculations:', {
    totalApplications,
    shortlistedCount,
    rejectedCount,
    newCount,
    averageScore,
    applications: applications.length,
    userRole: user?.role
  })

  // Job performance data
  const jobPerformance = jobs.map(job => {
    const jobApps = applications.filter(app => app.jobId === job._id)
    return {
      name: job.title,
      applications: jobApps.length,
      shortlisted: jobApps.filter(app => app.status === 'shortlisted').length,
      avgScore: jobApps.length > 0 
        ? Math.round(jobApps.reduce((sum, app) => sum + (app.matchScore || 0), 0) / jobApps.length)
        : 0
    }
  }).filter(job => job.applications > 0)

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <div className="mt-4 text-lg text-slate-600">Loading report data...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col w-full max-w-7xl pb-12 mx-auto space-y-8">
      {/* Hero Header - Pink/Rose Gradient Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-600 via-rose-600 to-orange-600 p-8 shadow-2xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium text-white border border-white/30">
                📊 Analytics & Reports
              </span>
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              Hiring Analytics
            </h1>
            <p className="mt-2 text-rose-100 text-lg">
              Comprehensive insights and analytics for your hiring process.
            </p>
          </div>
          
          {/* Stats Pills */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-sm font-medium text-white border border-white/20">
              <span className="text-rose-300">{totalApplications}</span> Total
            </div>
            <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium text-white/80 border border-white/20 capitalize">
              {user?.role || 'Unknown'}
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="px-4 py-3 text-sm text-red-600 border rounded-xl bg-red-50 border-red-200">
          {error}
        </div>
      )}

      {/* Dynamic Stats Overview - White Cards with Colored Accents */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {/* Blue Card - Total */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-blue-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 to-blue-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">📋</div>
            <div className="text-3xl font-bold text-slate-900">{totalApplications}</div>
            <div className="text-sm font-medium text-slate-600 mt-1">Total Applications</div>
            <div className="text-xs text-slate-400 mt-2">All time</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>

        {/* Green Card - Shortlisted */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-green-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-green-400 to-green-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">⭐</div>
            <div className="text-3xl font-bold text-slate-900">{shortlistedCount}</div>
            <div className="text-sm font-medium text-slate-600 mt-1">Shortlisted</div>
            <div className="text-xs text-slate-400 mt-2">
              {totalApplications > 0 ? `${Math.round((shortlistedCount / totalApplications) * 100)}%` : '0%'} conversion
            </div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-green-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>

        {/* Red Card - Rejected */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-red-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-400 to-red-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">❌</div>
            <div className="text-3xl font-bold text-slate-900">{rejectedCount}</div>
            <div className="text-sm font-medium text-slate-600 mt-1">Rejected</div>
            <div className="text-xs text-slate-400 mt-2">
              {totalApplications > 0 ? `${Math.round((rejectedCount / totalApplications) * 100)}%` : '0%'} rejection
            </div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-red-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>

        {/* Purple Card - Avg Score */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-purple-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-400 to-purple-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">🎯</div>
            <div className="text-3xl font-bold text-slate-900">{averageScore}%</div>
            <div className="text-sm font-medium text-slate-600 mt-1">Avg. Match Score</div>
            <div className="text-xs text-slate-400 mt-2">Across all applications</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-purple-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>
      </section>

      {/* Enhanced Visualizations */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hiring Funnel */}
        <div className="group relative overflow-hidden p-6 bg-white rounded-xl border border-slate-200 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-blue-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-blue-600 text-white">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-slate-900">Hiring Funnel</h2>
          </div>
          <p className="text-sm text-slate-600 mb-6">
            Visual breakdown of your application pipeline from submissions to decisions.
          </p>
          
          {totalApplications > 0 ? (
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-24 text-sm font-medium text-slate-700">Total</div>
                  <div className="relative flex-1 h-8 overflow-hidden rounded-full bg-slate-200">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full flex items-center justify-center text-xs text-white font-semibold shadow-sm transition-all duration-500 hover:shadow-md"
                      style={{ width: '100%' }}
                    >
                      {totalApplications}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 text-sm font-medium text-slate-700">New</div>
                  <div className="relative flex-1 h-8 overflow-hidden rounded-full bg-slate-200">
                    <div 
                      className="bg-gradient-to-r from-cyan-500 to-cyan-600 h-full rounded-full flex items-center justify-center text-xs text-white font-semibold shadow-sm transition-all duration-500 hover:shadow-md"
                      style={{ width: `${Math.min(100, (newCount / Math.max(totalApplications, 1)) * 100)}%` }}
                    >
                      {newCount}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 text-sm font-medium text-slate-700">Shortlisted</div>
                  <div className="relative flex-1 h-8 overflow-hidden rounded-full bg-slate-200">
                    <div 
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-full rounded-full flex items-center justify-center text-xs text-white font-semibold shadow-sm transition-all duration-500 hover:shadow-md"
                      style={{ width: `${Math.min(100, (shortlistedCount / Math.max(totalApplications, 1)) * 100)}%` }}
                    >
                      {shortlistedCount}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 text-sm font-medium text-slate-700">Rejected</div>
                  <div className="relative flex-1 h-8 overflow-hidden rounded-full bg-slate-200">
                    <div 
                      className="bg-gradient-to-r from-red-500 to-red-600 h-full rounded-full flex items-center justify-center text-xs text-white font-semibold shadow-sm transition-all duration-500 hover:shadow-md"
                      style={{ width: `${Math.min(100, (rejectedCount / Math.max(totalApplications, 1)) * 100)}%` }}
                    >
                      {rejectedCount}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 rounded-xl border-2 border-dashed border-blue-200">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-4">
                <span className="text-3xl">📊</span>
              </div>
              <div className="mb-2 text-lg font-bold text-slate-900">No data available</div>
              <div className="text-sm text-slate-600">Start receiving applications to see your hiring funnel</div>
            </div>
          )}
        </div>

        {/* Status Distribution */}
        <div className="group relative overflow-hidden p-6 bg-white rounded-xl border border-slate-200 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-purple-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-purple-600 text-white">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-slate-900">Status Distribution</h2>
          </div>
          <p className="text-sm text-slate-600 mb-6">
            Breakdown of current application statuses in your pipeline.
          </p>
          
          {totalApplications > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              <div className="group relative overflow-hidden p-4 text-center border-2 rounded-xl bg-cyan-50 border-cyan-200 transition-all duration-300 hover:shadow-md hover:border-cyan-300 hover:scale-105">
                <div className="text-2xl font-bold text-cyan-600">{newCount}</div>
                <div className="mt-1 text-sm font-medium text-cyan-700">New</div>
                <div className="text-xs text-cyan-600 mt-1">
                  {Math.round((newCount / totalApplications) * 100)}%
                </div>
              </div>
              <div className="group relative overflow-hidden p-4 text-center border-2 rounded-xl bg-emerald-50 border-emerald-200 transition-all duration-300 hover:shadow-md hover:border-emerald-300 hover:scale-105">
                <div className="text-2xl font-bold text-emerald-600">{shortlistedCount}</div>
                <div className="mt-1 text-sm font-medium text-emerald-700">Shortlisted</div>
                <div className="text-xs text-emerald-600 mt-1">
                  {Math.round((shortlistedCount / totalApplications) * 100)}%
                </div>
              </div>
              <div className="group relative overflow-hidden p-4 text-center border-2 rounded-xl bg-red-50 border-red-200 transition-all duration-300 hover:shadow-md hover:border-red-300 hover:scale-105">
                <div className="text-2xl font-bold text-red-600">{rejectedCount}</div>
                <div className="mt-1 text-sm font-medium text-red-700">Rejected</div>
                <div className="text-xs text-red-600 mt-1">
                  {Math.round((rejectedCount / totalApplications) * 100)}%
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 text-6xl">🥧</div>
              <div className="mb-2 text-lg font-medium text-slate-900">No data available</div>
              <div className="text-sm text-slate-500">Applications will appear here once received</div>
            </div>
          )}
        </div>
      </section>

      {/* Enhanced Job Performance Table */}
      {user?.role !== 'candidate' && jobPerformance.length > 0 && (
        <section className="group relative overflow-hidden p-6 bg-white rounded-xl border border-slate-200 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-green-300">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-green-600 text-white">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v1a1 1 0 001 1h4a1 1 0 001-1v-1m3-2V8a2 2 0 00-2-2H8a2 2 0 00-2 2v6m3-2h6" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-slate-900">Job Performance Breakdown</h2>
          </div>
          <p className="text-sm text-slate-600 mb-6">
            Performance metrics and analytics for each job posting.
          </p>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-slate-200">
                  <th className="px-4 py-3 text-sm font-semibold text-left text-slate-900">Job Title</th>
                  <th className="px-4 py-3 text-sm font-semibold text-left text-slate-900">Applications</th>
                  <th className="px-4 py-3 text-sm font-semibold text-left text-slate-900">Shortlisted</th>
                  <th className="px-4 py-3 text-sm font-semibold text-left text-slate-900">Conversion Rate</th>
                  <th className="px-4 py-3 text-sm font-semibold text-left text-slate-900">Avg. Match Score</th>
                </tr>
              </thead>
              <tbody>
                {jobPerformance.map((job, index) => (
                  <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900">{job.name}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                        {job.applications}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                        {job.shortlisted}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        job.applications > 0 && Math.round((job.shortlisted / job.applications) * 100) >= 50
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {job.applications > 0 
                          ? `${Math.round((job.shortlisted / job.applications) * 100)}%`
                          : '0%'
                        }
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        job.avgScore >= 70
                          ? 'bg-green-100 text-green-700'
                          : job.avgScore >= 50
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {job.avgScore}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}

export default ReportsPage
