"""
Trial data generator for Definitive Claims Dashboard.
Run: python generate_trial_data.py
Requirements: pip install pandas openpyxl faker
"""
import pandas as pd
import numpy as np
from faker import Faker
from datetime import date, timedelta
import random
import os

fake = Faker()
random.seed(42)
np.random.seed(42)

PROVIDERS = [
    "Apollo Hospitals",
    "Fortis Healthcare",
    "Max Health",
    "Manipal Hospitals",
    "Narayana Health",
    "Aster DM Healthcare",
    "Columbia Asia",
    "Medanta Hospital",
]

PAYERS = ["UnitedHealth", "Blue Cross", "Aetna", "Cigna", "Humana"]

CLAIM_TYPES = ["Medical", "Dental", "Vision", "Pharmacy", "Mental Health"]

STATUSES = ["Approved", "Denied", "Pending", "Partial"]
STATUS_WEIGHTS = [0.50, 0.20, 0.25, 0.05]

DENIAL_REASONS = [
    "Prior Auth Missing",
    "Duplicate Claim",
    "Out of Network",
    "Coding Error",
    "Benefit Exhausted",
]

START_DATE = date(2023, 9, 1)
END_DATE = date(2025, 3, 1)
NUM_CLAIMS = 200
date_range = (END_DATE - START_DATE).days


def random_date(start: date, days_range: int) -> date:
    return start + timedelta(days=random.randint(0, days_range))


def generate_claims():
    rows = []
    for i in range(NUM_CLAIMS):
        sub_date = random_date(START_DATE, date_range)
        status = random.choices(STATUSES, STATUS_WEIGHTS)[0]
        billed = round(np.random.normal(3500, 1200), 2)
        billed = max(200.0, min(25000.0, billed))

        denial_reason = None
        if status == "Denied":
            denial_reason = random.choice(DENIAL_REASONS)

        rows.append({
            "claim_id": f"CLM-{sub_date.strftime('%Y%m%d')}-{i+1:04d}",
            "claim_number": f"CN-{random.randint(10000000, 99999999):08d}",
            "claim_type": random.choice(CLAIM_TYPES),
            "provider_name": random.choice(PROVIDERS),
            "payer_name": random.choice(PAYERS),
            "patient_name": fake.name(),
            "status": status,
            "billed_amount": billed,
            "submission_date": sub_date,
            "denial_reason": denial_reason,
        })
    return pd.DataFrame(rows)


def generate_milestones(claims_df: pd.DataFrame) -> pd.DataFrame:
    rows = []
    for _, claim in claims_df.iterrows():
        sub_date = claim["submission_date"]
        status = claim["status"]
        billed = claim["billed_amount"]

        if isinstance(sub_date, str):
            sub_date = date.fromisoformat(sub_date)

        # Submission
        rows.append({
            "claim_id": claim["claim_id"],
            "milestone": "Submission",
            "milestone_order": 1,
            "amount": billed,
            "payment_date": sub_date,
            "payment_status": "Paid" if status in ("Approved", "Partial") else "Pending",
        })

        # Adjudication
        adj_lag = random.randint(7, 14)
        adj_date = sub_date + timedelta(days=adj_lag)
        adj_amount = round(billed * random.uniform(0.85, 0.95), 2)
        rows.append({
            "claim_id": claim["claim_id"],
            "milestone": "Adjudication",
            "milestone_order": 2,
            "amount": adj_amount if status != "Denied" else 0,
            "payment_date": adj_date,
            "payment_status": "Paid" if status in ("Approved", "Partial") else ("Pending" if status == "Pending" else "Pending"),
        })

        # Payment
        pay_lag = random.randint(21, 45)
        pay_date = sub_date + timedelta(days=pay_lag)
        pay_amount = round(billed * random.uniform(0.70, 0.90), 2) if status in ("Approved", "Partial") else 0
        rows.append({
            "claim_id": claim["claim_id"],
            "milestone": "Payment",
            "milestone_order": 3,
            "amount": pay_amount,
            "payment_date": pay_date,
            "payment_status": "Paid" if status == "Approved" else ("Partial" if status == "Partial" else "Pending"),
        })

    return pd.DataFrame(rows)


if __name__ == "__main__":
    out_dir = os.path.dirname(os.path.abspath(__file__))
    claims_path = os.path.join(out_dir, "claims_master.xlsx")
    milestones_path = os.path.join(out_dir, "claim_milestones.xlsx")

    print("Generating trial data...")
    claims_df = generate_claims()
    milestones_df = generate_milestones(claims_df)

    claims_df.to_excel(claims_path, index=False)
    milestones_df.to_excel(milestones_path, index=False)

    print(f"\n✓ claims_master.xlsx       — {len(claims_df)} claims across {claims_df['provider_name'].nunique()} providers, {claims_df['payer_name'].nunique()} payers")
    print(f"✓ claim_milestones.xlsx    — {len(milestones_df)} milestone rows")
    print(f"✓ Date range: {START_DATE} to {END_DATE}")
    print("✓ Trial data ready. Run the app and upload both files.")
