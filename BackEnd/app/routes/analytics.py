from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta
import json

from ..database import get_db
from .. import models, schemas
from ..utils import generate_energy_insights

router = APIRouter()

@router.get("/usage/summary")
async def get_energy_usage_summary(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    group_by: str = "day",
    db: Session = Depends(get_db)
):
    """
    Get summary of energy usage with optional date filtering and grouping
    """
    # Set default date range if not provided
    if not end_date:
        end_date = datetime.utcnow()
    if not start_date:
        start_date = end_date - timedelta(days=30)  # Default to last 30 days

    # Query energy usage data
    query = db.query(models.EnergyUsage).filter(
        models.EnergyUsage.timestamp >= start_date,
        models.EnergyUsage.timestamp <= end_date
    )

    # Execute query and convert to dict for processing
    usage_data = [
        {
            "appliance_id": entry.appliance_id,
            "timestamp": entry.timestamp,
            "energy_consumed": entry.energy_consumed or 0,
            "power_consumed": entry.power_consumed or 0,
            "cost": entry.cost or 0
        }
        for entry in query.all()
    ]

    # Generate insights
    insights = generate_energy_insights(usage_data)
    
    return {
        "period": {"start": start_date, "end": end_date},
        "total_energy_kwh": insights["total_energy_kwh"],
        "average_daily_energy_kwh": insights["average_daily_energy_kwh"],
        "peak_energy_kwh": insights["peak_energy_kwh"],
        "estimated_annual_cost": insights["estimated_annual_cost"],
        "savings_opportunity": insights["savings_opportunity"]
    }

@router.get("/efficiency")
async def get_efficiency_metrics(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
    """
    Get energy efficiency metrics
    """
    # This is a simplified example - implement actual efficiency calculations
    return {
        "overall_efficiency": 75.5,
        "by_appliance": [
            {"appliance_id": 1, "name": "AC", "efficiency": 82.3},
            {"appliance_id": 2, "name": "Refrigerator", "efficiency": 78.9},
            {"appliance_id": 3, "name": "Washing Machine", "efficiency": 65.2}
        ],
        "trend": "improving",
        "last_updated": datetime.utcnow()
    }

@router.get("/predictions/energy-forecast")
async def get_energy_forecast(
    days_ahead: int = 7,
    db: Session = Depends(get_db)
):
    """
    Get energy usage forecast
    """
    # In a real application, this would use a trained ML model
    forecast = []
    today = datetime.utcnow().date()
    
    for i in range(days_ahead):
        date = today + timedelta(days=i+1)
        forecast.append({
            "date": date,
            "predicted_energy_kwh": 15.5 + (i * 0.5),  # Example data
            "confidence_interval": {
                "lower": 12.0 + (i * 0.4),
                "upper": 18.0 + (i * 0.6)
            }
        })
    
    return {
        "forecast": forecast,
        "model_version": "1.0.0",
        "generated_at": datetime.utcnow()
    }
