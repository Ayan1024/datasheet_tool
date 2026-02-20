import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

export const uploadFiles = async (files) => {
  const formData = new FormData()
  files.forEach(file => {
    formData.append('files', file)
  })
  
  return api.post('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (progressEvent) => {
      const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
      return percentCompleted
    }
  })
}

export const getAllAnalyses = () => {
  return api.get('/files/analyses')
}

export const getAnalysisById = (id) => {
  return api.get(`/files/analyses/${id}`)
}

export const deleteAnalysis = (id) => {
  return api.delete(`/files/analyses/${id}`)
}

export const getDashboardStats = () => {
  return api.get('/files/dashboard/stats')
}

export const downloadJSONReport = (id) => {
  return `${API_BASE_URL}/reports/json/${id}`
}

export const downloadCSVReport = (id) => {
  return `${API_BASE_URL}/reports/csv/${id}`
}

export const downloadPDFReport = (id) => {
  return `${API_BASE_URL}/reports/pdf/${id}`
}

export default api
