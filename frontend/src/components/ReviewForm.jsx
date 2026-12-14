import { Button, Form, Input, Rate } from 'antd'

export default function ReviewForm({ onSubmit, loading }) {
  const [form] = Form.useForm()

  async function handleFinish(values) {
    const ok = await onSubmit(values)
    if (ok) form.resetFields()
  }

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish} style={{ maxWidth: 600 }}>
      <Form.Item name="rating" label="Оценка" rules={[{ required: true, message: 'Поставьте оценку' }]}>
        <Rate />
      </Form.Item>
      <Form.Item name="text" label="Отзыв">
        <Input.TextArea rows={3} maxLength={2000} placeholder="Что понравилось или нет" />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={loading}>
        Отправить
      </Button>
    </Form>
  )
}
