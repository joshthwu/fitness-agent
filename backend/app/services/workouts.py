from sqlalchemy.orm import Session

from app.models import WorkoutSet
from app.schemas import WorkoutSetCreate, WorkoutSetUpdate


def create_workout_set(db: Session, data: WorkoutSetCreate) -> WorkoutSet:
    ws = WorkoutSet(**data.model_dump())
    db.add(ws)
    db.commit()
    db.refresh(ws)
    return ws


def list_workout_sets(
    db: Session,
    date_from: str | None = None,
    date_to: str | None = None,
    muscle_group: str | None = None,
) -> list[WorkoutSet]:
    q = db.query(WorkoutSet)
    if date_from:
        q = q.filter(WorkoutSet.performed_at >= date_from)
    if date_to:
        q = q.filter(WorkoutSet.performed_at <= date_to)
    if muscle_group:
        q = q.filter(WorkoutSet.muscle_group == muscle_group)
    return q.order_by(WorkoutSet.performed_at.desc(), WorkoutSet.set_number).all()


def get_workout_set(db: Session, set_id: int) -> WorkoutSet | None:
    return db.query(WorkoutSet).filter(WorkoutSet.id == set_id).first()


def update_workout_set(
    db: Session, ws: WorkoutSet, data: WorkoutSetUpdate
) -> WorkoutSet:
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(ws, key, value)
    db.commit()
    db.refresh(ws)
    return ws


def delete_workout_set(db: Session, ws: WorkoutSet) -> None:
    db.delete(ws)
    db.commit()
