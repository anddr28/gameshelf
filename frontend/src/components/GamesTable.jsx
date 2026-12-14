import { Button, Popconfirm, Space, Table } from 'antd'
import GenreTags from './GenreTags'
import PriceTag from './PriceTag'

export default function GamesTable({ games, pagination, onEdit, onDelete }) {
  const columns = [
    { title: 'Название', dataIndex: 'title' },
    { title: 'Разработчик', dataIndex: 'developer' },
    { title: 'Цена', dataIndex: 'price', render: (price) => <PriceTag price={price} size={14} /> },
    { title: 'Жанры', dataIndex: 'genres', render: (genres) => <GenreTags genres={genres} /> },
    {
      title: '',
      key: 'actions',
      render: (_, game) => (
        <Space>
          <Button size="small" onClick={() => onEdit(game)}>Изменить</Button>
          <Popconfirm title="Удалить игру?" okText="Да" cancelText="Нет" onConfirm={() => onDelete(game.id)}>
            <Button size="small" danger>Удалить</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return <Table rowKey="id" columns={columns} dataSource={games} pagination={pagination} />
}
