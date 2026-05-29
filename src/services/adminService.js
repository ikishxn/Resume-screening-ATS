import api from './apiClient'

// User Management
export const getAllUsers = async () => {
  const response = await api.get('/admin/users')
  return response.data
}

export const createUser = async (userData) => {
  const response = await api.post('/admin/users', userData)
  return response.data
}

export const updateUser = async (userId, userData) => {
  const response = await api.put(`/admin/users/${userId}`, userData)
  return response.data
}

export const deleteUser = async (userId) => {
  const response = await api.delete(`/admin/users/${userId}`)
  return response.data
}

export const toggleUserStatus = async (userId) => {
  const response = await api.patch(`/admin/users/${userId}/toggle-status`)
  return response.data
}

// System Statistics
export const getSystemStats = async () => {
  const response = await api.get('/admin/stats')
  return response.data
}
