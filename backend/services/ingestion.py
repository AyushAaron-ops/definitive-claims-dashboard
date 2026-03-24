import pandas as pd
from sqlalchemy.orm import Session
from models import Claim, Milestone
import io


def ingest_claims(db: Session, file_bytes: bytes) -> int:
    df = pd.read_excel(io.BytesIO(file_bytes), engine="openpyxl")
    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

    required = {"claim_id", "claim_number", "claim_type", "provider_name",
                "payer_name", "patient_name", "status", "billed_amount", "submission_date"}
    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"Missing columns in claims file: {missing}")

    df["submission_date"] = pd.to_datetime(df["submission_date"]).dt.date
    df["billed_amount"] = df["billed_amount"].astype(float)
    df["denial_reason"] = df.get("denial_reason", pd.Series([None] * len(df)))
    df["denial_reason"] = df["denial_reason"].where(df["denial_reason"].notna(), None)

    # Upsert: delete existing and re-insert
    existing_ids = [r[0] for r in db.query(Claim.claim_id).all()]
    incoming_ids = set(df["claim_id"].tolist())

    # Remove claims no longer in upload
    for cid in existing_ids:
        if cid not in incoming_ids:
            db.query(Claim).filter(Claim.claim_id == cid).delete()

    for _, row in df.iterrows():
        existing = db.query(Claim).filter(Claim.claim_id == row["claim_id"]).first()
        data = dict(
            claim_id=row["claim_id"],
            claim_number=row["claim_number"],
            claim_type=row["claim_type"],
            provider_name=row["provider_name"],
            payer_name=row["payer_name"],
            patient_name=row["patient_name"],
            status=row["status"],
            billed_amount=float(row["billed_amount"]),
            submission_date=row["submission_date"],
            denial_reason=row.get("denial_reason"),
        )
        if existing:
            for k, v in data.items():
                setattr(existing, k, v)
        else:
            db.add(Claim(**data))

    db.commit()
    return len(df)


def ingest_milestones(db: Session, file_bytes: bytes) -> int:
    df = pd.read_excel(io.BytesIO(file_bytes), engine="openpyxl")
    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

    required = {"claim_id", "milestone", "milestone_order", "amount", "payment_date", "payment_status"}
    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"Missing columns in milestones file: {missing}")

    df["payment_date"] = pd.to_datetime(df["payment_date"]).dt.date
    df["amount"] = df["amount"].astype(float)

    # Delete all and re-insert for simplicity
    db.query(Milestone).delete()
    db.commit()

    for _, row in df.iterrows():
        db.add(Milestone(
            claim_id=row["claim_id"],
            milestone=row["milestone"],
            milestone_order=int(row["milestone_order"]),
            amount=float(row["amount"]),
            payment_date=row["payment_date"],
            payment_status=row["payment_status"],
        ))

    db.commit()
    return len(df)
