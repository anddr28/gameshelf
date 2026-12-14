import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Game, Order, OrderItem, User
from app.schemas import OrderIn, OrderOut
from app.security import get_current_user, require_admin

router = APIRouter(prefix="/api/orders", tags=["Заказы"])


def make_activation_key() -> str:
    """Ключ вида ABCD-EFGH-IJKL-MNOP."""
    raw = secrets.token_hex(8).upper()
    return "-".join(raw[i : i + 4] for i in range(0, 16, 4))


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(data: OrderIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Покупка. Заказ сразу считается оплаченным, на каждую игру выдаётся ключ."""
    game_ids = set(data.game_ids)
    games = list(db.scalars(select(Game).where(Game.id.in_(game_ids))))
    if len(games) != len(game_ids):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Некоторых игр нет в каталоге")

    owned_ids = set(
        db.scalars(
            select(OrderItem.game_id).join(Order).where(Order.user_id == user.id, OrderItem.game_id.in_(game_ids))
        )
    )
    if owned_ids:
        titles = ", ".join(game.title for game in games if game.id in owned_ids)
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Эти игры уже куплены: {titles}")

    # цену берём из БД, а не от клиента — подделать её нельзя
    items = [OrderItem(game_id=game.id, price=game.price, activation_key=make_activation_key()) for game in games]
    order = Order(user_id=user.id, total=sum(item.price for item in items), items=items)
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.get("/my", response_model=list[OrderOut])
def my_orders(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Заказы текущего пользователя вместе с ключами."""
    query = select(Order).where(Order.user_id == user.id).order_by(Order.created_at.desc())
    return db.scalars(query).all()


@router.get("", response_model=list[OrderOut], dependencies=[Depends(require_admin)])
def all_orders(db: Session = Depends(get_db)):
    """Все заказы магазина — для администратора."""
    return db.scalars(select(Order).order_by(Order.created_at.desc())).all()
