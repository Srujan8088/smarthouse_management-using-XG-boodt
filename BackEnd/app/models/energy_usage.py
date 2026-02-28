from sqlalchemy import Column, Float, Integer, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from .base import BaseModel

class EnergyUsage(BaseModel):
    __tablename__ = "energy_usage"
    
    appliance_id = Column(Integer, ForeignKey('appliances.id'), nullable=False)
    timestamp = Column(DateTime, nullable=False, index=True)
    power_consumed = Column(Float, nullable=False)  # in Watts
    energy_consumed = Column(Float)  # in kWh
    cost = Column(Float)  # in local currency
    voltage = Column(Float)
    current = Column(Float)
    power_factor = Column(Float)
    
    # For storing additional metrics
    metrics = Column(JSON, default=dict)
    
    # Relationships
    appliance = relationship("Appliance", back_populates="energy_usage")
    
    # Indexes
    __table_args__ = (
        {'sqlite_autoincrement': True},
    )
