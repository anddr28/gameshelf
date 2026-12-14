# GameShelf

Интернет-магазин цифровых игр. Дипломная работа.

В магазине можно выбрать игру в каталоге, купить её и получить ключ активации в профиле. Есть отзывы и админка для управления каталогом. Игры подгружаются из Steam.

Backend: Python, FastAPI, PostgreSQL, SQLAlchemy, Alembic.
Frontend: React, Vite, Ant Design, Zustand.

## Запуск

Нужен Docker.

```
copy .env.example .env
docker compose up --build
```

Сайт откроется на http://localhost:3000, документация API — на http://localhost:8000/docs.

Тестовые аккаунты:
- админ: admin@gameshelf.ru / admin12345
- покупатель: user@gameshelf.ru / user12345

Автор: Власенков Андрей, группа PythonPro513.
