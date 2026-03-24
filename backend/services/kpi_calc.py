from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from models import Claim, Milestone
from datetime import date, timedelta
from dateutil.relativedelta import relativedelta
from schemas import KPIResponse
from typing import List, Optional


def _filter_claims(db: Session, providers: Optional[List[str]] = None):
    q = db.query(Claim)
    if providers:
        q = q.filter(Claim.provider_name.in_(providers))
    return q


def _month_range(months_ago: int):
    today = date.today()
    start = (today.replace(day=1) - relativedelta(months=months_ago))
    end = start + relativedelta(months=1) - timedelta(days=1)
    return start, end


def _kpi_for_period(db: Session, providers: Optional[List[str]], start: date, end: date) -> dict:
    q = _filter_claims(db, providers).filter(
        Claim.submission_date >= start,
        Claim.submission_date <= end,
    )
    claims = q.all()
    total = len(claims)
    approved = sum(1 for c in claims if c.status == "Approved")
    denied = sum(1 for c in claims if c.status == "Denied")
    pending = sum(1 for c in claims if c.status == "Pending")
    billed = sum(c.billed_amount for c in claims)

    claim_ids = [c.claim_id for c in claims]
    reimbursed = 0.0
    if claim_ids:
        payment_rows = (
            db.query(func.sum(Milestone.amount))
            .filter(
                Milestone.claim_id.in_(claim_ids),
                Milestone.milestone == "Payment",
                Milestone.payment_status.in_(["Paid", "Partial"]),
            )
            .scalar()
        )
        reimbursed = float(payment_rows or 0)

    return dict(
        total=total,
        approval_rate=round(approved / total * 100, 1) if total else 0,
        denial_rate=round(denied / total * 100, 1) if total else 0,
        pending=pending,
        billed=round(billed, 2),
        reimbursed=round(reimbursed, 2),
    )


def get_kpis(db: Session, providers: Optional[List[str]] = None) -> KPIResponse:
    today = date.today()
    cur_start = today.replace(day=1)
    cur_end = today

    prev_start, prev_end = _month_range(1)

    cur = _kpi_for_period(db, providers, date(2000, 1, 1), today)
    prev = _kpi_for_period(db, providers, date(2000, 1, 1), prev_end)

    def pct_change(cur_val, prev_val):
        if prev_val == 0:
            return 0.0
        return round((cur_val - prev_val) / prev_val * 100, 1)

    net_pending = 0.0
    q = _filter_claims(db, providers).filter(Claim.status == "Pending")
    pending_claims = q.all()
    if pending_claims:
        net_pending = sum(c.billed_amount for c in pending_claims)

    return KPIResponse(
        total_claims=cur["total"],
        approval_rate=cur["approval_rate"],
        denial_rate=cur["denial_rate"],
        pending_count=cur["pending"],
        total_billed=cur["billed"],
        total_reimbursed=cur["reimbursed"],
        net_pending_amount=round(net_pending, 2),
        approval_rate_change=pct_change(cur["approval_rate"], prev["approval_rate"]),
        denial_rate_change=pct_change(cur["denial_rate"], prev["denial_rate"]),
        total_billed_change=pct_change(cur["billed"], prev["billed"]),
        total_reimbursed_change=pct_change(cur["reimbursed"], prev["reimbursed"]),
    )
