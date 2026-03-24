from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models import Claim
from schemas import ClaimOut, AlertItem
from datetime import date, timedelta
from typing import List, Optional

router = APIRouter(prefix="/claims", tags=["claims"])


@router.get("/", response_model=List[ClaimOut])
def get_claims(
    providers: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    try:
        q = db.query(Claim)
        if providers:
            provider_list = [p.strip() for p in providers.split(",")]
            q = q.filter(Claim.provider_name.in_(provider_list))
        if status:
            q = q.filter(Claim.status == status)
        return q.all()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/alerts", response_model=List[AlertItem])
def get_alerts(db: Session = Depends(get_db)):
    try:
        cutoff = date.today() - timedelta(days=30)
        claims = db.query(Claim).filter(
            Claim.status == "Pending",
            Claim.submission_date < cutoff,
        ).all()
        result = []
        for c in claims:
            days = (date.today() - c.submission_date).days
            result.append(AlertItem(
                claim_id=c.claim_id,
                provider_name=c.provider_name,
                payer_name=c.payer_name,
                billed_amount=c.billed_amount,
                submission_date=c.submission_date,
                days_overdue=days,
            ))
        result.sort(key=lambda x: x.days_overdue, reverse=True)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/denial-reasons")
def get_denial_reasons(
    providers: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    try:
        q = db.query(Claim).filter(Claim.status == "Denied", Claim.denial_reason.isnot(None))
        if providers:
            provider_list = [p.strip() for p in providers.split(",")]
            q = q.filter(Claim.provider_name.in_(provider_list))
        claims = q.all()
        counts = {}
        for c in claims:
            counts[c.denial_reason] = counts.get(c.denial_reason, 0) + 1
        return [{"reason": k, "count": v} for k, v in sorted(counts.items(), key=lambda x: -x[1])]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/by-status")
def get_claims_by_status(
    providers: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    try:
        q = db.query(Claim)
        if providers:
            provider_list = [p.strip() for p in providers.split(",")]
            q = q.filter(Claim.provider_name.in_(provider_list))
        if status:
            q = q.filter(Claim.status == status)
        claims = q.limit(200).all()
        return [
            {
                "claim_id": c.claim_id,
                "claim_number": c.claim_number,
                "provider_name": c.provider_name,
                "payer_name": c.payer_name,
                "patient_name": c.patient_name,
                "status": c.status,
                "billed_amount": c.billed_amount,
                "submission_date": str(c.submission_date),
                "claim_type": c.claim_type,
            }
            for c in claims
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
