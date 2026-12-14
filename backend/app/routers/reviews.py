from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Game, Review, User
from app.schemas import ReviewIn, ReviewOut
from app.security import get_current_user

router = APIRouter(tags=["Отзывы"])


@router.get("/api/games/{game_id}/reviews", response_model=list[ReviewOut])
def list_reviews(game_id: int, db: Session = Depends(get_db)):
    query = select(Review).where(Review.game_id == game_id).order_by(Review.created_at.desc())
    return db.scalars(query).all()


@router.post("/api/games/{game_id}/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    game_id: int,
    data: ReviewIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if db.get(Game, game_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Игра не найдена")

    already = db.scalar(select(Review).where(Review.game_id == game_id, Review.user_id == user.id))
    if already:
        raise HTTPException(status.HTTP_409_CONFLICT, "Вы уже оставили отзыв на эту игру")

    review = Review(game_id=game_id, user_id=user.id, rating=data.rating, text=data.text)
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


@router.delete("/api/reviews/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_review(review_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Автор удаляет свой отзыв, администратор — любой."""
    review = db.get(Review, review_id)
    if review is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Отзыв не найден")
    if review.user_id != user.id and user.role != "admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Можно удалить только свой отзыв")

    db.delete(review)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
