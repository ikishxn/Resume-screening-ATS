import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import Application from '../models/Application.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
import Job from '../models/Job.js'
import { computeScreeningResult } from '../services/screeningService.js'
import User from '../models/User.js'
import { parseResume } from '../services/resumeParser.js'
import bcrypt from 'bcryptjs'

export const applyToJob = async (req, res) => {
  const jobId = req.params.jobId

  if (!req.file) {
    return res.status(400).json({ message: 'Resume file is required' })
  }

  const job = await Job.findById(jobId)
  if (!job || job.status !== 'open') {
    return res.status(404).json({ message: 'Job not available' })
  }

  const resumePath = `resumes/${req.file.filename}`

  const manualSkills =
    Array.isArray(req.body.skills) && req.body.skills.length > 0
      ? req.body.skills
      : []
  const parsedSkills = await parseResume(req.file.path)
  const candidateSkills = [...new Set([...manualSkills, ...parsedSkills])]

  const screening = computeScreeningResult(
    candidateSkills,
    job.mustHaveSkills,
    job.goodToHaveSkills,
  )

  const application = await Application.create({
    candidate: req.user._id,
    job: job._id,
    organizationId: job.organizationId,
    resumePath,
    matchScore: screening.matchScore,
    matchingSkills: screening.matchingSkills,
    missingMustHaveSkills: screening.missingMustHaveSkills,
    missingGoodToHaveSkills: screening.missingGoodToHaveSkills,
    status: 'screened',
  })

  res.status(201).json(application)
}

export const bulkUploadResumes = async (req, res) => {
  const jobId = req.params.jobId
  const files = req.files || []

  if (!files.length) {
    return res.status(400).json({ message: 'No resume files uploaded' })
  }

  const job = await Job.findById(jobId)
  if (!job || job.status !== 'open') {
    return res.status(404).json({ message: 'Job not available' })
  }

  if ((req.user.role === 'recruiter' || req.user.role === 'admin') && job.organizationId !== (req.user.organizationId || 'global')) {
    return res.status(403).json({ message: 'Forbidden' })
  }

  // Extract required skills from request (manual skills take priority)
  const requiredSkills = req.body.requiredSkills || []
  const useManualSkills = Array.isArray(requiredSkills) && requiredSkills.length > 0

  const created = []

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const skills = await parseResume(file.path)
    
    // Use manual skills if provided, otherwise use job skills
    const mustHaveSkills = useManualSkills ? requiredSkills : job.mustHaveSkills
    const goodToHaveSkills = useManualSkills ? [] : job.goodToHaveSkills
    
    const screening = computeScreeningResult(
      skills,
      mustHaveSkills,
      goodToHaveSkills,
    )

    const baseName = file.originalname.replace(/\.[^/.]+$/, '')
    const name = baseName.replace(/[_-]+/g, ' ').trim() || 'Unknown Candidate'
    const email = `unknown+${Date.now()}_${i}_${Math.round(Math.random() * 1e9)}@example.com`
    const hash = await bcrypt.hash(`auto-${Date.now()}`, 10)
    const candidate = await User.create({
      name,
      email,
      passwordHash: hash,
      role: 'candidate',
      organizationId: null,
    })

    const application = await Application.create({
      candidate: candidate._id,
      job: job._id,
      organizationId: job.organizationId,
      resumePath: `resumes/${file.filename}`,
      matchScore: screening.matchScore,
      matchingSkills: screening.matchingSkills,
      missingMustHaveSkills: screening.missingMustHaveSkills,
      missingGoodToHaveSkills: screening.missingGoodToHaveSkills,
      status: 'screened',
    })

    created.push(application)
  }

  const populated = await Application.find({ _id: { $in: created.map((a) => a._id) } })
    .populate('candidate', 'name email')
    .sort({ matchScore: -1, createdAt: 1 })

  res.status(201).json(populated)
}

export const listApplicationsForJob = async (req, res) => {
  const jobId = req.params.jobId

  const job = await Job.findById(jobId)
  if (!job) {
    return res.status(404).json({ message: 'Job not found' })
  }

  if (job.organizationId !== (req.user.organizationId || 'global')) {
    return res.status(403).json({ message: 'Forbidden' })
  }

  const applications = await Application.find({
    job: jobId,
    organizationId: job.organizationId,
  })
    .populate('candidate', 'name email')
    .sort({ matchScore: -1, createdAt: 1 })

  res.json(applications)
}

export const listMyApplications = async (req, res) => {
  const applications = await Application.find({
    candidate: req.user._id,
  })
    .populate('job', 'title status mustHaveSkills goodToHaveSkills')
    .sort({ createdAt: -1 })

  res.json(applications)
}

export const updateApplicationStatus = async (req, res) => {
  const { id } = req.params
  const { status } = req.body

  if (!['shortlisted', 'rejected', 'screened', 'hired'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' })
  }

  const application = await Application.findById(id)
  if (!application) {
    return res.status(404).json({ message: 'Application not found' })
  }

  const job = await Job.findById(application.job)
  if (!job) {
    return res.status(404).json({ message: 'Job not found' })
  }

  if (
    (req.user.role === 'recruiter' || req.user.role === 'admin') &&
    job.organizationId !== (req.user.organizationId || 'global')
  ) {
    return res.status(403).json({ message: 'Forbidden' })
  }

  application.status = status
  await application.save()

  const populated = await Application.findById(application._id)
    .populate('candidate', 'name email')
  res.json(populated)
}

export const getAllApplicationsForRecruiter = async (req, res) => {
  const organizationId = req.user.organizationId || 'global'
  
  const applications = await Application.find({
    organizationId: organizationId,
  })
    .populate('candidate', 'name email')
    .populate('job', 'title status')
    .sort({ createdAt: -1 })

  res.json(applications)
}

export const getResume = async (req, res) => {
  const { id } = req.params

  const application = await Application.findById(id)
    .populate('job', 'organizationId')
    .populate('candidate', 'name email')

  if (!application) {
    return res.status(404).json({ message: 'Application not found' })
  }

  const candidateId = application.candidate?._id ?? application.candidate
  const isCandidate = req.user.role === 'candidate' && candidateId && candidateId.toString() === req.user._id.toString()
  const isRecruiterOrAdmin =
    (req.user.role === 'recruiter' || req.user.role === 'admin') &&
    application.organizationId === (req.user.organizationId || 'global')

  if (!isCandidate && !isRecruiterOrAdmin) {
    return res.status(403).json({ message: 'Forbidden' })
  }

  const uploadsDir = path.join(__dirname, '..', '..', 'uploads')

  let storedPath = application.resumePath || ''
  // Handle old formats: absolute paths or paths starting with "uploads/"
  let filePath
  if (path.isAbsolute(storedPath)) {
    filePath = storedPath
  } else {
    storedPath = storedPath.replace(/^uploads[\\/]/i, '')
    filePath = path.join(uploadsDir, storedPath)
  }

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: 'Resume file not found' })
  }

  // --- NEW: Dynamically set Content-Type based on the file extension ---
  const ext = path.extname(filePath).toLowerCase()
  let contentType = 'application/pdf' // Default
  
  if (ext === '.docx') {
    contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  } else if (ext === '.doc') {
    contentType = 'application/msword'
  }

  res.sendFile(path.resolve(filePath), {
    headers: {
      'Content-Type': contentType,
      // Provide the correct extension so it saves correctly if the user downloads it
      'Content-Disposition': `inline; filename="resume${ext || '.pdf'}"`, 
    },
  })
}