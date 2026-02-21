"""Add client registration number, video description, and service accounts

Revision ID: 003
Revises: 002
Create Date: 2024-01-01 00:00:02.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '003'
down_revision: Union[str, None] = '002'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add registration_number to clients table
    op.add_column('clients', sa.Column('registration_number', sa.String(length=20), nullable=True))
    
    # Update existing clients with placeholder registration numbers
    op.execute("UPDATE clients SET registration_number = 'TEMP' || id WHERE registration_number IS NULL")
    
    # Make registration_number required and unique
    op.alter_column('clients', 'registration_number', nullable=False)
    op.create_index(op.f('ix_clients_registration_number'), 'clients', ['registration_number'], unique=True)
    
    # Add description to video_reports table
    op.add_column('video_reports', sa.Column('description', sa.Text(), nullable=True))
    
    # Create service_accounts table
    op.create_table(
        'service_accounts',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False, server_default='Service Auto'),
        sa.Column('tokens', sa.Integer(), nullable=True, server_default='100'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    
    # Insert default service account
    op.execute(
        """
        INSERT INTO service_accounts (name, tokens)
        VALUES ('Service Auto', 100)
        """
    )


def downgrade() -> None:
    op.drop_table('service_accounts')
    op.drop_column('video_reports', 'description')
    op.drop_index(op.f('ix_clients_registration_number'), table_name='clients')
    op.drop_column('clients', 'registration_number')
