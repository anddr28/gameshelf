import { Tag } from 'antd'

export default function GenreTags({ genres }) {
  return (
    <div>
      {genres.map((genre) => (
        <Tag key={genre.id} style={{ marginBottom: 4 }}>
          {genre.name}
        </Tag>
      ))}
    </div>
  )
}
