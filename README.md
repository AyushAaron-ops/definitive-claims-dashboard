# Definitive Claims Dashboard

A production-ready healthcare claims analytics dashboard. Upload Excel files for claims and payment milestones, filter by provider, and get instant revenue-cycle intelligence.

---

## Architecture

```
Browser (React 18 + Vite)
    ↕  /api proxy
FastAPI (Python)
    ↕  SQLAlchemy ORM
PostgreSQL
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Python | 3.10+ |
| Node.js | 18+ |
| PostgreSQL | 14+ |

---

## Setup — macOS / Linux

### 1. Clone & enter the project

```bash
git clone <repo-url>
cd definitive-claims-dashboard
```

### 2. PostgreSQL — create the database

```bash
psql -U postgres -c "CREATE DATABASE claims_db;"
```

### 3. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate

pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and set DATABASE_URL to match your PostgreSQL credentials

# Start the API (tables auto-create on first launch)
uvicorn main:app --reload --port 8000
```

### 4. Frontend

```bash
cd ../frontend
npm install
npm run dev
```

Open **http://localhost:5173**

### 5. Generate & upload test data

```bash
cd ../test_data
pip install pandas openpyxl faker   # if not already installed
python generate_trial_data.py
```

Then in the dashboard UI, click **Upload Claims** → select `test_data/claims_master.xlsx`, then **Upload Milestones** → select `test_data/claim_milestones.xlsx`.

---

## Setup — Windows

### 1. PostgreSQL

Open **pgAdmin** or **psql** and run:
```sql
CREATE DATABASE claims_db;
```

### 2. Backend

```powershell
cd backend
python -m venv venv
venv\Scripts\activate

pip install -r requirements.txt

copy .env.example .env
# Edit .env with your credentials

uvicorn main:app --reload --port 8000
```

### 3. Frontend

```powershell
cd ..\frontend
npm install
npm run dev
```

---

## Environment Variables

File: `backend/.env`

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/claims_db
ALLOWED_ORIGINS=http://localhost:5173
```

For multiple allowed origins, comma-separate them:
```env
ALLOWED_ORIGINS=http://localhost:5173,https://your-domain.com
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/upload/claims` | Upload claims master Excel |
| POST | `/upload/milestones` | Upload milestones Excel |
| GET | `/providers/` | List distinct provider names |
| GET | `/kpis/?providers=X,Y` | All 7 KPI values |
| GET | `/kpis/payer-rates?providers=X` | Reimbursement rate per payer |
| GET | `/milestones/progression?providers=X` | Amount + count per milestone stage |
| GET | `/milestones/cashflow?providers=X` | Monthly reimbursed totals (12 months) |
| GET | `/claims/alerts` | Pending claims 30+ days overdue |
| GET | `/claims/denial-reasons?providers=X` | Denial reason counts |
| GET | `/claims/by-status?providers=X&status=Y` | Claims filtered by status |
| GET | `/health` | Health check |

Interactive API docs: **http://localhost:8000/docs**

---

## Excel File Formats

### claims_master.xlsx

| Column | Format | Example |
|--------|--------|---------|
| claim_id | CLM-YYYYMMDD-XXXX | CLM-20240315-0042 |
| claim_number | CN-XXXXXXXX | CN-12345678 |
| claim_type | Medical / Dental / Vision / Pharmacy / Mental Health | Medical |
| provider_name | Free text | Apollo Hospitals |
| payer_name | Free text | UnitedHealth |
| patient_name | Free text | Jane Doe |
| status | Approved / Denied / Pending / Partial | Approved |
| billed_amount | Number | 3250.00 |
| submission_date | Date | 2024-03-15 |
| denial_reason | Free text (Denied only) | Prior Auth Missing |

### claim_milestones.xlsx

| Column | Format | Example |
|--------|--------|---------|
| claim_id | FK to claims_master | CLM-20240315-0042 |
| milestone | Submission / Adjudication / Payment | Payment |
| milestone_order | 1, 2, 3 | 3 |
| amount | Number | 2800.00 |
| payment_date | Date | 2024-04-01 |
| payment_status | Paid / Pending / Partial | Paid |

---

## Features

- **7 KPI Cards** — Total Claims, Approval Rate, Denial Rate, Pending Count, Total Billed, Total Reimbursed, Net Pending. Clickable cards open drill-down modal with claim-level detail.
- **Milestone Progression Chart** — Dual-axis: amount (left) + claim count (right) across Submission → Adjudication → Payment.
- **Monthly Cash Flow Chart** — Bar (monthly reimbursed) + line (cumulative) for last 12 months.
- **Denial Reason Donut** — Distribution of denial reasons with percentages.
- **Payer Reimbursement Rate** — Horizontal bar chart, color-coded by rate tier.
- **Overdue Alerts Panel** — Pending claims 30+ days old, sorted by days overdue descending.
- **Provider Filter** — Multi-select dropdown; all charts and KPIs respond instantly.
- **PDF Export** — Full dashboard captured via html2canvas + jsPDF, filename `claims-dashboard-YYYY-MM-DD.pdf`.

---

## Troubleshooting

### `psycopg2.OperationalError: could not connect to server`

- Confirm PostgreSQL is running: `pg_isready` (macOS/Linux) or check Services on Windows.
- Verify the `DATABASE_URL` in `backend/.env` matches your PostgreSQL user, password, host, port, and database name.
- Try connecting manually: `psql -U postgres -d claims_db`

### `relation "claims" does not exist`

Tables are created automatically when the backend starts. If this error persists:
```bash
# Inside backend/ with venv activated
python -c "from database import engine, Base; import models; Base.metadata.create_all(engine)"
```

### `CORS error` in browser

Ensure `ALLOWED_ORIGINS` in `backend/.env` includes the exact origin your frontend is running on, including the port (e.g., `http://localhost:5173`).

