from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas, database

# Create database tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Junction Optima API")

@app.get("/")
async def root():
    return {"message": "Welcome to Junction Optima API"}

@app.post("/junctions/", response_model=schemas.JunctionResponse, status_code=status.HTTP_201_CREATED)
def create_junction(junction: schemas.JunctionCreate, db: Session = Depends(database.get_db)):
    db_junction = db.query(models.Junction).filter(models.Junction.junction_id == junction.junction_id).first()
    if db_junction:
        raise HTTPException(status_code=400, detail="Junction ID already exists")
    
    # Store the entire object in 'data' and separate out indexed fields
    new_junction = models.Junction(
        junction_id=junction.junction_id,
        name=junction.name,
        data=junction.dict()
    )
    db.add(new_junction)
    db.commit()
    db.refresh(new_junction)
    # Reconstruct the response from 'data' and the timestamps
    response_data = new_junction.data
    response_data["created_at"] = new_junction.created_at
    response_data["updated_at"] = new_junction.updated_at
    return response_data

@app.get("/junctions/", response_model=List[schemas.JunctionResponse])
def read_junctions(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    junctions = db.query(models.Junction).offset(skip).limit(limit).all()
    results = []
    for j in junctions:
        res = j.data
        res["created_at"] = j.created_at
        res["updated_at"] = j.updated_at
        results.append(res)
    return results

@app.get("/junctions/{junction_id}", response_model=schemas.JunctionResponse)
def read_junction(junction_id: str, db: Session = Depends(database.get_db)):
    db_junction = db.query(models.Junction).filter(models.Junction.junction_id == junction_id).first()
    if db_junction is None:
        raise HTTPException(status_code=404, detail="Junction not found")
    res = db_junction.data
    res["created_at"] = db_junction.created_at
    res["updated_at"] = db_junction.updated_at
    return res

@app.put("/junctions/{junction_id}", response_model=schemas.JunctionResponse)
def update_junction(junction_id: str, junction_update: schemas.JunctionUpdate, db: Session = Depends(database.get_db)):
    db_junction = db.query(models.Junction).filter(models.Junction.junction_id == junction_id).first()
    if db_junction is None:
        raise HTTPException(status_code=404, detail="Junction not found")
    
    current_data = db_junction.data
    update_data = junction_update.dict(exclude_unset=True)
    
    for key, value in update_data.items():
        current_data[key] = value
    
    if "name" in update_data:
        db_junction.name = update_data["name"]
    
    db_junction.data = current_data
    db.commit()
    db.refresh(db_junction)
    
    res = db_junction.data
    res["created_at"] = db_junction.created_at
    res["updated_at"] = db_junction.updated_at
    return res

@app.delete("/junctions/{junction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_junction(junction_id: str, db: Session = Depends(database.get_db)):
    db_junction = db.query(models.Junction).filter(models.Junction.junction_id == junction_id).first()
    if db_junction is None:
        raise HTTPException(status_code=404, detail="Junction not found")
    db.delete(db_junction)
    db.commit()
    return None

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
