import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import smartHouseService from '../services/smartHouseService';
import EnergyChart from '../components/EnergyChart';

const SmartHouse = () => {
  const [usageData, setUsageData] = useState([]);
  const [applianceData, setApplianceData] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState(30);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [usage, appliances, anomalyData] = await Promise.all([
        smartHouseService.getUsageData(selectedPeriod),
        smartHouseService.getApplianceData(),
        smartHouseService.getAnomalies()
      ]);
      setUsageData(usage);
      setApplianceData(appliances);
      setAnomalies(anomalyData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Calculate summary statistics
  const { latestUsage, totalUsage, averageUsage, totalCost } = useMemo(() => {
    if (usageData.length === 0) {
      return {
        latestUsage: { usage: 0, cost: 0 },
        totalUsage: 0,
        averageUsage: 0,
        totalCost: 0
      };
    }

    const latest = usageData[usageData.length - 1] || {};
    const total = usageData.reduce((sum, day) => sum + (day.usage || 0), 0);
    const avg = usageData.length > 0 ? total / usageData.length : 0;
    const cost = usageData.reduce((sum, day) => sum + (day.cost || 0), 0);

    return {
      latestUsage: {
        usage: latest.usage || 0,
        cost: latest.cost || 0
      },
      totalUsage: total,
      averageUsage: avg,
      totalCost: cost
    };
  }, [usageData]);

  if (loading) {
    return (
      <div className="pt-16 md:pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading SmartHouse data...</p>
        </div>
      </div>
    );
  }

  // Using memoized values from useMemo above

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
              🏠 AI-Powered <span className="text-gradient">SmartHouse</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Monitor, analyze, and optimize your home energy consumption with advanced AI insights
            </p>
          </motion.div>

          {/* Period Selector */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-2 bg-dark-card rounded-lg p-1 border border-dark-border">
              {[7, 30, 90].map((days, index) => {
                const getButtonStyles = (days) => {
                  switch(days) {
                    case 7:
                      return { 
                        active: { 
                          backgroundColor: '#3b82f6', 
                          color: '#ffffff',
                          transform: 'scale(1.05)',
                          boxShadow: '0 10px 25px rgba(59, 130, 246, 0.3)'
                        },
                        activeClass: 'shadow-lg',
                        inactive: 'text-text-secondary hover:text-white border border-transparent'
                      };
                    case 30:
                      return { 
                        active: { 
                          backgroundColor: '#00ff88', 
                          color: '#0a0a0a',
                          transform: 'scale(1.05)',
                          boxShadow: '0 10px 25px rgba(0, 255, 136, 0.3)'
                        },
                        activeClass: 'shadow-lg',
                        inactive: 'text-text-secondary hover:text-dark-bg border border-transparent'
                      };
                    case 90:
                      return { 
                        active: { 
                          backgroundColor: '#8b5cf6', 
                          color: '#ffffff',
                          transform: 'scale(1.05)',
                          boxShadow: '0 10px 25px rgba(139, 92, 246, 0.3)'
                        },
                        activeClass: 'shadow-lg',
                        inactive: 'text-text-secondary hover:text-white border border-transparent'
                      };
                    default:
                      return { 
                        active: { 
                          backgroundColor: '#00ff88', 
                          color: '#0a0a0a',
                          transform: 'scale(1.05)',
                          boxShadow: '0 10px 25px rgba(0, 255, 136, 0.3)'
                        },
                        activeClass: 'shadow-lg',
                        inactive: 'text-text-secondary hover:text-text-primary'
                      };
                  }
                };
                
                const styles = getButtonStyles(days);
                
                return (
                  <button
                    key={days}
                    onClick={() => setSelectedPeriod(days)}
                    className={`px-6 py-3 rounded-md text-sm font-medium transition-all duration-300 ${
                      selectedPeriod === days ? styles.activeClass : styles.inactive
                    }`}
                    style={selectedPeriod === days ? styles.active : {}}
                  >
                    {days} Days
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Key Metrics */}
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
                <h3 className="text-sm font-medium text-text-secondary">Today's Usage</h3>
                <div className="w-8 h-8 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                  <span className="text-accent-primary text-lg">⚡</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                {latestUsage.usage.toFixed(2)} kWh
              </div>
              <div className="text-sm text-text-muted">
                ₹{latestUsage.cost.toFixed(2)}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-secondary">Period Total</h3>
                <div className="w-8 h-8 bg-accent-secondary/20 rounded-lg flex items-center justify-center">
                  <span className="text-accent-secondary text-lg">📊</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                {totalUsage.toFixed(1)} kWh
              </div>
              <div className="text-sm text-text-muted">
                ₹{totalCost.toFixed(2)}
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
                  <span className="text-accent-tertiary text-lg">📈</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                {averageUsage.toFixed(2)} kWh
              </div>
              <div className="text-sm text-text-muted">
                ₹{smartHouseService.calculateCost(averageUsage).toFixed(2)}/day
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-secondary">Anomalies</h3>
                <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center">
                  <span className="text-red-400 text-lg">⚠️</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary mb-1">
                {anomalies.length}
              </div>
              <div className="text-sm text-text-muted">
                {anomalies.length > 0 ? 'Issues detected' : 'All normal'}
              </div>
            </motion.div>
          </div>

          {/* Usage Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="card mb-12"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">Energy Usage Trend</h2>
              <div className="flex items-center space-x-2 text-sm text-text-muted">
                <div className="w-3 h-3 bg-accent-primary rounded-full"></div>
                <span>Daily Usage (kWh)</span>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-8 border-2 border-gray-300 shadow-lg chart-container report-box">
              <div className="report-content">
                {/* Chart title and metadata */}
                <div className="mb-6 w-full">
                  <div className="text-center text-xl font-bold text-gray-800 mb-2">
                    Daily Energy Consumption Analysis
                  </div>
                  <div className="text-center text-sm text-gray-600">
                    Source: Smart Meter Data · Sampling: Daily Totals · Updated: {new Date().toLocaleDateString()}
                  </div>
                </div>

                {/* Chart.js line chart */}
                <div className="relative bg-white border border-gray-200 rounded-xl p-4 md:p-6 shadow-inner" style={{ minHeight: '360px' }}>
                  <EnergyChart data={usageData} />
                </div>

                {/* Summary Statistics */}
                <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                  {(() => {
                    const data = usageData.slice(-7);
                    const values = data.map(d => d.usage);
                    const mean = values.reduce((a, b) => a + b, 0) / values.length;
                    const max = Math.max(...values);
                    const min = Math.min(...values);
                    const total = values.reduce((a, b) => a + b, 0);
                    const trend = values[values.length - 1] - values[0];

                    return [
                      { label: 'Average', value: `${mean.toFixed(1)} kWh`, color: 'text-blue-600' },
                      { label: 'Total', value: `${total.toFixed(1)} kWh`, color: 'text-green-600' },
                      { label: 'Range', value: `${min.toFixed(1)} - ${max.toFixed(1)} kWh`, color: 'text-purple-600' },
                      { label: 'Trend', value: `${trend > 0 ? '+' : ''}${trend.toFixed(1)} kWh`, color: trend > 0 ? 'text-red-600' : 'text-green-600' }
                    ].map((stat, index) => (
                      <div key={index} className="text-center">
                        <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
                        <div className={`text-sm font-bold ${stat.color}`}>{stat.value}</div>
                      </div>
                    ));
                  })()}
                </div>

                {/* Data Quality and Accessibility Info */}
                <div className="mt-4 text-xs text-gray-500 space-y-1">
                  <div>• Measurement accuracy: ±0.1 kWh | Data refreshed nightly at 00:00 UTC</div>
                  <div>• Trend line highlights gradual changes | Tooltip shows exact values</div>
                  <div>• Screen-reader friendly summary; detailed CSV export available on request</div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex justify-between text-xs text-text-muted">
              <span>{usageData[0]?.date}</span>
              <span>{usageData[usageData.length - 1]?.date}</span>
            </div>

          </motion.div>

          {/* Appliance Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="card mb-12"
          >
            <h2 className="text-xl font-semibold text-text-primary mb-6">Appliance Breakdown</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {applianceData.map((appliance, index) => {
                const dailyUsage = (latestUsage.usage * appliance.share) / 100;
                const dailyCost = smartHouseService.calculateCost(dailyUsage);
                
                return (
                  <div key={index} className="bg-dark-card rounded-lg p-4 border border-dark-border">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium text-text-primary">{appliance.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        appliance.status === 'normal' 
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {appliance.status}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted">Share:</span>
                        <span className="text-text-primary">{appliance.share.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted">Daily Usage:</span>
                        <span className="text-text-primary">{dailyUsage.toFixed(2)} kWh</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted">Daily Cost:</span>
                        <span className="text-text-primary">₹{dailyCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-text-muted">Efficiency:</span>
                        <span className={`${appliance.efficiency >= 85 ? 'text-green-400' : 'text-yellow-400'}`}>
                          {appliance.efficiency}%
                        </span>
                      </div>
                    </div>
                    
                    {/* Usage bar */}
                    <div className="mt-3">
                      <div className="w-full bg-dark-border rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-accent-primary to-accent-secondary h-2 rounded-full"
                          style={{ width: `${appliance.share}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Anomalies Section */}
          {anomalies.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="card mb-12"
            >
              <h2 className="text-xl font-semibold text-text-primary mb-6">Recent Anomalies</h2>
              
              <div className="space-y-4">
                {anomalies.map((anomaly, index) => (
                  <div key={index} className="flex items-start space-x-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-red-400 text-sm">⚠️</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-text-primary">{anomaly.appliance}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          anomaly.severity === 'high' 
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {anomaly.severity}
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary mb-2">{anomaly.reason}</p>
                      <div className="flex items-center space-x-4 text-xs text-text-muted">
                        <span>Date: {smartHouseService.formatDate(anomaly.date)}</span>
                        <span>Usage: {anomaly.usage} kWh (Expected: {anomaly.expected} kWh)</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <Link to="/forecasting" className="card card-hover group">
              <div className="text-center">
                <div className="w-12 h-12 bg-accent-primary/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="text-accent-primary text-2xl">🔮</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">AI Forecasting</h3>
                <p className="text-text-secondary text-sm">
                  Predict future energy usage with advanced machine learning models
                </p>
              </div>
            </Link>

            <Link to="/whatif" className="card card-hover group">
              <div className="text-center">
                <div className="w-12 h-12 bg-accent-secondary/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="text-accent-secondary text-2xl">🤔</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">What-If Analysis</h3>
                <p className="text-text-secondary text-sm">
                  Simulate different scenarios and optimize your energy consumption
                </p>
              </div>
            </Link>

            <Link to="/analytics" className="card card-hover group">
              <div className="text-center">
                <div className="w-12 h-12 bg-accent-tertiary/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="text-accent-tertiary text-2xl">📊</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">Advanced Analytics</h3>
                <p className="text-text-secondary text-sm">
                  Deep insights, recommendations, and appliance profiling
                </p>
              </div>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default SmartHouse;
