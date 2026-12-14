import { Navigate } from 'react-router-dom'
import { Result } from 'antd'
import { useAuthStore } from '../store/authStore'

// Пускает только администратора. Это защита интерфейса — настоящую проверку делает сервер.
export default function AdminRoute({ children }) {
  const user = useAuthStore((state) => state.user)

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Result status="403" title="403" subTitle="Доступно только администратору" />
  return children
}
