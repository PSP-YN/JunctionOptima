from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

import models
import schemas
from database import engine, get_db

from fastapi.middleware.cors import CORSMiddleware

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Junction Optima API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the actual origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root endpoint
@app.get("/")
def read_root():
    return {"message": "Welcome to Junction Optima API"}

# Junctions
@app.post("/junctions/", response_model=schemas.JunctionResponse)
def create_junction(junction: schemas.JunctionCreate, db: Session = Depends(get_db)):
    junction_data = junction.model_dump()
    # Map metadata to metadata_info for the database model
    if "metadata" in junction_data:
        junction_data["metadata_info"] = junction_data.pop("metadata")
    
    db_junction = models.Junction(**junction_data)
    db.add(db_junction)
    db.commit()
    db.refresh(db_junction)
    return db_junction

@app.get("/junctions/", response_model=List[schemas.JunctionResponse])
def read_junctions(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    junctions = db.query(models.Junction).offset(skip).limit(limit).all()
    return junctions

@app.get("/junctions/{junction_id}", response_model=schemas.JunctionResponse)
def read_junction(junction_id: str, db: Session = Depends(get_db)):
    db_junction = db.query(models.Junction).filter(models.Junction.junction_id == junction_id).first()
    if db_junction is None:
        raise HTTPException(status_code=404, detail="Junction not found")
    return db_junction

# Train Timetables
@app.post("/timetables/", response_model=schemas.TrainTimetableResponse)
def create_timetable(timetable: schemas.TrainTimetableCreate, db: Session = Depends(get_db)):
    db_timetable = models.TrainTimetable(**timetable.model_dump())
    db.add(db_timetable)
    db.commit()
    db.refresh(db_timetable)
    return db_timetable

@app.get("/timetables/", response_model=List[schemas.TrainTimetableResponse])
def read_timetables(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    timetables = db.query(models.TrainTimetable).offset(skip).limit(limit).all()
    return timetables

@app.get("/timetables/{train_no}", response_model=schemas.TrainTimetableResponse)
def read_timetable(train_no: str, db: Session = Depends(get_db)):
    db_timetable = db.query(models.TrainTimetable).filter(models.TrainTimetable.train_no == train_no).first()
    if db_timetable is None:
        raise HTTPException(status_code=404, detail="Timetable not found")
    return db_timetable

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
