import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listJobs, createJob } from '../services/jobService'
import { listAllApplicationsForRecruiter } from '../services/applicationService'
import RecruiterJobForm from '../components/forms/RecruiterJobForm'
import CandidateApplyForm from '../components/forms/CandidateApplyForm'
import Notification from '../components/common/Notification'
import { useNotifications } from '../hooks/useNotifications.js'

function JobsPage({ user }) {
  const [jobs, setJobs] = useState([])
  const [selectedJobId, setSelectedJobId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredJobs, setFilteredJobs] = useState([])
  const [applications, setApplications] = useState([])
  
  const { notifications, addNotification, removeNotification } = useNotifications()

  const navigate = useNavigate()
  
  // Debug user state on component mount and changes
  useEffect(() => {
    console.log('=== JobsPage User State Debug ===')
    console.log('User prop:', user)
    console.log('User role:', user?.role)
    console.log('User ID:', user?._id)
    console.log('Token in localStorage:', !!localStorage.getItem('token'))
    console.log('User in localStorage:', !!localStorage.getItem('user'))
    console.log('================================')
  }, [user])

  // Test authentication with a simple API call
  const testAuth = async () => {
    try {
      const token = localStorage.getItem('token')
      console.log('Testing auth with token:', token ? 'exists' : 'missing')
      
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      console.log('Auth test response status:', response.status)
      if (response.ok) {
        const userData = await response.json()
        console.log('Auth test user data:', userData)
      } else {
        const errorData = await response.json()
        console.log('Auth test error:', errorData)
      }
    } catch (error) {
      console.log('Auth test failed:', error)
    }
  }

  useEffect(() => {
    const loadJobs = async () => {
      try {
        setError(null)
        setLoading(true)
        
        // Test authentication first
        await testAuth()
        
        const data = await listJobs()
        setJobs(data)
        setFilteredJobs(data)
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
      if (!user || user.role === 'candidate') return
      try {
        const data = await listAllApplicationsForRecruiter()
        setApplications(data)
      } catch (err) {
        console.error('Failed to load applications:', err)
      }
    }
    loadApplications()
  }, [user])

  useEffect(() => {
    // Filter jobs based on search term
    if (searchTerm.trim() === '') {
      setFilteredJobs(jobs)
    } else {
      const filtered = jobs.filter(job => 
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.mustHaveSkills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase())) ||
        job.goodToHaveSkills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      )
      setFilteredJobs(filtered)
    }
  }, [searchTerm, jobs])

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

  const handleApplicationSubmit = async (event) => {
    event.preventDefault()
    
    // Check authentication status
    const token = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    console.log('Auth Debug - Token exists:', !!token)
    console.log('Auth Debug - User exists:', !!storedUser)
    console.log('Auth Debug - User role:', user?.role)
    console.log('Auth Debug - User ID:', user?._id)
    
    if (!token || !user) {
      setError('Please log in to submit an application')
      // Redirect to auth page after a short delay
      setTimeout(() => {
        window.location.href = '/auth'
      }, 2000)
      return
    }
    
    if (user.role !== 'candidate') {
      setError(`Only candidates can submit applications. You are logged in as: ${user.role}. Please log out and log in as a candidate.`)
      return
    }
    
    if (!selectedJobId) {
      setError('Please select a job to apply for')
      return
    }
    
    const form = event.target
    const resumeFile = form.resume.files[0]
    
    if (!resumeFile) {
      setError('Please upload a resume file')
      return
    }
    
    const formData = new FormData()
    formData.append('resume', resumeFile)
    formData.append('skills', form.skills.value)

    try {
      setError(null)
      setLoading(true)
      
      console.log('Making API call to:', `/api/applications/jobs/${selectedJobId}/apply`)
      console.log('FormData contents:')
      for (let [key, value] of formData.entries()) {
        console.log(`  ${key}:`, value)
      }
      
      const response = await fetch(`/api/applications/jobs/${selectedJobId}/apply`, {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      console.log('Response status:', response.status)
      console.log('Response headers:', Object.fromEntries(response.headers.entries()))
      
      if (!response.ok) {
        let errorMessage = 'Failed to submit application'
        try {
          const contentType = response.headers.get('content-type')
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json()
            errorMessage = errorData.message || errorMessage
          } else {
            // Handle non-JSON responses (like HTML error pages)
            const text = await response.text()
            errorMessage = text.includes('<!DOCTYPE html>') ? 'Server error occurred' : text || errorMessage
          }
        } catch (parseError) {
          // If even the text parsing fails, use the status
          errorMessage = `Server error (${response.status}): ${response.statusText}`
        }
        throw new Error(errorMessage)
      }
      
      form.reset()
      if (selectedJobId) {
        const list = await listApplicationsForJob(selectedJobId)
        setApplications(list)
      }
      
      // Show professional success notification
      addNotification(
        'success',
        `Application submitted successfully for ${selectedJob?.title || 'the selected position'}!`,
        5000
      )
    } catch (err) {
      // Show professional error notification
      addNotification(
        'error',
        err.message || 'Failed to submit application. Please try again.',
        8000
      )
    } finally {
      setLoading(false)
    }
  }

  const selectedJob = jobs.find((job) => job._id === selectedJobId) || null

  // Calculate stats based on actual data
  const totalApplications = applications.length
  const openPositions = jobs.filter(job => job.status === 'open').length
  const avgMatchScore = applications.length > 0 
    ? Math.round(applications.reduce((acc, app) => acc + (app.matchScore || 0), 0) / applications.length)
    : 0

  return (
    <div className="flex flex-col w-full max-w-7xl pb-12 mx-auto space-y-8">
      {/* Hero Header - Teal/Green Gradient Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 via-emerald-600 to-green-700 p-8 shadow-2xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium text-white border border-white/30">
                💼 Job Management
              </span>
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              Manage Positions
            </h1>
            <p className="mt-2 text-emerald-100 text-lg">
              Create and manage job postings across your organization.
            </p>
          </div>
          
          {/* Stats Pills */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-sm font-medium text-white border border-white/20">
              <span className="text-emerald-300">{jobs.length}</span> Active Jobs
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
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Blue Card */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-blue-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 to-blue-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">📋</div>
            <div className="text-3xl font-bold text-slate-900">{jobs.length}</div>
            <div className="text-sm font-medium text-slate-600 mt-1">Active Jobs</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>

        {/* Green Card */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-green-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-green-400 to-green-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">👥</div>
            <div className="text-3xl font-bold text-slate-900">{totalApplications}</div>
            <div className="text-sm font-medium text-slate-600 mt-1">Total Applications</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-green-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>

        {/* Amber Card */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-amber-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-amber-400 to-orange-500"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">🎯</div>
            <div className="text-3xl font-bold text-slate-900">{openPositions}</div>
            <div className="text-sm font-medium text-slate-600 mt-1">Open Positions</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-amber-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>

        {/* Purple Card */}
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg border border-purple-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-400 to-purple-600"></div>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform">📊</div>
            <div className="text-3xl font-bold text-slate-900">{avgMatchScore}%</div>
            <div className="text-sm font-medium text-slate-600 mt-1">Avg Match Score</div>
          </div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-purple-50 rounded-full -mr-10 -mb-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
        </div>
      </section>

      {/* Main Content */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job List */}
        <div className="lg:col-span-1">
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Job Listings</h3>
              <div className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                {filteredJobs.length} {filteredJobs.length === 1 ? 'Job' : 'Jobs'}
              </div>
            </div>
            
            {/* Search Box */}
            <div className="mb-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search jobs..."
                  className="block w-full pl-10 pr-8 py-2 text-xs border border-slate-200 rounded-lg bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <svg className="h-4 w-4 text-slate-400 hover:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
              {searchTerm && (
                <div className="mt-1 text-xs text-slate-600">
                  Found {filteredJobs.length} matching "{searchTerm}"
                </div>
              )}
            </div>
            
            <div className="space-y-2 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar">
              {filteredJobs.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">🔍</div>
                  <div className="text-sm font-medium text-slate-700 mb-1">No jobs found</div>
                  <div className="text-xs text-slate-500 mb-4">Try adjusting your search terms</div>
                  <button
                    onClick={() => setSearchTerm('')}
                    className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors border border-blue-200"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                filteredJobs.map((job) => (
                  <button
                    key={job._id}
                    onClick={() => setSelectedJobId(job._id)}
                    className={`w-full text-left px-4 py-3 rounded-lg border transition-all duration-200 hover:shadow-md ${
                      job._id === selectedJobId
                        ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 font-medium shadow-md'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-medium text-sm">{job.title}</div>
                    <div className="text-xs opacity-75 mt-1">
                      {applications.filter(app => app.job === job._id).length} applications
                    </div>
                    <div className="text-xs opacity-60 mt-1">
                      Created {new Date(job.createdAt).toLocaleDateString()}
                    </div>
                    {searchTerm && (
                      <div className="mt-2 text-xs text-blue-600">
                        ✓ Matches search
                      </div>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Job Details & Form */}
        <div className="lg:col-span-2">
          {user?.role !== 'candidate' && (
            <div id="post-new-role" className="group relative overflow-hidden p-8 mb-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-blue-300">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-blue-600 text-white">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">Create New Role</h2>
                      <p className="text-sm text-slate-600">Post a new job opening and attract top talent</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="px-3 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                      <svg className="w-3 h-3 mr-1 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      AI Powered
                    </div>
                    <div className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                      Instant Post
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-white rounded-xl border border-slate-200">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Job Details</h3>
                    <p className="text-sm text-slate-600">Fill in the job information below. Use AI to generate professional descriptions instantly.</p>
                  </div>
                  <RecruiterJobForm onSubmit={handleJobCreated} loading={loading} />
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-white rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900">AI Generation</h4>
                    </div>
                    <p className="text-xs text-slate-600">Generate professional job descriptions instantly with AI</p>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-1.5 rounded-lg bg-green-100 text-green-600">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900">Instant Posting</h4>
                    </div>
                    <p className="text-xs text-slate-600">Jobs are posted immediately and visible to candidates</p>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-1.5 rounded-lg bg-purple-100 text-purple-600">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900">Smart Matching</h4>
                    </div>
                    <p className="text-xs text-slate-600">AI-powered candidate matching based on skills and experience</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedJob && (
            <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-slate-900">{selectedJob.title}</h3>
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                    Active
                  </div>
                  {user?.role === 'candidate' && (
                    <button
                      onClick={() => navigate('/dashboard/candidates')}
                      className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors border border-blue-200"
                    >
                      My Applications
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-2">Description</h4>
                  <p className="text-slate-600 leading-relaxed">{selectedJob.description}</p>
                </div>

                {selectedJob.mustHaveSkills?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700 mb-3">Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.mustHaveSkills.map((skill) => (
                        <span key={skill} className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedJob.goodToHaveSkills?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700 mb-3">Preferred Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.goodToHaveSkills.map((skill) => (
                        <span key={skill} className="px-3 py-1.5 text-sm bg-slate-100 text-slate-700 rounded-lg font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>Created: {new Date(selectedJob.createdAt).toLocaleDateString()}</span>
                    <span>{applications.filter(app => app.job === selectedJob._id).length} Applications</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Apply Section for Candidates */}
          {user?.role === 'candidate' && selectedJob && (
            <div className="mt-6 p-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl border border-green-200 shadow-lg">
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 rounded-lg bg-green-600 text-white">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900">Apply to this Position</h3>
              </div>
              
              <div className="mb-4 p-4 bg-white rounded-lg border border-green-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">Position:</span>
                  <span className="text-sm font-semibold text-green-700">{selectedJob.title}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">Status:</span>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">Accepting Applications</span>
                </div>
              </div>

              <CandidateApplyForm onSubmit={handleApplicationSubmit} loading={loading} />
              
              {error && (
                <div className="mt-4 px-4 py-3 text-sm text-red-600 border rounded-xl bg-red-50 border-red-200">
                  {error}
                </div>
              )}
            </div>
          )}

          {!selectedJob && !loading && (
            <div className="text-center py-16 bg-gradient-to-br from-slate-50 via-teal-50 to-emerald-50 rounded-2xl border-2 border-dashed border-teal-300">
              <div className="w-20 h-20 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">💼</span>
              </div>
              <div className="text-xl font-bold text-slate-900 mb-2">Select a Job</div>
              <div className="text-sm text-slate-600 max-w-sm mx-auto">
                Choose a job from the list to view details, edit, or manage applications
              </div>
            </div>
          )}
        </div>
      </section>

      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <div className="mt-4 text-slate-500">Loading jobs...</div>
        </div>
      )}

      {/* Professional Notification Container */}
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full">
        {notifications.map((notification) => (
          <Notification
            key={notification.id}
            type={notification.type}
            message={notification.message}
            onClose={() => removeNotification(notification.id)}
            duration={notification.duration}
          />
        ))}
      </div>
    </div>
  )
}

export default JobsPage