from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import diet_collection

router = APIRouter()

class DietPlan(BaseModel):
    name: str
    meals: list[str]
    calories: int

@router.post("/create")
def create_diet(diet: DietPlan):
    diet_collection.insert_one(diet.dict())
    return {"message": "Diet plan added successfully"}

@router.get("/all")
def get_all_diets():
    diets = list(diet_collection.find({}, {"_id": 0}))
    return {"diets": diets}

@router.delete("/delete/{name}")
def delete_diet(name: str):
    result = diet_collection.delete_one({"name": name})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Diet plan not found")
    return {"message": "Diet plan deleted successfully"}
