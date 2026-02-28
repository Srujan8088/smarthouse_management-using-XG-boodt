from sqlalchemy import Column, String, Float, Integer, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from .base import BaseModel

class Appliance(BaseModel):
    __tablename__ = "appliances"
    
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)  # cooling, lighting, entertainment, etc.
    power_rating = Column(Float, nullable=False)  # in Watts
    efficiency = Column(Float)  # percentage
    manufacturer = Column(String)
    model = Column(String)
    room_id = Column(Integer, ForeignKey('rooms.id'))
    user_id = Column(Integer, ForeignKey('users.id'))
    
    # Relationships
    energy_usage = relationship("EnergyUsage", back_populates="appliance")
    predictions = relationship("Prediction", back_populates="appliance")
    
    # Appliance metadata as JSON
    appliance_metadata = Column(JSON, default=dict)  # For additional flexible fields
