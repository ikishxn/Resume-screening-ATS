import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Add response error interceptor to handle non-JSON responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data, headers } = error.response
      const contentType = headers['content-type']
      
      // If it's not a JSON response, create a proper error
      if (!contentType || !contentType.includes('application/json')) {
        const error = new Error(data || `Server error (${status}): ${error.response.statusText}`)
        error.status = status
        error.response = error.response
        throw error
      }
    }
    throw error
  }
)

export default api

