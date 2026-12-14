import { useState } from 'react'

const COLORS = ['#2f4858', '#33658a', '#55505c', '#3c493f', '#4a3f35', '#2e4052', '#443850', '#5c4742']

// Обложка игры: картинка по ссылке, а если её нет или она не загрузилась — цветная плашка с названием
export default function GameCover({ game, height = 180 }) {
  const [broken, setBroken] = useState(false)

  if (game.cover_url && !broken) {
    return (
      <div className="cover" style={{ height, padding: 0 }}>
        <img src={game.cover_url} alt={game.title} loading="lazy" onError={() => setBroken(true)} />
      </div>
    )
  }

  const color = COLORS[game.id % COLORS.length]
  return (
    // display задаём здесь, потому что Card от Ant Design переопределяет его у обложки
    <div className="cover" style={{ height, background: color, display: 'flex' }}>
      {game.title}
    </div>
  )
}
