import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { App, Col, Empty, List, Row, Typography } from 'antd'
import api, { getErrorMessage } from '../api'
import CartItem from '../components/CartItem'
import CartSummary from '../components/CartSummary'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'

export default function CartPage() {
  const { items, remove, clear } = useCartStore()
  const token = useAuthStore((state) => state.token)
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [buying, setBuying] = useState(false)

  const total = items.reduce((sum, item) => sum + item.price, 0)

  async function handleBuy() {
    if (!token) {
      navigate('/login', { state: { from: '/cart' } })
      return
    }

    setBuying(true)
    try {
      await api.post('/orders', { game_ids: items.map((item) => item.id) })
      clear()
      message.success('Покупка прошла успешно! Ключи — в профиле')
      navigate('/profile')
    } catch (err) {
      message.error(getErrorMessage(err))
    } finally {
      setBuying(false)
    }
  }

  if (items.length === 0) {
    return (
      <Empty description="Корзина пуста" style={{ marginTop: 48 }}>
        <Link to="/">Перейти в каталог</Link>
      </Empty>
    )
  }

  return (
    <>
      <Typography.Title level={2}>Корзина</Typography.Title>
      <Row gutter={24}>
        <Col xs={24} md={16}>
          <List dataSource={items} renderItem={(item) => <CartItem item={item} onRemove={remove} />} />
        </Col>
        <Col xs={24} md={8}>
          <CartSummary count={items.length} total={total} loading={buying} onBuy={handleBuy} />
        </Col>
      </Row>
    </>
  )
}
