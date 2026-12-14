import axios from 'axios'
import { useAuthStore } from './store/authStore'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
})

// Перед каждым запросом подставляем токен, если пользователь вошёл
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Ответ 401 значит, что токен истёк или неверный — разлогиниваем
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(error)
  },
)

// Достаёт понятный текст ошибки из ответа FastAPI
export function getErrorMessage(error) {
  const detail = error.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail.map((item) => item.msg).join('; ') // ошибки валидации (422)
  return 'Сервер недоступен, попробуйте позже'
}

export default api
