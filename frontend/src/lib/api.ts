import axios, { AxiosError, AxiosInstance } from 'axios'
import Cookies from 'js-cookie'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      const refreshToken = Cookies.get('refresh_token')
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          })
          
          const { access_token } = response.data
          Cookies.set('access_token', access_token, { expires: 1 })
          
          originalRequest.headers.Authorization = `Bearer ${access_token}`
          return api(originalRequest)
        } catch (refreshError) {
          // Refresh failed, clear tokens and redirect to login
          Cookies.remove('access_token')
          Cookies.remove('refresh_token')
          if (typeof window !== 'undefined') {
            window.location.href = '/admin/login'
          }
        }
      }
    }
    
    return Promise.reject(error)
  }
)

// Auth API
export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },
  
  refresh: async (refreshToken: string) => {
    const response = await api.post('/auth/refresh', { refresh_token: refreshToken })
    return response.data
  },
  
  getMe: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },
}

// Admin API - Mechanics
export const mechanicsApi = {
  list: async (page = 1, pageSize = 20, search?: string) => {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    if (search) params.append('search', search)
    const response = await api.get(`/admin/mechanics?${params}`)
    return response.data
  },
  
  get: async (id: number) => {
    const response = await api.get(`/admin/mechanics/${id}`)
    return response.data
  },
  
  create: async (data: any) => {
    const response = await api.post('/admin/mechanics', data)
    return response.data
  },
  
  update: async (id: number, data: any) => {
    const response = await api.patch(`/admin/mechanics/${id}`, data)
    return response.data
  },
  
  delete: async (id: number) => {
    const response = await api.delete(`/admin/mechanics/${id}`)
    return response.data
  },
}

// Admin API - Clients
export const clientsApi = {
  list: async (page = 1, pageSize = 20, search?: string) => {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    if (search) params.append('search', search)
    const response = await api.get(`/admin/clients?${params}`)
    return response.data
  },
  
  get: async (id: number) => {
    const response = await api.get(`/admin/clients/${id}`)
    return response.data
  },
  
  create: async (data: any) => {
    const response = await api.post('/admin/clients', data)
    return response.data
  },
  
  update: async (id: number, data: any) => {
    const response = await api.patch(`/admin/clients/${id}`, data)
    return response.data
  },
  
  delete: async (id: number) => {
    const response = await api.delete(`/admin/clients/${id}`)
    return response.data
  },
}

// Admin API - Videos
export const videosApi = {
  list: async (page = 1, pageSize = 20, registration?: string, mechanicId?: number) => {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    if (registration) params.append('registration', registration)
    if (mechanicId) params.append('mechanic_id', String(mechanicId))
    const response = await api.get(`/admin/videos?${params}`)
    return response.data
  },
  
  get: async (id: number) => {
    const response = await api.get(`/admin/videos/${id}`)
    return response.data
  },
  
  update: async (id: number, data: any) => {
    const response = await api.patch(`/admin/videos/${id}`, data)
    return response.data
  },
}

// Admin API - Service Account (Tokens)
export const accountApi = {
  get: async () => {
    const response = await api.get('/admin/account')
    return response.data
  },
  
  update: async (data: { name?: string; tokens?: number }) => {
    const response = await api.patch('/admin/account', data)
    return response.data
  },
  
  addTokens: async (amount: number) => {
    const response = await api.post(`/admin/account/add-tokens?amount=${amount}`)
    return response.data
  },
}

// Upload API
export const uploadApi = {
  getMechanic: async (mechanicId: number) => {
    const response = await api.get(`/upload/mechanic/${mechanicId}`)
    return response.data
  },
  
  uploadVideo: async (formData: FormData, onProgress?: (progress: number) => void) => {
    const response = await api.post('/upload/video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      },
    })
    return response.data
  },
}

// Public Video API
export const videoApi = {
  get: async (uuid: string) => {
    const response = await api.get(`/video/${uuid}`)
    return response.data
  },
  
  submitContact: async (uuid: string, data: any) => {
    const response = await api.post(`/video/${uuid}/contact`, data)
    return response.data
  },
}

export default api
