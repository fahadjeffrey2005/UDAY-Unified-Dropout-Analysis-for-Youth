import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, logout user
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (userData: {
    name: string
    email: string
    password: string
    role?: 'student' | 'teacher' | 'admin'
  }) =>
    api.post('/auth/register', userData),
  
  getProfile: () =>
    api.get('/auth/me'),
  
  updateProfile: (userData: any) =>
    api.put('/auth/profile', userData),
  
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
}

// Users API
export const usersAPI = {
  getUsers: (params?: {
    page?: number
    limit?: number
    role?: string
    search?: string
  }) =>
    api.get('/users', { params }),
  
  getUser: (id: string) =>
    api.get(`/users/${id}`),
  
  updateUser: (id: string, userData: any) =>
    api.put(`/users/${id}`, userData),
  
  deleteUser: (id: string) =>
    api.delete(`/users/${id}`),
  
  getUserStats: () =>
    api.get('/users/stats/overview'),
}

// Dashboard API
export const dashboardAPI = {
  getDashboard: () =>
    api.get('/dashboard'),
  
  getStudentDashboard: () =>
    api.get('/dashboard/student'),
  
  getTeacherDashboard: () =>
    api.get('/dashboard/teacher'),
  
  getAdminDashboard: () =>
    api.get('/dashboard/admin'),
  
  getNotifications: () =>
    api.get('/dashboard/notifications'),
  
  markNotificationRead: (id: string) =>
    api.put(`/dashboard/notifications/${id}/read`),
}

// Attendance API
export const attendanceAPI = {
  markAttendance: (data: {
    students: Array<{studentId: string, status: 'present' | 'absent', notes?: string}>,
    subject: string,
    class: string,
    date?: string
  }) =>
    api.post('/attendance/mark', data),

  getClassAttendance: (className: string, date?: string, subject?: string) => {
    const params = new URLSearchParams()
    if (date) params.append('date', date)
    if (subject) params.append('subject', subject)
    return api.get(`/attendance/class/${className}?${params.toString()}`)
  },

  getStudentAttendanceStats: (studentId: string, subject?: string, startDate?: string, endDate?: string) => {
    const params = new URLSearchParams()
    if (subject) params.append('subject', subject)
    if (startDate) params.append('startDate', startDate)
    if (endDate) params.append('endDate', endDate)
    return api.get(`/attendance/student/${studentId}/stats?${params.toString()}`)
  },

  getStudentsForClass: (className: string) =>
    api.get(`/attendance/students/${className}`),

  updateAttendance: (attendanceId: string, data: {status?: string, notes?: string}) =>
    api.put(`/attendance/${attendanceId}`, data),
}

// File Upload API
export const fileAPI = {
  uploadFile: (formData: FormData) =>
    api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  getTeacherFiles: (teacherId: string, params?: {subject?: string, class?: string, page?: number, limit?: number}) => {
    const searchParams = new URLSearchParams()
    if (params?.subject) searchParams.append('subject', params.subject)
    if (params?.class) searchParams.append('class', params.class)
    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    return api.get(`/files/teacher/${teacherId}?${searchParams.toString()}`)
  },

  getAllFiles: (params?: {subject?: string, class?: string, page?: number, limit?: number}) => {
    const searchParams = new URLSearchParams()
    if (params?.subject) searchParams.append('subject', params.subject)
    if (params?.class) searchParams.append('class', params.class)
    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    return api.get(`/files/all?${searchParams.toString()}`)
  },

  downloadFile: (fileId: string) =>
    api.get(`/files/download/${fileId}`, {
      responseType: 'blob',
    }),

  deleteFile: (fileId: string) =>
    api.delete(`/files/${fileId}`),

  getFileStats: (teacherId: string) =>
    api.get(`/files/stats/${teacherId}`),
}

// Risk Analysis API
export const riskAnalysisAPI = {
  analyzeStudent: (data: { studentId?: string; studentData?: any }) =>
    api.post('/risk-analysis/analyze-student', data),

  analyzeClass: (data: { className: string; subject?: string }) =>
    api.post('/risk-analysis/analyze-class', data),

  analyzeFile: (data: { fileData: any[] }) =>
    api.post('/risk-analysis/analyze-file', data),

  getModelInfo: () =>
    api.get('/risk-analysis/model-info'),

  trainModel: (formData: FormData) =>
    api.post('/risk-analysis/train-model', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  getTrainingStatus: () =>
    api.get('/risk-analysis/training-status'),

  deleteModel: () =>
    api.delete('/risk-analysis/delete-model'),
}

export default api
