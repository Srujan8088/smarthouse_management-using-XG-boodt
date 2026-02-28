import os
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Dict, Any, Optional, Tuple
import json
import logging
from sklearn.linear_model import LinearRegression
from statsmodels.tsa.holtwinters import ExponentialSmoothing
from sklearn.metrics import mean_absolute_error, mean_squared_error
import joblib

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class PredictionService:
    def __init__(self, prediction_dir: str = "../artifacts/predictions"):
        """Initialize the prediction service with a directory to store prediction CSVs"""
        self.prediction_dir = Path(prediction_dir)
        self.prediction_dir.mkdir(parents=True, exist_ok=True)
        self.model_versions = {}

    def _get_prediction_filename(self, appliance_id: int, algorithm: str, timestamp: datetime) -> Path:
        """Generate a filename for the prediction CSV"""
        date_str = timestamp.strftime("%Y%m%d_%H%M%S")
        return self.prediction_dir / f"appliance_{appliance_id}_{algorithm}_predictions_{date_str}.csv"

    def _save_prediction_metadata(self, metadata: Dict[str, Any]):
        """Save prediction metadata to track model versions and performance"""
        metadata_file = self.prediction_dir / "prediction_metadata.json"
        if metadata_file.exists():
            with open(metadata_file, 'r') as f:
                existing_metadata = json.load(f)
            existing_metadata.update(metadata)
            metadata = existing_metadata
        
        with open(metadata_file, 'w') as f:
            json.dump(metadata, f, indent=2)

    def generate_predictions(
        self,
        appliance_id: int,
        algorithm: str,
        historical_data: List[Dict],
        prediction_days: int = 7,
        **algorithm_params
    ) -> Dict[str, Any]:
        """
        Generate predictions using the specified algorithm and save to CSV
        
        Args:
            appliance_id: ID of the appliance
            algorithm: Algorithm to use ('moving_average', 'exponential_smoothing', 'linear_regression')
            historical_data: List of historical data points
            prediction_days: Number of days to predict ahead
            **algorithm_params: Additional parameters for the prediction algorithm
            
        Returns:
            Dictionary containing prediction results and metadata
        """
        if not historical_data:
            return {"error": "No historical data provided"}

        # Convert to DataFrame for easier manipulation
        df = pd.DataFrame(historical_data)
        
        # Ensure timestamp is datetime and sort
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        df = df.sort_values('timestamp')
        
        # Generate predictions based on algorithm
        if algorithm == 'moving_average':
            predictions = self._moving_average_predict(df, prediction_days, **algorithm_params)
        elif algorithm == 'exponential_smoothing':
            predictions = self._exponential_smoothing_predict(df, prediction_days, **algorithm_params)
        elif algorithm == 'linear_regression':
            predictions = self._linear_regression_predict(df, prediction_days, **algorithm_params)
        else:
            return {"error": f"Unsupported algorithm: {algorithm}"}
        
        # Save predictions to CSV
        timestamp = datetime.utcnow()
        csv_path = self._get_prediction_filename(appliance_id, algorithm, timestamp)
        predictions.to_csv(csv_path, index=False)
        
        # Save metadata
        metadata = {
            str(appliance_id): {
                algorithm: {
                    "last_run": timestamp.isoformat(),
                    "prediction_days": prediction_days,
                    "csv_path": str(csv_path),
                    "parameters": algorithm_params
                }
            }
        }
        self._save_prediction_metadata(metadata)
        
        return {
            "appliance_id": appliance_id,
            "algorithm": algorithm,
            "prediction_days": prediction_days,
            "csv_path": str(csv_path),
            "prediction_count": len(predictions),
            "generated_at": timestamp.isoformat()
        }

    def _moving_average_predict(
        self, 
        df: pd.DataFrame, 
        prediction_days: int,
        window_size: int = 7,
        **kwargs
    ) -> pd.DataFrame:
        """Generate predictions using moving average"""
        # Calculate moving average
        df['predicted_consumption'] = df['consumption'].rolling(window=window_size).mean()
        
        # Generate future predictions
        last_date = df['timestamp'].max()
        future_dates = pd.date_range(
            start=last_date + timedelta(days=1),
            periods=prediction_days,
            freq='D'
        )
        
        # Use the last window_size values for prediction
        last_values = df['consumption'].iloc[-window_size:].mean()
        
        # Create future predictions DataFrame
        future_df = pd.DataFrame({
            'timestamp': future_dates,
            'predicted_consumption': last_values,
            'algorithm': 'moving_average',
            'window_size': window_size
        })
        
        return future_df

    def _exponential_smoothing_predict(
        self, 
        df: pd.DataFrame, 
        prediction_days: int,
        alpha: float = 0.3,
        **kwargs
    ) -> pd.DataFrame:
        """Generate predictions using exponential smoothing"""
        # Simple exponential smoothing implementation
        predictions = []
        smooth_value = df['consumption'].iloc[0]
        
        for value in df['consumption']:
            smooth_value = alpha * value + (1 - alpha) * smooth_value
            predictions.append(smooth_value)
        
        # Generate future predictions
        last_date = df['timestamp'].max()
        future_dates = pd.date_range(
            start=last_date + timedelta(days=1),
            periods=prediction_days,
            freq='D'
        )
        
        # Create future predictions DataFrame
        future_df = pd.DataFrame({
            'timestamp': future_dates,
            'predicted_consumption': smooth_value,  # Use the last smoothed value
            'algorithm': 'exponential_smoothing',
            'alpha': alpha
        })
        
        return future_df

    def _linear_regression_predict(
        self, 
        df: pd.DataFrame, 
        prediction_days: int,
        **kwargs
    ) -> pd.DataFrame:
        """Generate predictions using linear regression"""
        from sklearn.linear_model import LinearRegression
        
        # Prepare features (days since first observation)
        df['days_since_start'] = (df['timestamp'] - df['timestamp'].min()).dt.days
        
        # Fit linear regression model
        X = df[['days_since_start']]
        y = df['consumption']
        model = LinearRegression()
        model.fit(X, y)
        
        # Generate future dates
        last_date = df['timestamp'].max()
        future_dates = pd.date_range(
            start=last_date + timedelta(days=1),
            periods=prediction_days,
            freq='D'
        )
        
    def _moving_average_predict(self, df: pd.DataFrame, days: int, window: int = 7, **kwargs) -> pd.DataFrame:
        """Generate predictions using moving average"""
        try:
            # Ensure timestamp is datetime and sort
            df = df.set_index('timestamp')
            
            # Calculate moving average
            rolling_mean = df['consumption'].rolling(window=window).mean()
            
            # Get the last window values for prediction
            last_window = rolling_mean.dropna().iloc[-window:].values
            
            # Generate future dates
            last_date = df.index.max()
            future_dates = pd.date_range(
                start=last_date + timedelta(days=1),
                periods=days,
                freq='D'
            )
            
            # Calculate confidence intervals
            std_dev = df['consumption'].std()
            predictions = []
            
            # Generate predictions using the moving average
            for i in range(days):
                pred = np.mean(last_window[-window:])
                predictions.append(pred)
                last_window = np.append(last_window[1:], [pred])
            
            # Create result DataFrame
            result = pd.DataFrame({
                'timestamp': future_dates,
                'predicted_consumption': predictions,
                'confidence_interval_lower': np.maximum(0, np.array(predictions) - 1.96 * std_dev/np.sqrt(window)),
                'confidence_interval_upper': np.array(predictions) + 1.96 * std_dev/np.sqrt(window)
            })
            
            return result
            
        except Exception as e:
            logger.error(f"Error in moving average prediction: {str(e)}")
            # Fall back to naive prediction
            last_value = df['consumption'].iloc[-1]
            return self._naive_prediction(df, days, last_value)

    def _exponential_smoothing_predict(self, df: pd.DataFrame, days: int, alpha: float = 0.3, **kwargs) -> pd.DataFrame:
        """Generate predictions using exponential smoothing"""
        try:
            # Prepare data
            df = df.set_index('timestamp')
            
            # Fit exponential smoothing model
            model = ExponentialSmoothing(
                df['consumption'],
                trend='add',
                seasonal=None,
                initialization_method='estimated'
            )
            fit = model.fit(smoothing_level=alpha, optimized=False)
            
            # Generate predictions
            forecast = fit.forecast(steps=days)
            
            # Calculate confidence intervals (simplified)
            std_dev = df['consumption'].std()
            
            # Create result DataFrame
            last_date = df.index.max()
            future_dates = pd.date_range(
                start=last_date + timedelta(days=1),
                periods=days,
                freq='D'
            )
            
            result = pd.DataFrame({
                'timestamp': future_dates,
                'predicted_consumption': forecast,
                'confidence_interval_lower': np.maximum(0, forecast - 1.96 * std_dev),
                'confidence_interval_upper': forecast + 1.96 * std_dev
            })
            
            return result
            
        except Exception as e:
            logger.error(f"Error in exponential smoothing prediction: {str(e)}")
            # Fall back to naive prediction
            last_value = df['consumption'].iloc[-1]
            return self._naive_prediction(df, days, last_value)

    def _linear_regression_predict(self, df: pd.DataFrame, days: int, **kwargs) -> pd.DataFrame:
        """Generate predictions using linear regression with feature engineering"""
        try:
            # Feature engineering
            df = df.set_index('timestamp')
            df['day_of_week'] = df.index.dayofweek
            df['day_of_month'] = df.index.day
            df['month'] = df.index.month
            
            # Create time features
            X = np.arange(len(df)).reshape(-1, 1)
            y = df['consumption'].values
            
            # Fit linear regression model
            model = LinearRegression()
            model.fit(X, y)
            
            # Generate future dates
            last_date = df.index.max()
            future_dates = pd.date_range(
                start=last_date + timedelta(days=1),
                periods=days,
                freq='D'
            )
            
            # Create future features
            future_X = np.arange(len(df), len(df) + days).reshape(-1, 1)
            future_y = model.predict(future_X)
            
            # Calculate confidence intervals using prediction intervals
            predictions = model.predict(X)
            residuals = y - predictions
            std_residuals = np.std(residuals)
            
            # Create result DataFrame with predictions and confidence intervals
            result = pd.DataFrame({
                'timestamp': future_dates,
                'predicted_consumption': future_y,
                'confidence_interval_lower': np.maximum(0, future_y - 1.96 * std_residuals),
                'confidence_interval_upper': future_y + 1.96 * std_residuals
            })
            
            return result
            
        except Exception as e:
            logger.error(f"Error in linear regression prediction: {str(e)}")
            # Fall back to naive prediction
            last_value = df['consumption'].iloc[-1]
            return self._naive_prediction(df, days, last_value)

    def _naive_prediction(self, df: pd.DataFrame, days: int, last_value: float) -> pd.DataFrame:
        """Generate naive predictions as a fallback"""
        last_date = df.index.max() if hasattr(df.index, 'max') else df['timestamp'].max()
        future_dates = pd.date_range(
            start=last_date + timedelta(days=1),
            periods=days,
            freq='D'
        )
        
        # Use last value with some noise for confidence intervals
        std_dev = df['consumption'].std()
        
        return pd.DataFrame({
            'timestamp': future_dates,
            'predicted_consumption': [last_value] * days,
            'confidence_interval_lower': np.maximum(0, [last_value - 1.96 * std_dev] * days),
            'confidence_interval_upper': [last_value + 1.96 * std_dev] * days
        })

# Singleton instance
prediction_service = PredictionService()
