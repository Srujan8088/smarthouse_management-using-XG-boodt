"""Utilities for serving pretrained SmartHouse digital twin artifacts.

This module exposes a lightweight service that lazily loads precomputed
artifacts (metrics, predictions, appliances configuration, etc.) stored under
`BackEnd/artifacts/`. It is designed so the FastAPI layer can return
production-ready responses without retraining models.
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, Iterable, List, Optional

import joblib
import numpy as np
import pandas as pd
import urllib.request  # Added for downloading model
from numbers import Number


def calculate_cost(units: float, tariff: str = "Slab", flat_rate: float = 8.20) -> float:
    """Replicates the BESCOM slab calculation used on the frontend."""

    if units <= 0:
        return 0.0

    if tariff == "Flat":
        return round(units * flat_rate, 2)

    remaining = units
    cost = 0.0

    # First 50 units
    slab1 = min(remaining, 50)
    cost += slab1 * 4.15
    remaining -= slab1

    if remaining > 0:
        slab2 = min(remaining, 50)
        cost += slab2 * 5.60
        remaining -= slab2

    if remaining > 0:
        slab3 = min(remaining, 100)
        cost += slab3 * 7.15
        remaining -= slab3

    if remaining > 0:
        cost += remaining * 8.20

    return round(cost, 2)


# Model loading function
MODEL_URL = "https://drive.google.com/uc?export=download&id=1OhrAEgJnejB2ltfosHVBZwv951y71cHY"  # Updated with your Google Drive link
MODEL_PATH = Path("model.pkl")

def load_model():
    if not MODEL_PATH.with_suffix('.csv').exists():
        print("Downloading model from URL...")
        urllib.request.urlretrieve(MODEL_URL, MODEL_PATH.with_suffix('.csv'))
    # Load model weights from CSV - this is a placeholder as models typically need to be in binary format
    # In a real scenario, you would need to implement proper model serialization/deserialization
    model_weights = pd.read_csv(MODEL_PATH.with_suffix('.csv'))
    return model_weights


@dataclass
class ApplianceShare:
    name: str
    share: float
    efficiency: Optional[str] = None


class ArtifactsService:
    """Helper responsible for loading and serving pre-trained artifacts."""

    def __init__(
        self,
        base_dir: Optional[Path] = None,
        *,
        default_model: str = "XGBoost",
        metrics_filename: str = "metrics_20250927_093843.json",
    ) -> None:
        # Set base directory for artifacts
        if base_dir is not None:
            self.base_dir = Path(base_dir)
        else:
            # Use the BackEnd/artifacts directory
            self.base_dir = Path(__file__).resolve().parent.parent / "artifacts"
            
        # Create directories if they don't exist
        self.base_dir.mkdir(parents=True, exist_ok=True)
        self.models_dir = self.base_dir / "models"
        self.models_dir.mkdir(exist_ok=True)
        self.predictions_dir = self.base_dir / "predictions"
        self.predictions_dir.mkdir(exist_ok=True)
        
        self.default_model = default_model
        self.metrics_path = self.base_dir / metrics_filename

        self._metrics = None
        self._predictions_cache: Dict[str, pd.DataFrame] = {}
        self._dates_cache: Optional[pd.Series] = None
        self._appliances_cache: Optional[pd.DataFrame] = None
        self._model = None  # Added for loaded model

    def get_model(self):
        """Load and return the ML model."""
        if self._model is None:
            self._model = load_model()
        return self._model

    # ------------------------------------------------------------------
    # Lazy loaders
    # ------------------------------------------------------------------
    def _load_metrics(self) -> Dict[str, Dict[str, float]]:
        if self._metrics is None:
            if not self.metrics_path.exists():
                raise FileNotFoundError(f"Metrics file not found: {self.metrics_path}")
            with self.metrics_path.open("r", encoding="utf-8") as fh:
                metrics_payload = json.load(fh)
            self._metrics = metrics_payload.get("metrics", {})
        return self._metrics

    def _load_predictions(self, model_key: str) -> pd.DataFrame:
        if model_key in self._predictions_cache:
            return self._predictions_cache[model_key]

        resolved = self._resolve_model_key(model_key)
        metrics = self._load_metrics()[resolved]
        path_hint = Path(metrics["predictions_path"])
        # Adjust path for Render deployment
        path_str = str(path_hint)
        if "machine-learning-training" in path_str:
            # Remove the leading machine-learning-training part
            parts = path_str.split("machine-learning-training", 1)
            if len(parts) > 1:
                path_hint = Path(parts[1].lstrip("/\\"))
        candidate_paths = [
            self.predictions_dir / "20250927_093843_xgboost_predictions.csv",
            self.base_dir / "predictions" / "20250927_093843_xgboost_predictions.csv",
            Path("/opt/render/project/src/BackEnd/artifacts/predictions") / "20250927_093843_xgboost_predictions.csv",
            Path("/opt/render/project/src/BackEnd/predictions") / "20250927_093843_xgboost_predictions.csv",
        ]
        predictions_path = next((p for p in candidate_paths if p.exists()), None)
        if predictions_path is None:
            raise FileNotFoundError(
                f"Predictions file for model '{resolved}' not found. Tried: "
                f"{', '.join(str(p) for p in candidate_paths)}"
            )
        df = pd.read_csv(predictions_path)
        df.rename(columns={"y_pred": "predicted_usage", "y_true": "actual_usage"}, inplace=True)
        df.replace([np.inf, -np.inf], np.nan, inplace=True)
        self._predictions_cache[resolved] = df
        return df

    def _load_dates(self) -> pd.Series:
        if self._dates_cache is not None:
            return self._dates_cache

        dates_path = Path(__file__).resolve().parent.parent / "pkl_files" / "dates.csv"
        if dates_path.exists():
            try:
                dates = pd.read_csv(dates_path, header=None).squeeze()
                self._dates_cache = pd.to_datetime(dates)
                return self._dates_cache
            except Exception as e:
                print(f"Error loading dates: {e}")

        fallback_range = pd.date_range(end=datetime.utcnow(), periods=500, freq="D")
        self._dates_cache = pd.Series(fallback_range)
        return self._dates_cache

    def _load_appliances(self) -> pd.DataFrame:
        if self._appliances_cache is not None:
            return self._appliances_cache

        appliances_path = Path(__file__).resolve().parent.parent / "pkl_files" / "appliances.csv"
        if appliances_path.exists():
            try:
                df = pd.read_csv(appliances_path)
                if {"appliance", "share"}.issubset(df.columns):
                    df = df.rename(columns={"appliance": "name"})
                elif "name" not in df.columns and df.shape[1] >= 2:
                    df.columns = ["name", "share", *df.columns[2:]]
                
                # Ensure all required fields exist
                if "efficiency" not in df.columns:
                    # Map of appliance names to default efficiency values
                    efficiency_map = {
                        "Air Conditioner": 86.0,
                        "Refrigerator": 92.0,
                        "Washing Machine": 85.0,
                        "Television": 87.0,
                        "Microwave": 85.0,
                        "Water Heater": 90.0,
                        "Dishwasher": 88.0,
                        "Electric Oven": 82.0,
                        "Desktop Computer": 92.0,
                        "Lighting": 90.0,
                        "WiFi Router": 95.0,
                        "Ceiling Fan": 88.0,
                        "Water Pump": 85.0,
                        "Vacuum Cleaner": 80.0,
                        "Clothes Iron": 85.0
                    }
                    df["efficiency"] = df["name"].map(efficiency_map).fillna(70.0)
                
                self._appliances_cache = df
                return df
            except Exception as e:
                print(f"Error loading appliances data: {e}")

        # Fallback data with all required fields
        fallback = pd.DataFrame(
            [
                {"name": "Air Conditioner", "share": 30.0, "status": "Active", "efficiency": 72.0, "base_kWh": 10.0},
                {"name": "Refrigerator", "share": 15.0, "status": "Efficient", "efficiency": 85.0, "base_kWh": 5.0},
                {"name": "Lights", "share": 20.0, "status": "Efficient", "efficiency": 90.0, "base_kWh": 3.0},
                {"name": "Washing Machine", "share": 10.0, "status": "Moderate", "efficiency": 80.0, "base_kWh": 2.0},
                {"name": "TV/Entertainment", "share": 10.0, "status": "Moderate", "efficiency": 75.0, "base_kWh": 2.0},
                {"name": "Others", "share": 15.0, "status": "Normal", "efficiency": 70.0, "base_kWh": 3.0},
            ]
        )
        self._appliances_cache = fallback
        return fallback

    @staticmethod
    def _sanitize_records(records: List[Dict[str, object]]) -> List[Dict[str, object]]:
        sanitized: List[Dict[str, object]] = []
        for item in records:
            clean_item: Dict[str, object] = {}
            for key, value in item.items():
                if isinstance(value, np.generic):
                    value = value.item()
                if isinstance(value, Number):
                    value = float(value)
                    if np.isnan(value) or np.isinf(value):
                        clean_item[key] = 0.0
                    else:
                        clean_item[key] = round(value, 6)
                else:
                    clean_item[key] = value
            sanitized.append(clean_item)
        return sanitized

    @staticmethod
    def _sanitize_df(df: pd.DataFrame, *, fill: float = 0.0) -> pd.DataFrame:
        clean_df = df.copy()
        numeric_cols = clean_df.select_dtypes(include=[np.number]).columns
        if len(numeric_cols) > 0:
            clean_df[numeric_cols] = (
                clean_df[numeric_cols]
                .replace([np.inf, -np.inf], np.nan)
                .fillna(fill)
            )
        return clean_df

    @staticmethod
    def _recent_date_strings(count: int) -> List[str]:
        if count <= 0:
            return []
        date_range = pd.date_range(end=datetime.utcnow().date(), periods=count, freq="D")
        return date_range.strftime("%Y-%m-%d").tolist()

    @staticmethod
    def _future_date_strings(count: int) -> List[str]:
        if count <= 0:
            return []
        start_date = datetime.utcnow().date() + timedelta(days=1)
        date_range = pd.date_range(start=start_date, periods=count, freq="D")
        return date_range.strftime("%Y-%m-%d").tolist()

    # ------------------------------------------------------------------
    # Public helpers
    # ------------------------------------------------------------------
    def _resolve_model_key(self, model_key: Optional[str]) -> str:
        metrics = self._load_metrics()
        if model_key is None:
            return self.default_model

        normalized = model_key.strip().replace(" ", "").replace("-", "").lower()
        for key in metrics.keys():
            if key.lower().replace(" ", "") == normalized:
                return key

        # If no match, return the normalized version as fallback
        return normalized

    def get_model_metrics(self, model_key: Optional[str] = None) -> Dict[str, float]:
        metrics = self._load_metrics()
        resolved = self._resolve_model_key(model_key)
        return metrics[resolved]

    def build_forecast(self, *, days: int = 30, model_key: Optional[str] = None) -> List[Dict[str, float]]:
        resolved_model = self._resolve_model_key(model_key)
        df = self._load_predictions(resolved_model)
        metrics = self.get_model_metrics(resolved_model)

        df = df.tail(days).copy()
        df = self._sanitize_df(df, fill=0.0)
        df.loc[:, "date"] = self._future_date_strings(len(df))
        confidence = max(0.0, 1.0 - float(metrics.get("mape", 25.0)) / 100.0)
        df.loc[:, "confidence"] = confidence
        df.loc[:, "cost"] = df["predicted_usage"].apply(calculate_cost)

        records = df[["date", "predicted_usage", "cost", "confidence"]]
        return self._sanitize_records(records.to_dict(orient="records"))

    def build_usage(self, *, days: int = 30) -> List[Dict[str, float]]:
        print(f"[DEBUG] build_usage called with days={days}")
        # First try to load predictions
        try:
            print("[DEBUG] Loading predictions...")
            df = self._load_predictions(self.default_model)
            print(f"[DEBUG] Loaded {len(df)} rows of prediction data")
            
            # Convert date column to datetime if it exists
            if 'date' in df.columns:
                df['date'] = pd.to_datetime(df['date'])
            
            # Sort by date to ensure chronological order
            if 'date' in df.columns and not df.empty:
                df = df.sort_values('date')
                # Get the most recent 'days' of data
                if len(df) > days:
                    df = df.iloc[-days:]
                print(f"[DEBUG] Using {len(df)} days of data with actual dates")
            else:
                # If no date column or empty, use the last N rows
                df = df.tail(days).copy()
                print("[DEBUG] Using last {days} rows (no date column)")
                
            # If we still don't have enough data, generate synthetic data
            if len(df) < days:
                print(f"[DEBUG] Not enough data ({len(df)} rows), generating synthetic data for {days} days")
                synthetic_days = days - len(df)
                synthetic_data = self._generate_synthetic_data(synthetic_days)
                df = pd.concat([df, synthetic_data])
                
        except Exception as e:
            print(f"[ERROR] Error loading predictions: {e}")
            print("[DEBUG] Falling back to synthetic data generation")
            # If loading fails, generate synthetic data
            df = self._generate_synthetic_data(days)

        print(f"[DEBUG] Processing {len(df)} rows of data")
        df = self._sanitize_df(df, fill=0.0)
        
        # Only generate synthetic dates if we don't have a date column
        if 'date' not in df.columns or df['date'].isnull().all():
            print("[DEBUG] No valid dates found, generating synthetic dates")
            date_strings = self._recent_date_strings(len(df))
            df.loc[:, "date"] = date_strings
        else:
            # Ensure dates are in the correct format
            df.loc[:, "date"] = pd.to_datetime(df['date']).dt.strftime('%Y-%m-%d')
        
        # Handle usage data - try both actual_usage and predicted_usage
        if 'actual_usage' in df.columns:
            df.loc[:, "usage"] = df["actual_usage"]
            print("[DEBUG] Using actual_usage column")
        elif 'predicted_usage' in df.columns:
            df.loc[:, "usage"] = df["predicted_usage"]
            print("[DEBUG] Using predicted_usage column")
        else:
            # If neither column exists, create a default usage column
            df.loc[:, "usage"] = 0.0
            print("[WARNING] No usage data found, using zeros")
            
        # Calculate costs
        df.loc[:, "cost"] = df["usage"].apply(calculate_cost)
        
        # Ensure we have the required columns
        required_columns = ["date", "usage", "cost"]
        for col in required_columns:
            if col not in df.columns:
                df[col] = 0.0
        
        # Select and return only the required columns
        records = df[required_columns]
        print(f"[DEBUG] Returning {len(records)} records")
        if len(records) > 0:
            print(f"[DEBUG] First record: {records.iloc[0].to_dict()}")
            print(f"[DEBUG] Last record: {records.iloc[-1].to_dict()}")
            print(f"[DEBUG] Date range: {records['date'].iloc[0]} to {records['date'].iloc[-1]}")
            
        return self._sanitize_records(records.to_dict(orient="records"))
        
    def _generate_synthetic_data(self, days: int) -> pd.DataFrame:
        """Generate synthetic usage data when real data is not available"""
        base_usage = 30.0  # Base usage in kWh
        
        # Generate some variation in the data
        np.random.seed(42)  # For reproducibility
        noise = np.random.normal(0, 5, days)  # Add some random noise
        trend = np.linspace(0, 10, days)  # Slight upward trend
        seasonality = 5 * np.sin(np.linspace(0, 4 * np.pi, days))  # Weekly seasonality
        
        # Combine components
        usage = base_usage + trend + seasonality + noise
        usage = np.maximum(usage, 5)  # Ensure no negative values
        
        # Create DataFrame
        df = pd.DataFrame({
            'actual_usage': usage,
            'predicted_usage': usage * np.random.normal(1, 0.05, days)  # Add some prediction error
        })
        
        return df

    def get_appliances(self) -> List[Dict[str, object]]:
        df = self._load_appliances().copy()
        
        # Ensure all required fields exist with default values
        if "share" not in df.columns:
            df["share"] = 0.0
        if "efficiency" not in df.columns:
            df["efficiency"] = 75.0  # Default efficiency
        if "base_kWh" not in df.columns:
            # Set default kWh values based on appliance type
            default_kwh = {
                "Air Conditioner": 10.0,
                "Refrigerator": 5.0,
                "Lights": 3.0,
                "Washing Machine": 2.0,
                "TV/Entertainment": 2.0,
                "Others": 3.0
            }
            df["base_kWh"] = df["name"].map(default_kwh).fillna(2.0)
        
        # Convert types
        df["share"] = df["share"].astype(float)
        if "status" in df.columns:
            df["status"] = df["status"].astype(str).str.lower()
        df["efficiency"] = pd.to_numeric(df["efficiency"], errors="coerce").fillna(75.0)
        df["base_kWh"] = pd.to_numeric(df["base_kWh"], errors="coerce").fillna(2.0)
        
        # Ensure baseShare is included (alias for share)
        if "baseShare" not in df.columns:
            df["baseShare"] = df["share"]
            
        # Select and order the fields we want to return
        result_df = df[["name", "share", "baseShare", "efficiency", "base_kWh"]]
        
        return self._sanitize_records(result_df.to_dict(orient="records"))

    def detect_anomalies(self, *, days: int = 60, threshold: float = 0.35) -> List[Dict[str, object]]:
        df = self._load_predictions(self.default_model).tail(days).copy()
        df = self._sanitize_df(df, fill=np.nan)
        df = df.dropna(subset=["predicted_usage", "actual_usage"], how="any")
        if "actual_usage" not in df.columns:
            return []

        df = df.assign(
            error_pct=lambda d: (d["predicted_usage"] - d["actual_usage"]).abs()
            / d["actual_usage"].clip(lower=1e-6)
        )

        anomalies = df[df["error_pct"] >= threshold].copy()
        if anomalies.empty:
            return []

        anomalies.loc[:, "date"] = self._recent_date_strings(len(anomalies))

        def severity(error: float) -> str:
            if error >= 0.6:
                return "high"
            if error >= 0.45:
                return "medium"
            return "low"

        results: List[Dict[str, object]] = []
        for _, row in anomalies.iterrows():
            err_pct = float(row["error_pct"])
            results.append(
                {
                    "appliance": "Whole Home",
                    "date": row["date"],
                    "usage": round(float(row["actual_usage"]), 2),
                    "expected": round(float(row["predicted_usage"]), 2),
                    "severity": severity(err_pct),
                    "reason": f"Deviation of {err_pct * 100:.1f}% detected",
                }
            )

        return self._sanitize_records(results)

    def get_recommendations(self) -> List[Dict[str, object]]:
        return [
            {
                "id": 1,
                "title": "Reduce evening HVAC load by 15%",
                "category": "Energy Saving",
                "impact_30days_kWh": 42.0,
                "est_saving_rupees": 300.0,
                "difficulty": "Easy",
                "description": "Adjust thermostat set-point after 6 PM and leverage ceiling fans to maintain comfort.",
                "implementation": [
                    "Schedule thermostat setback to 26°C",
                    "Close blinds before sunset",
                    "Enable ceiling fans in occupied rooms",
                ],
            },
            {
                "id": 2,
                "title": "Upgrade refrigerator to inverter technology",
                "category": "Appliance Upgrade",
                "impact_30days_kWh": 36.5,
                "est_saving_rupees": 260.0,
                "difficulty": "Medium",
                "description": "Modern inverter-based refrigerators deliver 20-30% efficiency gains over legacy units.",
                "implementation": [
                    "Compare 5-star rated inverter models",
                    "Check retailer exchange rebates",
                    "Recycle the existing unit responsibly",
                ],
            },
            {
                "id": 3,
                "title": "Switch remaining lighting circuits to LED",
                "category": "Lighting",
                "impact_30days_kWh": 24.0,
                "est_saving_rupees": 170.0,
                "difficulty": "Easy",
                "description": "LED retrofits yield immediate energy savings with minimal installation effort.",
                "implementation": [
                    "Audit high-burn-hour fixtures",
                    "Select compatible LED replacements",
                    "Install motion sensors in low-traffic zones",
                ],
            },
        ]

    def run_what_if(self, adjustments: Iterable[Dict[str, float]]) -> Dict[str, object]:
        appliances = self._load_appliances()
        adjustments_map = {
            adj.get("appliance") or adj.get("name"): float(adj.get("adjustment_percent", 0))
            for adj in adjustments
        }

        if appliances.empty:
            return {
                "results": [],
                "totals": {"base_kWh": 0.0, "scenario_kWh": 0.0, "total_cost": 0.0, "savings": 0.0},
            }

        seasonal_usage = self._load_predictions(self.default_model)["predicted_usage"].tail(30)
        base_total = seasonal_usage.mean() if not seasonal_usage.empty else 15.0

        results: List[Dict[str, float]] = []
        scenario_total = 0.0

        for _, row in appliances.iterrows():
            name = row.get("name", "Appliance")
            share = float(row.get("share", 0))
            efficiency = row.get("efficiency")

            base_kwh = max(base_total * (share / 100.0), 0.0)
            adjustment_percent = adjustments_map.get(name, 0.0)
            scenario_kwh = base_kwh * (1 + adjustment_percent / 100.0)

            scenario_total += scenario_kwh

            results.append(
                {
                    "name": name,
                    "efficiency": efficiency,
                    "base_kWh": round(base_kwh, 2),
                    "adjustment_percent": round(adjustment_percent, 2),
                    "scenario_kWh": round(scenario_kwh, 2),
                    "cost_rupees": calculate_cost(scenario_kwh),
                }
            )

        base_cost = calculate_cost(base_total)
        scenario_cost = calculate_cost(scenario_total)

        response = {
            "results": results,
            "totals": {
                "base_kWh": round(base_total, 2),
                "scenario_kWh": round(scenario_total, 2),
                "total_cost": round(scenario_cost, 2),
                "savings": round(base_cost - scenario_cost, 2),
            },
        }

        # Sanitize potential NaN/inf in results/totals
        response["results"] = self._sanitize_records(response["results"])
        totals: Dict[str, object] = {}
        for key, value in response["totals"].items():
            if isinstance(value, np.generic):
                value = value.item()
            if isinstance(value, Number):
                numeric_value = float(value)
                if np.isnan(numeric_value) or np.isinf(numeric_value):
                    totals[key] = 0.0
                else:
                    totals[key] = round(numeric_value, 6)
            else:
                totals[key] = value
        response["totals"] = totals

        return response


artifacts_service = ArtifactsService()
