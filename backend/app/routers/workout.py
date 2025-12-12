from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import workouts_collection

router = APIRouter()

class Workout(BaseModel):
    name: str
    description: str
    difficulty: str  # easy, medium, hard
    duration_min: int

@router.post("/create")
def create_workout(workout: Workout):
    workouts_collection.insert_one(workout.dict())
    return {"message": "Workout added successfully"}

@router.get("/all")
def get_all_workouts():
    workouts = list(workouts_collection.find({}, {"_id": 0}))
    return {"workouts": workouts}

@router.delete("/delete/{name}")
def delete_workout(name: str):
    result = workouts_collection.delete_one({"name": name})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    return {"message": "Workout deleted successfully"}

