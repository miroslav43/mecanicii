"""Seed admin user

Revision ID: 002
Revises: 001
Create Date: 2024-01-01 00:00:01.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from passlib.context import CryptContext

# revision identifiers, used by Alembic.
revision: str = '002'
down_revision: Union[str, None] = '001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def upgrade() -> None:
    # Create default admin user
    # Default password: admin123 (change in production!)
    password_hash = pwd_context.hash("admin123")
    
    op.execute(
        f"""
        INSERT INTO users (email, password_hash, role)
        VALUES ('admin@mecanicii.ro', '{password_hash}', 'admin')
        ON CONFLICT (email) DO NOTHING
        """
    )


def downgrade() -> None:
    op.execute(
        """
        DELETE FROM users WHERE email = 'admin@mecanicii.ro'
        """
    )
