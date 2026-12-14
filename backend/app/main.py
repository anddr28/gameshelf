from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import auth, games, genres, orders, reviews

app = FastAPI(title="GameShelf API", description="REST API магазина цифровых игр", version="1.0.0")

# Фронтенд работает на другом порту, поэтому браузеру нужно явно разрешить запросы с его адреса
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(games.router)
app.include_router(genres.router)
app.include_router(reviews.router)
app.include_router(orders.router)
