"""Add indexes for per-user history queries."""

from alembic import op

revision = "0002_history_indexes"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


def upgrade():
    op.create_index(
        "ix_reports_user_created_at", "reports", ["user_id", "created_at"]
    )
    op.create_index(
        "ix_food_analyses_user_created_at",
        "food_analyses",
        ["user_id", "created_at"],
    )


def downgrade():
    op.drop_index(
        "ix_food_analyses_user_created_at", table_name="food_analyses"
    )
    op.drop_index("ix_reports_user_created_at", table_name="reports")
