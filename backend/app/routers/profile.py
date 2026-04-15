from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import ProfileResponse, ProfileUpdate
from app.services import profile as profile_service

router = APIRouter(prefix="/api/profile", tags=["profile"])


@router.get("", response_model=ProfileResponse)
def get_profile(db: Session = Depends(get_db)):
    profile = profile_service.get_profile(db)
    if profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.put("", response_model=ProfileResponse)
def upsert_profile(data: ProfileUpdate, db: Session = Depends(get_db)):
    return profile_service.upsert_profile(db, data)
