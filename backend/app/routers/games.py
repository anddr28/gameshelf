from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Game, Genre
from app.schemas import GameIn, GameOut, GamePage, ImportResult
from app.steam import SteamError, fetch_details, fetch_featured_ids, import_games, make_game
from app.security import require_admin

router = APIRouter(prefix="/api/games", tags=["Игры"])

# Варианты сортировки: значение параметра sort → порядок в SQL
SORTS = {
    "new": Game.release_date.desc().nulls_last(),
    "price_asc": Game.price.asc(),
    "price_desc": Game.price.desc(),
    "title": Game.title.asc(),
}


def get_game_or_404(game_id: int, db: Session) -> Game:
    game = db.get(Game, game_id)
    if game is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Игра не найдена")
    return game


def load_genres(genre_ids: list[int], db: Session) -> list[Genre]:
    """Превращает список id жанров в объекты. Если какого-то id нет — 400."""
    genres = list(db.scalars(select(Genre).where(Genre.id.in_(genre_ids))))
    if len(genres) != len(set(genre_ids)):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Указан несуществующий жанр")
    return genres


@router.get("", response_model=GamePage)
def list_games(
    search: str = "",
    genre_id: int | None = None,
    sort: Literal["new", "price_asc", "price_desc", "title"] = "new",
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """Каталог: поиск по названию, фильтр по жанру, сортировка и постраничный вывод."""
    query = select(Game)
    if search:
        query = query.where(Game.title.ilike(f"%{search}%"))
    if genre_id is not None:
        query = query.where(Game.genres.any(Genre.id == genre_id))

    # сколько всего игр подходит под фильтр — до того, как отрезали страницу
    total = db.scalar(select(func.count()).select_from(query.subquery()))

    games = db.scalars(
        query.order_by(SORTS[sort], Game.id)  # Game.id — чтобы порядок был стабильным между страницами
        .offset((page - 1) * page_size)
        .limit(page_size)
        .options(selectinload(Game.genres))  # жанры всех игр страницы одним запросом
    ).all()

    return GamePage(items=games, total=total, page=page, page_size=page_size)


@router.post("/import-steam", response_model=ImportResult, dependencies=[Depends(require_admin)])
def import_featured(db: Session = Depends(get_db)):
    """Добавляет до 20 новых игр из подборок Steam: лидеры продаж, новинки, скидки."""
    try:
        added = import_games(db, fetch_featured_ids(), limit=20)
    except SteamError as error:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, str(error))
    return ImportResult(added=added)


@router.post("/import-steam/{app_id}", response_model=GameOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def import_one(app_id: int, db: Session = Depends(get_db)):
    """Добавляет одну игру по её id в Steam (число из ссылки store.steampowered.com/app/<id>)."""
    if db.scalar(select(Game).where(Game.steam_app_id == app_id)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Эта игра уже есть в каталоге")
    try:
        data = fetch_details(app_id)
    except SteamError as error:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, str(error))
    if data is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "В Steam нет игры с таким id (или это DLC, а не игра)")

    genres = {genre.name: genre for genre in db.scalars(select(Genre))}
    game = make_game(data, genres, db)
    db.add(game)
    db.commit()
    db.refresh(game)
    return game


@router.get("/{game_id}", response_model=GameOut)
def get_game(game_id: int, db: Session = Depends(get_db)):
    return get_game_or_404(game_id, db)


@router.post("", response_model=GameOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_game(data: GameIn, db: Session = Depends(get_db)):
    game = Game(**data.model_dump(exclude={"genre_ids"}))
    game.genres = load_genres(data.genre_ids, db)
    db.add(game)
    db.commit()
    db.refresh(game)
    return game


@router.put("/{game_id}", response_model=GameOut, dependencies=[Depends(require_admin)])
def update_game(game_id: int, data: GameIn, db: Session = Depends(get_db)):
    game = get_game_or_404(game_id, db)
    for field, value in data.model_dump(exclude={"genre_ids"}).items():
        setattr(game, field, value)
    game.genres = load_genres(data.genre_ids, db)
    db.commit()
    db.refresh(game)
    return game


@router.delete("/{game_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_admin)])
def delete_game(game_id: int, db: Session = Depends(get_db)):
    game = get_game_or_404(game_id, db)
    db.delete(game)
    try:
        db.commit()
    except IntegrityError:
        # на игру ссылаются строки заказов (ondelete=RESTRICT)
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Игру уже покупали, удалить её нельзя")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
