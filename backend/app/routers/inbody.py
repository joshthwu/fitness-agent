from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import InBodyLogCreate, InBodyLogResponse, InBodyLogUpdate
from app.services import inbody as inbody_service

router = APIRouter(prefix="/api/inbody", tags=["inbody"])


@router.get("", response_model=list[InBodyLogResponse])
def list_inbody_logs(
    date_from: str | None = Query(None),
    date_to: str | None = Query(None),
    db: Session = Depends(get_db),
):
    return inbody_service.list_inbody_logs(db, date_from=date_from, date_to=date_to)


@router.post("", response_model=InBodyLogResponse, status_code=201)
def create_inbody_log(data: InBodyLogCreate, db: Session = Depends(get_db)):
    return inbody_service.create_inbody_log(db, data)


@router.put("/{log_id}", response_model=InBodyLogResponse)
def update_inbody_log(
    log_id: int, data: InBodyLogUpdate, db: Session = Depends(get_db)
):
    log = inbody_service.get_inbody_log(db, log_id)
    if log is None:
        raise HTTPException(status_code=404, detail="InBody log not found")
    return inbody_service.update_inbody_log(db, log, data)


@router.delete("/{log_id}", status_code=204)
def delete_inbody_log(log_id: int, db: Session = Depends(get_db)):
    log = inbody_service.get_inbody_log(db, log_id)
    if log is None:
        raise HTTPException(status_code=404, detail="InBody log not found")
    inbody_service.delete_inbody_log(db, log)
