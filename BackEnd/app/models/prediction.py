from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from .base import BaseModel

class Prediction(BaseModel):
    __tablename__ = "predictions"
    
    appliance_id = Column(Integer, ForeignKey('appliances.id'))
    prediction_type = Column(String, nullable=False)  # 'hourly', 'daily', 'monthly'
    prediction_for = Column(DateTime, nullable=False)  # The time this prediction is for
    predicted_value = Column(Float, nullable=False)  # The predicted value (kWh)
    confidence_interval = Column(JSON)  # {lower: x, upper: y}
    model_version = Column(String)
    features_used = Column(JSON)  # Features used for this prediction
    
    # Relationships
    appliance = relationship("Appliance", back_populates="predictions")
