from sqlalchemy.orm import Session
from sqlalchemy import func
from models import Claim, Milestone
from typing import List, Optional
from schemas import ProgressionItem, CashFlowItem
from datetime import date
from dateutil.relativedelta import relativedelta


def get_progression(db: Session, providers: Optional[List[str]] = None) -> List[ProgressionItem]:
    order = {"Submission": 1, "Adjudication": 2, "Payment": 3}

    q = db.query(
        Milestone.milestone,
        func.sum(Milestone.amount).label("total_amount"),
        func.count(func.distinct(Milestone.claim_id)).label("claim_count"),
    )

    if providers:
        claim_ids = [r[0] for r in db.query(Claim.claim_id).filter(Claim.provider_name.in_(providers)).all()]
        if not claim_ids:
            return []
        q = q.filter(Milestone.claim_id.in_(claim_ids))

    rows = q.group_by(Milestone.milestone).all()

    result = []
    for row in rows:
        result.append(ProgressionItem(
            milestone=row.milestone,
            total_amount=round(float(row.total_amount or 0), 2),
            claim_count=int(row.claim_count or 0),
        ))

    result.sort(key=lambda x: order.get(x.milestone, 99))
    return result


def get_cashflow(db: Session, providers: Optional[List[str]] = None) -> List[CashFlowItem]:
    today = date.today()
    result = []

    claim_ids = None
    if providers:
        claim_ids = [r[0] for r in db.query(Claim.claim_id).filter(Claim.provider_name.in_(providers)).all()]
        if not claim_ids:
            return []

    for i in range(11, -1, -1):
        start = (today.replace(day=1) - relativedelta(months=i))
        end = start + relativedelta(months=1) - relativedelta(days=1)

        q = db.query(func.sum(Milestone.amount)).filter(
            Milestone.milestone == "Payment",
            Milestone.payment_status == "Paid",
            Milestone.payment_date >= start,
            Milestone.payment_date <= end,
        )
        if claim_ids is not None:
            q = q.filter(Milestone.claim_id.in_(claim_ids))

        total = q.scalar() or 0
        result.append(CashFlowItem(
            month=start.strftime("%Y-%m"),
            reimbursed=round(float(total), 2),
        ))

    return result
