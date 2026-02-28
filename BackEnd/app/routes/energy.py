from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta
import pytz

from ..database import get_db
from ..models.energy_usage import EnergyUsage
from ..schemas.energy import EnergyUsageCreate, EnergyUsageResponse

router = APIRouter()

@router.post("/", response_model=EnergyUsageResponse)
def create_energy_usage(usage: EnergyUsageCreate, db: Session = Depends(get_db)):
    """Create a new energy usage record"""
    db_usage = EnergyUsage(**usage.dict())
    db.add(db_usage)
    db.commit()
    db.refresh(db_usage)
    return db_usage

@router.get("/appliance/{appliance_id}", response_model=List[EnergyUsageResponse])
def get_energy_usage_by_appliance(
    appliance_id: int, 
    start: Optional[datetime] = None, 
    end: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
    """Get energy usage for a specific appliance"""
    query = db.query(EnergyUsage).filter(EnergyUsage.appliance_id == appliance_id)
    
    if start:
        query = query.filter(EnergyUsage.timestamp >= start)
    if end:
        query = query.filter(EnergyUsage.timestamp <= end)
        
    return query.order_by(EnergyUsage.timestamp).all()

@router.get("/summary/")
def get_energy_summary(
    start: datetime = datetime.utcnow() - timedelta(days=7),
    end: datetime = datetime.utcnow(),
    group_by: str = "day",  # 'hour', 'day', 'month'
    db: Session = Depends(get_db)
):
    """Get summarized energy usage data"""
    # This is a simplified example - in a real app, you'd use window functions or similar
    results = db.query(EnergyUsage).filter(
        EnergyUsage.timestamp >= start,
        EnergyUsage.timestamp <= end
    ).all()
    
    # Process results based on grouping
    # This is a placeholder - implement actual aggregation logic
    return {"start": start, "end": end, "group_by": group_by, "count": len(results)}

@router.get("/predictions/{appliance_id}")
def get_energy_predictions(
    appliance_id: int,
    prediction_type: str = "daily",  # 'hourly', 'daily', 'weekly', 'monthly'
    db: Session = Depends(get_db)
):
    """Get energy usage predictions for an appliance"""
    # In a real app, this would call your ML model
    return {"appliance_id": appliance_id, "prediction_type": prediction_type, "predictions": []}
