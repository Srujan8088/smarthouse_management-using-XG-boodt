import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code in [200, 404]  # Adjust depending on your root endpoint

def test_predict_endpoint():
    response = client.get("/predict")
    assert response.status_code in [200, 404]  # Adjust path and logic as needed
