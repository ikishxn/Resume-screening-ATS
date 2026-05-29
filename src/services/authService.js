import api from './apiClient'

export const register = async (payload) => {
  const response = await api.post('/auth/register', payload)
  return response.data
}

export const login = async (payload) => {
  const response = await api.post('/auth/login', payload)
  return response.data
}

export const fetchMe = async () => {
  const response = await api.get('/auth/me')
  return response.data
}

export const storeAuth = ({ token, user }) => {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

export const clearAuth = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export const getStoredUser = () => {
  const raw = localStorage.getItem('user')
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

