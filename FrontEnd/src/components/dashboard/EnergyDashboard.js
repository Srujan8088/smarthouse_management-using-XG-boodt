import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Line } from 'react-chartjs-2';
import { 
  FiZap, 
  FiDroplet, 
  FiSun, 
  FiAward, 
  FiCheckCircle,
  FiThermometer,
  FiHome,
  FiTrendingUp
} from 'react-icons/fi';
import { useEnergyData } from '../../hooks/useEnergyData';
import StatCard from './StatCard';
import TwinEventTimeline from '../TwinEventTimeline';
import TwinCustomization from '../TwinCustomization';
import TwinApiIntegration from '../TwinApiIntegration';

const EnergyDashboard = () => {
  const {
    simulationData,
    recommendations,
    userStats,
    isLoading,
    error,
    formatPower,
    formatEnergy
  } = useEnergyData();
const [notifications, setNotifications] = useState([]);

  // Chart data for energy consumption
  const chartData = useMemo(() => ({
    labels: Array(24).fill(0).map((_, i) => `${i}:00`),
    datasets: [{
      label: 'Energy Consumption (kWh)',
      data: Array(24).fill(0).map(() => Math.random() * 10 + 2),
      borderColor: '#4CAF50',
      backgroundColor: 'rgba(76, 175, 80, 0.1)',
      tension: 0.4,
      fill: true
    }]
  }), []);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { 
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleFont: { size: 14 },
        bodyFont: { size: 13 },
        padding: 12,
        callbacks: {
          label: (context) => {
            return ` ${context.parsed.y.toFixed(2)} kWh`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#6B7280' }
      },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(209, 213, 219, 0.3)' },
        ticks: { 
          color: '#6B7280',
          callback: (value) => `${value} kWh`
        },
        title: {
          display: true,
          text: 'Energy (kWh)',
          color: '#6B7280',
          font: { weight: '500' }
        }
      }
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    }
  }), []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading energy data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center p-6 max-w-md mx-auto bg-red-50 rounded-lg">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-red-600 mb-2">Error Loading Data</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 p-4 md:p-6">
      {/* Header */}
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Energy Dashboard</h1>
        <p className="text-gray-600">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </header>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard 
          icon={<FiZap className="text-yellow-500" />} 
          title="Current Usage" 
          value={formatPower(simulationData.currentPower)}
          change="+2.5%"
          changeType="increase"
        />
        <StatCard 
          icon={<FiDroplet className="text-blue-500" />} 
          title="Daily Consumption" 
          value={formatEnergy(simulationData.dailyConsumption)}
          change="-1.2%"
          changeType="decrease"
        />
        <StatCard 
          icon={<FiSun className="text-orange-500" />} 
          title="Monthly Usage" 
          value={formatEnergy(simulationData.monthlyConsumption)}
          change="-3.8%"
          changeType="decrease"
        />
        <StatCard 
          icon={<FiAward className="text-green-500" />} 
          title="Efficiency Score" 
          value={`${simulationData.efficiencyScore}/100`}
          change="+5"
          changeType="increase"
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Energy Consumption</h2>
            <div className="flex space-x-2">
              <button className="px-3 py-1 text-sm bg-gray-100 rounded-md">Day</button>
              <button className="px-3 py-1 text-sm text-gray-500 hover:bg-gray-100 rounded-md">Week</button>
              <button className="px-3 py-1 text-sm text-gray-500 hover:bg-gray-100 rounded-md">Month</button>
            </div>
          </div>
          <div className="h-64">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>
        
        {/* Recommendations */}
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <FiCheckCircle className="mr-2 text-green-500" />
              Recommended Actions
            </h2>
            <div className="space-y-3">
              {recommendations.length > 0 ? (
                recommendations.map((rec, index) => (
                  <div key={index} className="p-3 bg-blue-50 rounded-md border border-blue-100">
                    <h3 className="font-medium text-blue-800">{rec.title}</h3>
                    <p className="text-sm text-blue-600">{rec.description}</p>
                    <div className="mt-2 text-xs text-blue-500">
                      {rec.personalizedSavings && (
                        <span className="inline-block mr-3">💡 {rec.personalizedSavings}</span>
                      )}
                      <span>🏆 {rec.reward} pts</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No recommendations available. Check back later!</p>
              )}
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button className="p-3 bg-green-50 text-green-700 rounded-md text-sm font-medium hover:bg-green-100 transition-colors">
                <FiSun className="inline-block mr-1" /> Solar Mode
              </button>
              <button className="p-3 bg-blue-50 text-blue-700 rounded-md text-sm font-medium hover:bg-blue-100 transition-colors">
                <FiThermometer className="inline-block mr-1" /> Set Schedule
              </button>
              <button className="p-3 bg-purple-50 text-purple-700 rounded-md text-sm font-medium hover:bg-purple-100 transition-colors">
                <FiHome className="inline-block mr-1" /> Home Mode
              </button>
              <button className="p-3 bg-yellow-50 text-yellow-700 rounded-md text-sm font-medium hover:bg-yellow-100 transition-colors">
                <FiTrendingUp className="inline-block mr-1" /> View Report
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Bottom Section */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appliance Usage */}
        <div className="lg:col-span-2 bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Appliance Usage</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {simulationData.appliances.map((appliance, index) => {
              const dailyUsage = (appliance.usage || 0).toFixed(2);
              const dailyCost = (dailyUsage * 4.15).toFixed(2); // Assuming ₹4.15 per kWh
              const efficiency = appliance.efficiency || 0;
              const share = ((appliance.usage || 0) / Math.max(1, simulationData.dailyConsumption) * 100).toFixed(1);
              
              return (
                <div key={index} className="p-4 bg-gray-50 rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-medium text-gray-900">{appliance.name}</h3>
                    <div className="text-sm font-medium text-blue-600">
                      {formatPower(appliance.power || 0)}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 mb-3">
                    <div className="space-y-1">
                      <div className="text-xs text-gray-500">Share</div>
                      <div className="font-medium">{share}%</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-gray-500">Daily Usage</div>
                      <div className="font-medium">{dailyUsage} kWh</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-gray-500">Daily Cost</div>
                      <div className="font-medium">₹{dailyCost}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-gray-500">Efficiency</div>
                      <div 
                        className={`font-medium ${
                          efficiency > 80 ? 'text-green-600' : 
                          efficiency > 60 ? 'text-blue-600' : 'text-red-600'
                        }`}
                      >
                        {efficiency}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className="h-2.5 rounded-full" 
                      style={{ 
                        width: `${Math.min(100, (appliance.power / 3000) * 100)}%`,
                        backgroundColor: 
                          efficiency > 80 ? '#10B981' : 
                          efficiency > 60 ? '#3B82F6' : '#EF4444'
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Gamification */}
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Your Progress</h2>
            {userStats && (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Level {userStats.level}</span>
                    <span>{userStats.points} pts</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className="bg-green-500 h-2.5 rounded-full" 
                      style={{ width: `${userStats.levelProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {Math.round(userStats.levelProgress)}% to next level
                  </p>
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-blue-50 rounded">
                    <div className="text-2xl font-bold text-blue-600">{userStats.streak}</div>
                    <div className="text-xs text-gray-500">Day Streak</div>
                  </div>
                  <div className="p-2 bg-green-50 rounded">
                    <div className="text-2xl font-bold text-green-600">{userStats.energySaved.toFixed(1)}</div>
                    <div className="text-xs text-gray-500">kWh Saved</div>
                  </div>
                  <div className="p-2 bg-purple-50 rounded">
                    <div className="text-2xl font-bold text-purple-600">{userStats.achievementsCompleted}</div>
                    <div className="text-xs text-gray-500">Achievements</div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Weather */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Weather</h2>
            <div className="flex items-center justify-between">
              <div className="text-5xl font-bold">{Math.round(simulationData.temperature)}°C</div>
              <div className="text-right">
                <div className="text-2xl font-medium">Sunny</div>
                <div className="text-gray-500">Feels like {Math.round(simulationData.temperature + 2)}°C</div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="grid grid-cols-4 gap-2 text-center">
                {Array(4).fill(0).map((_, i) => {
                  const hour = new Date();
                  hour.setHours(hour.getHours() + i * 3);
                  return (
                    <div key={i} className="p-2">
                      <div className="text-sm font-medium">{hour.getHours()}:00</div>
                      <div className="text-2xl my-1">☀️</div>
                      <div className="text-sm font-medium">
                        {Math.round(simulationData.temperature + (Math.random() * 4 - 2))}°C
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Notifications */}
      <AnimatePresence>
        {notifications.map(notification => (
          <motion.div
            key={notification.id}
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="fixed bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg max-w-xs z-50"
            style={{ width: '320px' }}
            role="alert"
            aria-live="polite"
          >
            <div className="flex items-start">
              <span className="text-2xl mr-3 mt-0.5" aria-hidden="true">{notification.icon}</span>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{notification.title}</h4>
                <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
              </div>
              <button 
                onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
                className="ml-2 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Dismiss notification"
              >
                ✕
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

// Mock data for digital twin events
const mockEvents = [
  { date: new Date(), title: 'Anomaly Detected', description: 'High usage detected for Air Conditioner', severity: 'high' },
  { date: new Date(Date.now() - 86400000), title: 'Efficiency Drop', description: 'Refrigerator efficiency below threshold', severity: 'medium' },
  { date: new Date(Date.now() - 2*86400000), title: 'Normal Operation', description: 'All systems nominal', severity: 'low' }
];

const DigitalTwinExtensions = () => {
  const [rules, setRules] = useState([
    { attribute: 'temp', operator: '>', value: '10', alertMsg: 'Temperature too high!' }
  ]);
  
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 p-4 md:p-6">
      {/* Digital Twin Timeline */}
      <div className="mt-10">
        <TwinEventTimeline events={mockEvents} />
      </div>
      
      {/* Customization Section */}
      <div className="mt-10">
        <TwinCustomization onAddRule={rule => setRules(prev => [...prev, rule])} />
        <div className="bg-white rounded shadow p-4 mb-4">
          <h4 className="font-semibold mb-2">Active Rules</h4>
          <ul className="list-disc list-inside text-sm">
            {rules.map((rule, i) => (
              <li key={i}>{`${rule.attribute} ${rule.operator} ${rule.value} → ${rule.alertMsg}`}</li>
            ))}
          </ul>
        </div>
      </div>
      
      {/* API/Integration Section */}
      <div className="mt-10">
        <TwinApiIntegration />
      </div>
    </div>
  );
};

export default EnergyDashboard;