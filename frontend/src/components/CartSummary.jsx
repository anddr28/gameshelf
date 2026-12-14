import { Button, Card, Flex, Typography } from 'antd'
import PriceTag from './PriceTag'

export default function CartSummary({ count, total, loading, onBuy }) {
  return (
    <Card>
      <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
        <Typography.Text>Игр в корзине: {count}</Typography.Text>
        <PriceTag price={total} size={20} />
      </Flex>
      <Button type="primary" size="large" block loading={loading} onClick={onBuy}>
        Купить
      </Button>
    </Card>
  )
}
