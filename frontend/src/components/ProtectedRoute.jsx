import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

// Пускает на страницу только вошедшего пользователя, остальных отправляет на вход
export default function ProtectedRoute({ children }) {
  const token = useAuthStore((state) => state.token)
  const location = useLocation()

  if (!token) {
    // запоминаем, куда хотел попасть пользователь, чтобы вернуть его после входа
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  return children
}
