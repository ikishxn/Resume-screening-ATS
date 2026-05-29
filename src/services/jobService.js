import api from './apiClient'

export const listJobs = async () => {
  const response = await api.get('/jobs')
  return response.data
}

export const createJob = async (payload) => {
  const response = await api.post('/jobs', payload)
  return response.data
}

export const deleteJob = async (jobId) => {
  const response = await api.delete(`/jobs/${jobId}`)
  return response.data
}

export const updateJob = async (jobId, payload) => {
  const response = await api.put(`/jobs/${jobId}`, payload)
  return response.data
}

export const getJob = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}`)
  return response.data
}

