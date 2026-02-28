from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Optional
import pandas as pd
import os
from pymongo import MongoClient

from .artifacts_service import artifacts_service

# MongoDB connection
from pymongo.mongo_client import MongoClient
import os

# MongoDB connection
try:
    MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=2000)  # 2 second timeout
    client.server_info()  # Test the connection
    db = client["smarthouse_db"]  # Database name
    print("Successfully connected to MongoDB")
except Exception as e:
    print(f"Warning: Could not connect to MongoDB: {e}")
    db = None  # Will use in-memory storage

# In-memory storage for when MongoDB is not available
in_memory_db = {
    "appliances": [
        {"name": "Air Conditioner", "base_kWh": 10, "efficiency": 86, "baseShare": 20},
        {"name": "Refrigerator", "base_kWh": 5, "efficiency": 91, "baseShare": 15},
        {"name": "Washing Machine", "base_kWh": 2, "efficiency": 89, "baseShare": 8},
        {"name": "Television", "base_kWh": 2, "efficiency": 87, "baseShare": 10},
        {"name": "Microwave", "base_kWh": 1.5, "efficiency": 85, "baseShare": 5},
        {"name": "Water Heater", "base_kWh": 8, "efficiency": 90, "baseShare": 15},
        {"name": "Dishwasher", "base_kWh": 1.8, "efficiency": 88, "baseShare": 5},
        {"name": "Electric Oven", "base_kWh": 2.5, "efficiency": 82, "baseShare": 5},
        {"name": "Desktop Computer", "base_kWh": 0.5, "efficiency": 92, "baseShare": 4},
        {"name": "Lighting", "base_kWh": 3, "efficiency": 90, "baseShare": 5},
        {"name": "WiFi Router", "base_kWh": 0.1, "efficiency": 95, "baseShare": 2},
        {"name": "Ceiling Fan", "base_kWh": 0.8, "efficiency": 88, "baseShare": 3},
        {"name": "Water Pump", "base_kWh": 1.2, "efficiency": 85, "baseShare": 2},
        {"name": "Vacuum Cleaner", "base_kWh": 1.5, "efficiency": 80, "baseShare": 1},
        {"name": "Clothes Iron", "base_kWh": 2, "efficiency": 85, "baseShare": 1}
    ]
}

app = FastAPI(title="SmartHouse Digital Twin API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Update this to your Vercel frontend URL for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ForecastRequest(BaseModel):
    days: Optional[int] = 30
    model: Optional[str] = None

class WhatIfRequest(BaseModel):
    adjustments: Dict[str, float]

@app.get("/")
async def root():
    return {"message": "Server is alive!"}

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

@app.post("/api/ingest")
def ingest_data(file: UploadFile = File(...)):
    df = pd.read_csv(file.file)
    return {"rows": len(df), "columns": list(df.columns)}

@app.get("/api/usage")
def usage(days: int = Query(30, ge=1, le=365)):
    try:
        print(f"[DEBUG] Received request for {days} days of usage data")
        data = artifacts_service.build_usage(days=days)
        print(f"[DEBUG] Returning {len(data)} days of data")
        if len(data) > 0:
            print(f"[DEBUG] Date range: {data[0].get('date')} to {data[-1].get('date')}")
        return data
    except Exception as exc:  # pragma: no cover
        print(f"[ERROR] Error in usage endpoint: {str(exc)}")
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/api/forecast")
def get_forecast(
    days: int = Query(30, ge=1, le=365),
    model: Optional[str] = Query(None, description="Model key (e.g., XGBoost, LightGBM)"),
):
    try:
        return artifacts_service.build_forecast(days=days, model_key=model)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/forecast")
def post_forecast(data: ForecastRequest):
    days = data.days if data.days is not None else 30
    model = data.model
    return get_forecast(days=days, model=model)

@app.get("/api/appliances")
def get_appliances():
    try:
        return artifacts_service.get_appliances()
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/api/anomalies")
def get_anomalies(days: int = Query(60, ge=1, le=365)):
    try:
        return artifacts_service.detect_anomalies(days=days)
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/api/recommendations")
def get_recommendations():
    try:
        return artifacts_service.get_recommendations()
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/whatif")
def what_if(request: WhatIfRequest):
    try:
        adjustments_list = [
            {"appliance": name, "adjustment_percent": percent}
            for name, percent in request.adjustments.items()
        ]
        return artifacts_service.run_what_if(adjustments_list)
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail=str(exc))
