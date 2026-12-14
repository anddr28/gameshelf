import { Link } from 'react-router-dom'
import { Button, List } from 'antd'
import PriceTag from './PriceTag'

export default function CartItem({ item, onRemove }) {
  return (
    <List.Item
      actions={[
        <Button key="remove" danger size="small" onClick={() => onRemove(item.id)}>
          Убрать
        </Button>,
      ]}
    >
      <List.Item.Meta title={<Link to={`/games/${item.id}`}>{item.title}</Link>} />
      <PriceTag price={item.price} />
    </List.Item>
  )
}
