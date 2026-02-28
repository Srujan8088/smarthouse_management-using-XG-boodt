import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import smartHouseService from '../services/smartHouseService';
import ForecastChart from '../components/ForecastChart';

const Forecasting = () => {
  const [forecastData, setForecastData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState(30);
  const [modelAccuracy] = useState(94.2); // Static value used in UI
  const [showAllForecast, setShowAllForecast] = useState(false);

  const loadForecastData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await smartHouseService.getForecastData(selectedPeriod);
      setForecastData(data);
    } catch (error) {
      console.error('Error loading forecast data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod]);

  useEffect(() => {
    loadForecastData();
    setShowAllForecast(false);
  }, [loadForecastData]);

  const getTotalForecastUsage = () => {
    return forecastData.reduce((sum, day) => sum + day.predicted_usage, 0);
  };

  const getTotalForecastCost = () => {
    return forecastData.reduce((sum, day) => sum + day.cost, 0);
  };

  const getAverageDailyUsage = () => {
    if (forecastData.length === 0) return 0;
    return getTotalForecastUsage() / forecastData.length;
  };

  const getConfidenceLevel = () => {
    if (forecastData.length === 0) return 0;
    const avgConfidence = forecastData.reduce((sum, day) => sum + day.confidence, 0) / forecastData.length;
    return avgConfidence * 100;
  };

  if (loading) {
    return (
      <div className="pt-16 md:pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Training AI models and generating forecasts...</p>
        </div>
      </div>
    );
  }

  const totalUsage = getTotalForecastUsage();
  const totalCost = getTotalForecastCost();
  const avgDaily = getAverageDailyUsage();
  const confidence = getConfidenceLevel();

  return (
    <div className="pt-16 md:pt-20 min-h-screen">
      {/* Header Section */}
      <section className="section-padding bg-gradient-to-br from-dark-bg to-dark-surface">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
              🔮 AI-Powered <span className="text-gradient">Energy Forecasting</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Predict future energy consumption using advanced XGBoost machine learning models
            </p>
          </motion.div>

          {/* Period Selector */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-2 bg-dark-card rounded-lg p-1">
              {[7, 30, 90].map((days) => (
                <button
                  key={days}
                  onClick={() => setSelectedPeriod(days)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    selectedPeriod === days
                      ? 'bg-accent-primary text-dark-bg'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Forecast Metrics */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-secondary">Predicted Total</h3>
                <div className="w-8 h-8 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                  <span className="text-accent-primary text-lg">⚡</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                {totalUsage.toFixed(1)} kWh
              </div>
              <div className="text-sm text-text-muted">
                Next {selectedPeriod} days
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-secondary">Estimated Cost</h3>
                <div className="w-8 h-8 bg-accent-secondary/20 rounded-lg flex items-center justify-center">
                  <span className="text-accent-secondary text-lg">💰</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                ₹{totalCost.toFixed(2)}
              </div>
              <div className="text-sm text-text-muted">
                BESCOM slab rates
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-secondary">Daily Average</h3>
                <div className="w-8 h-8 bg-accent-tertiary/20 rounded-lg flex items-center justify-center">
                  <span className="text-accent-tertiary text-lg">📊</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                {avgDaily.toFixed(2)} kWh
              </div>
              <div className="text-sm text-text-muted">
                ₹{smartHouseService.calculateCost(avgDaily).toFixed(2)}/day
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-secondary">Model Confidence</h3>
                <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <span className="text-green-400 text-lg">🎯</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                {confidence.toFixed(1)}%
              </div>
              <div className="text-sm text-text-muted">
                XGBoost accuracy: {modelAccuracy}%
              </div>
            </motion.div>
          </div>

          {/* Forecast Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="card mb-12"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">Energy Usage Forecast</h2>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-2 text-text-muted">
                  <div className="w-3 h-3 bg-accent-primary rounded-full"></div>
                  <span>Predicted Usage</span>
                </div>
                <div className="flex items-center space-x-2 text-text-muted">
                  <div className="w-3 h-3 bg-accent-secondary/50 rounded-full"></div>
                  <span>Confidence Band</span>
                </div>
              </div>
            </div>
            
            <div className="h-80 relative bg-white border border-gray-200 rounded-xl p-4 shadow-inner">
              <ForecastChart data={forecastData} />
            </div>
            
            <div className="mt-4 flex justify-between text-xs text-text-muted">
              <span>{smartHouseService.formatDate(forecastData[0]?.date)}</span>
              <span>{smartHouseService.formatDate(forecastData[forecastData.length - 1]?.date)}</span>
            </div>
          </motion.div>

          {/* Detailed Forecast Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="card mb-12"
          >
            <h2 className="text-xl font-semibold text-text-primary mb-6">Detailed Forecast</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left py-3 px-4 text-text-secondary font-medium">Date</th>
                    <th className="text-left py-3 px-4 text-text-secondary font-medium">Predicted Usage</th>
                    <th className="text-left py-3 px-4 text-text-secondary font-medium">Estimated Cost</th>
                    <th className="text-left py-3 px-4 text-text-secondary font-medium">Confidence</th>
                    <th className="text-left py-3 px-4 text-text-secondary font-medium">Day Type</th>
                  </tr>
                </thead>
                <tbody>
                  {(showAllForecast ? forecastData : forecastData.slice(0, 14)).map((day, index) => {
                    const date = new Date(day.date);
                    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                    const confidenceLevel = day.confidence >= 0.9 ? 'High' : day.confidence >= 0.8 ? 'Medium' : 'Low';
                    const confidenceColor = day.confidence >= 0.9 ? 'text-green-400' : day.confidence >= 0.8 ? 'text-yellow-400' : 'text-red-400';
                    
                    return (
                      <tr key={index} className="border-b border-dark-border/50 hover:bg-dark-card/50 transition-colors">
                        <td className="py-3 px-4 text-text-primary">
                          {smartHouseService.formatDate(day.date)}
                        </td>
                        <td className="py-3 px-4 text-text-primary font-medium">
                          {day.predicted_usage.toFixed(2)} kWh
                        </td>
                        <td className="py-3 px-4 text-text-primary">
                          ₹{day.cost.toFixed(2)}
                        </td>
                        <td className={`py-3 px-4 font-medium ${confidenceColor}`}>
                          {confidenceLevel} ({(day.confidence * 100).toFixed(1)}%)
                        </td>
                        <td className="py-3 px-4 text-text-secondary">
                          {isWeekend ? 'Weekend' : 'Weekday'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            
            {forecastData.length > 14 && (
              <div className="mt-4 text-center">
                <button
                  className="btn-secondary"
                  onClick={() => setShowAllForecast((prev) => !prev)}
                >
                  {showAllForecast ? 'Show First 14 Days' : `View All ${forecastData.length} Days`}
                </button>
              </div>
            )}
          </motion.div>

          {/* Model Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <div className="card">
              <h3 className="text-lg font-semibold text-text-primary mb-4">🤖 Model Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-text-muted">Algorithm:</span>
                  <span className="text-text-primary">XGBoost Regressor</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Training Data:</span>
                  <span className="text-text-primary">2+ years historical</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Features:</span>
                  <span className="text-text-primary">7 (seasonal, lag, rolling)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Accuracy (MSE):</span>
                  <span className="text-green-400">{modelAccuracy}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Last Updated:</span>
                  <span className="text-text-primary">Today</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-text-primary mb-4">📈 Forecast Insights</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-accent-primary rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-text-primary text-sm">Peak usage expected on weekends</p>
                    <p className="text-text-muted text-xs">Higher consumption due to increased home occupancy</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-accent-secondary rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-text-primary text-sm">Seasonal trend detected</p>
                    <p className="text-text-muted text-xs">AC usage likely to increase in coming weeks</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-accent-tertiary rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-text-primary text-sm">Model confidence high for next 7 days</p>
                    <p className="text-text-muted text-xs">Predictions become less certain over longer periods</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Forecasting;
