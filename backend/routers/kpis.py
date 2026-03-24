from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from services.kpi_calc import get_kpis
from schemas import KPIResponse
from typing import Optional

router = APIRouter(prefix="/kpis", tags=["kpis"])


@router.get("/", response_model=KPIResponse)
def kpis(providers: Optional[str] = Query(None), db: Session = Depends(get_db)):
    try:
        provider_list = [p.strip() for p in providers.split(",")] if providers else None
        return get_kpis(db, provider_list)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/payer-rates")
def payer_rates(providers: Optional[str] = Query(None), db: Session = Depends(get_db)):
    try:
        from models import Claim, Milestone
        from sqlalchemy import func

        provider_list = [p.strip() for p in providers.split(",")] if providers else None
        q = db.query(Claim)
        if provider_list:
            q = q.filter(Claim.provider_name.in_(provider_list))
        claims = q.all()

        payer_billed = {}
        payer_reimb = {}
        for c in claims:
            payer_billed[c.payer_name] = payer_billed.get(c.payer_name, 0) + c.billed_amount

        claim_ids = [c.claim_id for c in claims]
        if claim_ids:
            milestones = (
                db.query(Milestone.claim_id, Milestone.amount)
                .filter(
                    Milestone.claim_id.in_(claim_ids),
                    Milestone.milestone == "Payment",
                    Milestone.payment_status.in_(["Paid", "Partial"]),
                )
                .all()
            )
            claim_to_payer = {c.claim_id: c.payer_name for c in claims}
            for m in milestones:
                payer = claim_to_payer.get(m.claim_id)
                if payer:
                    payer_reimb[payer] = payer_reimb.get(payer, 0) + m.amount

        result = []
        for payer, billed in payer_billed.items():
            reimb = payer_reimb.get(payer, 0)
            rate = round(reimb / billed * 100, 1) if billed else 0
            result.append({"payer": payer, "billed": round(billed, 2), "reimbursed": round(reimb, 2), "rate": rate})
        result.sort(key=lambda x: -x["rate"])
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
