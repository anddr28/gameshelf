import { useEffect, useState } from 'react'
import { Alert, App, Button, Input, List, Modal, Popconfirm, Space, Spin, Tabs, Typography } from 'antd'
import api, { getErrorMessage } from '../api'
import GameForm from '../components/GameForm'
import GamesTable from '../components/GamesTable'
import GenreForm from '../components/GenreForm'
import OrdersTable from '../components/OrdersTable'

export default function AdminPage() {
  const tabs = [
    { key: 'games', label: 'Игры', children: <GamesTab /> },
    { key: 'genres', label: 'Жанры', children: <GenresTab /> },
    { key: 'orders', label: 'Заказы', children: <OrdersTab /> },
  ]

  return (
    <>
      <Typography.Title level={2}>Панель администратора</Typography.Title>
      <Tabs items={tabs} destroyOnHidden />
    </>
  )
}

function GamesTab() {
  const { message } = App.useApp()
  const [games, setGames] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [importing, setImporting] = useState(false)
  const [steamLink, setSteamLink] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  // null — окно закрыто, {} — новая игра, объект игры — редактирование
  const [editing, setEditing] = useState(null)

  // таблица тоже постраничная: просим у сервера только текущие 10 игр
  function loadGames(pageNumber = page) {
    return api.get('/games', { params: { sort: 'title', page: pageNumber, page_size: 10 } }).then((response) => {
      // удалили последнюю игру на странице — переходим на предыдущую
      if (response.data.items.length === 0 && pageNumber > 1) return loadGames(pageNumber - 1)
      setGames(response.data.items)
      setTotal(response.data.total)
      setPage(pageNumber)
    })
  }

  function loadGenres() {
    return api.get('/genres').then((response) => setGenres(response.data))
  }

  useEffect(() => {
    Promise.all([loadGames(1), loadGenres()])
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  // общая обёртка для обоих видов импорта: крутит лоадер, показывает ошибку, обновляет таблицу и жанры
  async function runImport(request, successText) {
    setImporting(true)
    try {
      const response = await request()
      message.success(successText(response.data))
      await Promise.all([loadGames(1), loadGenres()]) // импорт мог создать новые жанры
      return true
    } catch (err) {
      message.error(getErrorMessage(err))
      return false
    } finally {
      setImporting(false)
    }
  }

  function handleImportFeatured() {
    runImport(
      () => api.post('/games/import-steam'),
      (data) => (data.added ? `Добавлено игр из Steam: ${data.added}` : 'Новых игр в подборках Steam пока нет'),
    )
  }

  // принимает и ссылку store.steampowered.com/app/730/..., и просто число 730
  async function handleImportByLink() {
    const match = steamLink.match(/app\/(\d+)/) || steamLink.trim().match(/^(\d+)$/)
    if (!match) {
      message.error('Вставьте ссылку на игру в Steam или её номер')
      return
    }
    const ok = await runImport(() => api.post(`/games/import-steam/${match[1]}`), (game) => `Добавлена игра «${game.title}»`)
    if (ok) setSteamLink('')
  }

  async function handleSave(values) {
    const data = { ...values, release_date: values.release_date || null }
    setSaving(true)
    try {
      if (editing.id) {
        await api.put(`/games/${editing.id}`, data)
      } else {
        await api.post('/games', data)
      }
      message.success('Игра сохранена')
      setEditing(null)
      await loadGames()
    } catch (err) {
      message.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/games/${id}`)
      message.success('Игра удалена')
      await loadGames()
    } catch (err) {
      message.error(getErrorMessage(err))
    }
  }

  // превращаем игру из API в значения формы
  function toFormValues(game) {
    if (!game.id) return { price: 0, genre_ids: [] }
    return { ...game, genre_ids: game.genres.map((genre) => genre.id), release_date: game.release_date || '' }
  }

  if (loading) return <Spin />
  if (error) return <Alert type="error" message={error} showIcon />

  return (
    <>
      <Space wrap style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={() => setEditing({})}>
          Добавить игру
        </Button>
        <Button loading={importing} onClick={handleImportFeatured}>
          Импорт популярных из Steam
        </Button>
        <Space.Compact>
          <Input
            placeholder="Ссылка на игру в Steam или её номер"
            value={steamLink}
            onChange={(event) => setSteamLink(event.target.value)}
            onPressEnter={handleImportByLink}
            style={{ width: 320 }}
          />
          <Button loading={importing} onClick={handleImportByLink}>
            Добавить из Steam
          </Button>
        </Space.Compact>
      </Space>
      <GamesTable
        games={games}
        pagination={{ current: page, pageSize: 10, total, onChange: (newPage) => loadGames(newPage) }}
        onEdit={setEditing}
        onDelete={handleDelete}
      />

      <Modal
        title={editing?.id ? 'Редактирование игры' : 'Новая игра'}
        open={editing !== null}
        onCancel={() => setEditing(null)}
        footer={null}
        destroyOnHidden
      >
        {editing && (
          <GameForm initialValues={toFormValues(editing)} genres={genres} loading={saving} onSubmit={handleSave} />
        )}
      </Modal>
    </>
  )
}

function GenresTab() {
  const { message } = App.useApp()
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)

  function loadGenres() {
    return api.get('/genres').then((response) => setGenres(response.data))
  }

  useEffect(() => {
    loadGenres()
      .catch((err) => message.error(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  // одна функция для добавления и переименования: возвращает true, если всё прошло успешно
  async function handleSave(name, id = null) {
    setSaving(true)
    try {
      if (id) {
        await api.put(`/genres/${id}`, { name })
      } else {
        await api.post('/genres', { name })
      }
      setEditingId(null)
      await loadGenres()
      return true
    } catch (err) {
      message.error(getErrorMessage(err))
      return false
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/genres/${id}`)
      setGenres(genres.filter((genre) => genre.id !== id))
    } catch (err) {
      message.error(getErrorMessage(err))
    }
  }

  if (loading) return <Spin />

  return (
    <>
      <GenreForm loading={saving} onSubmit={(name) => handleSave(name)} />
      <List
        style={{ marginTop: 16, maxWidth: 600 }}
        dataSource={genres}
        renderItem={(genre) => (
          <List.Item>
            {editingId === genre.id ? (
              <GenreForm
                initialName={genre.name}
                buttonText="Сохранить"
                loading={saving}
                onSubmit={(name) => handleSave(name, genre.id)}
              />
            ) : (
              <>
                <span>{genre.name}</span>
                <Space>
                  <Button size="small" onClick={() => setEditingId(genre.id)}>Переименовать</Button>
                  <Popconfirm title="Удалить жанр?" okText="Да" cancelText="Нет" onConfirm={() => handleDelete(genre.id)}>
                    <Button size="small" danger>Удалить</Button>
                  </Popconfirm>
                </Space>
              </>
            )}
          </List.Item>
        )}
      />
    </>
  )
}

function OrdersTab() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api
      .get('/orders')
      .then((response) => setOrders(response.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spin />
  if (error) return <Alert type="error" message={error} showIcon />
  return <OrdersTable orders={orders} />
}
