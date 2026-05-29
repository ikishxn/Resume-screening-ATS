import api from './apiClient'

// Request password reset
export const requestPasswordReset = async (email) => {
  const response = await api.post('/auth/forgot-password', { email })
  return response.data
}

// Reset password with token
export const resetPassword = async (token, newPassword) => {
  const response = await api.post('/auth/reset-password', { token, newPassword })
  return response.data
}

// Verify reset token
export const verifyResetToken = async (token) => {
  const response = await api.get(`/auth/verify-reset-token/${token}`)
  return response.data
}
