from pydantic import BaseModel
from typing import Optional, List
from datetime import date


class ClaimBase(BaseModel):
    claim_id: str
    claim_number: str
    claim_type: str
    provider_name: str
    payer_name: str
    patient_name: str
    status: str
    billed_amount: float
    submission_date: date
    denial_reason: Optional[str] = None


class ClaimOut(ClaimBase):
    id: int

    class Config:
        from_attributes = True


class MilestoneBase(BaseModel):
    claim_id: str
    milestone: str
    milestone_order: int
    amount: float
    payment_date: date
    payment_status: str


class MilestoneOut(MilestoneBase):
    id: int

    class Config:
        from_attributes = True


class KPIResponse(BaseModel):
    total_claims: int
    approval_rate: float
    denial_rate: float
    pending_count: int
    total_billed: float
    total_reimbursed: float
    net_pending_amount: float
    approval_rate_change: float
    denial_rate_change: float
    total_billed_change: float
    total_reimbursed_change: float


class ProgressionItem(BaseModel):
    milestone: str
    total_amount: float
    claim_count: int


class CashFlowItem(BaseModel):
    month: str
    reimbursed: float


class AlertItem(BaseModel):
    claim_id: str
    provider_name: str
    payer_name: str
    billed_amount: float
    submission_date: date
    days_overdue: int


class DenialReasonItem(BaseModel):
    reason: str
    count: int


class PayerRateItem(BaseModel):
    payer: str
    billed: float
    reimbursed: float
    rate: float
