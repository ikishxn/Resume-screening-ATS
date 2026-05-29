import { useState, useEffect } from 'react'
import { bulkUploadResumes } from '../../services/applicationService'

function RecruiterBulkUploadForm({ jobId, onUploaded, onError, selectedJob }) {
  const [loading, setLoading] = useState(false)
  const [desiredSkills, setDesiredSkills] = useState('')
  const [skillRequirements, setSkillRequirements] = useState([])
  const [enableFilter, setEnableFilter] = useState(false)
  const [parsedResumes, setParsedResumes] = useState([])
  const [uploadedResumes, setUploadedResumes] = useState([])
  const [showPreview, setShowPreview] = useState(false)
  const [showSkillBuilder, setShowSkillBuilder] = useState(false)
  const [uploadPhase, setUploadPhase] = useState('upload') // 'upload' or 'analyze'
    const [fileInputRef, setFileInputRef] = useState(null)

  // Auto-populate skills from selected job only if no manual skills entered
  useEffect(() => {
    if (selectedJob && !desiredSkills) {
      const jobSkills = [
        ...(selectedJob.mustHaveSkills || []),
        ...(selectedJob.goodToHaveSkills || [])
      ].join(', ')
      setDesiredSkills(jobSkills)
      setEnableFilter(true)
      
      // Set skill requirements from job
      const requirements = [
        ...(selectedJob.mustHaveSkills || []).map(skill => ({ skill, level: 'required', priority: 'high' })),
        ...(selectedJob.goodToHaveSkills || []).map(skill => ({ skill, level: 'preferred', priority: 'medium' }))
      ]
      setSkillRequirements(requirements)
    }
  }, [selectedJob, desiredSkills])

  const handleAddSkillRequirement = () => {
    const newSkill = { skill: '', level: 'preferred', priority: 'medium' }
    setSkillRequirements([...skillRequirements, newSkill])
  }

  const handleUpdateSkillRequirement = (index, field, value) => {
    const updated = [...skillRequirements]
    updated[index] = { ...updated[index], [field]: value }
    setSkillRequirements(updated)
  }

  const handleRemoveSkillRequirement = (index) => {
    setSkillRequirements(skillRequirements.filter((_, i) => i !== index))
  }

  const handleFileSelect = async (e) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    // Enhanced client-side parsing with better skill extraction
    const parsed = await Promise.all(
      Array.from(files).map(async (file, idx) => {
        const text = await file.text()
        const lowerText = text.toLowerCase()
        
        // Comprehensive skill extraction
        const knownSkills = [
          // Programming Languages
          'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'go', 'rust', 'swift', 'kotlin', 'scala', 'perl', 'r', 'matlab',
          // Frontend Technologies
          'react', 'vue', 'angular', 'svelte', 'next.js', 'gatsby', 'webpack', 'vite', 'babel', 'html', 'css', 'sass', 'scss', 'less', 'tailwind', 'bootstrap',
          // Backend Technologies
          'node.js', 'express', 'django', 'flask', 'spring', 'laravel', 'rails', 'asp.net', 'nest.js', 'fastapi', 'graphql', 'rest api', 'microservices',
          // Databases
          'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'sqlite', 'oracle', 'sql server', 'cassandra', 'dynamodb', 'firebase',
          // Cloud & DevOps
          'aws', 'azure', 'google cloud', 'gcp', 'docker', 'kubernetes', 'jenkins', 'gitlab ci', 'circleci', 'terraform', 'ansible', 'puppet', 'chef',
          // Mobile Development
          'react native', 'flutter', 'swift', 'kotlin', 'ios', 'android', 'xamarin', 'cordova', 'ionic',
          // Data Science & AI
          'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas', 'numpy', 'jupyter', 'data analysis', 'nlp',
          // Testing & QA
          'jest', 'mocha', 'cypress', 'selenium', 'testing', 'qa', 'automation', 'postman', 'insomnia',
          // Project Management
          'agile', 'scrum', 'jira', 'confluence', 'trello', 'asana', 'slack', 'microsoft teams', 'project management',
          // Design & UI/UX
          'figma', 'sketch', 'adobe xd', 'photoshop', 'illustrator', 'ui design', 'ux design', 'prototyping', 'wireframing',
          // Other Skills
          'git', 'github', 'gitlab', 'version control', 'api design', 'system design', 'algorithms', 'data structures'
        ]
        
        const foundSkills = knownSkills.filter(skill => 
          lowerText.includes(skill.toLowerCase()) || 
          lowerText.includes(skill.replace(/\s+/g, '').toLowerCase()) ||
          lowerText.includes(skill.replace(/\./g, '').toLowerCase())
        )

        // Calculate detailed match score based on recruiter requirements
        let matchScore = 0
        let skillMatches = []
        const desiredSkillList = desiredSkills
          ? desiredSkills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
          : skillRequirements.map(req => req.skill.toLowerCase())

        if (desiredSkillList.length > 0 && foundSkills.length > 0) {
          skillMatches = foundSkills.map(foundSkill => {
            const matchingRequirements = desiredSkillList.filter(desiredSkill =>
              foundSkill.toLowerCase().includes(desiredSkill) || desiredSkill.includes(foundSkill.toLowerCase())
            )
            return {
              skill: foundSkill,
              matches: matchingRequirements,
              matchLevel: matchingRequirements.length > 0 ? 'high' : 'none'
            }
          })
          
          const totalMatches = skillMatches.reduce((sum, skill) => sum + skill.matches.length, 0)
          matchScore = Math.round((totalMatches / (desiredSkillList.length * foundSkills.length)) * 100)
          if (matchScore > 100) matchScore = 100
        }

        return {
          id: idx,
          name: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Unknown',
          filename: file.name,
          skills: foundSkills.slice(0, 12),
          allSkills: foundSkills,
          skillMatches: skillMatches.slice(0, 8),
          matchScore,
          file,
          detailedAnalysis: {
            totalSkills: foundSkills.length,
            matchingSkills: skillMatches.filter(s => s.matches.length > 0).length,
            requiredMatches: skillMatches.filter(s => s.matches.some(m => desiredSkillList.includes(m.toLowerCase()))).length,
            preferredMatches: skillMatches.filter(s => s.matches.some(m => skillRequirements.some(req => req.level === 'preferred' && req.skill.toLowerCase() === m.toLowerCase()))).length
          }
        }
      })
    )

    setParsedResumes(parsed)
    setShowPreview(true)
  }

  const handleClearAll = () => {
    setParsedResumes([])
    setUploadedResumes([])
    setShowPreview(false)
    setUploadPhase('upload')
    const fileInput = document.getElementById('bulkResumes')
    if (fileInput) fileInput.value = ''
  }

  const handleFileChoose = () => {
    const fileInput = document.getElementById('bulkResumes')
    if (fileInput) {
      fileInput.click()
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    
    if (parsedResumes.length === 0) {
      onError('Please select resume files first')
      return
    }

    // Validate jobId
    if (!jobId) {
      onError('Job ID is required for resume upload')
      return
    }

    try {
      onError(null)
      setLoading(true)
      
      console.log('Starting resume upload for job:', jobId)
      console.log('Files to upload:', parsedResumes.length)
      
      // Get files from parsed resumes
      const files = parsedResumes.map(r => r.file)
      
      // Use enhanced skill requirements
      const skills = skillRequirements.length > 0 
        ? skillRequirements.map(req => req.skill).join(', ')
        : desiredSkills
            .split(',')
            .map(s => s.trim().toLowerCase())
            .filter(Boolean)
      
      console.log('Skills being sent:', skills)
      
      await bulkUploadResumes(jobId, files, skills)
      
      // Move resumes to uploaded state but keep them for analysis
      setUploadedResumes([...uploadedResumes, ...parsedResumes])
      setParsedResumes([])
      
      // Clear file input
      const fileInput = document.getElementById('bulkResumes')
      if (fileInput) fileInput.value = ''
      
      console.log('Resume upload completed successfully')
    } catch (err) {
      console.error('Resume upload error:', err)
      const msg = err.response?.data?.message ?? err.response?.data?.error ?? err.message ?? 'Bulk upload failed'
      onError(typeof msg === 'string' ? msg : 'Bulk upload failed')
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyze = async () => {
    if (uploadedResumes.length === 0) {
      onError('No resumes uploaded to analyze')
      return
    }

    try {
      onError(null)
      setLoading(true)
      console.log('Starting resume analysis for', uploadedResumes.length, 'resumes')
      
      // Move to analysis phase
      setUploadPhase('analyze')
      setParsedResumes(uploadedResumes)
      setShowPreview(true)
      
      await onUploaded()
      console.log('Resume analysis completed successfully')
    } catch (err) {
      console.error('Resume analysis error:', err)
      const msg = err.response?.data?.message ?? err.response?.data?.error ?? err.message ?? 'Analysis failed'
      onError(typeof msg === 'string' ? msg : 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const handleAddMore = () => {
    setUploadPhase('upload')
    setShowPreview(false)
  }

  
  return (
    <div className="relative overflow-hidden bg-white border border-gray-200 shadow-lg rounded-2xl">
      {/* Professional Header */}
      <div className="relative bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative group">
              <div className="absolute -inset-1 bg-blue-100 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
              <div className="relative p-3 bg-blue-600 rounded-xl shadow-md transition-all duration-300 group-hover:shadow-lg group-hover:scale-105">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {uploadPhase === 'upload' ? 'Resume Upload Portal' : 'Resume Analysis Dashboard'}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                {uploadPhase === 'upload' 
                  ? 'Upload resumes and define skill requirements for AI-powered candidate matching'
                  : 'Review detailed analysis and matching scores for uploaded resumes'
                }
              </p>
            </div>
          </div>
          
          {/* Status Indicators */}
          <div className="flex items-center gap-2">
            <div className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-300 ${
              uploadPhase === 'upload' 
                ? 'bg-blue-50 text-blue-700 border-blue-200' 
                : 'bg-green-50 text-green-700 border-green-200'
            }`}>
              {uploadPhase === 'upload' ? 'Upload Phase' : 'Analysis Phase'}
            </div>
            {uploadedResumes.length > 0 && (
              <div className="px-4 py-2 bg-purple-50 border border-purple-200 rounded-full text-sm font-semibold text-purple-700">
                {uploadedResumes.length} Uploaded
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-700">Progress</span>
          <span className="text-sm text-gray-500">
            {uploadPhase === 'upload' ? 'Step 1 of 2' : 'Step 2 of 2'}
          </span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${
              uploadPhase === 'upload' ? 'w-1/2 bg-blue-500' : 'w-full bg-green-500'
            }`}
          />
        </div>
      </div>

      <div className="p-6">
        {/* Professional Upload Area */}
        <div className="mb-8">
          <div className="relative group">
            <div className="absolute inset-0 bg-blue-50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <button
              type="button"
              onClick={handleFileChoose}
              disabled={uploadPhase === 'analyze'}
              className="relative w-full overflow-hidden border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center transition-all duration-300 hover:border-blue-400 hover:bg-blue-50/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-gray-300 disabled:hover:bg-transparent"
            >
              {/* Upload Icon */}
              <div className="relative mx-auto mb-4">
                <div className="absolute -inset-2 bg-blue-100 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                <div className="relative p-4 bg-gray-100 rounded-full transition-all duration-300 group-hover:bg-blue-100 group-hover:scale-110">
                  <svg className="w-8 h-8 text-gray-600 group-hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
              </div>
              
              {/* Upload Text */}
              <div className="space-y-2">
                <h4 className="text-lg font-semibold text-gray-900">
                  Upload Resume Files
                </h4>
                <p className="text-gray-600">
                  Click to browse or drag and drop your resume files here
                </p>
                <p className="text-sm text-gray-500">
                  Supports PDF and DOC files (Maximum 10MB per file)
                </p>
              </div>
              
              {/* Selected Files Badge */}
              {parsedResumes.length > 0 && (
                <div className="absolute top-4 right-4 px-3 py-1 bg-green-500 text-white rounded-full text-sm font-semibold shadow-md">
                  {parsedResumes.length} file{parsedResumes.length === 1 ? '' : 's'} selected
                </div>
              )}
            </button>
          </div>
          
          {uploadPhase === 'analyze' && (
            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> File upload is disabled during analysis phase.
              </p>
            </div>
          )}
        </div>

        {/* Skill Requirements Section */}
        <div className="mb-8">
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">Skill Requirements</h4>
              <button
                type="button"
                onClick={() => setShowSkillBuilder(!showSkillBuilder)}
                className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors duration-200"
              >
                {showSkillBuilder ? 'Hide Builder' : 'Show Builder'}
              </button>
            </div>

            {/* Advanced Skill Builder */}
            {showSkillBuilder && (
              <div className="mb-6 space-y-3">
                {skillRequirements.map((req, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl">
                    <input
                      type="text"
                      value={req.skill}
                      onChange={(e) => handleUpdateSkillRequirement(index, 'skill', e.target.value)}
                      placeholder="Enter skill name"
                      className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <select
                      value={req.level}
                      onChange={(e) => handleUpdateSkillRequirement(index, 'level', e.target.value)}
                      className="px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="required">Required</option>
                      <option value="preferred">Preferred</option>
                      <option value="bonus">Bonus</option>
                    </select>
                    <select
                      value={req.priority}
                      onChange={(e) => handleUpdateSkillRequirement(index, 'priority', e.target.value)}
                      className="px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="high">High Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="low">Low Priority</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkillRequirement(index)}
                      className="px-4 py-2 font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddSkillRequirement}
                  className="w-full px-4 py-3 font-medium text-blue-600 border-2 border-dashed border-blue-300 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all duration-200"
                >
                  + Add Skill Requirement
                </button>
              </div>
            )}

            {/* Manual Skills Input */}
            <div>
              <label
                htmlFor="desiredSkills"
                className="block mb-2 text-sm font-semibold text-gray-700"
              >
                Quick Skills Entry:
              </label>
              <textarea
                id="desiredSkills"
                value={desiredSkills}
                onChange={(e) => setDesiredSkills(e.target.value)}
                placeholder="e.g., React, Node.js, Python, AWS, Docker, TypeScript..."
                rows={3}
                className="w-full px-4 py-3 text-sm border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Hidden File Input */}
        <input
          id="bulkResumes"
          type="file"
          multiple
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileSelect}
          className="hidden"
          disabled={uploadPhase === 'analyze'}
        />

        {/* Resume Preview Section */}
        {showPreview && parsedResumes.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">
                {uploadPhase === 'upload' ? 'Selected Resumes' : 'Resume Analysis Results'}
              </h4>
              <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                {parsedResumes.length} resume{parsedResumes.length === 1 ? '' : 's'}
              </div>
            </div>
            
            <div className="space-y-4">
              {parsedResumes.map((resume) => (
                <div key={resume.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all duration-300">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h5 className="text-lg font-semibold text-gray-900 mb-1">{resume.name}</h5>
                      <p className="text-sm text-gray-500">{resume.filename}</p>
                    </div>
                    <div className="text-right ml-4">
                      <div className={`text-2xl font-bold ${
                        resume.matchScore >= 80 ? 'text-green-600' : 
                        resume.matchScore >= 60 ? 'text-yellow-600' : 
                        resume.matchScore >= 40 ? 'text-orange-600' : 'text-red-600'
                      }`}>
                        {resume.matchScore}%
                      </div>
                      <p className="text-sm text-gray-500">Match Score</p>
                    </div>
                  </div>

                  {/* Skills Display */}
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Detected Skills ({resume.allSkills.length}):</p>
                    <div className="flex flex-wrap gap-2">
                      {resume.allSkills.slice(0, 12).map((skill, idx) => (
                        <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                          {skill}
                        </span>
                      ))}
                      {resume.allSkills.length > 12 && (
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">
                          +{resume.allSkills.length - 12} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Skill Matching Details */}
                  {resume.skillMatches && resume.skillMatches.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Skill Matching Details:</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {resume.skillMatches.map((match, idx) => (
                          <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg text-sm">
                            <span className="font-medium text-gray-900">{match.skill}</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              match.matchLevel === 'high' ? 'bg-green-100 text-green-700' :
                              match.matchLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {match.matchLevel}
                            </span>
                            {match.matches.length > 0 && (
                              <span className="text-gray-500 text-xs">
                                ({match.matches.join(', ')})
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Detailed Analysis */}
                  {resume.detailedAnalysis && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-xl">
                      <div className="text-center">
                        <div className="text-lg font-bold text-gray-900">{resume.detailedAnalysis.totalSkills}</div>
                        <div className="text-xs text-gray-600">Total Skills</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">{resume.detailedAnalysis.matchingSkills}</div>
                        <div className="text-xs text-gray-600">Matching</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">{resume.detailedAnalysis.requiredMatches}</div>
                        <div className="text-xs text-gray-600">Required</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-600">{resume.detailedAnalysis.preferredMatches}</div>
                        <div className="text-xs text-gray-600">Preferred</div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-4">
          {uploadPhase === 'upload' ? (
            <>
              {/* Upload Phase Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={loading || parsedResumes.length === 0 || !jobId}
                  className="relative overflow-hidden bg-blue-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none"
                >
                  {loading ? (
                    <span className="inline-flex items-center justify-center gap-2">
                      <span className="inline-block w-5 h-5 border-2 rounded-full border-white/70 border-t-transparent animate-spin" />
                      <span>Uploading...</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center justify-center gap-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span>Upload {parsedResumes.length} Resume{parsedResumes.length === 1 ? '' : 's'}</span>
                    </span>
                  )}
                </button>
                
                {uploadedResumes.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={loading || uploadedResumes.length === 0}
                    className="relative overflow-hidden bg-green-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none"
                  >
                    {loading ? (
                      <span className="inline-flex items-center justify-center gap-2">
                        <span className="inline-block w-5 h-5 border-2 rounded-full border-white/70 border-t-transparent animate-spin" />
                        <span>Analyzing...</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <span>Analyze {uploadedResumes.length} Resume{uploadedResumes.length === 1 ? '' : 's'}</span>
                      </span>
                    )}
                  </button>
                )}
              </div>

              {/* Secondary Actions */}
              <div className="flex flex-wrap gap-3">
                {uploadedResumes.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAddMore}
                    disabled={loading}
                    className="flex-1 px-4 py-3 border border-blue-300 rounded-xl text-blue-600 hover:bg-blue-50 font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    + Add More Resumes
                  </button>
                )}
                
                {(uploadedResumes.length > 0 || parsedResumes.length > 0) && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    disabled={loading}
                    className="px-4 py-3 border border-red-300 rounded-xl text-red-600 hover:bg-red-50 font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Analysis Phase Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={handleAddMore}
                  disabled={loading}
                  className="px-4 py-3 border-2 border-blue-600 text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Add More Resumes</span>
                  </span>
                </button>
                
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={loading}
                  className="px-4 py-3 border-2 border-red-600 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    <span>Clear All</span>
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default RecruiterBulkUploadForm