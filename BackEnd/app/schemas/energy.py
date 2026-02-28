from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, validator

class EnergyUsageBase(BaseModel):
    appliance_id: int
    timestamp: datetime
    power_consumed: float = Field(..., gt=0, description="Power consumed in Watts")
    energy_consumed: Optional[float] = Field(None, description="Energy consumed in kWh")
    cost: Optional[float] = Field(None, description="Cost in local currency")
    voltage: Optional[float] = None
    current: Optional[float] = None
    power_factor: Optional[float] = Field(None, ge=0, le=1)
    metrics: Optional[Dict[str, Any]] = {}

class EnergyUsageCreate(EnergyUsageBase):
    pass

class EnergyUsageResponse(EnergyUsageBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class EnergyUsageSummary(BaseModel):
    period_start: datetime
    period_end: datetime
    total_energy: float  # in kWh
    total_cost: float
    avg_power: float  # in W
    peak_power: float  # in W
    peak_time: datetime

class EnergyPrediction(BaseModel):
    timestamp: datetime
    predicted_value: float  # in kWh
    confidence_interval: Optional[Dict[str, float]] = None  # {lower: x, upper: y}
    model_version: Optional[str] = None

class ApplianceEnergyStats(BaseModel):
    appliance_id: int
    appliance_name: str
    total_energy: float  # in kWh
    avg_daily_energy: float  # in kWh
    cost: float
    efficiency: Optional[float] = None  # percentage
    
    @validator('efficiency')
    def validate_efficiency(cls, v):
        if v is not None and (v < 0 or v > 100):
            raise ValueError('Efficiency must be between 0 and 100')
        return v
