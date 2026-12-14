import { Link, useNavigate } from 'react-router-dom'
import { Badge, Button, Layout, Space } from 'antd'
import { ShoppingCartOutlined } from '@ant-design/icons'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'

export default function Header() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const cartCount = useCartStore((state) => state.items.length)
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <Layout.Header className="header">
      <Link to="/" className="logo">GameShelf</Link>

      <Space size="large">
        <Link to="/">Каталог</Link>
        {user?.role === 'admin' && <Link to="/admin">Админка</Link>}
        <Link to="/cart">
          <Badge count={cartCount} size="small">
            <ShoppingCartOutlined style={{ fontSize: 20, color: 'rgba(255,255,255,0.85)' }} />
          </Badge>
        </Link>
        {user ? (
          <>
            <Link to="/profile">{user.username}</Link>
            <Button size="small" onClick={handleLogout}>Выйти</Button>
          </>
        ) : (
          <Button type="primary" size="small" onClick={() => navigate('/login')}>Войти</Button>
        )}
      </Space>
    </Layout.Header>
  )
}
