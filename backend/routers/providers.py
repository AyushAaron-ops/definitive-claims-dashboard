from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Claim

router = APIRouter(prefix="/providers", tags=["providers"])


@router.get("/")
def get_providers(db: Session = Depends(get_db)):
    try:
        rows = db.query(Claim.provider_name).distinct().all()
        return sorted([r[0] for r in rows])
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
