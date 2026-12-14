import { Table } from 'antd'
import PriceTag from './PriceTag'

export default function OrdersTable({ orders }) {
  const columns = [
    { title: '№', dataIndex: 'id', width: 70 },
    { title: 'Дата', dataIndex: 'created_at', render: (value) => new Date(value).toLocaleString('ru-RU') },
    { title: 'Покупатель', dataIndex: ['user', 'username'] },
    { title: 'Игры', dataIndex: 'items', render: (items) => items.map((item) => item.game.title).join(', ') },
    { title: 'Сумма', dataIndex: 'total', render: (total) => <PriceTag price={total} size={14} /> },
  ]

  return <Table rowKey="id" columns={columns} dataSource={orders} pagination={{ pageSize: 10 }} />
}
