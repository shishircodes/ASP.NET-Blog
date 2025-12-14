import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { useAuthStore } from '@/store/authStore'

const API_URL = import.meta.env.VITE_API_URL ?? 'https://localhost:7286'

// Main API instance used across the app
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // send/receive cookies (for refresh token)
})

// --- Request interceptor: attach access token from Zustand ---

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { accessToken } = useAuthStore.getState()

    if (accessToken) {
      if (!config.headers) {
        config.headers = {} as any
      }

      ;(config.headers as any).Authorization = `Bearer ${accessToken}`
    }

    return config
  },
  (error: AxiosError) => {
    return Promise.reject(error)
  },
)

// --- Refresh handling (single-flight + queue) ---

let isRefreshing = false
let pendingRequests: ((token: string | null) => void)[] = []

export async function refreshAccessToken(): Promise<string | null> {
  const { setAuth, clearAuth } = useAuthStore.getState()

  // If a refresh is already in progress, queue the caller
  if (isRefreshing) {
    return new Promise((resolve) => {
      pendingRequests.push(resolve)
    })
  }

  isRefreshing = true

  try {
    // Use plain axios here to avoid interceptor recursion
    const res = await axios.post<{ accessToken: string }>(
      `${API_URL}/api/Auth/refresh-token`,
      null,
      {
        withCredentials: true, // send refresh cookie
      },
    )

    const { accessToken: newAccess } = res.data

    // Store new access token in memory
    setAuth(newAccess)

    // Resolve all queued requests with the new token
    pendingRequests.forEach((cb) => cb(newAccess))
    pendingRequests = []

    return newAccess
  } catch (err) {
    // Refresh failed → clear auth and fail queued requests
    clearAuth()
    pendingRequests.forEach((cb) => cb(null))
    pendingRequests = []
    return null
  } finally {
    isRefreshing = false
  }
}

// --- Response interceptor: on 401, try refresh once and retry original request ---

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest: any = error.config

    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true

      const newToken = await refreshAccessToken()

      if (newToken) {
        if (!originalRequest.headers) {
          originalRequest.headers = {}
        }
        originalRequest.headers.Authorization = `Bearer ${newToken}`

        // Retry the original request with the new token
        return api(originalRequest)
      }
    }

    return Promise.reject(error)
  },
)
