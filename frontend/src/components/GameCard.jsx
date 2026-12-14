import { useNavigate } from 'react-router-dom'
import { Button, Card, Flex } from 'antd'
import GameCover from './GameCover'
import GenreTags from './GenreTags'
import PriceTag from './PriceTag'
import { useCartStore } from '../store/cartStore'

export default function GameCard({ game }) {
  const navigate = useNavigate()
  const addToCart = useCartStore((state) => state.add)
  const inCart = useCartStore((state) => state.items.some((item) => item.id === game.id))

  function handleAdd(event) {
    event.stopPropagation() // чтобы клик по кнопке не открывал страницу игры
    addToCart(game)
  }

  return (
    <Card hoverable cover={<GameCover game={game} />} onClick={() => navigate(`/games/${game.id}`)}>
      <Card.Meta title={game.title} description={game.developer} style={{ marginBottom: 12 }} />
      <GenreTags genres={game.genres} />
      <Flex justify="space-between" align="center" style={{ marginTop: 12 }}>
        <PriceTag price={game.price} />
        <Button type={inCart ? 'default' : 'primary'} disabled={inCart} onClick={handleAdd}>
          {inCart ? 'В корзине' : 'В корзину'}
        </Button>
      </Flex>
    </Card>
  )
}
