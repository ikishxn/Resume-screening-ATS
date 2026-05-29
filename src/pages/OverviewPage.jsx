import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listJobs, createJob } from '../services/jobService'
import { 
  listApplicationsForJob, 
  listMyApplications, 
  listAllApplicationsForRecruiter,
  applyToJob,
  fetchResumeBlob,
} from '../services/applicationService'
import CandidateApplyForm from '../components/forms/CandidateApplyForm'
import RecruiterApplicationsList from '../components/lists/RecruiterApplicationsList'
import RecruiterBulkUploadForm from '../components/forms/RecruiterBulkUploadForm'
import RecruiterJobForm from '../components/forms/RecruiterJobForm'
import RecruiterCsvUpload from '../components/forms/RecruiterCsvUpload'
import CandidateApplicationsList from '../components/lists/CandidateApplicationsList'
import ResumeScoreWidget from '../components/ResumeScoreWidget'

function OverviewPage({ user }) {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [allApplications, setAllApplications] = useState([])
  const [myApplications, setMyApplications] = useState([])
  const [selectedJobId, setSelectedJobId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredJobs, setFilteredJobs] = useState([])

  const navigate = useNavigate()

  useEffect(() => {
    const loadJobs = async () => {
      try {
        setError(null)
        setLoading(true)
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
    const loadAllApplications = async () => {
      if (!user || user.role === 'candidate') return
      try {
        const data = await listAllApplicationsForRecruiter()
        setAllApplications(data)
      } catch (err) {
        console.error('Failed to load all applications:', err)
      }
    }
    loadAllApplications()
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
      setJobs((current) => [job, ...current])
      form.reset()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create job')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async (event) => {
    event.preventDefault()
    
    // Check authentication status
    const token = localStorage.getItem('token')
    console.log('Auth Debug - Token exists:', !!token)
    console.log('Auth Debug - User role:', user?.role)
    
    if (!token) {
      setError('Please log in to submit an application')
      return
    }
    
    const form = event.target
    const resume = form.resume.files[0]
    const skills = form.skills.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const formData = new FormData()
    formData.append('resume', resume)
    formData.append('skills', skills)

    try {
      setError(null)
      setLoading(true)
      await applyToJob(selectedJobId, formData)
      form.reset()
      if (selectedJobId) {
        const list = await listApplicationsForJob(selectedJobId)
        setApplications(list)
      }
    } catch (err) {
      // Handle different error formats
      let errorMessage = 'Failed to apply'
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.message) {
        errorMessage = err.message
      } else if (err.response?.statusText) {
        errorMessage = `Server error (${err.response.status}): ${err.response.statusText}`
      }
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const displayApplications = user?.role === 'candidate' ? myApplications : allApplications

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-col w-full max-w-7xl pb-12 mx-auto space-y-8">
      {/* Simple Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-white border border-gray-200 shadow-lg">
        {/* Simple animated background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gray-50 opacity-50"></div>
          <div className="absolute inset-0 bg-gray-100 opacity-30 animate-pulse"></div>
        </div>
        
        <div className="relative z-10 p-8 md:p-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            
            {/* Left Content - Simple Design */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gray-300 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="relative w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                </div>
                <span className="px-4 py-2 bg-gray-100 rounded-full text-xs font-semibold text-gray-700 border border-gray-300 hover:bg-gray-200 transition-all duration-300">
                  {user?.role === 'candidate' ? 'Candidate Portal' : 'Recruiter Dashboard'}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                <span className="text-gray-900">
                  Welcome back, {user?.name?.split(' ')[0] || 'User'}! 
                </span>
                <span className="block text-2xl md:text-3xl lg:text-4xl mt-3 text-gray-600">Let's build something amazing today</span>
              </h1>
              
              <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl leading-relaxed">
                {user?.role === 'candidate' 
                  ? 'Track your applications and discover new opportunities tailored to your skills and experience.'
                  : 'Manage your hiring workflow with AI-powered screening and find the perfect candidates for your team.'}
              </p>
              
              {/* Simple Quick Stats */}
              <div className="flex flex-wrap gap-4">
                <div className="group relative px-6 py-3 bg-gray-50 rounded-xl border border-gray-300 hover:bg-gray-100 hover:border-gray-400 transition-all duration-300 transform hover:scale-105">
                  <div className="relative">
                    <div className="text-3xl font-bold text-gray-900 mb-1">{jobs.length}</div>
                    <div className="text-xs text-gray-600">Active Positions</div>
                  </div>
                </div>
                <div className="group relative px-6 py-3 bg-gray-50 rounded-xl border border-gray-300 hover:bg-gray-100 hover:border-gray-400 transition-all duration-300 transform hover:scale-105">
                  <div className="relative">
                    <div className="text-3xl font-bold text-gray-900 mb-1">{displayApplications.length}</div>
                    <div className="text-xs text-gray-600">Applications</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right - Simple User Avatar Card */}
            <div className="relative">
              <div className="absolute -inset-1 bg-gray-200 rounded-3xl opacity-50"></div>
              <div className="relative bg-white rounded-3xl p-8 border border-gray-300 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                <div className="flex flex-col items-center gap-6">
                  <div className="relative">
                    <div className="absolute -inset-2 bg-gray-200 rounded-full opacity-50"></div>
                    <div className="relative w-24 h-24 rounded-2xl bg-gray-900 flex items-center justify-center text-4xl font-bold text-white shadow-lg border-2 border-white">
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 mb-2">{user?.name || 'User'}</div>
                    <div className="text-sm text-gray-600 capitalize mb-3">{user?.role}</div>
                    <div className="text-xs text-gray-500 truncate max-w-[200px] bg-gray-100 rounded-lg px-3 py-1 border border-gray-300">
                      {user?.email}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="px-4 py-3 text-sm text-red-700 dark:text-red-300 rounded-lg bg-red-50 dark:bg-red-900/20">
          {error}
        </div>
      )}

      {/* Resume Score Widget for Candidates - AT TOP */}
      {user?.role?.toLowerCase() === 'candidate' && (
        <section className="flex justify-center">
          <div className="w-full max-w-4xl">
            <ResumeScoreWidget />
          </div>
        </section>
      )}

      {/* Simple AI Resume Screening Widget for Recruiters */}
      {user?.role?.toLowerCase() === 'recruiter' && (
        <section className="w-full max-w-7xl px-4" data-screening-widget="true">
          <div className="relative overflow-hidden rounded-3xl bg-white border border-gray-200 shadow-lg">
            {/* Simple animated background */}
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-gray-50 opacity-50"></div>
              <div className="absolute inset-0 bg-gray-100 opacity-30 animate-pulse"></div>
            </div>
            
            <div className="relative z-10 p-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gray-200 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                    <div className="relative p-4 bg-gray-900 rounded-2xl shadow-md transition-all duration-300 group-hover:shadow-lg">
                      <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      AI Resume Screening
                    </h3>
                    <p className="text-gray-600 text-sm mt-1">Advanced AI-powered resume analysis and candidate matching</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-emerald-100 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                    <div className="relative px-4 py-2 bg-emerald-50 rounded-full border border-emerald-200">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-semibold text-emerald-700">System Active</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="relative group">
                  <div className="absolute inset-0 bg-green-50 rounded-2xl border border-green-200 opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="relative p-6 bg-white rounded-2xl border border-gray-200 hover:shadow-md transition-all duration-300 transform hover:scale-105">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="relative group/icon">
                        <div className="absolute -inset-1 bg-green-100 rounded-xl opacity-0 group-hover/icon:opacity-100 transition-all duration-300"></div>
                        <div className="relative p-3 bg-green-50 rounded-xl border border-green-200 transform transition-all duration-300 group-hover:scale-110">
                          <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                        </div>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900">PDF Analysis</h4>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">Extract skills and experience from PDF resumes with advanced text analysis</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Supports: .pdf</span>
                      <div className="px-2 py-1 bg-green-50 rounded-lg border border-green-200">
                        <span className="text-xs font-medium text-green-700">Enabled</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative group">
                  <div className="absolute inset-0 bg-blue-50 rounded-2xl border border-blue-200 opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="relative p-6 bg-white rounded-2xl border border-gray-200 hover:shadow-md transition-all duration-300 transform hover:scale-105">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="relative group/icon">
                        <div className="absolute -inset-1 bg-blue-100 rounded-xl opacity-0 group-hover/icon:opacity-100 transition-all duration-300"></div>
                        <div className="relative p-3 bg-blue-50 rounded-xl border border-blue-200 transform transition-all duration-300 group-hover:scale-110">
                          <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v1a1 1 0 001 1h4a1 1 0 001-1v-1m3-2V8a2 2 0 00-2-2H8a2 2 0 00-2 2v8m5-4h4" />
                          </svg>
                        </div>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900">Word Processing</h4>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">Process Microsoft Word documents with intelligent content extraction</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Supports: .doc, .docx</span>
                      <div className="px-2 py-1 bg-blue-50 rounded-lg border border-blue-200">
                        <span className="text-xs font-medium text-blue-700">Enabled</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative group">
                  <div className="absolute inset-0 bg-purple-50 rounded-2xl border border-purple-200 opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="relative p-6 bg-white rounded-2xl border border-gray-200 hover:shadow-md transition-all duration-300 transform hover:scale-105">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="relative group/icon">
                        <div className="absolute -inset-1 bg-purple-100 rounded-xl opacity-0 group-hover/icon:opacity-100 transition-all duration-300"></div>
                        <div className="relative p-3 bg-purple-50 rounded-xl border border-purple-200 transform transition-all duration-300 group-hover:scale-110">
                          <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900">AI Matching</h4>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">Intelligent candidate matching based on job requirements and skills</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Accuracy: 95%+</span>
                      <div className="px-2 py-1 bg-purple-50 rounded-lg border border-purple-200">
                        <span className="text-xs font-medium text-purple-700">Enabled</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200 mb-6 hover:shadow-md transition-all duration-300">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">AI Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 group">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 animate-pulse"></div>
                    <div className="transform transition-all duration-300 group-hover:translate-x-1">
                      <h5 className="text-sm font-semibold text-gray-900">Skill Extraction</h5>
                      <p className="text-xs text-gray-600">Automatically identifies and categorizes technical skills</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 group">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 animate-pulse"></div>
                    <div className="transform transition-all duration-300 group-hover:translate-x-1">
                      <h5 className="text-sm font-semibold text-gray-900">Experience Analysis</h5>
                      <p className="text-xs text-gray-600">Evaluates relevant work experience and tenure</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 group">
                    <div className="w-2 h-2 rounded-full bg-purple-500 mt-2 animate-pulse"></div>
                    <div className="transform transition-all duration-300 group-hover:translate-x-1">
                      <h5 className="text-sm font-semibold text-gray-900">Match Scoring</h5>
                      <p className="text-xs text-gray-600">Calculates compatibility with job requirements</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 group">
                    <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 animate-pulse"></div>
                    <div className="transform transition-all duration-300 group-hover:translate-x-1">
                      <h5 className="text-sm font-semibold text-gray-900">Smart Filtering</h5>
                      <p className="text-xs text-gray-600">Filters candidates based on custom criteria</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-emerald-50 rounded-2xl border border-emerald-200 opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                <div className="relative p-6 bg-white rounded-2xl border border-gray-200 hover:shadow-md transition-all duration-300 transform hover:scale-105">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="absolute -inset-1 bg-emerald-100 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                      <div className="relative p-3 bg-gray-900 rounded-xl shadow-md transform transition-all duration-300 group-hover:scale-110">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1">
                      <h5 className="text-lg font-semibold text-gray-900">Ready to Screen Candidates</h5>
                      <p className="text-sm text-gray-600">Upload resumes below to start AI-powered screening process</p>
                    </div>
                    <div className="text-emerald-600 transform transition-all duration-300 group-hover:scale-110">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Simple Stats Cards Section */}
      <section className="w-full px-4">
        <div className={`grid gap-6 ${user?.role === 'candidate' ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2 md:grid-cols-4'}`}>
          {/* Blue Card - Active Roles - Simple */}
          <div 
            onClick={() => navigate('/dashboard/jobs')}
            className="group relative overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:scale-105"
          >
            {/* Top Accent Bar */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600"></div>
            
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="relative group/icon">
                  <div className="absolute -inset-1 bg-blue-100 rounded-xl opacity-0 group-hover/icon:opacity-100 transition-all duration-300"></div>
                  <div className="relative w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center transform transition-all duration-300 group-hover:scale-110">
                    <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A8.997 8.997 0 1112 4a8.997 8.997 0 019 9.255z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                    </svg>
                  </div>
                </div>
                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">View All</span>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2 transition-transform duration-300 group-hover:scale-110">{jobs.length}</div>
              <div className="text-sm font-medium text-gray-700 mb-3">Active Roles</div>
              <div className="text-xs text-gray-500 flex items-center gap-2">
                <span>Open positions available</span>
                <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </div>
          </div>

          {/* Green Card - Applications - Simple */}
          <div 
            onClick={() => navigate('/dashboard/candidates')}
            className="group relative overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:scale-105"
          >
            {/* Top Accent Bar */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-green-600"></div>
            
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="relative group/icon">
                  <div className="absolute -inset-1 bg-green-100 rounded-xl opacity-0 group-hover/icon:opacity-100 transition-all duration-300"></div>
                  <div className="relative w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center transform transition-all duration-300 group-hover:scale-110">
                    <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
                <span className="text-xs font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-200">View All</span>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2 transition-transform duration-300 group-hover:scale-110">{displayApplications.length}</div>
              <div className="text-sm font-medium text-gray-700 mb-3">
                {user?.role === 'candidate' ? 'My Applications' : 'Applications'}
              </div>
              <div className="text-xs text-gray-500 flex items-center gap-2">
                <span>{user?.role === 'candidate' ? 'Track your progress' : 'Review candidates'}</span>
                <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </div>
          </div>

          {/* Purple Card - Shortlisted (Non-candidates only) - Simple */}
          {user?.role !== 'candidate' && (
            <div 
              onClick={() => navigate('/dashboard/candidates')}
              className="group relative overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:scale-105"
            >
              {/* Top Accent Bar */}
              <div className="absolute top-0 left-0 w-full h-1.5 bg-purple-600"></div>
              
              <div className="relative p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="relative group/icon">
                    <div className="absolute -inset-1 bg-purple-100 rounded-xl opacity-0 group-hover/icon:opacity-100 transition-all duration-300"></div>
                    <div className="relative w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center transform transition-all duration-300 group-hover:scale-110">
                      <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">Selected</span>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2 transition-transform duration-300 group-hover:scale-110">
                  {displayApplications.filter(app => app.status === 'shortlisted').length}
                </div>
                <div className="text-sm font-medium text-gray-700 mb-3">Shortlisted</div>
                <div className="text-xs text-gray-500 flex items-center gap-2">
                  <span>Top candidates selected</span>
                  <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* Amber Card - Hired/Score - Simple */}
          <div 
            onClick={() => navigate('/dashboard/candidates')}
            className="group relative overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:scale-105"
          >
            {/* Top Accent Bar */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-amber-600"></div>
            
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="relative group/icon">
                  <div className="absolute -inset-1 bg-amber-100 rounded-xl opacity-0 group-hover/icon:opacity-100 transition-all duration-300"></div>
                  <div className="relative w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center transform transition-all duration-300 group-hover:scale-110">
                    {user?.role === 'candidate' ? (
                      <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  {user?.role === 'candidate' ? 'Score' : 'Hired'}
                </span>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2 transition-transform duration-300 group-hover:scale-110">
                {user?.role === 'candidate' 
                  ? `${Math.round(displayApplications.reduce((acc, app) => acc + (app.matchScore || 0), 0) / (displayApplications.length || 1))}%`
                  : displayApplications.filter(app => app.status === 'hired').length
                }
              </div>
              <div className="text-sm font-medium text-gray-700 mb-3">
                {user?.role === 'candidate' ? 'Avg Match Score' : 'Hired Candidates'}
              </div>
              <div className="text-xs text-gray-500 flex items-center gap-2">
                <span>{user?.role === 'candidate' ? 'Your average match rate' : 'Successfully hired'}</span>
                <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="w-full max-w-7xl px-4">
        {user?.role?.toLowerCase() === 'recruiter' && (
          <>
            {/* Job Selection Section - Indigo Background */}
            <div className="mb-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-200 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Select Position</h3>
                  <p className="text-sm text-slate-600">Choose a job to upload resumes for</p>
                </div>
              </div>
              <select
                value={selectedJobId || ''}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-indigo-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-sm"
              >
                <option value="">Choose a job position...</option>
                {jobs.map(job => (
                  <option key={job._id} value={job._id}>
                    {job.title} - {job.status}
                  </option>
                ))}
              </select>
            </div>

            {/* Resume Upload Form - MAIN CONTENT */}
            {selectedJobId ? (
              <>
                <RecruiterBulkUploadForm 
                  jobId={selectedJobId}
                  onUploaded={async () => {
                    // Refresh applications after successful upload
                    try {
                      const list = await listApplicationsForJob(selectedJobId)
                      setApplications(list)
                      // Show success message
                      setError(null)
                    } catch (err) {
                      setError('Failed to refresh applications')
                    }
                  }}
                  onError={setError}
                  selectedJob={jobs.find(job => job._id === selectedJobId)}
                />

                {/* CSV Upload Form */}
                <div className="mt-8">
                  <div className="bg-white rounded-xl border-2 border-slate-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-slate-900">CSV Resume Import</h3>
                      <div className="text-sm text-slate-500">
                        Import multiple resumes from a CSV file
                      </div>
                    </div>
                    <RecruiterCsvUpload 
                      jobId={selectedJobId}
                      onUploaded={async () => {
                        // Refresh applications after successful upload
                        try {
                          const list = await listApplicationsForJob(selectedJobId)
                          setApplications(list)
                          // Show success message
                          setError(null)
                        } catch (err) {
                          setError('Failed to refresh applications')
                        }
                      }}
                      onError={setError}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-16 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 rounded-2xl border-2 border-dashed border-blue-300">
                <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Select a Position</h3>
                <p className="text-slate-600 max-w-md mx-auto">Choose a job from the dropdown above to start uploading and screening resumes with AI</p>
              </div>
            )}

            {/* Applications List - BELOW UPLOAD FORM */}
            {applications.length > 0 && (
              <div className="mt-8">
                <RecruiterApplicationsList 
                  applications={applications} 
                  jobId={selectedJobId}
                  onStatusChange={async () => {
                    try {
                      const list = await listApplicationsForJob(selectedJobId)
                      setApplications(list)
                      // Also refresh all applications for stats
                      const allApps = await listAllApplicationsForRecruiter()
                      setAllApplications(allApps)
                    } catch (err) {
                      setError('Failed to refresh applications')
                    }
                  }}
                  onViewResume={fetchResumeBlob}
                />
              </div>
            )}
          </>
        )}

        {user?.role?.toLowerCase() === 'candidate' && (
          <>
            {/* Candidate Job Applications */}
            <div className="mb-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4 md:mb-0">
                  Available Positions
                </h2>
                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-full border border-emerald-200">
                    <span className="text-sm font-medium text-emerald-700">{jobs.length} Open Positions</span>
                  </div>
                </div>
              </div>
              
              {/* Search Bar */}
              <div className="mb-8">
                <div className="relative max-w-2xl mx-auto">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Search for job titles, skills, or keywords..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border-2 border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white shadow-sm text-sm placeholder-slate-400 transition-all duration-200"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    >
                      <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
                
                {/* Search Results Info */}
                {searchTerm && (
                  <div className="mt-3 text-center">
                    <p className="text-sm text-slate-600">
                      Found <span className="font-semibold text-purple-600">{filteredJobs.length}</span> positions matching "{searchTerm}"
                    </p>
                  </div>
                )}
              </div>
              
              {/* Filter Tags */}
              <div className="mb-6">
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="text-sm text-slate-500 mr-2">Quick filters:</span>
                  {['Developer', 'Designer', 'Manager', 'Senior', 'Junior'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSearchTerm(filter)}
                      className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-full hover:bg-purple-100 hover:text-purple-700 transition-colors border border-slate-200"
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Job Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredJobs.length > 0 ? (
                  filteredJobs.map(job => (
                    <div key={job._id} className="group relative overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-purple-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      {/* Status Badge */}
                      <div className="absolute top-4 right-4 z-10">
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full border border-green-200">
                          Active
                        </span>
                      </div>
                      
                      {/* Job Content */}
                      <div className="relative z-10 p-6">
                        {/* Job Title */}
                        <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                          {job.title}
                        </h3>
                        
                        {/* Job Description */}
                        <p className="text-sm text-slate-600 mb-4 line-clamp-3">{job.description}</p>
                        
                        {/* Required Skills */}
                        <div className="mb-6">
                          <div className="text-sm font-semibold text-slate-700 mb-3">Required Skills:</div>
                          <div className="flex flex-wrap gap-2">
                            {job.mustHaveSkills.slice(0, 4).map((skill, idx) => (
                              <span key={idx} className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 text-xs font-medium rounded-lg border border-blue-200">
                                {skill}
                              </span>
                            ))}
                            {job.mustHaveSkills.length > 4 && (
                              <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg">
                                +{job.mustHaveSkills.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Apply Button */}
                        <div className="flex items-center justify-between">
                          <div className="text-xs text-slate-500">
                            Posted {new Date(job.createdAt).toLocaleDateString()}
                          </div>
                          <button
                            onClick={() => {
                              const fileInput = document.createElement('input')
                              fileInput.type = 'file'
                              fileInput.accept = '.pdf,.doc,.docx'
                              fileInput.multiple = false
                              fileInput.onchange = async (e) => {
                                const file = e.target.files[0]
                                if (file) {
                                  try {
                                    setLoading(true)
                                    const formData = new FormData()
                                    formData.append('resume', file)
                                    formData.append('skills', job.mustHaveSkills.join(', '))
                                    
                                    await applyToJob(job._id, formData)
                                    // Refresh applications
                                    const mine = await listMyApplications()
                                    setMyApplications(mine)
                                    alert('Application submitted successfully!')
                                  } catch (err) {
                                    // Handle different error formats
                                    let errorMessage = 'Failed to submit application'
                                    if (err.response?.data?.message) {
                                      errorMessage = err.response.data.message
                                    } else if (err.message) {
                                      errorMessage = err.message
                                    } else if (err.response?.statusText) {
                                      errorMessage = `Server error (${err.response.status}): ${err.response.statusText}`
                                    }
                                    setError(errorMessage)
                                  } finally {
                                    setLoading(false)
                                  }
                                }
                              }
                              fileInput.click()
                            }}
                            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                          >
                            Apply Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <div className="max-w-md mx-auto">
                      <svg className="w-16 h-16 text-slate-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <h3 className="text-lg font-medium text-slate-900 mb-2">No positions found</h3>
                      <p className="text-slate-600 mb-4">
                        {searchTerm 
                          ? `No positions matching "${searchTerm}" found. Try different keywords.`
                          : 'No positions available at the moment.'
                        }
                      </p>
                      {searchTerm && (
                        <button
                          onClick={() => setSearchTerm('')}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                          Clear Search
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Candidate Applications List */}
            {myApplications.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-slate-900 mb-4">My Applications</h2>
                <CandidateApplicationsList applications={myApplications} />
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}

export default OverviewPage
