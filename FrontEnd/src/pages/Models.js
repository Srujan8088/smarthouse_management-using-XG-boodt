import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ModelViewer from '../components/ModelViewer';
import { getApplianceUsageStats } from '../constants/appliances';
import Appliance3DViewer from '../components/Appliance3DViewer';
import { X } from 'lucide-react';
const Models = () => {
  const [activeTab, setActiveTab] = useState('3d-models');
  const [modelPerformance, setModelPerformance] = useState([]);
  const [appliances, setAppliances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppliance, setSelectedAppliance] = useState(null);

  // Load model and appliance data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      
      try {
        // Simulate API call for model performance data
        const performanceData = await new Promise(resolve => 
          setTimeout(() => resolve([
            { model: 'XGBoost', accuracy: 0.94, precision: 0.91, recall: 0.89, f1_score: 0.90, speed: 'Fast', memory: 'Low' },
            { model: 'LightGBM', accuracy: 0.92, precision: 0.88, recall: 0.91, f1_score: 0.89, speed: 'Very Fast', memory: 'Low' },
            { model: 'Neural Network', accuracy: 0.89, precision: 0.85, recall: 0.87, f1_score: 0.86, speed: 'Slow', memory: 'High' },
            { model: 'Random Forest', accuracy: 0.87, precision: 0.84, recall: 0.83, f1_score: 0.83, speed: 'Medium', memory: 'Medium' },
            { model: 'SVM', accuracy: 0.85, precision: 0.82, recall: 0.81, f1_score: 0.81, speed: 'Medium', memory: 'Medium' },
            { model: 'Linear Regression', accuracy: 0.78, precision: 0.75, recall: 0.74, f1_score: 0.74, speed: 'Very Fast', memory: 'Very Low' }
          ]), 1000)
        );
        
        // Get appliance data from our centralized list
        const applianceStats = getApplianceUsageStats().map(appliance => ({
          ...appliance,
          image: `/images/appliances/${appliance.id}.png`,
          currentUsage: `${appliance.dailyConsumption.toFixed(1)} kWh`,
          currentCost: `₹${(appliance.dailyConsumption * 6).toFixed(2)}`,
          predictions: [
            { 
              days: 30, 
              usage: `${(appliance.dailyConsumption * 30).toFixed(0)} kWh`, 
              cost: `₹${(appliance.dailyConsumption * 30 * 6).toFixed(2)}`
            },
            { 
              days: 60, 
              usage: `${(appliance.dailyConsumption * 60).toFixed(0)} kWh`, 
              cost: `₹${(appliance.dailyConsumption * 60 * 6).toFixed(2)}`
            },
            { 
              days: 90, 
              usage: `${(appliance.dailyConsumption * 90).toFixed(0)} kWh`, 
              cost: `₹${(appliance.dailyConsumption * 90 * 6).toFixed(2)}`
            }
          ]
        }));

        setModelPerformance(performanceData);
        setAppliances(applianceStats);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="pt-16 md:pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 border-2 border-accent-primary/20 rounded-full"></div>
            <div className="absolute inset-0 border-2 border-transparent border-t-accent-primary rounded-full animate-spin"></div>
          </div>
          <div className="space-y-1">
            <div className="text-lg text-text-primary font-semibold">Loading AI Model Dashboard...</div>
            <div className="text-sm text-text-muted">Analyzing model performance • Comparing algorithms • 94% complete</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 md:pt-20 min-h-screen bg-dark-bg">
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
              🤖 <span className="text-gradient">AI Model Management</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Comprehensive AI model comparison, performance analysis, and real-time optimization
            </p>
          </motion.div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-2 bg-dark-card rounded-lg p-1 border border-dark-border">
              {[
                { id: '3d-models', name: '3D Models', icon: '🏠' },
                { id: 'ai-models', name: 'AI Models', icon: '🧠' },
                { id: 'performance', name: 'Performance', icon: '📊' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-3 rounded-md text-sm font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-accent-primary text-dark-bg shadow-lg shadow-accent-primary/30'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {tab.icon} {tab.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tab Content */}
      <section className="section-padding">
        <div className="container-custom">

         

          {/* 3D Models Tab */}
          {activeTab === '3d-models' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] items-start"
            >
              <div className="space-y-6">
                <div>
                  <p className="uppercase tracking-widest text-xs text-accent-primary/80 mb-2">Architectural Visualization</p>
                  <h2 className="text-3xl font-display font-bold text-text-primary">
                        Immersive 3D Experience
                  </h2>
                </div>

                <p className="text-text-secondary leading-relaxed max-w-2xl">
                  Navigate through this 3D model with our interactive 3D viewer. 
                  Experience the space from every perspective with smooth rotation, zoom, and pan controls. 
                  The detailed rendering showcases the design's unique character and spatial relationships.
                </p>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="bg-dark-card/70 border border-accent-primary/30 shadow-lg shadow-accent-primary/10 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-text-primary mb-3">Navigation Controls</h3>
                    <ul className="space-y-2 text-sm text-text-secondary">
                      <li className="pl-2">Drag with left mouse button to orbit</li>
                      <li className="pl-2">Scroll to zoom in/out</li>
                      <li className="pl-2">Right-click + drag to pan across the scene</li>
                    </ul>
                  </div>

                  <div className="bg-dark-card/70 border border-accent-secondary/30 shadow-lg shadow-accent-secondary/10 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-text-primary mb-3">Model Insights</h3>
                    <ul className="space-y-2 text-sm text-text-secondary">
                      <li className="pl-2">Optimized lighting enhances structural depth</li>
                      <li className="pl-2">Floor surface provides spatial orientation</li>
                      <li className="pl-2">Built for GLB/GLTF assets exported from Blender/SketchUp</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="card p-0 overflow-hidden border border-dark-border/70 bg-dark-surface">
                <ModelViewer modelPath="/models/villa.glb" />
              </div>

              {/* Appliance Usage Section */}
              <div className="mt-12 w-full">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-display font-bold text-text-primary">Appliance Energy Usage</h3>
                  <div className="text-sm text-text-secondary">Click on any appliance to view details</div>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  {appliances.map((appliance, index) => (
                    <div 
                      key={index} 
                      className="group bg-dark-card/70 hover:bg-dark-card/90 border border-dark-border/50 hover:border-accent-primary/50 rounded-lg p-4 transition-all duration-300 cursor-pointer"
                      onClick={() => setSelectedAppliance(appliance)}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          <Appliance3DViewer 
                            applianceId={appliance.id}
                            name={appliance.name}
                            interactive={false}
                            className="group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h4 className="text-lg font-semibold text-text-primary">{appliance.name}</h4>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-accent-primary">{appliance.currentUsage}</div>
                              <div className="text-sm text-text-secondary">{appliance.currentCost} (Daily)</div>
                            </div>
                          </div>
                          
                          <div className="mt-4 grid grid-cols-3 gap-4">
                            {appliance.predictions.map((prediction, idx) => (
                              <div key={idx} className="bg-dark-surface/50 p-3 rounded-lg">
                                <div className="text-sm text-text-secondary mb-1">{prediction.days} Days</div>
                                <div className="text-text-primary font-medium">{prediction.usage}</div>
                                <div className="text-accent-secondary text-sm">{prediction.cost}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Appliance Detail Modal */}
              <AnimatePresence>
                {selectedAppliance && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
                    onClick={() => setSelectedAppliance(null)}
                  >
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="relative bg-dark-card rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                      onClick={e => e.stopPropagation()}
                    >
                      <button 
                        onClick={() => setSelectedAppliance(null)}
                        className="absolute right-4 top-4 text-text-secondary hover:text-text-primary transition-colors p-1 z-10"
                      >
                        <X size={24} />
                      </button>
                      
                      <div className="grid md:grid-cols-2 gap-8 p-6">
                        <div className="h-96">
                          <Appliance3DViewer 
                            applianceId={selectedAppliance.id}
                            name={selectedAppliance.name}
                            interactive={true}
                            className="h-full w-full"
                            cameraControls={true}
                          />
                        </div>
                        
                        <div>
                          <h3 className="text-2xl font-bold text-text-primary mb-4">
                            {selectedAppliance.name}
                          </h3>
                          
                          <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-dark-surface/50 p-4 rounded-lg">
                              <div className="text-sm text-text-secondary mb-1">Daily Usage</div>
                              <div className="text-2xl font-bold text-accent-primary">
                                {selectedAppliance.currentUsage}
                              </div>
                              <div className="text-sm text-text-secondary mt-1">
                                {selectedAppliance.currentCost}/day
                              </div>
                            </div>
                            
                            <div className="bg-dark-surface/50 p-4 rounded-lg">
                              <div className="text-sm text-text-secondary mb-1">Power Rating</div>
                              <div className="text-2xl font-bold text-accent-secondary">
                                {selectedAppliance.powerRating || 'N/A'}
                              </div>
                              <div className="text-sm text-text-secondary mt-1">
                                {selectedAppliance.voltage || 'N/A'}
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-4">
                            <h4 className="font-semibold text-text-primary">Projected Usage</h4>
                            <div className="space-y-3">
                              {selectedAppliance.predictions?.map((prediction, idx) => (
                                <div key={idx} className="flex justify-between items-center">
                                  <span className="text-text-secondary">{prediction.days} days</span>
                                  <div className="text-right">
                                    <div className="text-text-primary">{prediction.usage}</div>
                                    <div className="text-sm text-text-secondary">{prediction.cost}</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* AI Models Tab */}
          {activeTab === 'ai-models' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              {/* Model Comparison Header */}
              <div className="card">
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
                        <th className="text-center py-3 px-4 text-text-secondary font-medium">Speed</th>
                        <th className="text-center py-3 px-4 text-text-secondary font-medium">Memory</th>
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
                              model.speed === 'Very Fast' ? 'bg-green-500/20 text-green-400' :
                              model.speed === 'Fast' ? 'bg-blue-500/20 text-blue-400' :
                              model.speed === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {model.speed}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              model.memory === 'Very Low' ? 'bg-green-500/20 text-green-400' :
                              model.memory === 'Low' ? 'bg-blue-500/20 text-blue-400' :
                              model.memory === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {model.memory}
                            </span>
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
              </div>

              {/* Model Performance Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card">
                  <h3 className="text-lg font-semibold text-text-primary mb-4">📊 Accuracy Comparison</h3>
                  <div className="space-y-3">
                    {modelPerformance.map((model, index) => (
                      <div key={model.model} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-text-primary">{model.model}</span>
                          <span className="text-accent-primary font-medium">{(model.accuracy * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-dark-border rounded-full h-2">
                          <div
                            className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary transition-all duration-1000"
                            style={{ width: `${model.accuracy * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <h3 className="text-lg font-semibold text-text-primary mb-4">⚡ Speed vs Memory Trade-off</h3>
                  <div className="space-y-3">
                    {modelPerformance.map((model, index) => (
                      <div key={model.model} className="flex items-center justify-between p-3 bg-dark-card rounded-lg">
                        <div>
                          <div className="text-text-primary font-medium">{model.model}</div>
                          <div className="text-xs text-text-muted">{model.speed} • {model.memory} Memory</div>
                        </div>
                        <div className="text-right">
                          <div className="text-accent-primary font-bold">{(model.accuracy * 100).toFixed(1)}%</div>
                          <div className="text-xs text-text-muted">Accuracy</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Performance Tab */}
          {activeTab === 'performance' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              {/* Real-time Performance Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-text-secondary">API Response Time</h3>
                    <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <span className="text-green-400 text-lg">⚡</span>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-text-primary mb-1">127ms</div>
                  <div className="text-sm text-green-400">Excellent</div>
                  <div className="w-full bg-dark-border rounded-full h-1 mt-2">
                    <div className="w-1/5 h-full bg-gradient-to-r from-green-400 to-accent-primary"></div>
                  </div>
                </div>

                <div className="card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-text-secondary">Model Inference</h3>
                    <div className="w-8 h-8 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                      <span className="text-accent-primary text-lg">🧠</span>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-text-primary mb-1">45ms</div>
                  <div className="text-sm text-accent-primary">Real-time</div>
                  <div className="w-full bg-dark-border rounded-full h-1 mt-2">
                    <div className="w-1/12 h-full bg-gradient-to-r from-accent-primary to-accent-secondary"></div>
                  </div>
                </div>

                <div className="card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-text-secondary">Data Processing</h3>
                    <div className="w-8 h-8 bg-accent-secondary/20 rounded-lg flex items-center justify-center">
                      <span className="text-accent-secondary text-lg">📊</span>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-text-primary mb-1">98.2%</div>
                  <div className="text-sm text-accent-secondary">Throughput</div>
                  <div className="w-full bg-dark-border rounded-full h-1 mt-2">
                    <div className="w-full h-full bg-gradient-to-r from-accent-secondary to-accent-tertiary"></div>
                  </div>
                </div>

                <div className="card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-text-secondary">System Health</h3>
                    <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <span className="text-green-400 text-lg">💚</span>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-text-primary mb-1">99.9%</div>
                  <div className="text-sm text-green-400">Uptime</div>
                  <div className="w-full bg-dark-border rounded-full h-1 mt-2">
                    <div className="w-full h-full bg-gradient-to-r from-green-400 to-accent-primary"></div>
                  </div>
                </div>
              </div>

              {/* System Resource Monitoring */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-text-primary">🔧 System Resource Monitoring</h3>
                  <div className="flex items-center space-x-2 text-sm text-text-muted">
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                    <span>All Systems Operational</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text-primary">CPU Usage</span>
                      <span className="text-sm text-accent-primary font-medium">23%</span>
                    </div>
                    <div className="w-full bg-dark-border rounded-full h-3">
                      <div className="w-1/4 h-full bg-gradient-to-r from-accent-primary to-accent-secondary rounded-full"></div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text-primary">Memory Usage</span>
                      <span className="text-sm text-accent-secondary font-medium">67%</span>
                    </div>
                    <div className="w-full bg-dark-border rounded-full h-3">
                      <div className="w-2/3 h-full bg-gradient-to-r from-accent-secondary to-accent-tertiary rounded-full"></div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text-primary">Network I/O</span>
                      <span className="text-sm text-accent-tertiary font-medium">45%</span>
                    </div>
                    <div className="w-full bg-dark-border rounded-full h-3">
                      <div className="w-1/2 h-full bg-gradient-to-r from-accent-tertiary to-accent-primary rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Timeline */}
              <div className="card">
                <h3 className="text-lg font-semibold text-text-primary mb-4">📈 Real-time Performance Timeline</h3>
                <div className="space-y-4">
                  {['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'].map((time, index) => (
                    <div key={time} className="flex items-center space-x-4">
                      <div className="w-12 text-sm text-text-muted">{time}</div>
                      <div className="flex-1 grid grid-cols-4 gap-2">
                        {[1,2,3,4].map(metric => (
                          <div key={metric} className="h-8 bg-dark-border rounded flex items-end justify-center">
                            <div
                              className="w-full bg-gradient-to-t from-accent-primary to-accent-secondary rounded-b transition-all duration-500"
                              style={{ height: `${Math.random() * 100}%` }}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="w-16 text-xs text-text-muted text-right">
                        {Math.floor(Math.random() * 200 + 100)}ms
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Pipeline Health */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-text-primary">🔄 AI Pipeline Health</h3>
                  <div className="flex items-center space-x-2 text-sm text-text-muted">
                    <div className="w-3 h-3 bg-accent-primary rounded-full animate-pulse"></div>
                    <span>Pipeline Active</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-dark-card rounded-lg border border-dark-border">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                      <div>
                        <div className="text-text-primary font-medium">Data Ingestion</div>
                        <div className="text-xs text-text-muted">Real-time data collection</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-400 font-medium">98.5%</div>
                      <div className="text-xs text-text-muted">Success Rate</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-dark-card rounded-lg border border-dark-border">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-accent-primary rounded-full animate-pulse"></div>
                      <div>
                        <div className="text-text-primary font-medium">Model Inference</div>
                        <div className="text-xs text-text-muted">XGBoost predictions</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-accent-primary font-medium">45ms</div>
                      <div className="text-xs text-text-muted">Avg Response</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-dark-card rounded-lg border border-dark-border">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-accent-secondary rounded-full animate-pulse"></div>
                      <div>
                        <div className="text-text-primary font-medium">Anomaly Detection</div>
                        <div className="text-xs text-text-muted">Isolation Forest analysis</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-accent-secondary font-medium">89%</div>
                      <div className="text-xs text-text-muted">Detection Rate</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-dark-card rounded-lg border border-dark-border">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-accent-tertiary rounded-full animate-pulse"></div>
                      <div>
                        <div className="text-text-primary font-medium">Recommendation Engine</div>
                        <div className="text-xs text-text-muted">AI-powered suggestions</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-accent-tertiary font-medium">91%</div>
                      <div className="text-xs text-text-muted">Accuracy</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Flow Visualization */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-text-primary">🌊 Data Flow Visualization</h3>
                  <div className="flex items-center space-x-2 text-sm text-text-muted">
                    <div className="w-3 h-3 bg-accent-primary rounded-full animate-pulse"></div>
                    <span>Live Data Stream</span>
                  </div>
                </div>

                <div className="relative bg-dark-card rounded-lg p-6 border border-dark-border">
                  {/* Flow Diagram */}
                  <div className="flex items-center justify-between space-x-8">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-accent-primary/20 rounded-full flex items-center justify-center mb-2 mx-auto">
                        <span className="text-accent-primary">📡</span>
                      </div>
                      <div className="text-xs text-text-primary font-medium">Smart Meters</div>
                      <div className="text-xs text-text-muted">Data Source</div>
                    </div>

                    <div className="flex-1 relative">
                      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary to-accent-secondary transform -translate-y-1/2"></div>
                      <div className="absolute top-1/2 left-1/4 transform -translate-y-1/2">
                        <div className="w-3 h-3 bg-accent-primary rounded-full animate-pulse"></div>
                      </div>
                      <div className="absolute top-1/2 left-1/2 transform -translate-y-1/2">
                        <div className="w-3 h-3 bg-accent-secondary rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
                      </div>
                      <div className="absolute top-1/2 left-3/4 transform -translate-y-1/2">
                        <div className="w-3 h-3 bg-accent-tertiary rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="w-12 h-12 bg-accent-secondary/20 rounded-full flex items-center justify-center mb-2 mx-auto">
                        <span className="text-accent-secondary">🧠</span>
                      </div>
                      <div className="text-xs text-text-primary font-medium">AI Engine</div>
                      <div className="text-xs text-text-muted">Processing</div>
                    </div>

                    <div className="flex-1 relative">
                      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-secondary to-accent-tertiary transform -translate-y-1/2"></div>
                      <div className="absolute top-1/2 left-1/4 transform -translate-y-1/2">
                        <div className="w-3 h-3 bg-accent-secondary rounded-full animate-pulse" style={{animationDelay: '1.5s'}}></div>
                      </div>
                      <div className="absolute top-1/2 left-1/2 transform -translate-y-1/2">
                        <div className="w-3 h-3 bg-accent-tertiary rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
                      </div>
                      <div className="absolute top-1/2 left-3/4 transform -translate-y-1/2">
                        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '2.5s'}}></div>
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="w-12 h-12 bg-green-400/20 rounded-full flex items-center justify-center mb-2 mx-auto">
                        <span className="text-green-400">📊</span>
                      </div>
                      <div className="text-xs text-text-primary font-medium">Dashboard</div>
                      <div className="text-xs text-text-muted">Real-time</div>
                    </div>
                  </div>

                  {/* Flow Metrics */}
                  <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                    <div className="text-xs">
                      <div className="text-accent-primary font-medium">2.3 MB/s</div>
                      <div className="text-text-muted">Data Rate</div>
                    </div>
                    <div className="text-xs">
                      <div className="text-accent-secondary font-medium">45ms</div>
                      <div className="text-text-muted">Latency</div>
                    </div>
                    <div className="text-xs">
                      <div className="text-green-400 font-medium">99.9%</div>
                      <div className="text-text-muted">Reliability</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </section>
    </div>
  );
};

export default Models;