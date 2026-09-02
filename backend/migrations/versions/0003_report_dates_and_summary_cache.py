"""Add laboratory dates and cached longitudinal dashboard summaries."""

from alembic import op
import sqlalchemy as sa

revision = "0003_report_dates_and_summary_cache"
down_revision = "0002_history_indexes"
branch_labels = None
depends_on = None


def upgrade():
    connection = op.get_bind()
    inspector = sa.inspect(connection)
    tables = set(inspector.get_table_names())
    report_columns = {column["name"] for column in inspector.get_columns("reports")}
    report_indexes = {index["name"] for index in inspector.get_indexes("reports")}

    if "report_date" not in report_columns:
        op.add_column("reports", sa.Column("report_date", sa.Date(), nullable=True))
    if "ix_reports_user_report_date" not in report_indexes:
        op.create_index(
            "ix_reports_user_report_date",
            "reports",
            ["user_id", "report_date"],
            unique=False,
        )

    if "dashboard_summaries" not in tables:
        op.create_table(
            "dashboard_summaries",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("user_id", sa.Integer(), nullable=False),
            sa.Column("summary", sa.Text(), nullable=False),
            sa.Column("report_count", sa.Integer(), nullable=False),
            sa.Column("latest_report_id", sa.Integer(), nullable=False),
            sa.Column("updated_at", sa.DateTime(), nullable=True),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_dashboard_summaries_id", "dashboard_summaries", ["id"])
        op.create_index(
            "ix_dashboard_summaries_user_id",
            "dashboard_summaries",
            ["user_id"],
            unique=True,
        )


def downgrade():
    op.drop_index("ix_dashboard_summaries_user_id", table_name="dashboard_summaries")
    op.drop_index("ix_dashboard_summaries_id", table_name="dashboard_summaries")
    op.drop_table("dashboard_summaries")
    op.drop_index("ix_reports_user_report_date", table_name="reports")
    op.drop_column("reports", "report_date")
