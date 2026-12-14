import { Button, Empty, List, Rate, Space, Typography } from 'antd'
import { useAuthStore } from '../store/authStore'

export default function ReviewList({ reviews, onDelete }) {
  const user = useAuthStore((state) => state.user)

  if (reviews.length === 0) {
    return <Empty description="Отзывов пока нет" />
  }

  // удалить можно свой отзыв, а администратор — любой
  const canDelete = (review) => user && (review.user.id === user.id || user.role === 'admin')

  return (
    <List
      dataSource={reviews}
      renderItem={(review) => (
        <List.Item
          actions={canDelete(review) ? [<Button key="delete" size="small" danger onClick={() => onDelete(review.id)}>Удалить</Button>] : []}
        >
          <List.Item.Meta
            title={
              <Space>
                <span>{review.user.username}</span>
                <Rate disabled value={review.rating} style={{ fontSize: 14 }} />
              </Space>
            }
            description={
              <>
                <div>{new Date(review.created_at).toLocaleDateString('ru-RU')}</div>
                <Typography.Paragraph style={{ marginTop: 8, marginBottom: 0 }}>{review.text}</Typography.Paragraph>
              </>
            }
          />
        </List.Item>
      )}
    />
  )
}
