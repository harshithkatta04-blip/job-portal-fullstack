import axios from 'axios'


const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url
    const isAuthRequest =
      requestUrl === '/auth/login' ||
      requestUrl === '/auth/register'

    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }

    return Promise.reject(error)
  },
)

export function getErrorMessage(error, fallback) {
  const data = error.response?.data

  if (data?.errors) {
    const validationMessages = Object.values(data.errors)
      .flat()
      .filter(Boolean)

    if (validationMessages.length > 0) {
      return validationMessages.join(' ')
    }
  }

  return data?.message ?? fallback
}

export default api