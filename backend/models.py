from sqlalchemy import Column, String, Float, Date, Integer, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base


class Claim(Base):
    __tablename__ = "claims"

    id = Column(Integer, primary_key=True, index=True)
    claim_id = Column(String, unique=True, index=True, nullable=False)
    claim_number = Column(String, nullable=False)
    claim_type = Column(String, nullable=False)
    provider_name = Column(String, nullable=False, index=True)
    payer_name = Column(String, nullable=False, index=True)
    patient_name = Column(String, nullable=False)
    status = Column(String, nullable=False, index=True)
    billed_amount = Column(Float, nullable=False)
    submission_date = Column(Date, nullable=False)
    denial_reason = Column(Text, nullable=True)

    milestones = relationship("Milestone", back_populates="claim", cascade="all, delete-orphan")


class Milestone(Base):
    __tablename__ = "milestones"

    id = Column(Integer, primary_key=True, index=True)
    claim_id = Column(String, ForeignKey("claims.claim_id", ondelete="CASCADE"), nullable=False, index=True)
    milestone = Column(String, nullable=False)
    milestone_order = Column(Integer, nullable=False)
    amount = Column(Float, nullable=False)
    payment_date = Column(Date, nullable=False)
    payment_status = Column(String, nullable=False)

    claim = relationship("Claim", back_populates="milestones")
