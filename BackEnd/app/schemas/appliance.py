from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any
from datetime import datetime

class ApplianceBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    type: str = Field(..., description="Type of appliance (e.g., cooling, lighting, entertainment)")
    power_rating: float = Field(..., gt=0, description="Power rating in Watts")
    efficiency: Optional[float] = Field(None, ge=0, le=100, description="Efficiency percentage (0-100)")
    manufacturer: Optional[str] = None
    model: Optional[str] = None
    room_id: Optional[int] = None
    user_id: Optional[int] = None
    metadata: Optional[Dict[str, Any]] = {}

class ApplianceCreate(ApplianceBase):
    pass

class ApplianceUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    power_rating: Optional[float] = Field(None, gt=0)
    efficiency: Optional[float] = Field(None, ge=0, le=100)
    manufacturer: Optional[str] = None
    model: Optional[str] = None
    room_id: Optional[int] = None
    metadata: Optional[Dict[str, Any]] = None

class ApplianceResponse(ApplianceBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ApplianceStats(BaseModel):
    appliance_id: int
    total_energy: float  # in kWh
    avg_daily_energy: float  # in kWh
    cost: float  # in local currency
    efficiency: Optional[float] = None  # percentage
    last_updated: datetime

class ApplianceTypeInfo(BaseModel):
    type: str
    description: str
    avg_power_consumption: float  # in Watts
    avg_efficiency: float  # percentage
    common_manufacturers: list[str]
    energy_saving_tips: list[str]

class ApplianceEfficiency(BaseModel):
    appliance_id: int
    name: str
    current_efficiency: float
    avg_efficiency: float
    efficiency_trend: str  # 'improving', 'declining', 'stable'
    recommended_actions: list[str]
