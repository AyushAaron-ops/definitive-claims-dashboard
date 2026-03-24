from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from services.ingestion import ingest_claims, ingest_milestones

router = APIRouter(prefix="/upload", tags=["upload"])


@router.post("/claims")
async def upload_claims(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith((".xlsx", ".xls")):
        raise HTTPException(status_code=400, detail="File must be an Excel file (.xlsx or .xls)")
    try:
        contents = await file.read()
        count = ingest_claims(db, contents)
        return {"message": f"Successfully ingested {count} claims", "count": count}
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


@router.post("/milestones")
async def upload_milestones(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith((".xlsx", ".xls")):
        raise HTTPException(status_code=400, detail="File must be an Excel file (.xlsx or .xls)")
    try:
        contents = await file.read()
        count = ingest_milestones(db, contents)
        return {"message": f"Successfully ingested {count} milestone rows", "count": count}
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")
