import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI
from app.api.routes import junctions
from app.db.session import engine
from app.db import models

models.Base.metadata.create_all(bind=engine)

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Junction Optima API", description="Railway Junction Digital Twin")

# Enable CORS for the frontend Vite server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(junctions.router, prefix="/junctions", tags=["Junctions"])

@app.get("/")
async def root():
    return {"message": "Welcome to Junction Optima API"}
