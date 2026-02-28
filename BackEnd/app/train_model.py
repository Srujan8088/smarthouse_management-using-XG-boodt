"""Utility script to train the energy forecast model from preprocessed artifacts.

This script loads the feature matrix and target vector that were persisted as
CSV files during preprocessing, trains a scikit-learn model, reports progress
percentages along the way, evaluates the model, and saves the trained model
back to disk as a joblib file (for model compatibility).
"""
from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, Tuple

import joblib
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

# Paths to the serialized preprocessing outputs and model artifact.
DATA_DIR = Path(__file__).resolve().parent.parent / "pkl_files"
FEATURES_PATH = DATA_DIR / "features.csv"
TARGET_PATH = DATA_DIR / "objetivos.csv"
MODEL_OUTPUT_PATH = DATA_DIR / "forecast_model.joblib"  # Keep as joblib for model compatibility


def _log_progress(message: str, percent: int) -> None:
    """Print a progress message with a percentage prefix."""
    print(f"{percent:>3}% | {message}")


def _load_dataset(features_path: Path, target_path: Path) -> Tuple[Any, Any]:
    """Load feature matrix and target vector from CSV files."""
    _log_progress("Loading preprocessed features", 10)
    try:
        X = pd.read_csv(features_path)
        # Convert DataFrame to numpy array if it's not already
        if hasattr(X, 'values'):
            X = X.values
            
        _log_progress("Loading target values", 15)
        y = pd.read_csv(target_path, header=None).squeeze()
        
        n_samples = X.shape[0]
        n_features = X.shape[1] if len(X.shape) > 1 else 1
        
        if len(y.shape) > 1 and y.shape[1] == 1:
            y = y.squeeze()
            
        _log_progress(
            f"Loaded dataset with {n_samples} samples and {n_features} features", 20
        )
        
        return X, y
        
    except Exception as exc:
        raise ValueError(
            f"Error loading dataset from CSV files: {str(exc)}"
        ) from exc


def train_forecast_model(
    features_path: Path = FEATURES_PATH,
    target_path: Path = TARGET_PATH,
    model_output_path: Path = MODEL_OUTPUT_PATH,
    test_size: float = 0.2,
    random_state: int = 42,
) -> Dict[str, Any]:
    """Train the forecasting model and persist it to disk.

    Returns a dictionary containing evaluation metrics and artifact paths.
    """
    X, y = _load_dataset(features_path, target_path)

    _log_progress("Splitting train/test sets", 30)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state
    )

    model = RandomForestRegressor(
        n_estimators=50,
        warm_start=True,
        random_state=random_state,
        n_jobs=-1,
    )

    incremental_estimators = [50, 100, 150, 200]
    incremental_progress = [40, 55, 70, 85]

    for idx, (n_estimators, progress) in enumerate(
        zip(incremental_estimators, incremental_progress)
    ):
        if idx > 0:
            model.set_params(n_estimators=n_estimators)
        model.fit(X_train, y_train)
        _log_progress(f"Trained RandomForest with {n_estimators} trees", progress)

    _log_progress("Evaluating model on holdout set", 90)
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)

    _log_progress(f"Saving trained model to {model_output_path}", 95)
    # Still use joblib for model serialization as it's the standard for scikit-learn models
    joblib.dump({"model": model}, model_output_path)

    _log_progress("Training pipeline completed", 100)

    return {
        "model_output": str(model_output_path),
        "mae": mae,
        "r2": r2,
        "n_train_samples": len(X_train),
        "n_test_samples": len(X_test),
    }


if __name__ == "__main__":
    results = train_forecast_model()
    print("\nTraining summary:")
    for key, value in results.items():
        print(f"  - {key}: {value}")
