import { Typography } from 'antd'

export default function PriceTag({ price, size = 16 }) {
  const text = price === 0 ? 'Бесплатно' : `${price.toLocaleString('ru-RU')} ₽`
  return (
    <Typography.Text strong style={{ fontSize: size }}>
      {text}
    </Typography.Text>
  )
}
