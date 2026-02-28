from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database import get_db
from ..models.appliance import Appliance
from ..schemas.appliance import ApplianceCreate, ApplianceResponse, ApplianceUpdate

router = APIRouter()

@router.post("/", response_model=ApplianceResponse, status_code=status.HTTP_201_CREATED)
def create_appliance(appliance: ApplianceCreate, db: Session = Depends(get_db)):
    """Create a new appliance"""
    db_appliance = Appliance(**appliance.dict())
    db.add(db_appliance)
    db.commit()
    db.refresh(db_appliance)
    return db_appliance

@router.get("/{appliance_id}", response_model=ApplianceResponse)
def read_appliance(appliance_id: int, db: Session = Depends(get_db)):
    """Get a specific appliance by ID"""
    db_appliance = db.query(Appliance).filter(Appliance.id == appliance_id).first()
    if db_appliance is None:
        raise HTTPException(status_code=404, detail="Appliance not found")
    return db_appliance

@router.get("/", response_model=List[ApplianceResponse])
def list_appliances(
    skip: int = 0, 
    limit: int = 100, 
    type: Optional[str] = None,
    room_id: Optional[int] = None,
    user_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """List all appliances with optional filtering"""
    query = db.query(Appliance)
    
    if type:
        query = query.filter(Appliance.type == type)
    if room_id is not None:
        query = query.filter(Appliance.room_id == room_id)
    if user_id is not None:
        query = query.filter(Appliance.user_id == user_id)
        
    return query.offset(skip).limit(limit).all()

@router.put("/{appliance_id}", response_model=ApplianceResponse)
def update_appliance(
    appliance_id: int, 
    appliance: ApplianceUpdate, 
    db: Session = Depends(get_db)
):
    """Update an existing appliance"""
    db_appliance = db.query(Appliance).filter(Appliance.id == appliance_id).first()
    if not db_appliance:
        raise HTTPException(status_code=404, detail="Appliance not found")
        
    update_data = appliance.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_appliance, key, value)
        
    db.add(db_appliance)
    db.commit()
    db.refresh(db_appliance)
    return db_appliance

@router.delete("/{appliance_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_appliance(appliance_id: int, db: Session = Depends(get_db)):
    """Delete an appliance"""
    db_appliance = db.query(Appliance).filter(Appliance.id == appliance_id).first()
    if not db_appliance:
        raise HTTPException(status_code=404, detail="Appliance not found")
        
    db.delete(db_appliance)
    db.commit()
    return None

@router.get("/{appliance_id}/stats")
def get_appliance_stats(
    appliance_id: int,
    start: Optional[str] = None,
    end: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get statistics for an appliance"""
    # This is a simplified example - implement actual statistics calculation
    return {
        "appliance_id": appliance_id,
        "total_energy": 0,
        "avg_daily_energy": 0,
        "cost": 0,
        "efficiency": 0
    }
