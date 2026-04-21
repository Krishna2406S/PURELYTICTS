import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:5000',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth APIs
export const authAPI = {
  register:      (data) => api.post('/auth/register', data),
  login:         (data) => api.post('/auth/login', data),
  me:            ()     => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/me', data),
}

// Prediction API
export const predictAPI = {
  predict: (data) => api.post('/predict/', data),
}

// History APIs
export const historyAPI = {
  save:   (data) => api.post('/history/', data),
  getAll: ()     => api.get('/history/'),
  delete: (id)   => api.delete(`/history/${id}`),
  getOne: (id)   => api.get(`/history/${id}`),
}

export default api
