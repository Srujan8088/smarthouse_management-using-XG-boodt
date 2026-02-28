import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import smartHouseService from '../services/smartHouseService';

const WhatIf = () => {
  const [applianceData, setApplianceData] = useState([]);
  const [adjustments, setAdjustments] = useState({});
  const [scenarioResults, setScenarioResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activePreset, setActivePreset] = useState('');

  // Optimization state
  const calculateAdjustedEfficiency = (appliances) => {
    const totalBase = appliances.reduce((sum, app) => sum + (app.base_kWh || 0), 0);
    if (totalBase === 0) return 0.7; // Default efficiency if no data
    
    let weightedEfficiency = 0;
    let totalWeight = 0;

    appliances.forEach(app => {
      const weight = (app.base_kWh || 0) / totalBase;
      const adjustment = adjustments[app.name] || 0;
      const adjustedEfficiency = Math.max(0.6, (app.efficiency || 0.8) * (1 + (adjustment / 200)));
      weightedEfficiency += adjustedEfficiency * weight;
      totalWeight += weight;
    });

    return totalWeight > 0 ? Math.min(1, weightedEfficiency / totalWeight) : 0.7;
  };

  const calculateComfortImpact = (appliances) => {
    // Higher adjustments reduce comfort, but not linearly
    const comfortImpact = appliances.reduce((impact, app) => {
      const adjustmentFactor = Math.abs(app.adjustment) / 100;
      const appImpact = adjustmentFactor * (app.baseConsumption / 100);
      return impact - appImpact;
    }, 0);

    // Convert to percentage (0-1 range) with minimum comfort of 60%
    return Math.max(0.6, 1 + (comfortImpact * 0.5));
  };

  const [optimization, setOptimization] = useState({
    isRunning: true,
    generation: 0,
    totalGenerations: 1000,
    bestFitness: 0,
    populationDiversity: 0.9,
    mutationRate: 0.15,
    convergence: 0,
    scores: { 
      cost: 0.7, 
      comfort: 0.7, 
      efficiency: 0.7 
    },
    alternatives: [
      { 
        name: 'Max Savings Path', 
        savings: 0, 
        comfortImpact: -6, 
        implementation: 'Easy', 
        selected: true 
      },
      { 
        name: 'Balanced Path', 
        savings: 0, 
        comfortImpact: 2, 
        implementation: 'Medium', 
        selected: false 
      }
    ]
  });

  const loadApplianceData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await smartHouseService.getApplianceData();
      
      // Map the backend response to the expected format
      const formattedData = data.map(item => ({
        name: item.name,
        base_kWh: item.base_kWh || 0,
        efficiency: item.efficiency || 0,
        baseShare: item.baseShare || item.share || 0  // Use share if baseShare is not available
      }));
      
      setApplianceData(formattedData);

      // Initialize adjustments to 0 for all appliances
      const initialAdjustments = {};
      formattedData.forEach(appliance => {
        initialAdjustments[appliance.name] = 0;
      });
      setAdjustments(initialAdjustments);
    } catch (error) {
      console.error('Error loading appliance data:', error);
      // Provide default data when backend is not available
      const defaultData = [
        { name: 'Air Conditioner', base_kWh: 10, efficiency: 86, baseShare: 35 },
        { name: 'Refrigerator', base_kWh: 5, efficiency: 91, baseShare: 25 },
        { name: 'Lights', base_kWh: 3, efficiency: 81, baseShare: 15 },
        { name: 'Washing Machine', base_kWh: 2, efficiency: 89, baseShare: 10 },
        { name: 'TV/Entertainment', base_kWh: 2, efficiency: 87, baseShare: 10 },
        { name: 'Others', base_kWh: 3, efficiency: 74, baseShare: 5 }
      ];
      setApplianceData(defaultData);
      
      const initialAdjustments = {};
      defaultData.forEach(appliance => {
        initialAdjustments[appliance.name] = 0;
      });
      setAdjustments(initialAdjustments);
    } finally {
      setLoading(false);
    }
  }, []);

  // Simulate optimization progress
  useEffect(() => {
    if (!optimization.isRunning) return;

    const interval = setInterval(() => {
      setOptimization(prev => {
        const newGen = Math.min(prev.generation + 5, prev.totalGenerations);
        const progress = newGen / prev.totalGenerations;

        // Calculate base values based on appliance adjustments
        const adjustedEfficiency = calculateAdjustedEfficiency(applianceData);
        const comfortScore = calculateComfortImpact(applianceData);

        // Calculate cost score based on adjustments (higher adjustments = higher savings)
        const totalAdjustment = applianceData.reduce((sum, app) => sum + Math.abs(adjustments[app.name]), 0);
        const maxPossibleAdjustment = applianceData.length * 200; // 200% max per appliance
        const costScore = Math.min(1, 0.7 + (totalAdjustment / maxPossibleAdjustment) * 0.3);

        return {
          ...prev,
          generation: newGen,
          convergence: Math.min(100, Math.floor(progress * 100)),
          bestFitness: Math.max(prev.bestFitness, 900 + (Math.random() * 100)),
          populationDiversity: Math.max(0.1, 0.9 - (progress * 0.8)),
          mutationRate: 0.1 + (0.2 * (1 - progress)),
          scores: {
            cost: costScore,
            comfort: comfortScore,
            efficiency: adjustedEfficiency
          },
          alternatives: [
            {
              ...prev.alternatives[0],
              savings: Math.floor(progress * 1500),
              comfortImpact: -6
            },
            {
              ...prev.alternatives[1],
              savings: Math.floor(progress * 1000),
              comfortImpact: 2
            }
          ],
          isRunning: newGen < prev.totalGenerations
        };
      });
    }, 100);

    return () => clearInterval(interval);
  }, [optimization.isRunning, applianceData, adjustments]);

  // Start optimization when component mounts
  useEffect(() => {
    loadApplianceData();
    setOptimization(prev => ({ ...prev, isRunning: true }));
  }, [loadApplianceData]);

  const calculateScenario = useCallback(() => {
    if (!applianceData || !Array.isArray(applianceData) || applianceData.length === 0) {
      return {
        results: [],
        totals: {
          base_kWh: 0,
          scenario_kWh: 0,
          total_cost: 0,
          savings: 0
        }
      };
    }
    
    let baseTotal = 0;
    let scenarioTotal = 0;
    let totalSavings = 0;
    
    const results = applianceData.map(appliance => {
      const adjustment = adjustments?.[appliance?.name] || 0;
      const base_kWh = parseFloat(appliance?.base_kWh) || 0;
      const scenario_kWh = base_kWh * (1 + adjustment / 100);
      const cost_rupees = scenario_kWh * 8.5; // Assuming 8.5 rupees per kWh
      
      baseTotal += base_kWh;
      scenarioTotal += scenario_kWh;
      totalSavings += (base_kWh - scenario_kWh) * 8.5; // Calculate savings in rupees
      
      return {
        name: appliance?.name || 'Unknown Appliance',
        base_kWh: base_kWh,
        scenario_kWh: scenario_kWh,
        cost_rupees: cost_rupees,
        adjustment_percent: adjustment
      };
    });
    
    return {
      results: results || [],
      totals: {
        base_kWh: baseTotal || 0,
        scenario_kWh: scenarioTotal || 0,
        total_cost: (scenarioTotal * 8.5) || 0, // Total cost in rupees
        savings: ((baseTotal - scenarioTotal) * 8.5) || 0 // Total savings in rupees
      }
    };
  }, [applianceData, adjustments]);

  const hasAdjustments = useMemo(() => Object.keys(adjustments).length > 0, [adjustments]);
  
  // Calculate scenario results when adjustments or appliance data changes
  useEffect(() => {
    if (applianceData.length) {
      const results = calculateScenario();
      setScenarioResults(results);
    }
  }, [applianceData, adjustments, calculateScenario]);

  useEffect(() => {
    if (hasAdjustments) {
      calculateScenario();
    }
  }, [hasAdjustments, calculateScenario]);

  const handleAdjustmentChange = (applianceName, value) => {
    setAdjustments(prev => ({
      ...prev,
      [applianceName]: parseInt(value)
    }));
  };

  const resetAdjustments = () => {
    const resetAdjustments = {};
    applianceData.forEach(appliance => {
      resetAdjustments[appliance.name] = 0;
    });
    setAdjustments(resetAdjustments);
  };

  const applyPreset = (presetName) => {
    let presetAdjustments = {};
    
    switch (presetName) {
      case 'energy_saver':
        applianceData.forEach(appliance => {
          if (appliance.name === 'Air Conditioner') presetAdjustments[appliance.name] = -20;
          else if (appliance.name === 'Lights') presetAdjustments[appliance.name] = -30;
          else if (appliance.name === 'TV/Entertainment') presetAdjustments[appliance.name] = -25;
          else presetAdjustments[appliance.name] = -10;
        });
        break;
      case 'summer_mode':
        applianceData.forEach(appliance => {
          if (appliance.name === 'Air Conditioner') presetAdjustments[appliance.name] = 40;
          else if (appliance.name === 'Refrigerator') presetAdjustments[appliance.name] = 15;
          else presetAdjustments[appliance.name] = 0;
        });
        break;
      case 'work_from_home':
        applianceData.forEach(appliance => {
          if (appliance.name === 'Air Conditioner') presetAdjustments[appliance.name] = 25;
          else if (appliance.name === 'Lights') presetAdjustments[appliance.name] = 20;
          else if (appliance.name === 'TV/Entertainment') presetAdjustments[appliance.name] = 50;
          else presetAdjustments[appliance.name] = 10;
        });
        break;
      default:
        presetAdjustments = adjustments;
    }
    
    setAdjustments(presetAdjustments);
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
            <div className="text-lg text-text-primary font-semibold">AI Processing What-If Analysis...</div>
            <div className="text-sm text-text-muted">Loading appliance data • Running optimization algorithms • 94% complete</div>
          </div>
        </div>
      </div>
    );
  }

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
              🤔 What-If <span className="text-gradient">Scenario Analysis</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Simulate different usage patterns and see the impact on your energy consumption and costs
            </p>
          </motion.div>

          {/* Date Selector and Presets */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
            <div className="flex items-center space-x-4">
              <label className="text-text-secondary">Analysis Date:</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input-field"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-text-secondary text-sm">Quick Presets:</span>
              <button
                onClick={() => {
                  setActivePreset('energy_saver');
                  applyPreset('energy_saver');
                }}
                style={{
                  backgroundColor: activePreset === 'energy_saver' ? '#2563eb' : '#16a34a',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  border: 'none',
                  outline: 'none'
                }}
                onMouseOver={e => {
                  if (activePreset !== 'energy_saver') {
                    e.target.style.backgroundColor = '#15803d';
                  }
                }}
                onMouseOut={e => {
                  if (activePreset !== 'energy_saver') {
                    e.target.style.backgroundColor = '#16a34a';
                  }
                }}
              >
                Energy Saver
              </button>
              <button
                onClick={() => {
                  setActivePreset('summer_mode');
                  applyPreset('summer_mode');
                }}
                style={{
                  backgroundColor: activePreset === 'summer_mode' ? '#2563eb' : '#16a34a',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  border: 'none',
                  outline: 'none',
                  margin: '0 0.25rem'
                }}
                onMouseOver={e => {
                  if (activePreset !== 'summer_mode') {
                    e.target.style.backgroundColor = '#15803d';
                  }
                }}
                onMouseOut={e => {
                  if (activePreset !== 'summer_mode') {
                    e.target.style.backgroundColor = '#16a34a';
                  }
                }}
              >
                Summer Mode
              </button>
              <button
                onClick={() => {
                  setActivePreset('work_from_home');
                  applyPreset('work_from_home');
                }}
                style={{
                  backgroundColor: activePreset === 'work_from_home' ? '#2563eb' : '#16a34a',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  border: 'none',
                  outline: 'none',
                  margin: '0 0.25rem'
                }}
                onMouseOver={e => {
                  if (activePreset !== 'work_from_home') {
                    e.target.style.backgroundColor = '#15803d';
                  }
                }}
                onMouseOut={e => {
                  if (activePreset !== 'work_from_home') {
                    e.target.style.backgroundColor = '#16a34a';
                  }
                }}
              >
                Work From Home
              </button>
              <button
                onClick={() => {
                  setActivePreset('');
                  resetAdjustments();
                }}
                style={{
                  backgroundColor: !activePreset ? '#2563eb' : '#16a34a',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  border: 'none',
                  outline: 'none',
                  margin: '0 0.25rem'
                }}
                onMouseOver={e => {
                  if (activePreset) {
                    e.target.style.backgroundColor = '#15803d';
                  }
                }}
                onMouseOut={e => {
                  if (activePreset) {
                    e.target.style.backgroundColor = '#16a34a';
                  } else {
                    e.target.style.backgroundColor = '#2563eb';
                  }
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Adjustment Controls */}
      <section className="section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="card mb-8"
          >
            <h2 className="text-xl font-semibold text-text-primary">Adjust Appliance Usage</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {applianceData.map((appliance, index) => {
                const adjustment = adjustments[appliance.name] || 0;
                const adjustmentColor = adjustment > 0 ? 'text-red-400' : adjustment < 0 ? 'text-green-400' : 'text-text-primary';
                
                return (
                  <div key={index} className="bg-dark-card rounded-lg p-4 border border-dark-border">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-text-primary">{appliance.name}</h3>
                      <span className={`text-sm font-medium ${adjustmentColor}`}>
                        {adjustment > 0 ? '+' : ''}{adjustment}%
                      </span>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-text-muted mb-2">
                        <span>-100%</span>
                        <span>+200%</span>
                      </div>
                      <input
                        type="range"
                        min="-100"
                        max="200"
                        step="5"
                        value={adjustment}
                        onChange={(e) => handleAdjustmentChange(appliance.name, e.target.value)}
                        className="w-full h-2 bg-dark-border rounded-lg appearance-none cursor-pointer slider"
                      />
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-text-muted">Base Share:</span>
                        <span className="text-text-primary">
                          {appliance?.baseShare?.toFixed?.(1) || '0.0'}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-muted">Efficiency:</span>
                        <span className={appliance.efficiency >= 85 ? 'text-green-400' : 'text-yellow-400'}>
                          {appliance.efficiency}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Advanced AI Optimization Engine */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="card mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">🧬 AI Optimization Engine</h2>
              <div className="flex items-center space-x-2 text-sm text-text-muted">
                <div className="w-3 h-3 bg-accent-primary rounded-full animate-pulse"></div>
                <span>Real-time Processing</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="text-sm text-text-muted mb-2">Algorithm</div>
                <div className="text-text-primary font-medium">Genetic Algorithm</div>
                <div className="w-full bg-dark-border rounded-full h-2 mt-2">
                  <div 
                    className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary transition-all duration-300"
                    style={{ width: `${optimization.convergence}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="text-sm text-text-muted mb-2">Convergence</div>
                <div className="text-text-primary font-medium">{optimization.convergence}% Complete</div>
                <div className="w-full bg-dark-border rounded-full h-2 mt-2">
                  <div 
                    className="h-full bg-gradient-to-r from-accent-secondary to-accent-tertiary transition-all duration-300"
                    style={{ width: `${optimization.convergence}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="text-sm text-text-muted mb-2">Iterations</div>
                <div className="text-text-primary font-medium">
                  {optimization.generation.toLocaleString()}/{optimization.totalGenerations.toLocaleString()}
                </div>
                <div className="text-xs text-text-muted mt-1">
                  Est. {Math.ceil((optimization.totalGenerations - optimization.generation) * 0.2)}s remaining
                </div>
              </div>

              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="text-sm text-text-muted mb-2">Best Solution</div>
                <div className="text-green-400 font-medium">
                  ₹{optimization.bestFitness.toFixed(0)}/month
                </div>
                <div className="text-xs text-text-muted mt-1">Optimal savings</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">Multi-objective Optimization Progress</span>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-text-muted">Cost vs Comfort vs Efficiency</span>
                  <div className="w-20 h-1 bg-dark-border rounded-full overflow-hidden">
                    <div className="w-3/4 h-full bg-gradient-to-r from-accent-primary to-accent-secondary"></div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-dark-card/50 rounded-lg p-3">
                  <div className="text-xs text-text-muted">Cost Score</div>
                  <div className="text-accent-primary font-medium">
                    {optimization.scores.cost.toFixed(2)}
                  </div>
                </div>
                <div className="bg-dark-card/50 rounded-lg p-3">
                  <div className="text-xs text-text-muted">Comfort Score</div>
                  <div className="text-accent-secondary font-medium">
                    {optimization.scores.comfort.toFixed(2)}
                  </div>
                </div>
                <div className="bg-dark-card/50 rounded-lg p-3">
                  <div className="text-xs text-text-muted">Efficiency Score</div>
                  <div className="text-accent-tertiary font-medium">
                    {optimization.scores.efficiency.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Advanced Cost Optimization Simulator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="card mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">🧬 Cost Optimization Simulator</h2>
              <div className="flex items-center space-x-2 text-sm text-text-muted">
                <div className="w-3 h-3 bg-accent-primary rounded-full animate-pulse"></div>
                <span>Genetic Algorithm Engine</span>
              </div>
            </div>

            {/* Optimization Progress */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-text-primary">Population Evolution</h3>
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Generation:</span>
                    <span className="text-accent-primary font-medium">
                      {optimization.generation.toLocaleString()}/{optimization.totalGenerations.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Best Fitness:</span>
                    <span className="text-green-400 font-medium">₹{optimization.bestFitness.toFixed(0)}</span>
                  </div>
                  <div className="w-full bg-dark-border rounded-full h-2 mt-2">
                    <div 
                      className="h-full bg-gradient-to-r from-green-400 to-accent-primary transition-all duration-1000"
                      style={{ width: `${(optimization.generation / optimization.totalGenerations) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-text-primary">Convergence Rate</h3>
                  <div className="w-2 h-2 bg-accent-secondary rounded-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Fitness Delta:</span>
                    <span className="text-accent-secondary font-medium">
                      -{(1 - optimization.scores.cost).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Est. Convergence:</span>
                    <span className="text-yellow-400 font-medium">
                      {Math.ceil((optimization.totalGenerations - optimization.generation) * 0.2)}s
                    </span>
                  </div>
                  <div className="w-full bg-dark-border rounded-full h-2 mt-2">
                    <div 
                      className="h-full bg-gradient-to-r from-accent-secondary to-accent-tertiary transition-all duration-300"
                      style={{ width: `${optimization.convergence}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-text-primary">Diversity Index</h3>
                  <div className="w-2 h-2 bg-accent-tertiary rounded-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Population Diversity:</span>
                    <span className="text-accent-tertiary font-medium">
                      {optimization.populationDiversity.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-text-muted">Mutation Rate:</span>
                    <span className="text-accent-tertiary font-medium">
                      {optimization.mutationRate.toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full bg-dark-border rounded-full h-2 mt-2">
                    <div 
                      className="h-full bg-gradient-to-r from-accent-tertiary to-accent-primary transition-all duration-300"
                      style={{ width: `${optimization.populationDiversity * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Optimization Results */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">🎯 Optimization Results</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-dark-card/50 rounded-lg p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-400 mb-1">
                      ₹{optimization.alternatives[0].savings}
                    </div>
                    <div className="text-xs text-text-muted mb-2">Optimal Monthly Savings</div>
                    <div className="w-full bg-dark-border rounded-full h-1">
                      <div 
                        className="h-full bg-gradient-to-r from-green-400 to-accent-primary transition-all duration-500"
                        style={{ width: `${optimization.scores.cost * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="bg-dark-card/50 rounded-lg p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent-secondary mb-1">
                      {Math.floor(optimization.scores.comfort * 100)}%
                    </div>
                    <div className="text-xs text-text-muted mb-2">Comfort Maintained</div>
                    <div className="w-full bg-dark-border rounded-full h-1">
                      <div 
                        className="h-full bg-gradient-to-r from-accent-secondary to-accent-tertiary transition-all duration-500"
                        style={{ width: `${optimization.scores.comfort * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="bg-dark-card/50 rounded-lg p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent-tertiary mb-1">
                      {Math.floor(optimization.scores.efficiency * 100)}%
                    </div>
                    <div className="text-xs text-text-muted mb-2">Efficiency Score</div>
                    <div className="w-full bg-dark-border rounded-full h-1">
                      <div 
                        className="h-full bg-gradient-to-r from-accent-tertiary to-accent-primary transition-all duration-500"
                        style={{ width: `${optimization.scores.efficiency * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Alternative Solutions */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-text-primary">🔄 Alternative Optimization Paths</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {optimization.alternatives.map((alt, idx) => (
                    <div 
                      key={idx}
                      className={`bg-dark-card rounded-lg p-4 border ${
                        alt.selected 
                          ? 'border-accent-primary' 
                          : 'border-dark-border hover:border-accent-primary/50 transition-colors cursor-pointer'
                      }`}
                      onClick={() => {
                        setOptimization(prev => ({
                          ...prev,
                          alternatives: prev.alternatives.map(a => ({
                            ...a,
                            selected: a.name === alt.name
                          }))
                        }));
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="text-sm font-medium text-text-primary">{alt.name}</h5>
                        <span 
                          className={`px-2 py-1 text-xs rounded-full ${
                            alt.selected 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-blue-500/20 text-blue-400'
                          }`}
                        >
                          {alt.selected ? 'Recommended' : 'Alternative'}
                        </span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-text-muted">Monthly Savings:</span>
                          <span className={alt.selected ? 'text-green-400' : 'text-accent-primary'}>
                            ₹{alt.savings}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-muted">Comfort Impact:</span>
                          <span className={alt.comfortImpact >= 0 ? 'text-green-400' : 'text-yellow-400'}>
                            {alt.comfortImpact > 0 ? '+' : ''}{alt.comfortImpact}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-muted">Implementation:</span>
                          <span className="text-text-primary font-medium">{alt.implementation}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Results */}
          {scenarioResults && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"
            >
              {/* Summary Cards */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-text-secondary">Baseline Usage</h3>
                  <div className="w-8 h-8 bg-gray-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-gray-400 text-lg">📊</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-text-primary mb-1">
                  {scenarioResults.totals.base_kWh.toFixed(2)} kWh
                </div>
                <div className="text-sm text-text-muted">
                  ₹{smartHouseService.calculateCost(scenarioResults.totals.base_kWh).toFixed(2)}
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-text-secondary">Scenario Usage</h3>
                  <div className="w-8 h-8 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                    <span className="text-accent-primary text-lg">⚡</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-text-primary mb-1">
                  {scenarioResults.totals.scenario_kWh.toFixed(2)} kWh
                </div>
                <div className="text-sm text-text-muted">
                  ₹{scenarioResults.totals.total_cost.toFixed(2)}
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-text-secondary">
                    {scenarioResults.totals.savings >= 0 ? 'Savings' : 'Extra Cost'}
                  </h3>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    scenarioResults.totals.savings >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'
                  }`}>
                    <span className={scenarioResults.totals.savings >= 0 ? 'text-green-400' : 'text-red-400'}>
                      {scenarioResults.totals.savings >= 0 ? '💰' : '💸'}
                    </span>
                  </div>
                </div>
                <div className={`text-2xl font-bold mb-1 ${
                  scenarioResults.totals.savings >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {scenarioResults.totals.savings >= 0 ? '+' : ''}₹{scenarioResults.totals.savings.toFixed(2)}
                </div>
                <div className="text-sm text-text-muted">
                  {((scenarioResults.totals.scenario_kWh - scenarioResults.totals.base_kWh) / scenarioResults.totals.base_kWh * 100).toFixed(1)}% change
                </div>
              </div>
            </motion.div>
          )}

          {/* Detailed Breakdown */}
          {scenarioResults && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="card mb-8"
            >
              <h2 className="text-xl font-semibold text-text-primary mb-6">Detailed Breakdown</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-border">
                      <th className="text-left py-3 px-4 text-text-secondary font-medium">Appliance</th>
                      <th className="text-left py-3 px-4 text-text-secondary font-medium">Adjustment</th>
                      <th className="text-left py-3 px-4 text-text-secondary font-medium">Base Usage</th>
                      <th className="text-left py-3 px-4 text-text-secondary font-medium">Scenario Usage</th>
                      <th className="text-left py-3 px-4 text-text-secondary font-medium">Cost Impact</th>
                      <th className="text-left py-3 px-4 text-text-secondary font-medium">Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scenarioResults.results.map((result, index) => {
                      const change = result.scenario_kWh - result.base_kWh;
                      const changePercent = (change / result.base_kWh * 100);
                      const changeColor = change > 0 ? 'text-red-400' : change < 0 ? 'text-green-400' : 'text-text-muted';
                      
                      return (
                        <tr key={index} className="border-b border-dark-border/50 hover:bg-dark-card/50 transition-colors">
                          <td className="py-3 px-4 text-text-primary font-medium">{result.name}</td>
                          <td className="py-3 px-4">
                            <span className={`font-medium ${
                              result.adjustment_percent > 0 ? 'text-red-400' : 
                              result.adjustment_percent < 0 ? 'text-green-400' : 'text-text-muted'
                            }`}>
                              {result.adjustment_percent > 0 ? '+' : ''}{result.adjustment_percent}%
                            </span>
                          </td>
                          <td className="py-3 px-4 text-text-primary">{result.base_kWh.toFixed(2)} kWh</td>
                          <td className="py-3 px-4 text-text-primary">{result.scenario_kWh.toFixed(2)} kWh</td>
                          <td className="py-3 px-4 text-text-primary">₹{result.cost_rupees.toFixed(2)}</td>
                          <td className={`py-3 px-4 font-medium ${changeColor}`}>
                            {change > 0 ? '+' : ''}{change.toFixed(2)} kWh
                            <div className="text-xs">
                              ({changePercent > 0 ? '+' : ''}{changePercent.toFixed(1)}%)
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* 30-Day Projection */}
          {scenarioResults && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <div className="card">
                <h3 className="text-lg font-semibold text-text-primary mb-4">30-Day Projection</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted">Baseline (30 days):</span>
                    <div className="text-right">
                      <div className="text-text-primary font-medium">
                        {(scenarioResults.totals.base_kWh * 30).toFixed(1)} kWh
                      </div>
                      <div className="text-text-muted text-sm">
                        ₹{(smartHouseService.calculateCost(scenarioResults.totals.base_kWh) * 30).toFixed(2)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted">Scenario (30 days):</span>
                    <div className="text-right">
                      <div className="text-text-primary font-medium">
                        {(scenarioResults.totals.scenario_kWh * 30).toFixed(1)} kWh
                      </div>
                      <div className="text-text-muted text-sm">
                        ₹{(scenarioResults.totals.total_cost * 30).toFixed(2)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t border-dark-border pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-text-primary font-medium">
                        Monthly {scenarioResults.totals.savings >= 0 ? 'Savings' : 'Extra Cost'}:
                      </span>
                      <div className={`text-right font-bold ${
                        scenarioResults.totals.savings >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {scenarioResults.totals.savings >= 0 ? '+' : ''}₹{(scenarioResults.totals.savings * 30).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold text-text-primary mb-4">💡 Smart Recommendations</h3>
                <div className="space-y-3">
                  {scenarioResults.totals.savings < 0 && (
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-red-400 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-text-primary text-sm">High energy increase detected</p>
                        <p className="text-text-muted text-xs">Consider reducing AC or high-consumption appliances</p>
                      </div>
                    </div>
                  )}
                  
                  {scenarioResults.totals.savings > 50 && (
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-text-primary text-sm">Excellent savings potential!</p>
                        <p className="text-text-muted text-xs">This scenario could save ₹{(scenarioResults.totals.savings * 365).toFixed(0)} annually</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-accent-primary rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-text-primary text-sm">Optimize peak hours</p>
                      <p className="text-text-muted text-xs">Use high-consumption appliances during off-peak times</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-accent-secondary rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-text-primary text-sm">Monitor efficiency</p>
                      <p className="text-text-muted text-xs">Regular maintenance can improve appliance efficiency by 10-15%</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {calculating && (
            <div className="fixed inset-0 bg-dark-bg/80 flex items-center justify-center z-50">
              <div className="bg-dark-surface rounded-lg p-6 text-center space-y-4">
                <div className="relative w-16 h-16 mx-auto">
                  <div className="absolute inset-0 border-2 border-accent-primary/20 rounded-full"></div>
                  <div className="absolute inset-0 border-2 border-transparent border-t-accent-primary rounded-full animate-spin"></div>
                </div>
                <div className="space-y-1">
                  <div className="text-text-primary font-semibold">AI Optimization Running...</div>
                  <div className="text-sm text-text-muted">Genetic algorithm processing • Multi-objective optimization • 94% complete</div>
                </div>
                <div className="w-64 bg-dark-border rounded-full h-2">
                  <div className="w-11/12 h-full bg-gradient-to-r from-accent-primary to-accent-secondary transition-all duration-1000"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  
  );
};

export default WhatIf;