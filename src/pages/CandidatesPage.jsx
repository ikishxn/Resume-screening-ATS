import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listJobs } from '../services/jobService'
import {
  listApplicationsForJob,
  listMyApplications,
  updateApplicationStatus,
  fetchResumeBlob,
} from '../services/applicationService'
import RecruiterApplicationsList from '../components/lists/RecruiterApplicationsList'
import RecruiterBulkUploadForm from '../components/forms/RecruiterBulkUploadForm'
import RecruiterCsvUpload from '../components/forms/RecruiterCsvUpload'
import CandidateApplicationsList from '../components/lists/CandidateApplicationsList'

function CandidatesPage({ user }) {
  const [jobs, setJobs] = useState([])
  const [selectedJobId, setSelectedJobId] = useState(null)
  const [applications, setApplications] = useState([])
  const [myApplications, setMyApplications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    const loadJobs = async () => {
      try {
        setError(null)
        setLoading(true)
        const data = await listJobs()
        setJobs(data)
        if (data.length > 0) {
          setSelectedJobId(data[0]._id)
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load jobs')
      } finally {
        setLoading(false)
      }
    }
    loadJobs()
  }, [])

  useEffect(() => {
    const loadApplications = async () => {
      if (!user) return
      try {
        if (user.role === 'candidate') {
          const mine = await listMyApplications()
          setMyApplications(mine)
        } else if (selectedJobId) {
          const list = await listApplicationsForJob(selectedJobId)
          setApplications(list)
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load applications')
      }
    }
    loadApplications()
  }, [user, selectedJobId])

  const handleViewResume = async (appId) => {
    try {
      const blob = await fetchResumeBlob(appId)
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank', 'noopener')
    } catch (err) {
      const msg =
        err.response?.data?.message || err.message || 'Unable to load resume'
      setError(msg)
    }
  }

  const activeJob = jobs.find((job) => job._id === selectedJobId) || null
  const displayApplications = user?.role === 'candidate' ? myApplications : applications

  return (
    <div className="flex flex-col w-full max-w-7xl pb-12 mx-auto space-y-8">
      {/* Hero Header - Purple/Violet Gradient Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-700 p-8 shadow-2xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium text-white border border-white/30">
                {user?.role === 'candidate' ? '👤 Candidate Portal' : '👥 Candidate Management'}
              </span>
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              {user?.role === 'candidate' ? 'My Applications' : 'Review Candidates'}
            </h1>
            <p className="mt-2 text-purple-100 text-lg">
              {user?.role === 'candidate' 
                ? 'Track and manage your job applications.' 
                : 'Review and manage candidate applications across all roles.'
              }
            </p>
          </div>
          
          {/* Stats Pills */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-sm font-medium text-white border border-white/20">
              <span className="text-purple-300">{displayApplications.length}</span> {user?.role === 'candidate' ? 'Applications' : 'Candidates'}
            </div>
            <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium text-white/80 border border-white/20 capitalize">
              {user?.role}
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="px-4 py-3 text-sm text-red-600 border rounded-xl bg-red-50 border-red-200">
          {error}
        </div>
      )}

      {/* Stats Overview - White Cards with Colored Accents */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {/* Blue Card - Total */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-blue-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 to-blue-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">📊</div>
            <div className="text-3xl font-bold text-slate-900">{displayApplications.length}</div>
            <div className="text-sm font-medium text-slate-600 mt-1">Total Applications</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>

        {/* Green Card - Shortlisted */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-green-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-green-400 to-green-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">⭐</div>
            <div className="text-3xl font-bold text-slate-900">
              {displayApplications.filter(a => a.status === 'shortlisted').length}
            </div>
            <div className="text-sm font-medium text-slate-600 mt-1">Shortlisted</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-green-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>

        {/* Amber Card - Applied */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-amber-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-amber-400 to-orange-500"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">📝</div>
            <div className="text-3xl font-bold text-slate-900">
              {displayApplications.filter(a => a.status === 'applied').length}
            </div>
            <div className="text-sm font-medium text-slate-600 mt-1">Applied</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-amber-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>

        {/* Purple Card - Avg Score */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-purple-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-400 to-purple-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">🎯</div>
            <div className="text-3xl font-bold text-slate-900">
              {Math.round(displayApplications.reduce((acc, app) => acc + (app.matchScore || 0), 0) / (displayApplications.length || 1))}%
            </div>
            <div className="text-sm font-medium text-slate-600 mt-1">Avg Match Score</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-purple-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>
      </section>

      {/* Main Content */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job Selector (for recruiters) - Indigo Background */}
        {user?.role !== 'candidate' && (
          <div className="lg:col-span-1">
            <div className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-200 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Filter by Role</h3>
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedJobId(null)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                    !selectedJobId
                      ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  All Roles ({applications.length})
                </button>
                {jobs.map((job) => (
                  <button
                    key={job._id}
                    onClick={() => setSelectedJobId(job._id)}
                    className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                      job._id === selectedJobId
                        ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <div className="font-medium">{job.title}</div>
                    <div className="text-sm opacity-75">
                      {applications.filter(a => a.jobId === job._id).length} applications
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Applications List */}
        <div className={user?.role === 'candidate' ? 'lg:col-span-3' : 'lg:col-span-2'}>
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900">
                {user?.role === 'candidate' ? 'My Applications' : `${activeJob?.title || 'All Roles'} - Applications`}
              </h3>
              {user?.role === 'candidate' && (
                <button
                  onClick={() => {
                    navigate('/dashboard/overview')
                    // Scroll to active roles section after navigation with retry
                    const attemptScroll = (attempts = 0) => {
                      if (attempts > 20) return
                      setTimeout(() => {
                        const element = document.getElementById('active-roles-section')
                        if (element) {
                          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        } else {
                          attemptScroll(attempts + 1)
                        }
                      }, 100)
                    }
                    attemptScroll()
                  }}
                  className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors border border-blue-200"
                >
                  Find More Jobs
                </button>
              )}
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <div className="mt-4 text-slate-500">Loading applications...</div>
              </div>
            ) : displayApplications.length === 0 ? (
              <div className="text-center py-16 bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-50 rounded-2xl border-2 border-dashed border-purple-300">
                <div className="w-20 h-20 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">📋</span>
                </div>
                <div className="text-xl font-bold text-slate-900 mb-2">
                  {user?.role === 'candidate' ? 'No applications yet' : 'No candidates found'}
                </div>
                <div className="text-sm text-slate-600 max-w-sm mx-auto">
                  {user?.role === 'candidate' 
                    ? 'Start applying to jobs to see them here.' 
                    : 'No applications for the selected role.'
                  }
                </div>
                {user?.role === 'candidate' && (
                  <button
                    onClick={() => {
                      navigate('/dashboard/overview')
                      // Scroll to active roles section after navigation with retry
                      const attemptScroll = (attempts = 0) => {
                        if (attempts > 20) return
                        setTimeout(() => {
                          const element = document.getElementById('active-roles-section')
                          if (element) {
                            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
                          } else {
                            attemptScroll(attempts + 1)
                          }
                        }, 100)
                      }
                      attemptScroll()
                    }}
                    className="px-6 py-3 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors border border-blue-200"
                  >
                    Browse Jobs
                  </button>
                )}
              </div>
            ) : user?.role === 'candidate' ? (
              <CandidateApplicationsList applications={myApplications} />
            ) : (
              <RecruiterApplicationsList applications={applications} />
            )}
          </div>
        </div>
      </section>

      {/* Upload Forms (for recruiters) */}
      {user?.role !== 'candidate' && activeJob && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecruiterCsvUpload jobId={activeJob._id} selectedJob={activeJob} />
          <RecruiterBulkUploadForm jobId={activeJob._id} selectedJob={activeJob} />
        </section>
      )}
    </div>
  )
}

export default CandidatesPage