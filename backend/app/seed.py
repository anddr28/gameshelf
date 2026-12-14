"""Начальные данные. Запуск: python -m app.seed

1. Создаёт демо-аккаунты, если пользователей в базе ещё нет.
2. Если каталог пуст — загружает игры из подборок Steam (лидеры продаж, новинки, скидки).

Скрипт запускается при каждом старте контейнера и ничего не делает повторно.
"""

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Game, User
from app.security import hash_password
from app.steam import SteamError, fetch_featured_ids, import_games


def create_users(db):
    if db.scalar(select(User).limit(1)):
        return
    db.add_all([
        User(email="admin@gameshelf.ru", username="admin", password_hash=hash_password("admin12345"), role="admin"),
        User(email="user@gameshelf.ru", username="player", password_hash=hash_password("user12345")),
    ])
    db.commit()
    print("Демо-аккаунты созданы")


def load_games(db):
    if db.scalar(select(Game).limit(1)):
        return
    try:
        added = import_games(db, fetch_featured_ids(), limit=20)
        print(f"Из Steam загружено игр: {added}")
    except SteamError as error:
        # без интернета сервер всё равно должен запуститься
        db.rollback()
        print(f"Не удалось загрузить игры из Steam: {error}. Их можно добавить позже через админку")


def run():
    db = SessionLocal()
    try:
        create_users(db)
        load_games(db)
    finally:
        db.close()


if __name__ == "__main__":
    run()
