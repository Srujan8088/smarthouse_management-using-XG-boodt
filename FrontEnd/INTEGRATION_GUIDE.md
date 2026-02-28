# SmartHouse AI - Backend Integration Guide

This guide will help you integrate your Python Streamlit backend with the React frontend.

## 🔄 Integration Overview

Your React frontend is now fully prepared to work with your Python backend. Here's how to connect them:

## 📋 Backend API Requirements

### 1. Create FastAPI/Flask Wrapper (Recommended)

Since your current backend is Streamlit-based, you'll need to create API endpoints. Here's a suggested FastAPI wrapper:

```python
# api_server.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import pickle
import os

# Import your existing functions
from your_streamlit_app import (
    bootstrap_predictions,
    bootstrap_appliances,
    train_forecast_model,
    forecast_days,
    detect_anomalies_for_appliance,
    recommend_scenarios,
    run_whatif_scenario
)

app = FastAPI(title="SmartHouse AI API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/usage")
async def get_usage_data(days: int = 30):
    """Get historical usage data"""
    try:
        pred_df = bootstrap_predictions()
        # Filter last N days
        recent_data = pred_df.tail(days)
        return recent_data.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/forecast")
async def get_forecast_data(days: int = 30):
    """Get AI forecast predictions"""
    try:
        pred_df = bootstrap_predictions()
        model = load_forecast_model()
        if model is None:
            model, _ = train_forecast_model(pred_df)
        
        forecast_df = forecast_days(pred_df, model, days)
        return forecast_df.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/appliances")
async def get_appliance_data():
    """Get appliance configuration and status"""
    try:
        apps_df = bootstrap_appliances()
        return apps_df.to_dict(orient="records")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/anomalies")
async def get_anomalies():
    """Get anomaly detection results"""
    try:
        pred_df = bootstrap_predictions()
        apps_df = bootstrap_appliances()
        
        # Run anomaly detection for each appliance
        anomalies = []
        app_ts = appliance_time_series(pred_df, apps_df)
        
        for _, app in apps_df.iterrows():
            series = app_ts[app["name"]].tail(60)
            idxs, vals = detect_anomalies_for_appliance(series)
            
            for idx, val in zip(idxs, vals):
                anomalies.append({
                    "appliance": app["name"],
                    "date": series.index[idx].strftime("%Y-%m-%d"),
                    "usage": val,
                    "expected": series.mean(),
                    "severity": "high" if val > series.mean() * 1.5 else "medium",
                    "reason": f"Usage {val:.2f} kWh is significantly higher than expected"
                })
        
        return anomalies
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/recommendations")
async def get_recommendations():
    """Get AI-powered recommendations"""
    try:
        apps_df = bootstrap_appliances()
        pred_df = bootstrap_predictions()
        latest_usage = pred_df.iloc[-1]["usage"]
        
        recommendations = recommend_scenarios(apps_df, latest_usage, "Slab", 8.20)
        return recommendations
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/whatif")
async def run_whatif_analysis(adjustments: dict):
    """Run what-if scenario analysis"""
    try:
        result = run_whatif_scenario(adjustments)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### 2. Install Required Dependencies

```bash
pip install fastapi uvicorn python-multipart
```

### 3. Run the API Server

```bash
python api_server.py
```

## 🔧 Frontend Configuration

### 1. Update Environment Variables

Create `.env` file in your React frontend root:

```bash
# .env
REACT_APP_API_URL=http://localhost:8000
```

### 2. Switch from Mock Mode to Real API

Edit `src/services/smartHouseService.js`:

```javascript
class SmartHouseService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
    this.mockMode = false; // Change this to false
  }
  // ... rest of the code
}
```

## 🚀 Running Both Applications

### Terminal 1 - Backend API
```bash
cd /path/to/your/python/backend
python api_server.py
# Server runs on http://localhost:8000
```

### Terminal 2 - React Frontend
```bash
cd /path/to/frontend
npm start
# Frontend runs on http://localhost:3000
```

## 🔍 Testing the Integration

### 1. Check API Endpoints

Visit these URLs to test your API:
- http://localhost:8000/docs (FastAPI auto-generated docs)
- http://localhost:8000/api/usage?days=30
- http://localhost:8000/api/forecast?days=7
- http://localhost:8000/api/appliances

### 2. Test Frontend Integration

1. Open http://localhost:3000
2. Navigate to SmartHouse dashboard
3. Check if real data loads (no more mock data)
4. Test forecasting page
5. Try what-if analysis with sliders

## 🐛 Troubleshooting

### Common Issues:

1. **CORS Errors**
   ```python
   # Add to FastAPI
   app.add_middleware(
       CORSMiddleware,
       allow_origins=["http://localhost:3000"],
       allow_methods=["*"],
       allow_headers=["*"],
   )
   ```

2. **Port Conflicts**
   - Backend: Change port in `uvicorn.run(app, port=8001)`
   - Frontend: Update `REACT_APP_API_URL=http://localhost:8001`

3. **Data Format Issues**
   - Ensure dates are in ISO format: `YYYY-MM-DD`
   - Numbers should be JSON serializable (use `float()` for numpy types)

4. **Missing Dependencies**
   ```bash
   pip install pandas numpy scikit-learn xgboost
   ```

## 📊 Data Flow Architecture

```
┌─────────────────┐    HTTP/JSON     ┌──────────────────┐
│   React Frontend │ ◄──────────────► │  FastAPI Backend │
│   (Port 3000)    │                  │   (Port 8000)    │
└─────────────────┘                  └──────────────────┘
         │                                      │
         ▼                                      ▼
┌─────────────────┐                  ┌──────────────────┐
│ SmartHouse      │                  │ Python ML Models │
│ Service Layer   │                  │ • XGBoost        │
│ • API calls     │                  │ • Isolation Forest│
│ • Error handling│                  │ • Data Processing│
│ • Mock fallback │                  │ • Pickle Files   │
└─────────────────┘                  └──────────────────┘
```

## 🔒 Production Deployment

### 1. Environment Variables
```bash
# Production .env
REACT_APP_API_URL=https://your-api-domain.com
```

### 2. Build Frontend
```bash
npm run build
# Serve build folder with nginx/apache
```

### 3. Deploy Backend
```bash
# Using gunicorn for production
pip install gunicorn
gunicorn api_server:app -w 4 -k uvicorn.workers.UvicornWorker
```

## 📈 Performance Optimization

### 1. Backend Caching
```python
from functools import lru_cache

@lru_cache(maxsize=128)
def get_cached_forecast(days: int):
    # Cache forecast results
    pass
```

### 2. Frontend Optimization
- Enable service worker for caching
- Use React.memo for expensive components
- Implement virtual scrolling for large datasets

## 🔄 Real-time Updates (Optional)

### WebSocket Integration
```python
# For real-time data updates
from fastapi import WebSocket

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        # Send real-time updates
        await websocket.send_json({"usage": get_current_usage()})
        await asyncio.sleep(60)  # Update every minute
```

## 📝 Next Steps

1. **Immediate**: Set up the FastAPI wrapper
2. **Short-term**: Test all API endpoints
3. **Medium-term**: Add authentication and user management
4. **Long-term**: Deploy to production with proper monitoring

## 🎯 Success Metrics

Your integration is successful when:
- ✅ All pages load without mock data warnings
- ✅ Forecasting shows real predictions
- ✅ What-if analysis updates in real-time
- ✅ Anomalies are detected from actual data
- ✅ Recommendations are relevant and actionable

---

**Need help with integration? Check the console logs and API responses for debugging information.**
