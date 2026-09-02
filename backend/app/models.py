from sqlalchemy import Column, Date, DateTime, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import relationship
from datetime import datetime


from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String,
        nullable=False
    )

    email = Column(
        String,
        unique=True,
        index=True,
        nullable=False
    )

    hashed_password = Column(
        String,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    reports = relationship(
        "Report",
        back_populates="user"
    )

    food_analyses = relationship(
        "FoodAnalysis",
        back_populates="user"
    )

    dashboard_summary = relationship(
        "DashboardSummary",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan"
    )


class Report(Base):
    __tablename__ = "reports"
    __table_args__ = (
        Index("ix_reports_user_created_at", "user_id", "created_at"),
    )

#define the columns of the table
    id = Column(
        Integer,
        primary_key=True,
        index=True
    )


    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    filename = Column(String)

    summary = Column(Text)

    indicators = Column(Text)

    possible_conditions = Column(Text)

    follow_up = Column(Text)

    # Date printed on the laboratory report. This is different from upload time.
    report_date = Column(Date, nullable=True)


    created_at = Column(
        DateTime,
        default=datetime.utcnow 
    )

    user = relationship(
        "User",
        back_populates="reports"
    )



class FoodAnalysis(Base):
    __tablename__ = "food_analyses"
    __table_args__ = (
        Index("ix_food_analyses_user_created_at", "user_id", "created_at"),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    # JSON:
    # [{"name": "rice", "confidence": 0.86}, ...]
    foods = Column(
        Text,
        nullable=False
    )

    # JSON:
    # calories, protein, purine level, etc.
    nutrition = Column(Text)

    # Personalized recommendation
    recommendation = Column(Text)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    user = relationship(
        "User",
        back_populates="food_analyses"
    )


class DashboardSummary(Base):
    __tablename__ = "dashboard_summaries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        unique=True,
        index=True
    )
    summary = Column(Text, nullable=False)
    report_count = Column(Integer, nullable=False)
    latest_report_id = Column(Integer, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="dashboard_summary")
