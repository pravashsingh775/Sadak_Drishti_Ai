"""initial schema

Revision ID: 0001_initial
Revises:
Create Date: 2026-09-10
"""

from alembic import op
import sqlalchemy as sa

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "road_segments",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("surface_type", sa.String(64)),
        sa.Column("quality_score", sa.Float()),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now()
        ),
    )
    op.create_table(
        "hazard_events",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("hazard_id", sa.String(64), nullable=False, index=True),
        sa.Column("title", sa.String(255)),
        sa.Column("hazard_type", sa.String(64)),
        sa.Column("severity", sa.String(32)),
        sa.Column("lat", sa.Float(), nullable=False),
        sa.Column("lon", sa.Float(), nullable=False),
        sa.Column("is_active", sa.Boolean(), default=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now()
        ),
    )
    op.create_table(
        "satellite_observations",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("scene_id", sa.String(128), nullable=False, index=True),
        sa.Column("cloud_cover", sa.Float()),
        sa.Column("acquired_at", sa.DateTime(timezone=True)),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now()
        ),
    )
    op.create_table(
        "route_sessions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("session_id", sa.String(64), nullable=False, index=True),
        sa.Column("origin_lat", sa.Float()),
        sa.Column("origin_lon", sa.Float()),
        sa.Column("dest_lat", sa.Float()),
        sa.Column("dest_lon", sa.Float()),
        sa.Column("profile", sa.String(32)),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now()
        ),
    )
    op.create_table(
        "alert_logs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("session_id", sa.String(64), index=True),
        sa.Column("hazard_id", sa.String(64)),
        sa.Column("alert_level", sa.String(32)),
        sa.Column("distance_m", sa.Float()),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now()
        ),
    )


def downgrade() -> None:
    op.drop_table("alert_logs")
    op.drop_table("route_sessions")
    op.drop_table("satellite_observations")
    op.drop_table("hazard_events")
    op.drop_table("road_segments")
