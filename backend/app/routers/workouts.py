from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import WorkoutSetCreate, WorkoutSetResponse, WorkoutSetUpdate
from app.services import workouts as workout_service

router = APIRouter(prefix="/api/workouts", tags=["workouts"])


@router.get("", response_model=list[WorkoutSetResponse])
def list_workout_sets(
    date_from: str | None = Query(None),
    date_to: str | None = Query(None),
    muscle_group: str | None = Query(None),
    db: Session = Depends(get_db),
):
    return workout_service.list_workout_sets(
        db, date_from=date_from, date_to=date_to, muscle_group=muscle_group
    )


@router.post("", response_model=WorkoutSetResponse, status_code=201)
def create_workout_set(data: WorkoutSetCreate, db: Session = Depends(get_db)):
    return workout_service.create_workout_set(db, data)


@router.put("/{set_id}", response_model=WorkoutSetResponse)
def update_workout_set(
    set_id: int, data: WorkoutSetUpdate, db: Session = Depends(get_db)
):
    ws = workout_service.get_workout_set(db, set_id)
    if ws is None:
        raise HTTPException(status_code=404, detail="Workout set not found")
    return workout_service.update_workout_set(db, ws, data)


@router.delete("/{set_id}", status_code=204)
def delete_workout_set(set_id: int, db: Session = Depends(get_db)):
    ws = workout_service.get_workout_set(db, set_id)
    if ws is None:
        raise HTTPException(status_code=404, detail="Workout set not found")
    workout_service.delete_workout_set(db, ws)
