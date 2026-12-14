"""rename games.rawg_id to steam_app_id

Каталог теперь наполняется из Steam, а не из RAWG, поэтому поле переименовано.
Старые id из RAWG к Steam не подходят, поэтому они очищаются.

Revision ID: 3a1f0c2b7d55
Revises: e4cfcd0b12d9
Create Date: 2026-11-22 13:50:00
"""
from typing import Sequence, Union

from alembic import op


revision: str = '3a1f0c2b7d55'
down_revision: Union[str, Sequence[str], None] = 'e4cfcd0b12d9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("UPDATE games SET rawg_id = NULL")
    op.drop_constraint('uq_games_rawg_id', 'games', type_='unique')
    op.alter_column('games', 'rawg_id', new_column_name='steam_app_id')
    op.create_unique_constraint('uq_games_steam_app_id', 'games', ['steam_app_id'])


def downgrade() -> None:
    op.execute("UPDATE games SET steam_app_id = NULL")
    op.drop_constraint('uq_games_steam_app_id', 'games', type_='unique')
    op.alter_column('games', 'steam_app_id', new_column_name='rawg_id')
    op.create_unique_constraint('uq_games_rawg_id', 'games', ['rawg_id'])
