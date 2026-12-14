import { Col, Empty, Row } from 'antd'
import GameCard from './GameCard'

export default function GameList({ games }) {
  if (games.length === 0) {
    return <Empty description="Ничего не найдено" />
  }

  return (
    <Row gutter={[16, 16]}>
      {games.map((game) => (
        <Col key={game.id} xs={24} sm={12} md={8} lg={6}>
          <GameCard game={game} />
        </Col>
      ))}
    </Row>
  )
}
