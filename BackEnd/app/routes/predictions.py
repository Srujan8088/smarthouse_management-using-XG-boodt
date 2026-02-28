from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import numpy as np
import pandas as pd
from pathlib import Path
import json
import random

from ..database import get_db
from .. import models, schemas
from ..services.prediction_service import prediction_service

# Ensure prediction directory exists
PREDICTION_DIR = Path("../artifacts/predictions")
PREDICTION_DIR.mkdir(parents=True, exist_ok=True)

# Sample appliance data for demo
SAMPLE_APPLIANCES = [
    {"id": 1, "name": "Refrigerator", "power_rating": 150, "type": "appliance"},
    {"id": 2, "name": "Air Conditioner", "power_rating": 1500, "type": "cooling"},
    {"id": 3, "name": "Washing Machine", "power_rating": 500, "type": "laundry"},
    {"id": 4, "name": "Dishwasher", "power_rating": 1200, "type": "kitchen"},
    {"id": 5, "name": "TV", "power_rating": 100, "type": "entertainment"},
]

router = APIRouter()

@router.get("/appliance/{appliance_id}", response_model=Dict[str, Any])
async def get_appliance_predictions(
    appliance_id: int,
    algorithm: str = "moving_average",
    days_ahead: int = 7,
    db: Session = Depends(get_db)
):
    """
    Get energy consumption predictions for a specific appliance
    
    Args:
        appliance_id: ID of the appliance
        algorithm: Algorithm to use for prediction (moving_average, exponential_smoothing, linear_regression)
        days_ahead: Number of days to predict ahead (max 30)
    """
    # Validate days_ahead
    days_ahead = max(1, min(days_ahead, 30))  # Limit to 30 days
    
    # Check if appliance exists
    appliance = db.query(models.Appliance).filter(models.Appliance.id == appliance_id).first()
    if not appliance:
        raise HTTPException(status_code=404, detail="Appliance not found")
    
    # Get historical data (last 90 days)
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=90)
    
    # In a real application, fetch actual historical data from the database
    # For now, generate mock historical data
    historical_data = []
    current_date = start_date
    while current_date <= end_date:
        # Simulate daily consumption with some randomness
        base_consumption = appliance.power_rating * 24 * (0.7 + 0.6 * np.sin(current_date.day / 3)) / 1000
        noise = np.random.normal(0, 0.1 * base_consumption)
        consumption = max(0.1, base_consumption + noise)
        
        historical_data.append({
            "timestamp": current_date.isoformat(),
            "consumption": consumption,
            "appliance_id": appliance_id
        })
        current_date += timedelta(days=1)
    
    # Generate predictions using the selected algorithm
    result = prediction_service.generate_predictions(
        appliance_id=appliance_id,
        algorithm=algorithm,
        historical_data=historical_data,
        prediction_days=days_ahead,
        # Additional algorithm-specific parameters can be passed here
        window_size=7,  # For moving average
        alpha=0.3      # For exponential smoothing
    )
    
    # Add appliance info to the response
    result.update({
        "appliance_name": appliance.name,
        "appliance_type": appliance.appliance_type,
        "power_rating": appliance.power_rating,
        "historical_data_points": len(historical_data)
    })
    
    return result

@router.get("/list-predictions/{appliance_id}")
async def list_prediction_files(
    appliance_id: int,
    limit: int = 10
) -> Dict[str, Any]:
    """
    List available prediction files for an appliance
    """
    prediction_files = []
    for file in PREDICTION_DIR.glob(f"appliance_{appliance_id}_*_predictions_*.csv"):
        stat = file.stat()
        prediction_files.append({
            "filename": file.name,
            "size_mb": round(stat.st_size / (1024 * 1024), 2),
            "created_at": datetime.fromtimestamp(stat.st_ctime).isoformat(),
            "modified_at": datetime.fromtimestamp(stat.st_mtime).isoformat()
        })
    
    # Sort by creation date, newest first
    prediction_files.sort(key=lambda x: x["created_at"], reverse=True)
    
    return {
        "appliance_id": appliance_id,
        "prediction_count": len(prediction_files),
        "predictions": prediction_files[:limit]
    }

@router.get("/download-prediction/{filename}")
async def download_prediction_file(filename: str):
    """
    Download a specific prediction CSV file
    """
    file_path = PREDICTION_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return {
        "filename": filename,
        "download_url": f"/api/predictions/download/{filename}",
        "size_mb": round(file_path.stat().st_size / (1024 * 1024), 2)
    }

