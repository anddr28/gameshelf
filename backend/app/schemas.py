"""Pydantic-схемы: что API принимает (In / Create) и что отдаёт (Out)."""

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class OrmModel(BaseModel):
    # позволяет собирать схему прямо из объекта SQLAlchemy
    model_config = ConfigDict(from_attributes=True)


class UserCreate(BaseModel):
    email: EmailStr
    username: str = Field(min_length=3, max_length=30)
    password: str = Field(min_length=8, max_length=72)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserShort(OrmModel):
    id: int
    username: str


class UserOut(OrmModel):
    id: int
    email: str
    username: str
    role: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class GenreIn(BaseModel):
    name: str = Field(min_length=2, max_length=50)


class GenreOut(OrmModel):
    id: int
    name: str


class GameIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=5000)
    price: int = Field(ge=0, le=100_000)
    cover_url: str = Field(default="", max_length=500)
    developer: str = Field(default="", max_length=100)
    release_date: date | None = None
    genre_ids: list[int] = []


class GameShort(OrmModel):
    id: int
    title: str
    cover_url: str


class GameOut(OrmModel):
    id: int
    title: str
    description: str
    price: int
    cover_url: str
    developer: str
    release_date: date | None
    genres: list[GenreOut]


class GamePage(BaseModel):
    """Одна страница каталога и общее число игр — чтобы фронт знал, сколько всего страниц."""

    items: list[GameOut]
    total: int
    page: int
    page_size: int


class ImportResult(BaseModel):
    added: int


class ReviewIn(BaseModel):
    rating: int = Field(ge=1, le=5)
    text: str = Field(default="", max_length=2000)


class ReviewOut(OrmModel):
    id: int
    rating: int
    text: str
    created_at: datetime
    user: UserShort


class OrderIn(BaseModel):
    game_ids: list[int] = Field(min_length=1, max_length=50)


class OrderItemOut(OrmModel):
    id: int
    price: int
    activation_key: str
    game: GameShort


class OrderOut(OrmModel):
    id: int
    total: int
    created_at: datetime
    user: UserShort
    items: list[OrderItemOut]
