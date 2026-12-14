import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Form, Input, Typography } from 'antd'
import api, { getErrorMessage } from '../api'
import { useAuthStore } from '../store/authStore'

export default function RegisterPage() {
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleFinish({ email, username, password }) {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post('/auth/register', { email, username, password })
      login(response.data.access_token, response.data.user)
      navigate('/')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="Регистрация" style={{ maxWidth: 400, margin: '48px auto' }}>
      {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}
      <Form layout="vertical" onFinish={handleFinish}>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Введите корректный email' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="username" label="Имя" rules={[{ required: true, min: 3, max: 30, message: 'От 3 до 30 символов' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="password" label="Пароль" rules={[{ required: true, min: 8, message: 'Минимум 8 символов' }]}>
          <Input.Password />
        </Form.Item>
        <Form.Item
          name="confirm"
          label="Повторите пароль"
          dependencies={['password']}
          rules={[
            { required: true, message: 'Повторите пароль' },
            // проверка, что пароли совпадают
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                !value || getFieldValue('password') === value
                  ? Promise.resolve()
                  : Promise.reject(new Error('Пароли не совпадают')),
            }),
          ]}
        >
          <Input.Password />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading}>
          Создать аккаунт
        </Button>
      </Form>
      <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0 }}>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </Typography.Paragraph>
    </Card>
  )
}
