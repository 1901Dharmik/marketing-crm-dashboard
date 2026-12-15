/* eslint-disable react-refresh/only-export-components -- util module, not a component file */
import axios from 'axios'

export const BASE_URL = import.meta.env.VITE_API_URL
if (!BASE_URL) throw new Error('VITE_API_URL is not set.')

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

let refreshPromise

const TOKEN_KEY = 'access_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) => token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)

api.interceptors.request.use((config) => {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config
    const publicAuthRoute = /\/auth\/(login|register|google|refresh-token|logout)(?:\?|$)/.test(config?.url || '')
    if (error.response?.status === 401 && config && !config.__retried && !publicAuthRoute) {
      config.__retried = true
      try {
        if (!refreshPromise) {
          refreshPromise = axios.post(`${BASE_URL.replace(/\/$/, '')}/auth/refresh-token`, {}, {
            withCredentials: true,
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          }).finally(() => { refreshPromise = undefined })
        }
        const { data } = await refreshPromise
        setToken(data.token)
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${data.token}`
        return api(config)
      } catch (refreshError) {
        if (typeof window !== 'undefined') {
          setToken(null)
          window.dispatchEvent(new Event('auth:session-expired'))
        }
        return Promise.reject(refreshError)
      }
    }
    if (error.response?.status === 401 && typeof window !== 'undefined' && !publicAuthRoute) {
      setToken(null)
      window.dispatchEvent(new Event('auth:session-expired'))
    }
    return Promise.reject(error)
  }
)

export default api
