import Job from '../models/Job.js'

export const createJob = async (req, res) => {
  const { title, description, mustHaveSkills, goodToHaveSkills } = req.body

  if (!title || !description) {
    return res.status(400).json({ message: 'Title and description are required' })
  }

  const job = await Job.create({
    title,
    description,
    mustHaveSkills:
      Array.isArray(mustHaveSkills) && mustHaveSkills.length > 0
        ? mustHaveSkills.map((s) => s.toLowerCase())
        : [],
    goodToHaveSkills:
      Array.isArray(goodToHaveSkills) && goodToHaveSkills.length > 0
        ? goodToHaveSkills.map((s) => s.toLowerCase())
        : [],
    organizationId: req.user.organizationId || 'global',
    createdBy: req.user._id,
  })

  res.status(201).json(job)
}

export const listJobs = async (req, res) => {
  const filter = {}

  if (req.user.role === 'recruiter' || req.user.role === 'admin') {
    filter.organizationId = req.user.organizationId || 'global'
  }

  const jobs = await Job.find(filter).sort({ createdAt: -1 })
  res.json(jobs)
}

export const getJob = async (req, res) => {
  const job = await Job.findById(req.params.id)
  if (!job) {
    return res.status(404).json({ message: 'Job not found' })
  }

  if (
    (req.user.role === 'recruiter' || req.user.role === 'admin') &&
    job.organizationId !== (req.user.organizationId || 'global')
  ) {
    return res.status(403).json({ message: 'Forbidden' })
  }

  res.json(job)
}

export const updateJob = async (req, res) => {
  const job = await Job.findById(req.params.id)
  if (!job) {
    return res.status(404).json({ message: 'Job not found' })
  }

  if (
    req.user.role === 'recruiter' &&
    job.organizationId !== (req.user.organizationId || 'global')
  ) {
    return res.status(403).json({ message: 'Forbidden' })
  }

  const { title, description, mustHaveSkills, goodToHaveSkills, status } = req.body

  if (title !== undefined) job.title = title
  if (description !== undefined) job.description = description
  if (mustHaveSkills !== undefined) {
    job.mustHaveSkills = Array.isArray(mustHaveSkills)
      ? mustHaveSkills.map((s) => s.toLowerCase())
      : []
  }
  if (goodToHaveSkills !== undefined) {
    job.goodToHaveSkills = Array.isArray(goodToHaveSkills)
      ? goodToHaveSkills.map((s) => s.toLowerCase())
      : []
  }
  if (status !== undefined) job.status = status

  await job.save()
  res.json(job)
}

export const deleteJob = async (req, res) => {
  const job = await Job.findById(req.params.id)
  if (!job) {
    return res.status(404).json({ message: 'Job not found' })
  }

  if (
    req.user.role === 'recruiter' &&
    job.organizationId !== (req.user.organizationId || 'global')
  ) {
    return res.status(403).json({ message: 'Forbidden' })
  }

  await job.deleteOne()
  res.status(204).end()
}

