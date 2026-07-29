import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { clearSession, getAccessToken, getRefreshToken, setSession } from '../auth/storage'
import type {
  Blog,
  DashboardStats,
  Hospital,
  LoginResponse,
  Notification,
  User,
} from '../types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshing: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken()
  if (!refresh) return null
  try {
    const { data } = await axios.post(`${API_URL}/auth/refresh`, {
      refresh_token: refresh,
    })
    const user = JSON.parse(localStorage.getItem('mboa_user') || 'null')
    setSession(data.access_token, data.refresh_token, user)
    return data.access_token as string
  } catch {
    clearSession()
    return null
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config
    if (!original || error.response?.status !== 401) {
      return Promise.reject(error)
    }
    if ((original as InternalAxiosRequestConfig & { _retry?: boolean })._retry) {
      return Promise.reject(error)
    }
    ;(original as InternalAxiosRequestConfig & { _retry?: boolean })._retry = true
    refreshing = refreshing ?? refreshAccessToken()
    const token = await refreshing
    refreshing = null
    if (!token) {
      return Promise.reject(error)
    }
    original.headers.Authorization = `Bearer ${token}`
    return api(original)
  },
)

export const authApi = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email, password }),
  me: () => api.get<User>('/auth/me'),
  logout: (refresh_token: string) => api.post('/auth/logout', { refresh_token }),
}

export const adminApi = {
  stats: () => api.get<DashboardStats>('/admin/stats'),
  users: () => api.get<User[]>('/admin/users'),
  updateUser: (id: string, body: { role?: string; is_active?: boolean }) =>
    api.patch<User>(`/admin/users/${id}`, body),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
}

export const hospitalApi = {
  all: (adminView = true) =>
    api.get<Hospital[]>('/hospital/all-hospital', { params: { admin_view: adminView } }),
  pending: () => api.get<Hospital[]>('/hospital/pending'),
  create: (form: FormData) =>
    api.post<Hospital>('/hospital/add-hospital', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  approve: (id: string, is_approved: boolean) =>
    api.post<Hospital>(`/hospital/approve-hospital/${id}`, { is_approved }),
  remove: (id: string) => api.delete(`/hospital/delete-hospital/${id}`),
}

export const blogApi = {
  all: (adminView = true) =>
    api.get<Blog[]>('/blog/all-blogs', { params: { admin_view: adminView } }),
  pending: () => api.get<Blog[]>('/blog/pending'),
  create: (form: FormData) =>
    api.post<Blog>('/blog/add-blog', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  approve: (id: string, is_approved: boolean) =>
    api.post<Blog>(`/blog/approve-blog/${id}`, { is_approved }),
  remove: (id: string) => api.delete(`/blog/delete-blog/${id}`),
}

export const notificationApi = {
  all: () => api.get<Notification[]>('/notification/all-notifications'),
  create: (body: { title: string; content: string }) =>
    api.post<Notification>('/notification/add-notification', body),
  update: (id: string, body: { title?: string; content?: string }) =>
    api.put<Notification>(`/notification/update-notification/${id}`, body),
  remove: (id: string) => api.delete(`/notification/delete-notification/${id}`),
}
