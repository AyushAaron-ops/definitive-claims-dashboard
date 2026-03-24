from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from services.milestone_agg import get_progression, get_cashflow
from typing import Optional

router = APIRouter(prefix="/milestones", tags=["milestones"])


@router.get("/progression")
def progression(providers: Optional[str] = Query(None), db: Session = Depends(get_db)):
    try:
        provider_list = [p.strip() for p in providers.split(",")] if providers else None
        return get_progression(db, provider_list)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/cashflow")
def cashflow(providers: Optional[str] = Query(None), db: Session = Depends(get_db)):
    try:
        provider_list = [p.strip() for p in providers.split(",")] if providers else None
        return get_cashflow(db, provider_list)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
