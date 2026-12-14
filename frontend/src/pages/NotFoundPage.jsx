import { useNavigate } from 'react-router-dom'
import { Button, Result } from 'antd'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <Result
      status="404"
      title="404"
      subTitle="Такой страницы нет"
      extra={<Button type="primary" onClick={() => navigate('/')}>В каталог</Button>}
    />
  )
}