@router.post("/generate-predictions/{appliance_id}")
async def generate_predictions(
    appliance_id: int,
    background_tasks: BackgroundTasks,
    algorithm: str = "moving_average",
    days_ahead: int = 7,
    db: Session = Depends(get_db)
):
    """
    Generate predictions for an appliance and save to CSV
    """
    # Check if appliance exists
    appliance = db.query(models.Appliance).filter(models.Appliance.id == appliance_id).first()
    if not appliance:
        raise HTTPException(status_code=404, detail="Appliance not found")
    
    # In a real application, fetch actual historical data from the database
    # For now, generate mock historical data
    historical_data = []
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=90)
    current_date = start_date
    
    while current_date <= end_date:
        # Simulate daily consumption with some randomness
        base_consumption = appliance.power_rating * 24 * (0.7 + 0.6 * np.sin(current_date.day / 3)) / 1000
        noise = np.random.normal(0, 0.1 * base_consumption)
        consumption = max(0.1, base_consumption + noise)
        
        historical_data.append({
            "timestamp": current_date.isoformat(),
            "consumption": consumption,
            "appliance_id": appliance_id
        })
        current_date += timedelta(days=1)
    
    # Generate predictions (this will save to CSV)
    result = prediction_service.generate_predictions(
        appliance_id=appliance_id,
        algorithm=algorithm,
        historical_data=historical_data,
        prediction_days=days_ahead,
        window_size=7,  # For moving average
        alpha=0.3      # For exponential smoothing
    )
    
    return {
        "status": "success",
        "message": "Predictions generated successfully",
        "prediction_file": result["csv_path"],
        "appliance_id": appliance_id,
        "algorithm": algorithm,
        "prediction_days": days_ahead
    }

@router.post("/generate-sample-csv/{appliance_id}")
async def generate_sample_csv(
    appliance_id: int,
    days: int = 30,
    algorithm: str = "moving_average"
):
    """
    Generate a sample prediction CSV file for testing
    """
    # Find the appliance in sample data
    appliance = next((a for a in SAMPLE_APPLIANCES if a["id"] == appliance_id), None)
    if not appliance:
        raise HTTPException(status_code=404, detail=f"Appliance with ID {appliance_id} not found in sample data")
    
    # Generate timestamps for the next 'days' days
    now = datetime.utcnow()
    dates = [now + timedelta(days=i) for i in range(1, days + 1)]
    
    # Generate sample predictions based on appliance type
    predictions = []
    base_consumption = appliance["power_rating"] / 1000  # Convert W to kW
    
    for i, date in enumerate(dates):
        # Add some variation based on day of week and random noise
        day_factor = 0.8 if date.weekday() < 5 else 1.2  # Weekends use more power
        noise = random.uniform(0.9, 1.1)  # Random variation
        
        if appliance["type"] == "cooling":
            # More usage in summer months
            month_factor = 0.5 + 0.5 * np.sin((date.month - 7) * np.pi / 6)
            consumption = base_consumption * day_factor * noise * month_factor
        elif appliance["type"] == "kitchen":
            # More usage during dinner time
            hour_factor = 1.5 if 17 <= date.hour <= 20 else 0.8
            consumption = base_consumption * day_factor * noise * hour_factor
        else:
            consumption = base_consumption * day_factor * noise
        
        predictions.append({
            "timestamp": date.isoformat(),
            "predicted_consumption_kw": round(consumption, 4),
            "confidence_lower": round(consumption * 0.9, 4),
            "confidence_upper": round(consumption * 1.1, 4),
            "algorithm": algorithm,
            "appliance_id": appliance_id,
            "appliance_name": appliance["name"],
            "appliance_type": appliance["type"]
        })
    
    # Create DataFrame and save to CSV
    df = pd.DataFrame(predictions)
    
    # Create filename with timestamp
    timestamp = now.strftime("%Y%m%d_%H%M%S")
    filename = f"appliance_{appliance_id}_{algorithm}_predictions_{timestamp}.csv"
    filepath = PREDICTION_DIR / filename
    
    # Save to CSV
    df.to_csv(filepath, index=False)
    
    # Save metadata
    metadata = {
        str(appliance_id): {
            algorithm: {
                "generated_at": now.isoformat(),
                "prediction_days": days,
                "csv_path": str(filepath),
                "appliance_name": appliance["name"],
                "appliance_type": appliance["type"]
            }
        }
    }
    
    # Update metadata file
    metadata_file = PREDICTION_DIR / "prediction_metadata.json"
    if metadata_file.exists():
        with open(metadata_file, 'r') as f:
            existing_metadata = json.load(f)
        existing_metadata.update(metadata)
        metadata = existing_metadata
    
    with open(metadata_file, 'w') as f:
        json.dump(metadata, f, indent=2)
    
    return {
        "status": "success",
        "message": f"Sample prediction CSV generated for {appliance['name']}",
        "filename": filename,
        "filepath": str(filepath),
        "prediction_count": len(predictions),
        "date_range": {
            "start": dates[0].isoformat(),
            "end": dates[-1].isoformat()
        }
    }

@router.get("/model-status/{appliance_id}")
async def get_model_status(
    appliance_id: int,
    db: Session = Depends(get_db)
):
    """
    Get training status of a prediction model
    """
    # In a real application, this would check the status of a background task
    return {
        "appliance_id": appliance_id,
        "status": "trained",
        "last_trained": (datetime.utcnow() - timedelta(days=1)).isoformat(),
        "model_version": "1.0.0",
        "metrics": {
            "mse": 0.05,
            "mae": 0.12,
            "r2": 0.92
        }
    }
