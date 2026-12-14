from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Genre
from app.schemas import GenreIn, GenreOut
from app.security import require_admin

router = APIRouter(prefix="/api/genres", tags=["Жанры"])


def get_genre_or_404(genre_id: int, db: Session) -> Genre:
    genre = db.get(Genre, genre_id)
    if genre is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Жанр не найден")
    return genre


def check_name_is_free(name: str, db: Session, exclude_id: int | None = None):
    existing = db.scalar(select(Genre).where(Genre.name.ilike(name)))
    if existing and existing.id != exclude_id:
        raise HTTPException(status.HTTP_409_CONFLICT, "Такой жанр уже есть")


@router.get("", response_model=list[GenreOut])
def list_genres(db: Session = Depends(get_db)):
    return db.scalars(select(Genre).order_by(Genre.name)).all()


@router.post("", response_model=GenreOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_genre(data: GenreIn, db: Session = Depends(get_db)):
    check_name_is_free(data.name, db)
    genre = Genre(name=data.name)
    db.add(genre)
    db.commit()
    db.refresh(genre)
    return genre


@router.put("/{genre_id}", response_model=GenreOut, dependencies=[Depends(require_admin)])
def update_genre(genre_id: int, data: GenreIn, db: Session = Depends(get_db)):
    genre = get_genre_or_404(genre_id, db)
    check_name_is_free(data.name, db, exclude_id=genre_id)
    genre.name = data.name
    db.commit()
    db.refresh(genre)
    return genre


@router.delete("/{genre_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_admin)])
def delete_genre(genre_id: int, db: Session = Depends(get_db)):
    """Удаляет жанр. Сами игры остаются, у них просто пропадает этот жанр."""
    db.delete(get_genre_or_404(genre_id, db))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
