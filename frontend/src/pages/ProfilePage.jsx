import { useEffect, useState } from 'react'
import { Alert, Descriptions, Empty, Spin, Typography } from 'antd'
import api, { getErrorMessage } from '../api'
import OrderCard from '../components/OrderCard'
import { useAuthStore } from '../store/authStore'

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api
      .get('/orders/my')
      .then((response) => setOrders(response.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Typography.Title level={2}>Профиль</Typography.Title>
      <Descriptions column={1} style={{ marginBottom: 24 }}>
        <Descriptions.Item label="Имя">{user.username}</Descriptions.Item>
        <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
      </Descriptions>

      <Typography.Title level={3}>Мои игры и ключи</Typography.Title>
      {loading && <Spin />}
      {error && <Alert type="error" message={error} showIcon />}
      {!loading && !error && orders.length === 0 && <Empty description="Покупок пока нет" />}
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </>
  )
}
