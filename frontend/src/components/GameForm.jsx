import { Button, Form, Input, InputNumber, Select } from 'antd'

// Форма создания и редактирования игры (используется в админке)
export default function GameForm({ initialValues, genres, loading, onSubmit }) {
  const genreOptions = genres.map((genre) => ({ value: genre.id, label: genre.name }))

  return (
    <Form layout="vertical" initialValues={initialValues} onFinish={onSubmit}>
      <Form.Item name="title" label="Название" rules={[{ required: true, message: 'Введите название' }]}>
        <Input maxLength={200} />
      </Form.Item>
      <Form.Item name="developer" label="Разработчик">
        <Input maxLength={100} />
      </Form.Item>
      <Form.Item name="price" label="Цена, ₽" rules={[{ required: true, message: 'Укажите цену' }]}>
        <InputNumber min={0} max={100000} style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item name="release_date" label="Дата выхода">
        <Input type="date" />
      </Form.Item>
      <Form.Item name="genre_ids" label="Жанры">
        <Select mode="multiple" options={genreOptions} placeholder="Выберите жанры" />
      </Form.Item>
      <Form.Item name="cover_url" label="Ссылка на обложку">
        <Input placeholder="https://... (необязательно)" />
      </Form.Item>
      <Form.Item name="description" label="Описание">
        <Input.TextArea rows={4} maxLength={5000} />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={loading}>
        Сохранить
      </Button>
    </Form>
  )
}
