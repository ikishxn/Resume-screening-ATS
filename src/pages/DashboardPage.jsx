import { useEffect, useState } from 'react'
import TopNavbar from '../components/layout/TopNavbar'
import StatCard from '../components/dashboard/StatCard'
import { listJobs, createJob } from '../services/jobService'
import Papa from 'papaparse'
import api from '../services/apiClient'
import ResumeScoreWidget from '../components/ResumeScoreWidget';
import {
  applyToJob,
  listApplicationsForJob,
  listMyApplications,
  bulkUploadResumes,
  updateApplicationStatus,
  fetchResumeBlob,
} from '../services/applicationService'

function DashboardPage({ user, onSignOut }) {
  const [jobs, setJobs] = useState([])
  const [selectedJobId, setSelectedJobId] = useState(null)
  const [applications, setApplications] = useState([])
  
  const [myApplications, setMyApplications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeSection, setActiveSection] = useState('Overview')

  const [csvCandidates, setCsvCandidates] = useState([])
  const [desiredSkills, setDesiredSkills] = useState('')
  const [filteredCsvCandidates, setFilteredCsvCandidates] = useState([])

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
    if (!selectedJobId) return

    const form = event.target
    const file = form.resume.files[0]
    const skillsRaw = form.skills.value

    if (!file) {
      setError('Please upload a resume file')
      return
    }

    const formData = new FormData()
    formData.append('resume', file)
    if (skillsRaw) {
      const skills = skillsRaw
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
      skills.forEach((skill) => formData.append('skills', skill))
    }

    try {
      setError(null)
      setLoading(true)
      const application = await applyToJob(selectedJobId, formData)
      setMyApplications((current) => [application, ...current])
      form.reset()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit application')
    } finally {
      setLoading(false)
    }
  }
  
  const activeJob = jobs.find((job) => job._id === selectedJobId) || null

  const handleViewResume = async (appId) => {
    try {
      const blob = await fetchResumeBlob(appId)
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank', 'noopener')
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Unable to load resume'
      setError(msg)
    }
  }

  const handleCsvUpload = (file) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const normalized = results.data.map((row) => ({
          ...row,
          skills: typeof row.skills === 'string'
            ? row.skills
                .split(',')
                .map((s) => s.trim().toLowerCase())
                .filter(Boolean)
            : [],
        }))
        setCsvCandidates(normalized)
        setFilteredCsvCandidates(normalized)
      },
    })
  }

  const handleSkillFilter = () => {
    const skills = desiredSkills
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)

    if (!skills.length) {
      setFilteredCsvCandidates(csvCandidates)
      return
    }

    const filtered = csvCandidates.filter((candidate) => {
      if (!candidate.skills?.length) return false
      return skills.some((skill) => candidate.skills.includes(skill))
    })

    setFilteredCsvCandidates(filtered)
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* 🚨 THE NAVBAR IS NOW CONNECTED DIRECTLY TO YOUR STATE 🚨 */}
      <TopNavbar
        user={user}
        active={activeSection}
        onChange={setActiveSection}
        onSignOut={onSignOut}
        onNewJob={() => {
          const el = document.getElementById('new-job-form')
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }}
      />

      {/* Centered Main Content Area */}
      <main className="flex-1 w-full mx-auto max-w-7xl">
        <div className="px-4 py-6 space-y-6 md:px-8">
          
          {/* Header */}
          <section className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-xl font-semibold md:text-2xl text-slate-900">
                {activeSection}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {activeSection === 'Overview' && 'Monitor roles, candidates, and screening results.'}
                {activeSection === 'Candidates' && 'Browse and manage candidates and applications.'}
                {activeSection === 'Jobs' && 'Review and post open roles.'}
                {activeSection === 'Reports' && 'See a simple overview of your hiring funnel.'}
                {activeSection === 'Settings' && 'Review recruiter profile settings (UI only).'}
              </p>
            </div>
            <div className="text-xs rounded-full bg-slate-900 text-slate-100 px-4 py-1.5 shadow-sm">
              Signed in as {user?.role}
            </div>
          </section>

          {error && (
            <div className="px-3 py-2 text-xs text-red-700 rounded-lg bg-red-50">
              {error}
            </div>
          )}

          {/* OVERVIEW SECTION */}
          {activeSection === 'Overview' && (
            <div className="space-y-6">
              <ResumeScoreWidget />

              <section className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
                <StatCard title="Active roles" value={jobs.length} trend="Across your organization" />
                <StatCard
                  title="Applications"
                  value={user?.role?.toLowerCase() === 'candidate' ? myApplications.length : applications.length}
                  trend={user?.role?.toLowerCase() === 'candidate' ? 'Submitted applications' : 'Screened candidates'}
                />
                {user?.role?.toLowerCase() !== 'candidate' && (
                  <StatCard
                    title="Shortlisted"
                    value={applications.filter((a) => a.status === 'shortlisted').length}
                    trend="Selected candidates"
                  />
                )}
                <StatCard
                  title="Avg. match"
                  value={user?.role?.toLowerCase() === 'candidate' ? averageScore(myApplications) : averageScore(applications)}
                  trend="Match score"
                />
              </section>

              <section className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                  <div className="p-5 space-y-4 bg-white border shadow-sm rounded-xl border-slate-200">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-slate-900">Open Jobs</h2>
                      {loading && <span className="text-xs text-slate-500">Loading…</span>}
                    </div>
                    <div className="grid gap-3 md:grid-cols-[1.5fr,2fr]">
                      <div className="space-y-2">
                        <div className="pr-1 space-y-1 overflow-y-auto max-h-64">
                          {jobs.map((job) => (
                            <button
                              key={job._id}
                              type="button"
                              onClick={() => setSelectedJobId(job._id)}
                              className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition hover:shadow-sm ${
                                job._id === selectedJobId
                                  ? 'border-sky-500 bg-sky-50'
                                  : 'border-slate-200 bg-white hover:bg-slate-50'
                              }`}
                            >
                              <div className="font-medium text-slate-900">{job.title}</div>
                              <div className="mt-1 line-clamp-2 text-slate-500">{job.description}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {activeJob ? (
                          <>
                            <div>
                              <div className="mb-1 text-xs font-medium text-slate-500">Selected role</div>
                              <div className="px-3 py-2 text-xs bg-white border rounded-lg shadow-sm border-slate-200 text-slate-700">
                                <div className="mb-1 font-semibold text-slate-900">{activeJob.title}</div>
                                <div className="mb-1">{activeJob.description}</div>
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {activeJob.mustHaveSkills.map((s) => (
                                    <span key={s} className="inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-[11px] text-sky-700 ring-1 ring-sky-200">{s}</span>
                                  ))}
                                  {activeJob.goodToHaveSkills.map((s) => (
                                    <span key={s} className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 ring-1 ring-slate-200">{s}</span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {user?.role?.toLowerCase() === 'candidate' ? (
                              <CandidateApplyForm onSubmit={handleApply} loading={loading} />
                            ) : (
                              <>
                                <RecruiterApplicationsList
                                  applications={applications}
                                  onStatusChange={async () => {
                                    const list = await listApplicationsForJob(activeJob._id)
                                    setApplications(list)
                                  }}
                                  onViewResume={handleViewResume}
                                />
                                <RecruiterBulkUploadForm
                                  jobId={activeJob._id}
                                  onUploaded={async () => {
                                    const list = await listApplicationsForJob(activeJob._id)
                                    setApplications(list)
                                  }}
                                  onError={setError}
                                />
                                <RecruiterCsvUpload
                                  desiredSkills={desiredSkills}
                                  setDesiredSkills={setDesiredSkills}
                                  handleCsvUpload={handleCsvUpload}
                                  handleSkillFilter={handleSkillFilter}
                                  filteredCsvCandidates={filteredCsvCandidates}
                                />
                              </>
                            )}
                          </>
                        ) : (
                          <div className="text-xs text-slate-500">Select a role to view details.</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {user?.role?.toLowerCase() !== 'candidate' && (
                    <div className="p-5 space-y-4 bg-white border shadow-sm rounded-xl border-slate-200">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-900">Post a new role</h2>
                      </div>
                      <RecruiterJobForm onSubmit={handleJobCreated} loading={loading} />
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* CANDIDATES SECTION */}
          {activeSection === 'Candidates' && (
            <section className="grid gap-4 lg:grid-cols-3">
              <div className="p-5 space-y-4 bg-white border shadow-sm rounded-xl border-slate-200 lg:col-span-3">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-sm font-semibold text-slate-900">
                    {user?.role?.toLowerCase() === 'candidate' ? 'My applications' : 'Candidates'}
                  </h2>
                </div>
                {user?.role?.toLowerCase() === 'candidate' ? (
                  <CandidateApplicationsList applications={myApplications} onViewResume={handleViewResume} />
                ) : (
                  <RecruiterApplicationsList
                    applications={applications}
                    onStatusChange={async () => {
                      if (!activeJob) return
                      const list = await listApplicationsForJob(activeJob._id)
                      setApplications(list)
                    }}
                    onViewResume={handleViewResume}
                  />
                )}
              </div>
            </section>
          )}

          {/* JOBS SECTION */}
          {activeSection === 'Jobs' && (
            <section className="grid gap-4 lg:grid-cols-3">
              <div className="p-5 space-y-4 bg-white border shadow-sm rounded-xl border-slate-200 lg:col-span-2">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-sm font-semibold text-slate-900">Jobs</h2>
                  {loading && <span className="text-xs text-slate-500">Loading…</span>}
                </div>
                <div className="space-y-2">
                  <div className="mb-1 text-xs font-medium text-slate-500">Open roles</div>
                  <div className="pr-1 space-y-1 overflow-y-auto max-h-64">
                    {jobs.map((job) => (
                      <button
                        key={job._id}
                        type="button"
                        onClick={() => setSelectedJobId(job._id)}
                        className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition hover:shadow-sm ${
                          job._id === selectedJobId
                            ? 'border-sky-500 bg-sky-50'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-medium text-slate-900">{job.title}</div>
                        <div className="mt-1 line-clamp-2 text-slate-500">{job.description}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {user?.role?.toLowerCase() !== 'candidate' && (
                <div className="p-5 space-y-4 bg-white border shadow-sm rounded-xl border-slate-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-900">Post a new role</h2>
                  </div>
                  <RecruiterJobForm onSubmit={handleJobCreated} loading={loading} />
                </div>
              )}
            </section>
          )}

          {/* REPORTS SECTION */}
          {activeSection === 'Reports' && (
            <section className="grid gap-4 lg:grid-cols-3">
              <div className="p-5 space-y-3 bg-white border shadow-sm rounded-xl border-slate-200 lg:col-span-2">
                <h2 className="text-sm font-semibold text-slate-900">Pipeline summary</h2>
                <p className="text-xs text-slate-600">Simple overview of your screening funnel.</p>
                <ul className="mt-2 space-y-1 text-xs text-slate-700">
                  <li>Total applications: {user?.role?.toLowerCase() === 'candidate' ? myApplications.length : applications.length}</li>
                  <li>Shortlisted: {applications.filter((a) => a.status === 'shortlisted').length}</li>
                  <li>Rejected: {applications.filter((a) => a.status === 'rejected').length}</li>
                  <li>Average match: {averageScore(user?.role?.toLowerCase() === 'candidate' ? myApplications : applications)}</li>
                </ul>
              </div>
            </section>
          )}

          {/* SETTINGS SECTION */}
          {activeSection === 'Settings' && (
            <section className="grid gap-4 lg:grid-cols-3">
              <SettingsSection user={user} />
            </section>
          )}
          
        </div>
      </main>
    </div>
  )
}

/* --- existing subcomponents reused --- */

function CandidateApplyForm({ onSubmit, loading }) {
  return (
    <form onSubmit={onSubmit} className="space-y-3 text-xs">
      <div className="space-y-1">
        <label htmlFor="resume" className="font-medium text-slate-700">Upload resume</label>
        <input id="resume" type="file" name="resume" accept=".pdf,.doc,.docx" className="block w-full text-xs text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-slate-800" />
      </div>
      <div className="space-y-1">
        <label htmlFor="skills" className="font-medium text-slate-700">Skills (optional)</label>
        <input id="skills" type="text" name="skills" placeholder="react, node, mongodb" className="w-full px-3 py-2 text-xs border rounded-lg border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" />
      </div>
      <button type="submit" disabled={loading} className="inline-flex items-center rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-sky-700 disabled:opacity-60">
        {loading ? 'Submitting…' : 'Submit application'}
      </button>
    </form>
  )
}

function RecruiterApplicationsList({ applications, onStatusChange, onViewResume }) {
  const [updating, setUpdating] = useState(null)
  const handleStatusChange = async (appId, status) => {
    try {
      setUpdating(appId)
      await updateApplicationStatus(appId, status)
      await onStatusChange()
    } catch (err) {
      console.error(err)
    } finally {
      setUpdating(null)
    }
  }

  if (!applications.length) return <div className="text-xs text-slate-500">No applications yet for this role.</div>

  return (
    <div className="pr-1 space-y-3 overflow-y-auto text-xs max-h-80">
      <div className="font-medium text-slate-700">Screened candidates</div>
      {applications.map((app) => (
        <div key={app._id} className="p-3 bg-white border rounded-lg shadow-sm border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-slate-900">{app.candidate?.name}</div>
              <div className="text-[11px] text-slate-600">{app.candidate?.email}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${app.matchScore >= 70 ? 'bg-emerald-100 text-emerald-800' : app.matchScore >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>Match {app.matchScore}%</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600 capitalize">{app.status}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            <button type="button" onClick={() => onViewResume(app._id)} className="px-2 py-1 rounded-md text-[10px] font-medium bg-sky-50 text-sky-700 hover:bg-sky-100">View resume</button>
            {app.status !== 'shortlisted' && (
              <button type="button" disabled={updating === app._id} onClick={() => handleStatusChange(app._id, 'shortlisted')} className="px-2 py-1 rounded-md text-[10px] font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-60">{updating === app._id ? '…' : 'Shortlist'}</button>
            )}
            {app.status !== 'rejected' && (
              <button type="button" disabled={updating === app._id} onClick={() => handleStatusChange(app._id, 'rejected')} className="px-2 py-1 rounded-md text-[10px] font-medium bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-60">{updating === app._id ? '…' : 'Reject'}</button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function RecruiterBulkUploadForm({ jobId, onUploaded, onError }) {
  const [loading, setLoading] = useState(false)
  const handleSubmit = async (e) => {
    e.preventDefault()
    const input = e.target.resumes
    const files = input.files
    if (!files || files.length === 0) return onError('Please select one or more resume files (PDF recommended)')
    try {
      onError(null)
      setLoading(true)
      await bulkUploadResumes(jobId, files)
      input.value = ''
      await onUploaded()
    } catch (err) {
      onError('Bulk upload failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-3 mt-3 text-xs bg-white border rounded-lg shadow-sm border-slate-200">
      <div className="mb-2 font-medium text-slate-900">Bulk upload resumes</div>
      <div className="space-y-1">
        <label htmlFor="bulkResumes" className="font-medium text-slate-700">Select PDF resumes</label>
        <input id="bulkResumes" type="file" name="resumes" multiple accept=".pdf" className="block w-full text-xs text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-slate-800" />
      </div>
      <button type="submit" disabled={loading} className="mt-2 inline-flex items-center rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-slate-800 disabled:opacity-60">
        {loading ? 'Uploading…' : 'Upload & screen'}
      </button>
    </form>
  )
}

function CandidateApplicationsList({ applications, onViewResume }) {
  if (!applications.length) return <div className="text-xs text-slate-500">You have not applied to any roles yet.</div>
  return (
    <div className="pr-1 space-y-3 overflow-y-auto text-xs max-h-80">
      {applications.map((app) => (
        <div key={app._id} className="p-3 bg-white border rounded-lg shadow-sm border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold text-slate-900">{app.job?.title}</div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${app.matchScore >= 70 ? 'bg-emerald-100 text-emerald-800' : app.matchScore >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>Match {app.matchScore}%</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600 capitalize">{app.status}</span>
            </div>
          </div>
          {onViewResume && (
            <button type="button" onClick={() => onViewResume(app._id)} className="mt-2 px-2 py-1 rounded-md text-[10px] font-medium bg-sky-50 text-sky-700 hover:bg-sky-100">View my resume</button>
          )}
        </div>
      ))}
    </div>
  )
}

function RecruiterJobForm({ onSubmit, loading }) {
  return (
    <form onSubmit={onSubmit} className="space-y-3 text-xs">
      <div className="space-y-1">
        <label className="font-medium text-slate-700">Job title</label>
        <input type="text" name="title" required className="w-full px-3 py-2 text-xs border rounded-lg border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" placeholder="Senior Frontend Engineer" />
      </div>
      <div className="space-y-1">
        <label className="font-medium text-slate-700">Description</label>
        <textarea name="description" required rows={3} className="w-full px-3 py-2 text-xs border rounded-lg border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" placeholder="Short description of the role" />
      </div>
      <div className="space-y-1">
        <label className="font-medium text-slate-700">Must-have skills</label>
        <input type="text" name="mustHaveSkills" className="w-full px-3 py-2 text-xs border rounded-lg border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" placeholder="react, node" />
      </div>
      <div className="space-y-1">
        <label className="font-medium text-slate-700">Good-to-have skills</label>
        <input type="text" name="goodToHaveSkills" className="w-full px-3 py-2 text-xs border rounded-lg border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" placeholder="aws, docker" />
      </div>
      <button type="submit" disabled={loading} className="inline-flex items-center rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-slate-800 disabled:opacity-60">
        {loading ? 'Posting…' : 'Post role'}
      </button>
    </form>
  )
}

const averageScore = (items) => {
  if (!items.length) return '–'
  const sum = items.reduce((total, item) => total + (item.matchScore || 0), 0)
  return `${Math.round(sum / items.length)}`
}

function RecruiterCsvUpload({ desiredSkills, setDesiredSkills, handleCsvUpload, handleSkillFilter, filteredCsvCandidates }) {
  return (
    <div className="p-3 mt-3 text-xs bg-white border rounded-lg shadow-sm border-slate-200">
      <div className="mb-2 font-medium text-slate-900">Upload CSV Candidate Data</div>
      <input id="csvUpload" type="file" accept=".csv" className="hidden" onChange={(e) => { const file = e.target.files[0]; if (file) handleCsvUpload(file); }} />
      <label htmlFor="csvUpload" className="inline-flex cursor-pointer items-center rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-slate-800">Upload CSV File</label>
      <input type="text" placeholder="Desired skills: react, node" value={desiredSkills} onChange={(e) => setDesiredSkills(e.target.value)} className="w-full px-2 py-1 mt-2 border rounded-md border-slate-200" />
      <button type="button" onClick={handleSkillFilter} className="px-2 py-1 mt-2 rounded-md bg-slate-900 text-white text-[11px]">Filter Candidates</button>
      <div className="mt-3 space-y-2">
        {filteredCsvCandidates.map((c, idx) => (
          <div key={idx} className="p-2 border rounded-md border-slate-200">
            <div className="font-medium">{c.name}</div>
            <div className="text-[11px] text-slate-500">{c.email}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function SettingsSection({ user }) {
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
    if (password && password !== confirmPassword) return setError('Passwords do not match')
    try {
      setLoading(true)
      await api.put('/users/profile', { name, organizationId: org, ...(password ? { password } : {}) })
      setMessage('Settings updated successfully ✔')
      setPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-5 space-y-4 bg-white border shadow-sm rounded-xl border-slate-200 lg:col-span-2">
      <h2 className="text-sm font-semibold text-slate-900">Profile settings</h2>
      <form className="space-y-3 text-xs" onSubmit={(e) => e.preventDefault()}>
        <div className="p-2 rounded-lg bg-slate-50">
          <div>Email: {user?.email}</div>
          <div>Role: {user?.role}</div>
        </div>
        <div className="space-y-1"><label className="font-medium text-slate-700">Name</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg border-slate-200" /></div>
        <div className="space-y-1"><label className="font-medium text-slate-700">Organization ID</label><input type="text" value={org} onChange={(e) => setOrg(e.target.value)} className="w-full px-3 py-2 border rounded-lg border-slate-200" /></div>
        <div className="space-y-1"><label className="font-medium text-slate-700">New password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg border-slate-200" /></div>
        <div className="space-y-1"><label className="font-medium text-slate-700">Confirm password</label><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg border-slate-200" /></div>
        <button type="button" onClick={handleSave} disabled={loading} className="px-4 py-2 text-white rounded-lg bg-slate-900">{loading ? 'Saving…' : 'Save Changes'}</button>
        {message && <div className="text-emerald-600">{message}</div>}
        {error && <div className="text-red-500">{error}</div>}
      </form>
    </div>
  )
}

export default DashboardPage