### `python-multipart` missing

```bash
pip install python-multipart
```

### Port already in use

- Backend: `uvicorn main:app --reload --port 8001` and update `vite.config.js` proxy target accordingly.
- Frontend: `npm run dev -- --port 5174` and add that to `ALLOWED_ORIGINS`.

### Windows `python-dotenv` path issues

Use forward slashes or raw strings in `.env`:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/claims_db
```

### Excel upload fails with 422

Check that your Excel column names exactly match the expected columns (case-insensitive, spaces → underscores are handled automatically). Use the trial data generator as a reference.

---

## Project Structure

```
definitive-claims-dashboard/
├── README.md
├── backend/
│   ├── main.py               ← FastAPI app, CORS, router registration
│   ├── models.py             ← SQLAlchemy ORM models (Claim, Milestone)
│   ├── schemas.py            ← Pydantic response schemas
│   ├── database.py           ← Engine, session, Base
│   ├── routers/
│   │   ├── upload.py         ← POST /upload/claims, /upload/milestones
│   │   ├── claims.py         ← GET /claims/* endpoints
│   │   ├── kpis.py           ← GET /kpis/* endpoints
│   │   ├── milestones.py     ← GET /milestones/* endpoints
│   │   └── providers.py      ← GET /providers/
│   ├── services/
│   │   ├── ingestion.py      ← Excel → DB ingestion logic
│   │   ├── kpi_calc.py       ← KPI aggregation
│   │   └── milestone_agg.py  ← Progression + cashflow aggregation
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/apiClient.js
│       ├── hooks/index.js
│       ├── components/
│       │   ├── KPICards.jsx
│       │   ├── MilestoneChart.jsx
│       │   ├── MonthlyCashFlowChart.jsx
│       │   ├── DenialReasonChart.jsx
│       │   ├── PayerReimbursementChart.jsx
│       │   ├── AlertPanel.jsx
│       │   ├── ProviderSelector.jsx
│       │   ├── UploadButton.jsx
│       │   └── PDFExport.jsx
│       └── pages/Dashboard.jsx
└── test_data/
    ├── generate_trial_data.py
    ├── claims_master.xlsx     ← auto-generated
    └── claim_milestones.xlsx  ← auto-generated
```
