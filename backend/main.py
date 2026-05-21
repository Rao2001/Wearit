from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from routes.garment import router as garment_router
from routes.tryon import router as tryon_router

load_dotenv()

app = FastAPI(
    title="WearIt API",
    description="AI-powered virtual clothing try-on backend",
    version="1.0.0",
)

# ── CORS ──────────────────────────────────────────────────────
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────
app.include_router(garment_router, prefix="", tags=["Garment"])
app.include_router(tryon_router, prefix="", tags=["Try-On"])


@app.get("/health")
async def health():
    return {"status": "ok", "service": "WearIt API"}


@app.get("/")
async def root():
    return {"message": "WearIt API — visit /docs for Swagger UI"}
