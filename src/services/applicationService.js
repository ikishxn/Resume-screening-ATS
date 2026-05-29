import api from './apiClient'

export const applyToJob = async (jobId, formData) => {
  const response = await api.post(
    `/applications/jobs/${jobId}/apply`,
    formData
  )

  return response.data
}

export const listApplicationsForJob = async (jobId) => {
  const response = await api.get(`/applications/jobs/${jobId}`)
  return response.data
}

export const listMyApplications = async () => {
  const response = await api.get('/applications/me')
  return response.data
}

export const listAllApplicationsForRecruiter = async () => {
  const response = await api.get('/applications/all')
  return response.data
}

export const bulkUploadResumes = async (jobId, files, requiredSkills = []) => {
  const formData = new FormData()

  Array.from(files).forEach((file) => {
    formData.append('resumes', file)
  })

  // Add required skills if provided
  if (requiredSkills.length > 0) {
    requiredSkills.forEach((skill) => {
      formData.append('requiredSkills', skill)
    })
  }

  const response = await api.post(
    `/applications/jobs/${jobId}/bulk`,
    formData
  )
  return response.data
}

export const updateApplicationStatus = async (applicationId, status) => {
  const response = await api.patch(
    `/applications/${applicationId}/status`,
    { status }
  )
  return response.data
}

export const uploadResumeCsvAndMatch = async (jobId, candidates) => {
  const response = await api.post(
    `/applications/jobs/${jobId}/csv-upload`,
    { candidates }
  )
  return response.data
}

export const fetchResumeBlob = async (applicationId) => {
  const response = await api.get(
    `/applications/${applicationId}/resume`,
    { responseType: 'blob' }
  )
  return response.data
}

export const getAllApplicationsForRecruiter = async () => {
  const response = await api.get('/applications/all')
  return response.data
}
