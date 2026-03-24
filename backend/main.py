from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from database import engine, Base
import models  # noqa: F401 — ensures models are registered
from routers import upload, claims, kpis, milestones, providers

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Definitive Claims Dashboard API", version="1.0.0")

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(claims.router)
app.include_router(kpis.router)
app.include_router(milestones.router)
app.include_router(providers.router)


@app.get("/health")
def health():
    return {"status": "ok"}
