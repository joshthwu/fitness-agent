from sqlalchemy.orm import Session

from app.models import InBodyLog
from app.schemas import InBodyLogCreate, InBodyLogUpdate


def create_inbody_log(db: Session, data: InBodyLogCreate) -> InBodyLog:
    log = InBodyLog(**data.model_dump())
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def list_inbody_logs(
    db: Session,
    date_from: str | None = None,
    date_to: str | None = None,
) -> list[InBodyLog]:
    q = db.query(InBodyLog)
    if date_from:
        q = q.filter(InBodyLog.measured_at >= date_from)
    if date_to:
        q = q.filter(InBodyLog.measured_at <= date_to)
    return q.order_by(InBodyLog.measured_at.desc()).all()


def get_inbody_log(db: Session, log_id: int) -> InBodyLog | None:
    return db.query(InBodyLog).filter(InBodyLog.id == log_id).first()


def update_inbody_log(
    db: Session, log: InBodyLog, data: InBodyLogUpdate
) -> InBodyLog:
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(log, key, value)
    db.commit()
    db.refresh(log)
    return log


def delete_inbody_log(db: Session, log: InBodyLog) -> None:
    db.delete(log)
    db.commit()
