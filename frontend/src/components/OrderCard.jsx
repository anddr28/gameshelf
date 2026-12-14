import { Link } from 'react-router-dom'
import { Card, List, Typography } from 'antd'
import PriceTag from './PriceTag'

export default function OrderCard({ order }) {
  const date = new Date(order.created_at).toLocaleString('ru-RU')

  return (
    <Card
      title={`Заказ №${order.id} от ${date}`}
      extra={<PriceTag price={order.total} />}
      style={{ marginBottom: 16 }}
    >
      <List
        dataSource={order.items}
        renderItem={(item) => (
          <List.Item>
            <Link to={`/games/${item.game.id}`}>{item.game.title}</Link>
            {/* copyable добавляет кнопку «скопировать» рядом с ключом */}
            <Typography.Text code copyable>
              {item.activation_key}
            </Typography.Text>
          </List.Item>
        )}
      />
    </Card>
  )
}
