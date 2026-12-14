import { useEffect, useState } from 'react'
import { Alert, Pagination, Spin, Typography } from 'antd'
import api, { getErrorMessage } from '../api'
import GameFilters from '../components/GameFilters'
import GameList from '../components/GameList'

const PAGE_SIZE = 12

export default function CatalogPage() {
  const [games, setGames] = useState([])
  const [total, setTotal] = useState(0)
  const [genres, setGenres] = useState([])
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState(undefined)
  const [sort, setSort] = useState('new')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // жанры для фильтра грузим один раз
  useEffect(() => {
    api.get('/genres').then((response) => setGenres(response.data)).catch(() => {})
  }, [])

  // игры перезагружаем при каждом изменении поиска, жанра, сортировки или страницы
  useEffect(() => {
    setLoading(true)
    setError(null)
    api
      .get('/games', { params: { search, genre_id: genreId, sort, page, page_size: PAGE_SIZE } })
      .then((response) => {
        setGames(response.data.items)
        setTotal(response.data.total)
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [search, genreId, sort, page])

  // при смене фильтра или сортировки возвращаемся на первую страницу
  function changeFilter(setter) {
    return (value) => {
      setter(value)
      setPage(1)
    }
  }

  function handlePageChange(newPage) {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <Typography.Title level={2}>Каталог игр</Typography.Title>
      <GameFilters
        genres={genres}
        genreId={genreId}
        sort={sort}
        onSearch={changeFilter(setSearch)}
        onGenreChange={changeFilter(setGenreId)}
        onSortChange={changeFilter(setSort)}
      />

      {loading && <Spin size="large" style={{ display: 'block', margin: '48px auto' }} />}
      {error && <Alert type="error" message={error} showIcon />}
      {!loading && !error && (
        <>
          <GameList games={games} />
          {total > PAGE_SIZE && (
            <Pagination
              current={page}
              pageSize={PAGE_SIZE}
              total={total}
              onChange={handlePageChange}
              showSizeChanger={false}
              style={{ marginTop: 24, textAlign: 'center' }}
              align="center"
            />
          )}
        </>
      )}
    </>
  )
}
