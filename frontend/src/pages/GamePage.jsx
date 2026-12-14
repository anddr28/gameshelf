import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, App, Button, Col, Divider, Rate, Row, Space, Spin, Typography } from 'antd'
import api, { getErrorMessage } from '../api'
import GameCover from '../components/GameCover'
import GenreTags from '../components/GenreTags'
import PriceTag from '../components/PriceTag'
import ReviewForm from '../components/ReviewForm'
import ReviewList from '../components/ReviewList'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'

export default function GamePage() {
  const { id } = useParams()
  const { message } = App.useApp()
  const user = useAuthStore((state) => state.user)
  const addToCart = useCartStore((state) => state.add)
  const inCart = useCartStore((state) => state.items.some((item) => item.id === Number(id)))

  const [game, setGame] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(null)
    // игру и отзывы запрашиваем параллельно
    Promise.all([api.get(`/games/${id}`), api.get(`/games/${id}/reviews`)])
      .then(([gameResponse, reviewsResponse]) => {
        setGame(gameResponse.data)
        setReviews(reviewsResponse.data)
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  async function handleReview(values) {
    setSending(true)
    try {
      const response = await api.post(`/games/${id}/reviews`, values)
      setReviews([response.data, ...reviews])
      message.success('Спасибо за отзыв!')
      return true
    } catch (err) {
      message.error(getErrorMessage(err))
      return false
    } finally {
      setSending(false)
    }
  }

  async function handleDeleteReview(reviewId) {
    try {
      await api.delete(`/reviews/${reviewId}`)
      setReviews(reviews.filter((review) => review.id !== reviewId))
    } catch (err) {
      message.error(getErrorMessage(err))
    }
  }

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '48px auto' }} />
  if (error) return <Alert type="error" message={error} showIcon />

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0
  const alreadyReviewed = user && reviews.some((review) => review.user.id === user.id)

  return (
    <>
      <Row gutter={32}>
        <Col xs={24} md={10}>
          <GameCover game={game} height={320} />
        </Col>
        <Col xs={24} md={14}>
          <Typography.Title level={2} style={{ marginTop: 0 }}>{game.title}</Typography.Title>
          <Typography.Text type="secondary">
            {game.developer}
            {game.release_date && ` · ${new Date(game.release_date).toLocaleDateString('ru-RU')}`}
          </Typography.Text>
          <div style={{ margin: '12px 0' }}>
            <GenreTags genres={game.genres} />
          </div>
          <Space style={{ marginBottom: 16 }}>
            <Rate disabled allowHalf value={averageRating} />
            <Typography.Text type="secondary">отзывов: {reviews.length}</Typography.Text>
          </Space>
          <Typography.Paragraph ellipsis={{ rows: 6, expandable: true, symbol: 'Читать полностью' }}>{game.description}</Typography.Paragraph>
          <Space size="large">
            <PriceTag price={game.price} size={24} />
            <Button type="primary" size="large" disabled={inCart} onClick={() => addToCart(game)}>
              {inCart ? 'Уже в корзине' : 'В корзину'}
            </Button>
          </Space>
        </Col>
      </Row>

      <Divider />
      <Typography.Title level={3}>Отзывы</Typography.Title>
      {!user && (
        <Typography.Paragraph>
          <Link to="/login">Войдите</Link>, чтобы оставить отзыв.
        </Typography.Paragraph>
      )}
      {user && !alreadyReviewed && <ReviewForm onSubmit={handleReview} loading={sending} />}
      <Divider />
      <ReviewList reviews={reviews} onDelete={handleDeleteReview} />
    </>
  )
}
