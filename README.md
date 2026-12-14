# GameShelf — магазин цифровых игр

Дипломный проект: клиент-серверное SPA-приложение. Пользователь выбирает игры в каталоге, покупает их и получает ключи активации в профиле. Администратор управляет каталогом и видит все заказы.

**Стек:** FastAPI, SQLAlchemy 2, Alembic, PostgreSQL, Pydantic, JWT, bcrypt · React 18, Vite, React Router, Ant Design, Zustand, Axios · Docker, docker-compose.

## Запуск в Docker (одной командой)

```bash
cp .env.example .env
docker compose up --build
```

- Сайт: http://localhost:3000
- API и Swagger: http://localhost:8000/docs

При первом старте бэкенд сам применяет миграции и создаёт демо-аккаунты.

## Игры из Steam

Игр в коде нет: каталог наполняется из магазина Steam через его открытый API, ключ не нужен. Приходят название, описание на русском, обложка, жанры, разработчики, дата выхода и цена в рублях.

- При первом запуске, если каталог пуст, загружаются 20 игр из подборок Steam: лидеры продаж, новинки, скидки.
- В админке есть «Импорт популярных из Steam» — добавляет новые игры из подборок, повторы пропускаются.
- Там же можно добавить любую игру по ссылке, например `https://store.steampowered.com/app/730/`, или просто по её номеру.

Нужен интернет. Без него проект всё равно запустится, а игры можно добавить позже. API магазина Steam неофициальный и ограничен примерно 200 запросами за 5 минут, поэтому за раз импортируется не больше 20 игр.

## Демо-аккаунты

| Роль | Email | Пароль |
| --- | --- | --- |
| Администратор | admin@gameshelf.ru | admin12345 |
| Покупатель | user@gameshelf.ru | user12345 |

## Запуск без Docker (для разработки)

Нужны Python 3.12+, Node.js 20+ и запущенный PostgreSQL с базой и пользователем из `.env.example`.

```bash
# бэкенд
cd backend
python -m venv venv
venv\Scripts\activate          # Windows; на macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
copy ..\.env.example .env      # macOS/Linux: cp ../.env.example .env
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload

# фронтенд (в другом терминале)
cd frontend
npm install
npm run dev
```

Фронтенд откроется на http://localhost:5173.

## Структура

```
gameshelf/
├── docker-compose.yml     три сервиса: db, backend, frontend
├── .env.example           пример настроек
├── backend/
│   ├── alembic/           миграции БД
│   └── app/
│       ├── main.py        создание приложения, CORS, подключение роутеров
│       ├── config.py      настройки из .env
│       ├── database.py    подключение к БД
│       ├── models.py      7 таблиц (SQLAlchemy)
│       ├── steam.py       импорт игр из Steam
│       ├── schemas.py     Pydantic-схемы
│       ├── security.py    bcrypt, JWT, проверка ролей
│       ├── routers/       20 эндпоинтов
│       └── seed.py        демо-аккаунты и первая загрузка игр
└── frontend/src/
    ├── api.js             Axios + токен
    ├── store/             Zustand: сессия и корзина
    ├── components/        18 компонентов
    ├── pages/             8 страниц
    └── App.jsx            маршруты
```

Подробный разбор кода — в файле [РАЗБОР_КОДА.md](РАЗБОР_КОДА.md).
