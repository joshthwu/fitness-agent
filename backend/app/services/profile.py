from sqlalchemy.orm import Session

from app.models import Profile
from app.schemas import ProfileUpdate


def get_profile(db: Session) -> Profile | None:
    return db.query(Profile).first()


def upsert_profile(db: Session, data: ProfileUpdate) -> Profile:
    profile = db.query(Profile).first()
    if profile is None:
        profile = Profile(**data.model_dump())
        db.add(profile)
    else:
        for key, value in data.model_dump().items():
            setattr(profile, key, value)
    db.commit()
    db.refresh(profile)
    return profile
