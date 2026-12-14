"""Импорт игр из магазина Steam.

Используются два открытых эндпоинта магазина Steam (ключ не нужен):
- /api/featuredcategories — подборки: лидеры продаж, новинки, скидки;
- /api/appdetails — всё о конкретной игре: описание, цена, жанры, разработчики, обложка.

Это неофициальный API магазина: Valve его не документирует, и он ограничен примерно
200 запросами за 5 минут, поэтому за один раз импортируется не больше 20 игр.
"""

import html
import re
from datetime import date

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Game, Genre

STORE_URL = "https://store.steampowered.com/api"
REGION = {"cc": "ru", "l": "russian"}  # цены для России, тексты на русском

# Жанры Steam по их id → наши названия. Неизвестные жанры берём как есть из ответа Steam.
GENRE_NAMES = {
    "1": "Экшен",
    "2": "Стратегия",
    "3": "RPG",
    "4": "Казуальная",
    "9": "Гонки",
    "18": "Спорт",
    "23": "Инди",
    "25": "Приключения",
    "28": "Симулятор",
    "29": "MMO",
    "37": "Бесплатная",
    "70": "Ранний доступ",
}

MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"]

# если Steam не дал цену в рублях, назначаем её из этого списка по id игры
FALLBACK_PRICES = [499, 799, 999, 1299, 1499, 1999, 2499]


class SteamError(Exception):
    """Steam не ответил или ответил не так, как ожидалось."""


def get_json(path: str, params: dict) -> dict:
    try:
        response = httpx.get(f"{STORE_URL}/{path}", params=params, timeout=15)
        response.raise_for_status()
        data = response.json()
    except (httpx.HTTPError, ValueError) as error:
        raise SteamError(f"Steam недоступен: {error}")
    if data is None:  # так Steam отвечает, когда запросов слишком много
        raise SteamError("Steam ограничил число запросов, попробуйте через пару минут")
    return data


def fetch_featured_ids() -> list[int]:
    """id игр из подборок Steam: лидеры продаж, новинки и скидки (без повторов)."""
    data = get_json("featuredcategories", REGION)
    ids = []
    for category in ("top_sellers", "new_releases", "specials"):
        for item in data.get(category, {}).get("items", []):
            if item.get("type") == 0 and item["id"] not in ids:  # type 0 — приложение, а не набор
                ids.append(item["id"])
    return ids


def fetch_details(app_id: int) -> dict | None:
    """Данные игры со страницы магазина. None — если такой игры нет или это не игра (DLC, софт)."""
    data = get_json("appdetails", {"appids": app_id, **REGION})
    entry = data.get(str(app_id), {})
    if not entry.get("success") or entry["data"].get("type") != "game":
        return None
    return entry["data"]


def clean_html(text: str) -> str:
    """Описания в Steam приходят в HTML — убираем теги, оставляем текст."""
    text = re.sub(r"<br\s*/?>", "\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    return html.unescape(text).strip()


def parse_date(text: str) -> date | None:
    """Дата в Steam — строка вида «21 авг. 2012 г.». Если формат другой («Скоро») — None."""
    match = re.search(r"(\d{1,2})\s+([а-я]{3})[а-я]*\.?\s+(\d{4})", text.lower())
    if not match:
        return None
    day, month, year = match.groups()
    if month == "май":
        month = "мая"
    if month not in MONTHS:
        return None
    return date(int(year), MONTHS.index(month) + 1, int(day))


def get_price(data: dict) -> int:
    """Цена в рублях. В Steam она в копейках; для бесплатных игр — 0."""
    if data.get("is_free"):
        return 0
    price = data.get("price_overview")
    if price and price.get("currency") == "RUB":
        return price["final"] // 100
    return FALLBACK_PRICES[data["steam_appid"] % len(FALLBACK_PRICES)]


def make_game(data: dict, genres: dict[str, Genre], db: Session) -> Game:
    """Превращает ответ Steam в нашу модель Game."""
    description = clean_html(data.get("about_the_game") or data.get("short_description") or "")
    game = Game(
        steam_app_id=data["steam_appid"],
        title=data["name"][:200],
        description=description[:5000],
        price=get_price(data),
        cover_url=data.get("header_image") or "",
        developer=", ".join(data.get("developers", [])[:2])[:100],
        release_date=parse_date(data.get("release_date", {}).get("date", "")),
    )
    for steam_genre in data.get("genres", []):
        name = GENRE_NAMES.get(str(steam_genre["id"]), steam_genre["description"])[:50]
        if name not in genres:  # новый жанр создаём один раз
            genres[name] = Genre(name=name)
            db.add(genres[name])
        if genres[name] not in game.genres:
            game.genres.append(genres[name])
    return game


def import_games(db: Session, app_ids: list[int], limit: int = 20) -> int:
    """Добавляет в каталог игры с указанными id Steam. Уже добавленные пропускает. Возвращает число новых."""
    existing = set(db.scalars(select(Game.steam_app_id).where(Game.steam_app_id.is_not(None))))
    genres = {genre.name: genre for genre in db.scalars(select(Genre))}

    added = 0
    for app_id in app_ids:
        if added >= limit:
            break
        if app_id in existing:
            continue
        data = fetch_details(app_id)
        if data is None:
            continue
        db.add(make_game(data, genres, db))
        existing.add(app_id)
        added += 1

    db.commit()
    return added
