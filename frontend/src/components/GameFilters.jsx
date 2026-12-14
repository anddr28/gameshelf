import { Input, Select, Space } from 'antd'

// значения совпадают с параметром sort на бэкенде
const SORT_OPTIONS = [
  { value: 'new', label: 'Сначала новые' },
  { value: 'price_asc', label: 'Сначала дешёвые' },
  { value: 'price_desc', label: 'Сначала дорогие' },
  { value: 'title', label: 'По названию' },
]

export default function GameFilters({ genres, genreId, sort, onSearch, onGenreChange, onSortChange }) {
  const genreOptions = genres.map((genre) => ({ value: genre.id, label: genre.name }))

  return (
    <Space wrap style={{ marginBottom: 24 }}>
      <Input.Search
        placeholder="Поиск по названию"
        allowClear
        onSearch={onSearch}
        style={{ width: 300 }}
      />
      <Select
        placeholder="Все жанры"
        allowClear
        options={genreOptions}
        value={genreId}
        onChange={onGenreChange}
        style={{ width: 200 }}
      />
      <Select options={SORT_OPTIONS} value={sort} onChange={onSortChange} style={{ width: 180 }} />
    </Space>
  )
}
