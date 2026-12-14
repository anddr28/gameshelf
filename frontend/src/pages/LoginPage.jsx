import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Form, Input, Typography } from 'antd'
import api, { getErrorMessage } from '../api'
import { useAuthStore } from '../store/authStore'

export default function LoginPage() {
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleFinish(values) {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post('/auth/login', values)
      login(response.data.access_token, response.data.user)
      // возвращаем туда, откуда пользователя отправили на вход
      navigate(location.state?.from || '/')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="Вход" style={{ maxWidth: 400, margin: '48px auto' }}>
      {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}
      <Form layout="vertical" onFinish={handleFinish}>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Введите email' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="password" label="Пароль" rules={[{ required: true, message: 'Введите пароль' }]}>
          <Input.Password />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading}>
          Войти
        </Button>
      </Form>
      <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0 }}>
        Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
      </Typography.Paragraph>
    </Card>
  )
}
