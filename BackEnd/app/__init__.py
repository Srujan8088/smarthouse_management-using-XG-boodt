from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Smart Home Energy API",
    description="Backend API for Smart Home Energy Management System",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import routes
from .routes import energy, appliances, predictions, auth, analytics

# Include routers
app.include_router(energy.router, prefix="/api/energy", tags=["Energy"])
app.include_router(appliances.router, prefix="/api/appliances", tags=["Appliances"])
app.include_router(predictions.router, prefix="/api/predictions", tags=["Predictions"])
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
