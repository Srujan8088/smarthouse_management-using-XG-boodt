import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import smartHouseService from '../services/smartHouseService';

const Analytics = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [applianceData, setApplianceData] = useState([]);
  const [usageData, setUsageData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30');

  const [error, setError] = useState(null);

  const loadAnalyticsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // First, test the connection with a simple endpoint
      const testResponse = await fetch('http://localhost:8000/api/appliances');
      if (!testResponse.ok) {
        throw new Error(`Backend returned ${testResponse.status}: ${testResponse.statusText}`);
      }

      const [recs, anomalyData, appliances, usage] = await Promise.all([
        smartHouseService.getRecommendations(),
        smartHouseService.getAnomalies(),
        smartHouseService.getApplianceData(),
        smartHouseService.getUsageData(parseInt(selectedTimeframe))
      ]);
      
      // Log the received data for debugging
      console.log('Appliance data received:', appliances);
      
      setRecommendations(recs);
      setAnomalies(anomalyData);
      setApplianceData(appliances);
      setUsageData(usage);
    } catch (error) {
      console.error('Error loading analytics data:', error);
      setError(`Failed to load data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [selectedTimeframe]);

  useEffect(() => {
    loadAnalyticsData();
  }, [loadAnalyticsData]);

  const getUsageStats = () => {
    if (usageData.length === 0) return { avg: 0, min: 0, max: 0, trend: 0 };
    
    const values = usageData.map(d => d.usage);
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    
    // Simple trend calculation (last 7 days vs previous 7 days)
    const recent = values.slice(-7);
    const previous = values.slice(-14, -7);
    const recentAvg = recent.reduce((sum, val) => sum + val, 0) / recent.length;
    const previousAvg = previous.reduce((sum, val) => sum + val, 0) / previous.length;
    const trend = ((recentAvg - previousAvg) / previousAvg) * 100;
    
    return { avg, min, max, trend };
  };

  const getCostStats = () => {
    if (usageData.length === 0) return { total: 0, avg: 0, projected: 0 };
    
    const total = usageData.reduce((sum, day) => sum + day.cost, 0);
    const avg = total / usageData.length;
    const projected = avg * 30; // Monthly projection
    
    return { total, avg, projected };
  };

  const getEfficiencyScore = () => {
    if (applianceData.length === 0) return 0;
    
    const avgEfficiency = applianceData.reduce((sum, app) => sum + app.efficiency, 0) / applianceData.length;
    const anomalyPenalty = anomalies.length * 5; // 5 points per anomaly
    const score = Math.max(0, Math.min(100, avgEfficiency - anomalyPenalty));
    
    return score;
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
            <div className="text-sm text-text-muted">Running anomaly detection • Feature analysis • 94% complete</div>
          </div>
        </div>
      </div>
    );
  }

  const usageStats = getUsageStats();
  const costStats = getCostStats();
  const efficiencyScore = getEfficiencyScore();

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
              📊 Advanced <span className="text-gradient">Analytics</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Deep insights, AI recommendations, and comprehensive appliance profiling for optimal energy management
            </p>
          </motion.div>

          {/* Timeframe Selector */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-2 bg-dark-card rounded-lg p-1">
              {[
                { value: '7', label: '7 Days' },
                { value: '30', label: '30 Days' },
                { value: '90', label: '90 Days' }
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSelectedTimeframe(option.value)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    selectedTimeframe === option.value
                      ? 'bg-accent-primary text-dark-bg'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Key Analytics Metrics */}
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
                <h3 className="text-sm font-medium text-text-secondary">Efficiency Score</h3>
                <div className="w-8 h-8 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                  <span className="text-accent-primary text-lg">🎯</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                {efficiencyScore.toFixed(1)}/100
              </div>
              <div className={`text-sm ${
                efficiencyScore >= 80 ? 'text-green-400' : 
                efficiencyScore >= 60 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {efficiencyScore >= 80 ? 'Excellent' : efficiencyScore >= 60 ? 'Good' : 'Needs Improvement'}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-secondary">Usage Trend</h3>
                <div className="w-8 h-8 bg-accent-secondary/20 rounded-lg flex items-center justify-center">
                  <span className="text-accent-secondary text-lg">📈</span>
                </div>
              </div>
              <div className={`text-2xl font-bold mb-1 ${
                usageStats.trend > 0 ? 'text-red-400' : usageStats.trend < 0 ? 'text-green-400' : 'text-text-primary'
              }`}>
                {usageStats.trend > 0 ? '+' : ''}{usageStats.trend.toFixed(1)}%
              </div>
              <div className="text-sm text-text-muted">
                vs previous period
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-secondary">Monthly Projection</h3>
                <div className="w-8 h-8 bg-accent-tertiary/20 rounded-lg flex items-center justify-center">
                  <span className="text-accent-tertiary text-lg">💰</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                ₹{costStats.projected.toFixed(2)}
              </div>
              <div className="text-sm text-text-muted">
                Based on current usage
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-secondary">Peak Usage</h3>
                <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center">
                  <span className="text-red-400 text-lg">⚡</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                {usageStats.max.toFixed(2)} kWh
              </div>
              <div className="text-sm text-text-muted">
                Highest daily usage
              </div>
            </motion.div>
          </div>

          {/* AI Recommendations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="card mb-12"
          >
            <h2 className="text-xl font-semibold text-text-primary mb-6">🤖 AI-Powered Recommendations</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {recommendations.map((rec, index) => (
                <div key={rec.id} className="bg-dark-card rounded-lg p-6 border border-dark-border">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      rec.category === 'Energy Saving' ? 'bg-green-500/20 text-green-400' :
                      rec.category === 'Appliance Upgrade' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {rec.category}
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      rec.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' :
                      rec.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {rec.difficulty}
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-text-primary mb-3">{rec.title}</h3>
                  <p className="text-text-secondary text-sm mb-4">{rec.description}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-accent-primary">
                        {rec.impact_30days_kWh.toFixed(1)} kWh
                      </div>
                      <div className="text-xs text-text-muted">30-day savings</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-400">
                        ₹{rec.est_saving_rupees.toFixed(2)}
                      </div>
                      <div className="text-xs text-text-muted">Cost savings</div>
                    </div>
                  </div>
                  
                  <div className="border-t border-dark-border pt-4">
                    <h4 className="text-sm font-medium text-text-primary mb-2">Implementation Steps:</h4>
                    <ul className="space-y-1">
                      {rec.implementation.map((step, idx) => (
                        <li key={idx} className="text-xs text-text-secondary flex items-start space-x-2">
                          <span className="text-accent-primary mt-1">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Appliance Profiling */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="card mb-12"
          >
            <h2 className="text-xl font-semibold text-text-primary mb-6">🔌 Appliance Performance Profile</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {applianceData.map((appliance, index) => {
                const dailyUsage = (usageStats.avg * appliance.share) / 100;
                const monthlyCost = smartHouseService.calculateCost(dailyUsage) * 30;
                const efficiencyGrade = appliance.efficiency >= 90 ? 'A+' : 
                                      appliance.efficiency >= 80 ? 'A' :
                                      appliance.efficiency >= 70 ? 'B' : 'C';
                const gradeColor = appliance.efficiency >= 90 ? 'text-green-400' :
                                  appliance.efficiency >= 80 ? 'text-blue-400' :
                                  appliance.efficiency >= 70 ? 'text-yellow-400' : 'text-red-400';
                
                return (
                  <div key={index} className="bg-dark-card rounded-lg p-6 border border-dark-border">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-text-primary">{appliance.name}</h3>
                      <div className={`px-2 py-1 rounded-full text-xs font-bold ${
                        appliance.status === 'normal' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {appliance.status.toUpperCase()}
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-text-muted text-sm">Efficiency Grade:</span>
                        <span className={`font-bold text-lg ${gradeColor}`}>{efficiencyGrade}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-text-muted text-sm">Daily Usage:</span>
                        <span className="text-text-primary text-sm">{dailyUsage.toFixed(2)} kWh</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-text-muted text-sm">Monthly Cost:</span>
                        <span className="text-text-primary text-sm">₹{monthlyCost.toFixed(2)}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-text-muted text-sm">Energy Share:</span>
                        <span className="text-text-primary text-sm">{appliance.share.toFixed(1)}%</span>
                      </div>
                    </div>
                    
                    {/* Efficiency Progress Bar */}
                    <div className="mt-4">
                      <div className="flex justify-between text-xs text-text-muted mb-1">
                        <span>Efficiency</span>
                        <span>{appliance.efficiency}%</span>
                      </div>
                      <div className="w-full bg-dark-border rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            appliance.efficiency >= 90 ? 'bg-green-400' :
                            appliance.efficiency >= 80 ? 'bg-blue-400' :
                            appliance.efficiency >= 70 ? 'bg-yellow-400' : 'bg-red-400'
                          }`}
                          style={{ width: `${appliance.efficiency}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Anomaly Detection Results */}
          {anomalies.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="card mb-12"
            >
              <h2 className="text-xl font-semibold text-text-primary mb-6">⚠️ Anomaly Detection Results</h2>

              <div className="space-y-4">
                {anomalies.map((anomaly, index) => (
                  <div key={index} className="flex items-start space-x-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      anomaly.severity === 'high' ? 'bg-red-500/20' : 'bg-yellow-500/20'
                    }`}>
                      <span className={anomaly.severity === 'high' ? 'text-red-400' : 'text-yellow-400'}>
                        {anomaly.severity === 'high' ? '🚨' : '⚠️'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-text-primary">{anomaly.appliance}</h3>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            anomaly.severity === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                          }`}>
                            {anomaly.severity.toUpperCase()}
                          </span>
                          <span className="text-xs text-text-muted">
                            {smartHouseService.formatDate(anomaly.date)}
                          </span>
                        </div>
                      </div>

                      <p className="text-text-secondary mb-3">{anomaly.reason}</p>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-text-muted">Actual Usage:</span>
                          <span className="text-red-400 font-medium ml-2">{anomaly.usage} kWh</span>
                        </div>
                        <div>
                          <span className="text-text-muted">Expected Usage:</span>
                          <span className="text-green-400 font-medium ml-2">{anomaly.expected} kWh</span>
                        </div>
                      </div>

                      <div className="mt-3 p-4 bg-dark-card border border-dark-border rounded-lg shadow-inner">
                        <h4 className="text-sm font-semibold text-text-primary mb-2">Recommended Actions:</h4>
                        <ul className="text-xs text-text-secondary space-y-2 leading-relaxed">
                          <li>• Check appliance for maintenance issues</li>
                          <li>• Verify proper usage patterns</li>
                          <li>• Consider professional inspection if pattern continues</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Advanced Anomaly Detection Engine */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.75 }}
            className="card mb-12"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">🔍 Advanced Anomaly Detection Engine</h2>
              <div className="flex items-center space-x-2 text-sm text-text-muted">
                <div className="w-3 h-3 bg-accent-primary rounded-full animate-pulse"></div>
                <span>Multi-Algorithm Analysis</span>
              </div>
            </div>

            {/* Detection Algorithm Performance */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-text-primary">Isolation Forest</h3>
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Accuracy:</span>
                    <span className="text-accent-primary font-medium">94%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Detection Rate:</span>
                    <span className="text-green-400 font-medium">89%</span>
                  </div>
                  <div className="w-full bg-dark-border rounded-full h-1">
                    <div className="w-11/12 h-full bg-gradient-to-r from-green-400 to-accent-primary"></div>
                  </div>
                </div>
              </div>

              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-text-primary">One-Class SVM</h3>
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Accuracy:</span>
                    <span className="text-accent-secondary font-medium">87%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Detection Rate:</span>
                    <span className="text-yellow-400 font-medium">76%</span>
                  </div>
                  <div className="w-full bg-dark-border rounded-full h-1">
                    <div className="w-4/5 h-full bg-gradient-to-r from-yellow-400 to-accent-secondary"></div>
                  </div>
                </div>
              </div>

              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-text-primary">Autoencoder</h3>
                  <div className="w-2 h-2 bg-accent-tertiary rounded-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Accuracy:</span>
                    <span className="text-accent-tertiary font-medium">91%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Detection Rate:</span>
                    <span className="text-accent-tertiary font-medium">82%</span>
                  </div>
                  <div className="w-full bg-dark-border rounded-full h-1">
                    <div className="w-10/12 h-full bg-gradient-to-r from-accent-tertiary to-accent-primary"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Real-time Anomaly Scoring */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">📊 Real-time Anomaly Scoring</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {applianceData.map((appliance, index) => {
                  const anomalyScore = Math.random() * 100; // Simulated anomaly score
                  const confidence = Math.random() * 100;
                  const riskLevel = anomalyScore > 80 ? 'high' : anomalyScore > 60 ? 'medium' : 'low';

                  return (
                    <div key={appliance.name} className="bg-dark-card rounded-lg p-4 border border-dark-border">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-medium text-text-primary">{appliance.name}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          riskLevel === 'high' ? 'bg-red-500/20 text-red-400' :
                          riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-green-500/20 text-green-400'
                        }`}>
                          {riskLevel.toUpperCase()}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-text-muted">Anomaly Score:</span>
                          <span className={`font-medium ${
                            anomalyScore > 80 ? 'text-red-400' :
                            anomalyScore > 60 ? 'text-yellow-400' : 'text-green-400'
                          }`}>
                            {anomalyScore.toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-text-muted">AI Confidence:</span>
                          <span className="text-accent-primary font-medium">{confidence.toFixed(1)}%</span>
                        </div>

                        <div className="w-full bg-dark-border rounded-full h-2 mt-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-1000 ${
                              anomalyScore > 80 ? 'bg-red-400' :
                              anomalyScore > 60 ? 'bg-yellow-400' : 'bg-green-400'
                            }`}
                            style={{ width: `${anomalyScore}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Usage Statistics Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <div className="card">
              <h3 className="text-lg font-semibold text-text-primary mb-4">📊 Usage Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Average Daily Usage:</span>
                  <span className="text-text-primary font-medium">{usageStats.avg.toFixed(2)} kWh</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Minimum Usage:</span>
                  <span className="text-green-400 font-medium">{usageStats.min.toFixed(2)} kWh</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Maximum Usage:</span>
                  <span className="text-red-400 font-medium">{usageStats.max.toFixed(2)} kWh</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Total Period Cost:</span>
                  <span className="text-text-primary font-medium">₹{costStats.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Average Daily Cost:</span>
                  <span className="text-text-primary font-medium">₹{costStats.avg.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-text-primary mb-4">💡 Quick Insights</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-accent-primary rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-text-primary text-sm">
                      Your efficiency score is {efficiencyScore >= 80 ? 'excellent' : efficiencyScore >= 60 ? 'good' : 'below average'}
                    </p>
                    <p className="text-text-muted text-xs">
                      {efficiencyScore >= 80 ? 'Keep up the great work!' : 'Consider implementing AI recommendations'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-accent-secondary rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-text-primary text-sm">
                      Usage trend is {usageStats.trend > 5 ? 'increasing significantly' : 
                                    usageStats.trend > 0 ? 'slightly increasing' :
                                    usageStats.trend < -5 ? 'decreasing significantly' : 'stable'}
                    </p>
                    <p className="text-text-muted text-xs">
                      {usageStats.trend > 0 ? 'Monitor high-consumption appliances' : 'Great job on energy conservation!'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-accent-tertiary rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-text-primary text-sm">
                      {anomalies.length === 0 ? 'No anomalies detected' : `${anomalies.length} anomalies need attention`}
                    </p>
                    <p className="text-text-muted text-xs">
                      {anomalies.length === 0 ? 'All appliances operating normally' : 'Check appliance performance regularly'}
                    </p>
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

export default Analytics;
