import { Button, Form, Input } from 'antd'

// Однострочная форма жанра: и для добавления, и для переименования
export default function GenreForm({ initialName = '', buttonText = 'Добавить', loading, onSubmit }) {
  const [form] = Form.useForm()

  async function handleFinish(values) {
    const ok = await onSubmit(values.name)
    if (ok && !initialName) form.resetFields()
  }

  return (
    <Form form={form} layout="inline" initialValues={{ name: initialName }} onFinish={handleFinish}>
      <Form.Item name="name" rules={[{ required: true, min: 2, message: 'Минимум 2 символа' }]}>
        <Input placeholder="Название жанра" maxLength={50} />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={loading}>
        {buttonText}
      </Button>
    </Form>
  )
}
