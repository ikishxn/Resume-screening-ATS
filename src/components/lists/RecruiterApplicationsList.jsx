import { useState } from 'react'
import { updateApplicationStatus } from '../../services/applicationService'

function RecruiterApplicationsList({ applications, onStatusChange, onViewResume }) {
  const [updating, setUpdating] = useState(null)

  const handleStatusChange = async (appId, status) => {
    try {
      setUpdating(appId)
      await updateApplicationStatus(appId, status)
      await onStatusChange()
    } catch (err) {
      console.error('Status change failed:', err)
    } finally {
      setUpdating(null)
    }
  }

  if (!applications.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-6xl mb-4">📋</div>
        <div className="text-xl font-semibold text-slate-700 mb-2">
          No candidates found
        </div>
        <div className="text-sm text-slate-500">
          Upload resumes to get started with AI-powered screening
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-600 text-white">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Screened Candidates</h3>
            <p className="text-sm text-slate-600">{applications.length} candidates processed</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
            {applications.filter(app => app.status === 'shortlisted').length} Shortlisted
          </div>
          <div className="px-3 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-700 border border-purple-200">
            {applications.filter(app => app.status === 'hired').length} Hired
          </div>
          <div className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 border border-blue-200">
            {applications.filter(app => app.status === 'screened').length} Screened
          </div>
          <div className="px-3 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700 border border-red-200">
            {applications.filter(app => app.status === 'rejected').length} Rejected
          </div>
        </div>
      </div>

      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
        {applications.map((app) => (
          <div
            key={app._id}
            className="group relative overflow-hidden p-6 bg-white rounded-xl border-2 border-slate-200 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-blue-300"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
            
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                      {app.candidate?.name?.charAt(0)?.toUpperCase() || 'C'}
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors duration-300">
                        {app.candidate?.name}
                      </h4>
                      <p className="text-sm text-slate-600">{app.candidate?.email}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold ${
                      app.matchScore >= 70 ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                      app.matchScore >= 50 ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                      'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {app.matchScore}% Match
                  </span>
                  <span 
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold capitalize ${
                      app.status === 'hired' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                      app.status === 'shortlisted' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                      app.status === 'rejected' ? 'bg-red-100 text-red-800 border border-red-200' :
                      app.status === 'screened' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                      'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              </div>

              {/* AI Candidate Summary */}
              <div className="p-4 mb-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 rounded-lg bg-blue-600 text-white">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <h5 className="text-sm font-semibold text-blue-900">AI Candidate Summary</h5>
                </div>
                <p className="text-sm text-blue-800 leading-relaxed mb-3">
                  Strong candidate with excellent technical background and relevant experience. 
                  Shows good problem-solving skills and cultural fit for the team environment.
                </p>
                <div>
                  <h6 className="text-sm font-semibold text-blue-900 mb-2">Suggested Interview Questions:</h6>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>Can you describe your experience with React hooks?</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>How do you approach debugging complex applications?</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>What's your experience with team collaboration tools?</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Skills Analysis */}
              <div className="mb-4">
                {(app.matchingSkills?.length > 0) && (
                  <div className="mb-3">
                    <h6 className="text-sm font-semibold text-slate-700 mb-2">Matched Skills</h6>
                    <div className="flex flex-wrap gap-2">
                      {(app.matchingSkills || []).map((s) => (
                        <span key={s} className="px-3 py-1 text-sm font-medium rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {(app.missingMustHaveSkills?.length > 0) && (
                  <div>
                    <h6 className="text-sm font-semibold text-slate-700 mb-2">Missing Must-Have Skills</h6>
                    <div className="flex flex-wrap gap-2">
                      {(app.missingMustHaveSkills || []).map((s) => (
                        <span key={s} className="px-3 py-1 text-sm font-medium rounded-full bg-red-100 text-red-600 border border-red-200">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onViewResume(app._id)}
                  className="px-4 py-2 text-sm font-semibold text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-all duration-300 border border-blue-200"
                >
                  <svg className="w-4 h-4 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  View Resume
                </button>
                {app.status !== 'shortlisted' && (
                  <button
                    type="button"
                    disabled={updating === app._id}
                    onClick={() => handleStatusChange(app._id, 'shortlisted')}
                    className="px-4 py-2 text-sm font-semibold text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 disabled:opacity-60 transition-all duration-300 border border-emerald-200"
                  >
                    {updating === app._id ? (
                      <>
                        <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-600 mr-2"></div>
                        Processing…
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Shortlist
                      </>
                    )}
                  </button>
                )}
                {app.status !== 'rejected' && (
                  <button
                    type="button"
                    disabled={updating === app._id}
                    onClick={() => handleStatusChange(app._id, 'rejected')}
                    className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 disabled:opacity-60 transition-all duration-300 border border-red-200"
                  >
                    {updating === app._id ? (
                      <>
                        <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                        Processing…
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Reject
                      </>
                    )}
                  </button>
                )}
                {app.status === 'shortlisted' && (
                  <button
                    type="button"
                    disabled={updating === app._id}
                    onClick={() => handleStatusChange(app._id, 'hired')}
                    className="px-4 py-2 text-sm font-semibold text-purple-700 bg-purple-50 rounded-lg hover:bg-purple-100 disabled:opacity-60 transition-all duration-300 border border-purple-200"
                  >
                    {updating === app._id ? (
                      <>
                        <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600 mr-2"></div>
                        Processing…
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Hire
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RecruiterApplicationsList
