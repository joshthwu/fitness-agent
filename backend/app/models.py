from datetime import datetime

from sqlalchemy import CheckConstraint, Float, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Profile(Base):
    __tablename__ = "profile"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    username: Mapped[str] = mapped_column(String(100), nullable=False)
    age: Mapped[int | None] = mapped_column(Integer)
    gender: Mapped[str | None] = mapped_column(String(20))
    height_cm: Mapped[float | None] = mapped_column(Float)
    fitness_goal: Mapped[str | None] = mapped_column(String(100))
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[str] = mapped_column(
        String(30), default=lambda: datetime.now().isoformat()
    )
    updated_at: Mapped[str] = mapped_column(
        String(30),
        default=lambda: datetime.now().isoformat(),
        onupdate=lambda: datetime.now().isoformat(),
    )


class InBodyLog(Base):
    __tablename__ = "inbody_logs"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    measured_at: Mapped[str] = mapped_column(String(10), nullable=False)  # YYYY-MM-DD
    weight_kg: Mapped[float] = mapped_column(Float, nullable=False)
    skeletal_muscle_mass_kg: Mapped[float] = mapped_column(Float, nullable=False)
    body_fat_percentage: Mapped[float] = mapped_column(Float, nullable=False)
    bmi: Mapped[float | None] = mapped_column(Float)
    body_water_percentage: Mapped[float | None] = mapped_column(Float)
    basal_metabolic_rate: Mapped[int | None] = mapped_column(Integer)
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[str] = mapped_column(
        String(30), default=lambda: datetime.now().isoformat()
    )

    __table_args__ = (Index("idx_inbody_date", "measured_at"),)


class WorkoutSet(Base):
    __tablename__ = "workout_sets"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    performed_at: Mapped[str] = mapped_column(String(10), nullable=False)  # YYYY-MM-DD
    muscle_group: Mapped[str] = mapped_column(String(20), nullable=False)
    exercise_name: Mapped[str] = mapped_column(String(100), nullable=False)
    set_number: Mapped[int | None] = mapped_column(Integer)
    weight_kg: Mapped[float | None] = mapped_column(Float)
    reps: Mapped[int | None] = mapped_column(Integer)
    duration_seconds: Mapped[int | None] = mapped_column(Integer)
    rpe: Mapped[int | None] = mapped_column(Integer)
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[str] = mapped_column(
        String(30), default=lambda: datetime.now().isoformat()
    )

    __table_args__ = (
        CheckConstraint("rpe BETWEEN 1 AND 10", name="ck_rpe_range"),
        Index("idx_workout_date", "performed_at"),
        Index("idx_workout_muscle", "muscle_group"),
        Index("idx_workout_date_muscle", "performed_at", "muscle_group"),
    )


MUSCLE_GROUPS = [
    "chest",
    "back",
    "shoulder",
    "legs",
    "arms",
    "core",
    "cardio",
    "other",
]
