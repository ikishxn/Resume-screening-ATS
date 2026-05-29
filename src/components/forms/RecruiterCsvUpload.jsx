import { useState, useEffect } from 'react'
import Papa from 'papaparse'
import { uploadResumeCsvAndMatch } from '../../services/applicationService'

function RecruiterCsvUpload({ jobId, onApplicationsUpdate, onError, selectedJob }) {
  const [csvCandidates, setCsvCandidates] = useState([])
  const [desiredSkills, setDesiredSkills] = useState('')
  const [filteredCsvCandidates, setFilteredCsvCandidates] = useState([])
  const [uploading, setUploading] = useState(false)

  // Auto-populate skills from selected job only if no manual skills entered
  useEffect(() => {
    if (selectedJob && !desiredSkills) {
      const jobSkills = [
        ...(selectedJob.mustHaveSkills || []),
        ...(selectedJob.goodToHaveSkills || [])
      ].join(', ')
      setDesiredSkills(jobSkills)
    }
  }, [selectedJob])

  
  // Auto-filter when skills change
  useEffect(() => {
    if (desiredSkills && csvCandidates.length > 0) {
      const skills = desiredSkills
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)

      if (skills.length > 0) {
        const filtered = csvCandidates.filter((candidate) => {
          if (!candidate.skills?.length) return false
          return skills.some((skill) => candidate.skills.includes(skill))
        })
        setFilteredCsvCandidates(filtered)
      } else {
        setFilteredCsvCandidates(csvCandidates)
      }
    }
  }, [desiredSkills, csvCandidates])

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

  const handleUploadAndMatch = async () => {
    if (!filteredCsvCandidates.length) {
      onError('No candidates to upload')
      return
    }

    try {
      setUploading(true)
      onError(null)
      await uploadResumeCsvAndMatch(jobId, filteredCsvCandidates)
      setCsvCandidates([])
      setFilteredCsvCandidates([])
      setDesiredSkills('')
      await onApplicationsUpdate()
    } catch (err) {
      onError(err.response?.data?.message || 'CSV upload failed')
    } finally {
      setUploading(false)
    }
  }

  
  return (
    <div className="group relative overflow-hidden p-6 bg-white rounded-xl border-2 border-blue-200 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-blue-300">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 rounded-lg bg-blue-600 text-white">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v1a1 1 0 001 1h4a1 1 0 001-1v-1m3-2V8a2 2 0 00-2-2H8a2 2 0 00-2 2v8m5-4h4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900">CSV Upload</h3>
        </div>
        <p className="text-sm text-slate-600 mb-4">Upload candidate data from CSV files</p>

        <input
          id="csvUpload"
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files[0]
            if (file) handleCsvUpload(file)
          }}
        />

        <label
          htmlFor="csvUpload"
          className="inline-flex cursor-pointer items-center justify-center w-full rounded-lg
                     bg-blue-600 px-4 py-3 text-sm font-semibold text-white
                     shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          Upload CSV File
        </label>

        {csvCandidates.length > 0 && (
          <>
            <div className="p-4 mt-4 border-2 rounded-xl border-slate-200 bg-slate-50">
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Filter by Skills
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="react, node, mongodb, python"
                  value={desiredSkills}
                  onChange={(e) => setDesiredSkills(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm border-2 rounded-lg bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
                {selectedJob && (
                  <button
                    type="button"
                    onClick={() => {
                      const jobSkills = [
                        ...(selectedJob.mustHaveSkills || []),
                        ...(selectedJob.goodToHaveSkills || [])
                      ].join(', ')
                      setDesiredSkills(jobSkills)
                    }}
                    className="px-3 py-2 text-sm font-medium border-2 rounded-lg border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-all duration-300"
                  >
                    Use Job Skills
                  </button>
                )}
              </div>
            </div>

            {/* Job Requirements Display */}
            {selectedJob && (
              <div className="p-3 mt-3 bg-blue-50 rounded-xl border border-blue-200">
                <div className="text-sm font-semibold text-blue-900 mb-2">
                  Current Job Requirements:
                </div>
                <div className="text-xs text-blue-700 space-y-1">
                  <div>
                    <strong>Must-have:</strong> {(selectedJob.mustHaveSkills || []).join(', ') || 'None'}
                  </div>
                  <div>
                    <strong>Good-to-have:</strong> {(selectedJob.goodToHaveSkills || []).join(', ') || 'None'}
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-4">
              <button
                type="button"
                onClick={() => {
                  setFilteredCsvCandidates(csvCandidates)
                  setDesiredSkills('')
                }}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all duration-300 border border-slate-200"
              >
                Show All Candidates
              </button>
              
              <button
                type="button"
                onClick={handleUploadAndMatch}
                disabled={uploading || !filteredCsvCandidates.length}
                className="px-4 py-2 text-sm font-semibold text-white rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {uploading ? (
                  <>
                    <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Uploading…
                  </>
                ) : (
                  <>
                    Upload {filteredCsvCandidates.length} Candidates
                    <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const element = document.getElementById('csv-results')
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  }
                }}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition-all duration-300 border border-blue-200"
              >
                View Results
              </button>
            </div>

            {/* Filter Results Summary */}
            <div id="csv-results" className="p-3 mt-4 bg-blue-50 rounded-xl border border-blue-200">
              <div className="text-sm font-semibold text-blue-900">
                Filter Results:
              </div>
              <div className="text-sm text-blue-700">
                Showing {filteredCsvCandidates.length} of {csvCandidates.length} candidates
                {desiredSkills && ` with skills matching: "${desiredSkills}"`}
              </div>
            </div>

            <div className="mt-4 space-y-3 max-h-64 overflow-y-auto">
              {filteredCsvCandidates.map((c, idx) => (
                <div key={idx} className="p-3 border rounded-xl border-slate-200 bg-white hover:border-blue-300 transition-all duration-300">
                  <div className="font-semibold text-slate-900">{c.name}</div>
                  <div className="text-sm text-slate-600">{c.email}</div>
                  {c.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {c.skills.slice(0, 3).map((skill, i) => {
                        const filterSkills = desiredSkills
                          .split(',')
                          .map(s => s.trim().toLowerCase())
                          .filter(Boolean)
                        const isMatch = filterSkills.length > 0 && filterSkills.includes(skill.toLowerCase())
                        
                        return (
                          <span 
                            key={i} 
                            className={`text-xs px-2 py-1 rounded-lg font-medium ${
                              isMatch 
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {skill}
                            {isMatch && ' ✓'}
                          </span>
                        )
                      })}
                      {c.skills.length > 3 && (
                        <span className="text-xs text-slate-500">
                          +{c.skills.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default RecruiterCsvUpload
