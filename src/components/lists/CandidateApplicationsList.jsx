function CandidateApplicationsList({ applications, onViewResume }) {
  if (!applications.length) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center border bg-blue-50 rounded-xl border-blue-200">
        <div className="mb-3 text-4xl opacity-80">📄</div>
        <div className="mb-1 text-sm font-medium text-slate-900">
          No applications yet
        </div>
        <div className="text-xs text-slate-500">
          Your submitted applications will appear here.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 text-sm">
      {applications.map((app) => (
        <div
          key={app._id}
          className="group relative overflow-hidden p-5 transition-all duration-300 border shadow-lg bg-white rounded-xl border-slate-200 hover:shadow-xl hover:border-blue-300 hover:scale-[1.02]"
        >
          {/* Hover gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <div className="text-base font-semibold text-slate-900 group-hover:text-blue-700 transition-colors duration-300">{app.job?.title}</div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-md text-xs font-medium ring-1 ring-inset transition-all duration-300 group-hover:scale-110 ${
                  app.matchScore >= 70 ? 'bg-emerald-100 text-emerald-700 ring-emerald-300' :
                  app.matchScore >= 50 ? 'bg-amber-100 text-amber-700 ring-amber-300' :
                  'bg-slate-100 text-slate-700 ring-slate-300'
                }`}
              >
                Match {app.matchScore}%
              </span>
              <span 
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize ring-1 ring-inset transition-all duration-300 group-hover:scale-110 ${
                  app.status === 'shortlisted' ? 'bg-emerald-100 text-emerald-700 ring-emerald-300' :
                  app.status === 'rejected' ? 'bg-red-100 text-red-700 ring-red-300' :
                  app.status === 'new' ? 'bg-blue-100 text-blue-700 ring-blue-300' :
                  'bg-slate-100 text-slate-700 ring-slate-300'
                }`}
              >
                {app.status}
              </span>
            </div>
          </div>

          <div className="relative z-10 mt-4 space-y-3">
            {(app.matchingSkills?.length > 0) && (
              <div>
                <span className="text-xs text-slate-600 block mb-1.5 font-medium">Matched skills: </span>
                <span className="flex flex-wrap gap-2">
                  {(app.matchingSkills || []).map((s) => (
                    <span key={s} className="inline-flex rounded-md bg-emerald-100 px-2.5 py-1 text-xs text-emerald-700 ring-1 ring-inset ring-emerald-300 transition-all duration-300 group-hover:scale-110">
                      {s}
                    </span>
                  ))}
                </span>
              </div>
            )}
            {(app.missingMustHaveSkills?.length > 0) && (
              <div>
                <span className="text-xs text-slate-600 block mb-1.5 font-medium">Missing must-have: </span>
                <span className="flex flex-wrap gap-2">
                  {(app.missingMustHaveSkills || []).map((s) => (
                    <span key={s} className="inline-flex rounded-md bg-red-100 px-2.5 py-1 text-xs text-red-700 ring-1 ring-inset ring-red-300 transition-all duration-300 group-hover:scale-110">
                      {s}
                    </span>
                  ))}
                </span>
              </div>
            )}
          </div>

          {onViewResume && (
            <div className="relative z-10">
              <button
                type="button"
                onClick={() => onViewResume(app._id)}
                className="px-4 py-2 mt-5 text-xs font-medium transition-all duration-300 rounded-lg bg-blue-100 text-blue-700 ring-1 ring-inset ring-blue-300 hover:bg-blue-200 hover:ring-blue-400 hover:scale-105 active:scale-95"
              >
                View my resume
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default CandidateApplicationsList