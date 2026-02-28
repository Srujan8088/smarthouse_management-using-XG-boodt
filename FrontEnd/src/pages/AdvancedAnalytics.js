import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const AdvancedAnalytics = () => {
  const [correlationMatrix, setCorrelationMatrix] = useState(null);
  const [featureImportance, setFeatureImportance] = useState([]);
  const [trendAnalysis, setTrendAnalysis] = useState([]);
  const [modelPerformance, setModelPerformance] = useState([]);
  const [loading, setLoading] = useState(true);

  // Simulate advanced analytics data
  useEffect(() => {
    const loadAdvancedAnalytics = async () => {
      setLoading(true);
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Generate correlation matrix data
      const features = ['Temperature', 'Humidity', 'Time of Day', 'Day of Week', 'Season', 'Occupancy'];
      const matrix = features.map((feature1, i) =>
        features.map((feature2, j) => {
          // Generate realistic correlation values
          const baseValue = i === j ? 1 : (Math.random() - 0.5) * 1.6;
          return {
            feature1,
            feature2,
            correlation: Math.max(-1, Math.min(1, baseValue)),
            strength: Math.abs(baseValue) > 0.7 ? 'strong' : Math.abs(baseValue) > 0.4 ? 'moderate' : 'weak'
          };
        })
      );

      // Generate feature importance data
      const importanceData = [
        { feature: 'Time of Day', importance: 0.28, impact: 'high' },
        { feature: 'Temperature', importance: 0.22, impact: 'high' },
        { feature: 'Occupancy', importance: 0.18, impact: 'medium' },
        { feature: 'Day of Week', importance: 0.15, impact: 'medium' },
        { feature: 'Season', importance: 0.12, impact: 'low' },
        { feature: 'Humidity', importance: 0.05, impact: 'low' }
      ];

      // Generate trend analysis data
      const trendData = [
        { timeframe: 'Hourly', trend: 0.15, confidence: 0.92, prediction: 'increasing' },
        { timeframe: 'Daily', trend: 0.08, confidence: 0.88, prediction: 'stable' },
        { timeframe: 'Weekly', trend: -0.12, confidence: 0.85, prediction: 'decreasing' },
        { timeframe: 'Monthly', trend: 0.05, confidence: 0.78, prediction: 'stable' }
      ];

      // Generate model performance metrics
      const performanceData = [
        { model: 'XGBoost', accuracy: 0.94, precision: 0.91, recall: 0.89, f1_score: 0.90 },
        { model: 'LightGBM', accuracy: 0.92, precision: 0.88, recall: 0.91, f1_score: 0.89 },
        { model: 'Neural Network', accuracy: 0.89, precision: 0.85, recall: 0.87, f1_score: 0.86 },
        { model: 'Random Forest', accuracy: 0.87, precision: 0.84, recall: 0.83, f1_score: 0.83 }
      ];

      setCorrelationMatrix(matrix.flat());
      setFeatureImportance(importanceData);
      setTrendAnalysis(trendData);
      setModelPerformance(performanceData);
      setLoading(false);
    };

    loadAdvancedAnalytics();
  }, []);

  const getCorrelationColor = (correlation) => {
    const intensity = Math.abs(correlation);
    if (correlation > 0) {
      return `rgba(0, 255, 136, ${intensity})`; // Green for positive
    } else {
      return `rgba(255, 0, 128, ${intensity})`; // Pink for negative
    }
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return 'text-red-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-green-400';
      default: return 'text-text-secondary';
    }
  };

  if (loading) {
    return (
      <div className="pt-16 md:pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 border-2 border-accent-primary/20 rounded-full"></div>
            <div className="absolute inset-0 border-2 border-transparent border-t-accent-primary rounded-full animate-spin"></div>
          </div>
          <div className="space-y-1">
            <div className="text-lg text-text-primary font-semibold">AI Processing Advanced Analytics...</div>
            <div className="text-sm text-text-muted">Running correlation analysis • Feature importance calculation • 94% complete</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 md:pt-20 min-h-screen">
      {/* Header */}
      <section className="section-padding bg-gradient-to-br from-dark-bg to-dark-surface">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
              🤖 <span className="text-gradient">Advanced AI Analytics</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Deep ML insights, correlation analysis, and predictive intelligence for your energy systems
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom space-y-12">

          {/* AI Model Performance Matrix */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">🧠 AI Model Performance Matrix</h2>
              <div className="flex items-center space-x-2 text-sm text-text-muted">
                <div className="w-3 h-3 bg-accent-primary rounded-full animate-pulse"></div>
                <span>Real-time Analysis</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left py-3 px-4 text-text-secondary font-medium">Model</th>
                    <th className="text-center py-3 px-4 text-text-secondary font-medium">Accuracy</th>
                    <th className="text-center py-3 px-4 text-text-secondary font-medium">Precision</th>
                    <th className="text-center py-3 px-4 text-text-secondary font-medium">Recall</th>
                    <th className="text-center py-3 px-4 text-text-secondary font-medium">F1-Score</th>
                    <th className="text-center py-3 px-4 text-text-secondary font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {modelPerformance.map((model, index) => (
                    <tr key={model.model} className="border-b border-dark-border/50 hover:bg-dark-card/50">
                      <td className="py-3 px-4 text-text-primary font-medium">{model.model}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-accent-primary font-bold">{(model.accuracy * 100).toFixed(1)}%</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-accent-secondary font-bold">{(model.precision * 100).toFixed(1)}%</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-accent-tertiary font-bold">{(model.recall * 100).toFixed(1)}%</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-text-primary font-bold">{(model.f1_score * 100).toFixed(1)}%</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          model.accuracy > 0.9 ? 'bg-green-500/20 text-green-400' :
                          model.accuracy > 0.8 ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {model.accuracy > 0.9 ? 'Excellent' : model.accuracy > 0.8 ? 'Good' : 'Fair'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Feature Importance Visualization */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">🔍 Feature Importance Analysis</h2>
              <div className="text-sm text-text-muted">SHAP-based Analysis</div>
            </div>

            <div className="space-y-4">
              {featureImportance.map((feature, index) => (
                <div key={feature.feature} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-text-primary font-medium">{feature.feature}</span>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm text-text-secondary">{(feature.importance * 100).toFixed(1)}%</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${getImpactColor(feature.impact)}`}>
                        {feature.impact} impact
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-dark-border rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary transition-all duration-1000"
                      style={{ width: `${feature.importance * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Advanced Trend Detection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">📈 Advanced Trend Detection</h2>
              <div className="text-sm text-text-muted">Multi-timeframe Analysis</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {trendAnalysis.map((trend, index) => (
                <div key={trend.timeframe} className="bg-dark-card rounded-lg p-4 border border-dark-border">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-text-primary">{trend.timeframe}</h3>
                    <div className={`w-3 h-3 rounded-full ${
                      trend.prediction === 'increasing' ? 'bg-green-400' :
                      trend.prediction === 'decreasing' ? 'bg-red-400' : 'bg-yellow-400'
                    }`}></div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-text-muted">Trend:</span>
                      <span className={`font-medium ${
                        trend.trend > 0 ? 'text-green-400' : trend.trend < 0 ? 'text-red-400' : 'text-yellow-400'
                      }`}>
                        {trend.trend > 0 ? '+' : ''}{(trend.trend * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-text-muted">Confidence:</span>
                      <span className="text-accent-primary font-medium">{(trend.confidence * 100).toFixed(0)}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-text-muted">Prediction:</span>
                      <span className="text-text-primary font-medium capitalize">{trend.prediction}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Correlation Matrix Heatmap */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">🔗 Feature Correlation Matrix</h2>
              <div className="text-sm text-text-muted">Pearson Correlation Coefficients</div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[600px]">
                <div className="grid gap-1" style={{ gridTemplateColumns: `120px repeat(${6}, 80px)` }}>
                  {/* Header row */}
                  <div></div>
                  {['Temperature', 'Humidity', 'Time of Day', 'Day of Week', 'Season', 'Occupancy'].map(feature => (
                    <div key={feature} className="text-xs text-text-secondary text-center py-2 font-medium">
                      {feature.split(' ').map(word => word.slice(0, 4)).join(' ')}
                    </div>
                  ))}

                  {/* Data rows */}
                  {correlationMatrix?.filter((_, i) => i % 6 === 0).map((row, rowIndex) => (
                    <React.Fragment key={rowIndex}>
                      <div className="text-xs text-text-primary font-medium py-2 pr-2">
                        {row.feature1.split(' ').map(word => word.slice(0, 4)).join(' ')}
                      </div>
                      {correlationMatrix.slice(rowIndex * 6, (rowIndex + 1) * 6).map((cell, cellIndex) => (
                        <div
                          key={cellIndex}
                          className="text-xs text-center py-2 rounded"
                          style={{
                            backgroundColor: getCorrelationColor(cell.correlation),
                            color: Math.abs(cell.correlation) > 0.5 ? '#000' : '#fff'
                          }}
                          title={`${cell.feature1} vs ${cell.feature2}: ${cell.correlation.toFixed(2)}`}
                        >
                          {cell.correlation.toFixed(2)}
                        </div>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="mt-4 flex items-center justify-center space-x-4 text-xs">
              <span className="text-text-muted">Strong Positive</span>
              <div className="flex space-x-1">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgba(0, 255, 136, 0.8)' }}></div>
                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgba(0, 255, 136, 0.4)' }}></div>
              </div>
              <span className="text-text-muted">Strong Negative</span>
              <div className="flex space-x-1">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgba(255, 0, 128, 0.4)' }}></div>
                <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgba(255, 0, 128, 0.8)' }}></div>
              </div>
              <span className="text-text-muted">No Correlation</span>
            </div>
          </motion.div>

        </div>
      </section>
    </div>
  );
};

export default AdvancedAnalytics;
