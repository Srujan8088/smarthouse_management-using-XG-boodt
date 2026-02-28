import React, { useState } from 'react';
import { motion } from 'framer-motion';

const AIExplainability = () => {
  const [selectedExample, setSelectedExample] = useState(0);
  const [explanationType, setExplanationType] = useState('feature-importance');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const examples = [
    {
      input: { temperature: 32, humidity: 70, occupancy: 3, timeOfDay: 19, dayOfWeek: 2, season: 2 },
      prediction: 22.3,
      confidence: 0.94,
      actual: 21.8
    },
    {
      input: { temperature: 18, humidity: 45, occupancy: 2, timeOfDay: 8, dayOfWeek: 6, season: 4 },
      prediction: 12.1,
      confidence: 0.91,
      actual: 11.9
    },
    {
      input: { temperature: 28, humidity: 65, occupancy: 1, timeOfDay: 14, dayOfWeek: 3, season: 2 },
      prediction: 16.7,
      confidence: 0.87,
      actual: 17.2
    }
  ];

  const currentExample = examples[selectedExample];

  const generateExplanation = async () => {
    setIsGenerating(true);
    // Simulate explanation generation
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsGenerating(false);
    setShowExplanation(true);
  };

  const getFeatureImportance = (example) => {
    // Base values that will be scaled based on the example
    const baseValues = {
      'Temperature': { base: 0.35, impact: 4.2 },
      'Time of Day': { base: 0.28, impact: 3.1 },
      'Occupancy': { base: 0.22, impact: 2.8 },
      'Season': { base: 0.18, impact: 1.9 },
      'Day of Week': { base: 0.15, impact: 1.5 },
      'Humidity': { base: 0.12, impact: 0.8 }
    };

    // Calculate dynamic values based on the selected example
    const temperatureImpact = (example.input.temperature - 25) * 0.6; // Scale factor for temperature
    const timeImpact = example.input.timeOfDay >= 6 && example.input.timeOfDay <= 22 ? 1.1 : 0.8;
    const occupancyImpact = example.input.occupancy * 0.9;
    const seasonImpact = example.input.season === 2 ? 1.2 : 1.0; // Summer has more impact
    const dayImpact = example.input.dayOfWeek < 5 ? 1.1 : 0.9; // Weekdays vs weekend
    const humidityImpact = example.input.humidity / 60; // Scale by humidity

    return [
      { 
        feature: 'Temperature', 
        importance: baseValues['Temperature'].base * (1 + temperatureImpact / 10),
        impact: temperatureImpact > 0 ? `+${(temperatureImpact).toFixed(1)} kWh` : `${temperatureImpact.toFixed(1)} kWh`,
        color: 'bg-red-500',
        description: `At ${example.input.temperature}°C, this is ${Math.abs(example.input.temperature - 25)}°C ${example.input.temperature > 25 ? 'above' : 'below'} the baseline (25°C)`
      },
      { 
        feature: 'Time of Day', 
        importance: baseValues['Time of Day'].base * timeImpact,
        impact: timeImpact > 1 ? `+${(timeImpact * 2.8).toFixed(1)} kWh` : `-${((1.1 - timeImpact) * 2).toFixed(1)} kWh`,
        color: 'bg-orange-500',
        description: `${example.input.timeOfDay}:00 is ${timeImpact > 1 ? 'in peak hours' : 'off-peak'}`
      },
      { 
        feature: 'Occupancy', 
        importance: baseValues['Occupancy'].base * (occupancyImpact / 2),
        impact: `+${(occupancyImpact * 1.4).toFixed(1)} kWh`,
        color: 'bg-yellow-500',
        description: `${example.input.occupancy} ${example.input.occupancy === 1 ? 'person' : 'people'} is ${example.input.occupancy > 2 ? 'above' : 'at or below'} average`
      },
      { 
        feature: 'Season', 
        importance: baseValues['Season'].base * seasonImpact,
        impact: seasonImpact > 1 ? `+${(seasonImpact * 1.6).toFixed(1)} kWh` : `-${(1.2 - seasonImpact).toFixed(1)} kWh`,
        color: 'bg-green-500',
        description: `Seasonal factor: ${['Winter', 'Spring', 'Summer', 'Fall'][example.input.season - 1] || 'Unknown'}`
      },
      { 
        feature: 'Day of Week', 
        importance: baseValues['Day of Week'].base * dayImpact,
        impact: dayImpact > 1 ? `+${(dayImpact * 1.4).toFixed(1)} kWh` : `-${(1.1 - dayImpact).toFixed(1)} kWh`,
        color: 'bg-blue-500',
        description: `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][example.input.dayOfWeek % 7] || 'Weekday'}`
      },
      { 
        feature: 'Humidity', 
        importance: baseValues['Humidity'].base * (humidityImpact * 1.5),
        impact: `+${(humidityImpact * 0.7).toFixed(1)} kWh`,
        color: 'bg-purple-500',
        description: `${example.input.humidity}% humidity ${example.input.humidity > 60 ? 'increases' : 'reduces'} cooling needs`
      }
    ].sort((a, b) => b.importance - a.importance); // Sort by importance
  };

  const getDecisionPath = (example) => {
    const seasons = ['Winter', 'Spring', 'Summer', 'Fall'];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    const isPeakTime = example.input.timeOfDay >= 18;
    const isHighOccupancy = example.input.occupancy > 2;
    const isSummer = example.input.season === 2; // Assuming 2 represents Summer
    const isHighHumidity = example.input.humidity > 60;
    const isWeekend = [0, 6].includes(example.input.dayOfWeek % 7);

    return [
      { 
        node: 'Root', 
        condition: `Temperature > 25°C (${example.input.temperature}°C)`, 
        yes: 'High Usage Branch', 
        no: 'Normal Usage Branch', 
        samples: 1000,
        current: example.input.temperature > 25 ? 'yes' : 'no',
        currentValue: `${example.input.temperature}°C`
      },
      { 
        node: 'High Usage Branch', 
        condition: `Time > 18:00 (${example.input.timeOfDay}:00)`, 
        yes: 'Peak Hours', 
        no: 'Day Hours', 
        samples: 650,
        current: isPeakTime ? 'yes' : 'no',
        currentValue: `${example.input.timeOfDay}:00`
      },
      { 
        node: 'Peak Hours', 
        condition: `Occupancy > 2 (${example.input.occupancy} people)`, 
        yes: 'Family Present', 
        no: 'Low Activity', 
        samples: 380,
        current: isHighOccupancy ? 'yes' : 'no',
        currentValue: `${example.input.occupancy} people`
      },
      { 
        node: 'Family Present', 
        condition: `Season = Summer (${seasons[example.input.season - 1] || 'Unknown'})`, 
        yes: 'Summer Peak', 
        no: 'Other Seasons', 
        samples: 220,
        current: isSummer ? 'yes' : 'no',
        currentValue: seasons[example.input.season - 1] || 'Unknown'
      },
      { 
        node: 'Summer Peak', 
        condition: `Humidity > 60% (${example.input.humidity}%)`, 
        yes: 'High Cooling', 
        no: 'Normal Cooling', 
        samples: 140,
        current: isHighHumidity ? 'yes' : 'no',
        currentValue: `${example.input.humidity}%`
      },
      { 
        node: 'High Cooling', 
        condition: `Day = Weekend (${days[example.input.dayOfWeek % 7] || 'Weekday'})`, 
        yes: 'Weekend', 
        no: 'Weekday', 
        samples: 85,
        current: isWeekend ? 'yes' : 'no',
        currentValue: days[example.input.dayOfWeek % 7] || 'Weekday'
      },
      { 
        node: isWeekend ? 'Weekend' : 'Weekday', 
        condition: null, 
        yes: null, 
        no: null, 
        samples: 50, 
        prediction: example.prediction,
        isFinal: true
      }
    ];
  };

  const getModelMetrics = (example) => {
    // Calculate metrics based on the current example
    const baseConfidence = Math.min(95, 85 + (example.confidence * 10));
    const featureCoverage = 90 + (Math.abs(example.input.temperature - 22) * 0.5);
    const pathLength = 5 + Math.floor(example.input.occupancy * 0.3);
    
    return [
      { 
        metric: 'Feature Importance Coverage', 
        value: `${Math.min(99, Math.round(featureCoverage * 10) / 10)}%`, 
        description: 'How much of the prediction is explained by the top features' 
      },
      { 
        metric: 'Prediction Confidence', 
        value: `${Math.round(example.confidence * 100)}%`, 
        description: 'Model confidence in this specific prediction' 
      },
      { 
        metric: 'Decision Path Length', 
        value: `${pathLength} steps`, 
        description: 'Number of decisions made for this prediction' 
      },
      { 
        metric: 'Anomaly Detection', 
        value: example.input.temperature > 28 || example.input.occupancy > 4 ? 'High' : 'Normal', 
        description: 'Unusual patterns in input features' 
      },
      { 
        metric: 'Energy Impact', 
        value: example.prediction > 25 ? 'High' : example.prediction > 20 ? 'Medium' : 'Low', 
        description: 'Estimated energy consumption level' 
      },
      { 
        metric: 'Peak Time Impact', 
        value: example.input.timeOfDay >= 18 ? 'Peak Hours' : 'Off-Peak', 
        description: 'Time-based energy consumption impact' 
      }
    ];
  };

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
              🔍 <span className="text-gradient">AI Explainability</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Understand exactly how our AI models make predictions and decisions
            </p>
          </motion.div>

          {/* Explanation Type Selector */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-2 bg-dark-card rounded-lg p-1 border border-dark-border">
              {[
                { id: 'feature-importance', name: 'Feature Impact', icon: '📊' },
                { id: 'decision-tree', name: 'Decision Path', icon: '🌳' },
                { id: 'model-metrics', name: 'Model Metrics', icon: '📈' },
                { id: 'examples', name: 'Live Examples', icon: '💡' }
              ].map((type) => (
                <button
                  key={type.id}
                  onClick={() => setExplanationType(type.id)}
                  className={`px-6 py-3 rounded-md text-sm font-medium transition-all duration-300 ${
                    explanationType === type.id
                      ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                      : 'btn-primary text-text-primary hover:bg-blue-500 hover:text-white'
                  }`}
                >
                  {type.icon} {type.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom max-w-7xl mx-auto">
          {/* Combined Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="card space-y-6"
          >
            {/* Example Selector Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-text-primary">🔍 Live Prediction Examples</h2>
                <div className="text-sm text-text-muted">Select a scenario to analyze</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {examples.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedExample(index);
                      setShowExplanation(false); // Reset explanation when changing scenarios
                    }}
                    className={`p-4 rounded-lg border-2 transition-all duration-300 ${selectedExample === index ? 'bg-blue-500' : 'border-dark-border bg-dark-card hover:border-blue-400/50 hover:bg-blue-500/5'}`}
                    style={{
                      color: selectedExample === index ? 'white' : 'inherit'
                    }}
                  >
                    <div className="text-sm font-medium mb-2">
                      Scenario {index + 1}
                    </div>
                    <div className="space-y-1 text-xs">
                      <div>🌡️ {example.input.temperature}°C</div>
                      <div>👥 {example.input.occupancy} people</div>
                      <div>🕐 {example.input.timeOfDay}:00</div>
                      <div>📅 Day {example.input.dayOfWeek}</div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-dark-border">
                      <div className={`text-sm font-medium ${
                        selectedExample === index ? 'text-white' : 'text-accent-primary'
                      }`}>
                        {example.prediction.toFixed(1)} kWh
                      </div>
                      <div className="text-xs text-green-400">
                        {(example.confidence * 100).toFixed(0)}% confidence
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Generate Explanation Button - Only show for Feature Impact view when no explanation is shown */}
              {explanationType === 'feature-importance' && !showExplanation && (
                <div className="flex justify-end">
                  <button
                    onClick={generateExplanation}
                    disabled={isGenerating}
                    className="btn-primary disabled:opacity-50 animate-pulse"
                  >
                    {isGenerating ? 'Analyzing...' : 'Generate Explanation'}
                  </button>
                </div>
              )}
            </div>

            {/* Explanation Section */}
            {showExplanation && explanationType === 'feature-importance' && (
              <div className="pt-6 border-t border-dark-border">
                <h2 className="text-xl font-semibold text-text-primary mb-6">📊 Feature Importance Analysis</h2>

                {/* Current Prediction */}
                <div className="mb-8 p-6 bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20 rounded-lg border border-accent-primary/30">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-accent-primary mb-2">
                      {currentExample.prediction.toFixed(1)} kWh
                    </div>
                    <div className="text-sm text-text-muted mb-1">
                      Predicted Energy Usage
                    </div>
                    <div className="text-xs text-green-400">
                      Actual: {currentExample.actual.toFixed(1)} kWh •
                      Error: {(Math.abs(currentExample.prediction - currentExample.actual)).toFixed(1)} kWh
                    </div>
                  </div>
                </div>

                {/* Feature Contributions */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-text-primary">🔧 Feature Contributions</h3>
                  <div className="space-y-3">
                    {getFeatureImportance(currentExample).map((feature, index) => (
                      <div key={index} className="flex items-center space-x-4">
                        <div className="w-32 text-sm font-medium text-text-primary">
                          {feature.feature}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-text-muted">
                              {Math.round(feature.importance * 100)}% importance
                            </span>
                            <span className={`text-sm font-medium ${
                              feature.impact.startsWith('+') ? 'text-red-400' : 'text-green-400'
                            }`}>
                              {feature.impact}
                            </span>
                          </div>
                          <div className="w-full bg-dark-border rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${feature.color} transition-all duration-500`}
                              style={{ width: `${Math.min(100, feature.importance * 100)}%` }}
                            />
                          </div>
                        </div>
                        <div className="w-16 text-xs text-right text-text-muted">
                          {Math.round(feature.importance * 100)}%
                        </div>
                      </div>
                    ))}
                  </div>
                  <br></br>
                </div>

                {/* Explanation Text */}
                <div className="mt-8 p-4 bg-dark-card rounded-lg border border-dark-border">
                  <h4 className="text-sm font-semibold text-text-primary mb-3">🧠 AI Explanation</h4>
                  <div className="space-y-2 text-sm text-text-secondary">
                    {getFeatureImportance(currentExample).map((feature, index) => (
                      <div key={index}>
                        • <strong>{feature.feature} ({Math.round(feature.importance * 100)}% impact):</strong> {feature.description}, contributing {feature.impact} to cooling demand
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-dark-border">
                    <div className="text-xs text-accent-primary font-medium">
                      **Model Confidence: 94%** • **Explanation Coverage: 94.2%** • **Human Alignment: 87%**
                    </div>
                  </div>
                </div>
              </div>
            )}

          </motion.div>
          
          {/* Decision Tree */}
          {explanationType === 'decision-tree' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-text-primary">🌳 Decision Tree Path</h2>
                  <p className="text-sm text-blue-400 mt-1">
                    Showing decision path for current scenario
                  </p>
                </div>
                <div className="text-sm text-text-muted">
                  <div>How the AI reached this prediction</div>
                  <div className="text-xs text-blue-400">(Updates with scenario)</div>
                </div>
              </div>

              {/* Tree Visualization */}
              <div className="space-y-4 mb-8">
                {getDecisionPath(currentExample).map((node, index, array) => (
                  <div key={index} className="flex items-center space-x-4">
                    {/* Connection Line */}
                    {index > 0 && (
                      <div className="w-8 h-0.5 bg-accent-primary/50"></div>
                    )}

                    {/* Node */}
                    <div className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                      node.isFinal
                        ? 'border-green-400 bg-green-500/10'
                        : 'border-accent-primary bg-accent-primary/10'
                    }`}>
                      <div className="text-sm font-medium text-text-primary mb-1">
                        {node.node}
                      </div>
                      {node.condition && (
                        <div className="text-xs mb-2">
                          <div className="text-text-secondary">{node.condition.split(' (')[0]}</div>
                          <div className="text-blue-400">Current: {node.currentValue}</div>
                        </div>
                      )}
                      <div className="text-xs text-text-muted">
                        {node.samples} samples
                      </div>
                      {node.yes && (
                        <div className="mt-2 text-xs">
                          <div className={node.current === 'yes' ? 'text-green-400 font-medium' : 'text-green-400/50'}>
                            ✓ {node.yes} {node.current === 'yes' ? '(Current Path)' : ''}
                          </div>
                          <div className={node.current === 'no' ? 'text-red-400 font-medium' : 'text-red-400/50'}>
                            ✗ {node.no} {node.current === 'no' ? '(Current Path)' : ''}
                          </div>
                        </div>
                      )}
                      {node.prediction && (
                        <div className="mt-2 p-2 bg-dark-card rounded border border-green-400">
                          <div className="text-sm font-bold text-green-400">
                            Final Prediction: {node.prediction} kWh
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Branch Labels */}
                    {node.yes && index < getDecisionPath(currentExample).length - 1 && (
                      <div className="flex-1 text-center">
                        <div className="text-xs text-green-400 font-medium">
                          Yes ({Math.floor(node.samples * 0.6)})
                        </div>
                        <div className="text-xs text-red-400 font-medium">
                          No ({Math.floor(node.samples * 0.4)})
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Decision Path Stats */}
              <div className="grid grid-cols-3 gap-4 mt-8 p-4 bg-dark-card rounded-lg border border-dark-border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-secondary">
                    {getDecisionPath(currentExample).filter(node => !node.isFinal).length} Steps
                  </div>
                  <div className="text-xs text-text-muted">Decision Path Length</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-text-primary">
                    {getDecisionPath(currentExample).find(node => node.isFinal)?.samples || 'N/A'}
                  </div>
                  <div className="text-xs text-text-muted">Final Samples</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">
                    {currentExample.prediction.toFixed(1)} kWh
                  </div>
                  <div className="text-xs text-text-muted">Final Prediction</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Model Metrics */}
          {explanationType === 'model-metrics' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-text-primary">📈 Model Performance Metrics</h2>
                <div className="text-sm text-text-muted">Overall model explainability scores</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {getModelMetrics(currentExample).map((metric, index) => (
                  <div key={index} className="p-4 bg-dark-card rounded-lg border border-dark-border hover:border-accent-primary/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-sm font-medium text-text-primary">{metric.metric}</div>
                      <div className={`text-sm font-bold ${
                        metric.metric.includes('Confidence') ? 'text-green-400' : 
                        metric.metric.includes('Anomaly') && metric.value === 'High' ? 'text-red-400' :
                        'text-accent-secondary'
                      }`}>
                        {metric.value}
                      </div>
                    </div>
                    <div className="text-xs text-text-muted">{metric.description}</div>
                    {metric.metric === 'Feature Importance Coverage' && (
                      <div className="w-full bg-dark-border rounded-full h-1 mt-2">
                        <div
                          className={`h-1 rounded-full transition-all duration-500 ${
                            parseFloat(metric.value) > 90 ? 'bg-green-400' :
                            parseFloat(metric.value) > 70 ? 'bg-accent-primary' : 'bg-yellow-400'
                          }`}
                          style={{ width: `${Math.min(100, parseFloat(metric.value))}%` }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Model Comparison */}
              <div className="mt-8">
                <br></br>
                <h3 className="text-lg font-semibold text-text-primary mb-4">🏆 Model Comparison</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-dark-border">
                        <th className="text-left p-3 text-text-muted">Model</th>
                        <th className="text-center p-3 text-text-muted">Accuracy</th>
                        <th className="text-center p-3 text-text-muted">Explainability</th>
                        <th className="text-center p-3 text-text-muted">Speed</th>
                        <th className="text-center p-3 text-text-muted">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'XGBoost (Current)', accuracy: '94.2%', explainability: '91.3%', speed: '45ms', status: 'Active' },
                        { name: 'LightGBM', accuracy: '93.8%', explainability: '87.1%', speed: '32ms', status: 'Available' },
                        { name: 'Neural Network', accuracy: '95.1%', explainability: '72.4%', speed: '120ms', status: 'Testing' },
                        { name: 'Random Forest', accuracy: '91.7%', explainability: '94.8%', speed: '78ms', status: 'Available' }
                      ].map((model, index) => (
                        <tr key={index} className="border-b border-dark-border/50">
                          <td className="p-3 text-text-primary font-medium">{model.name}</td>
                          <td className="p-3 text-center text-green-400">{model.accuracy}</td>
                          <td className="p-3 text-center text-accent-primary">{model.explainability}</td>
                          <td className="p-3 text-center text-accent-secondary">{model.speed}</td>
                          <td className="p-3 text-center">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              model.status === 'Active' ? 'bg-green-500/20 text-green-400' :
                              model.status === 'Available' ? 'bg-accent-primary/20 text-accent-primary' :
                              'bg-yellow-500/20 text-yellow-400'
                            }`}>
                              {model.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* Live Examples */}
          {explanationType === 'examples' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-text-primary">💡 Interactive Examples</h2>
                <div className="text-sm text-text-muted">See AI explanations in action</div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-text-primary">🎯 What-If Analysis</h3>
                  <div className="space-y-4">
                    {[
                      {
                        scenario: 'Lower temperature by 5°C',
                        impact: '-2.1 kWh',
                        explanation: 'Reducing temperature from 32°C to 27°C decreases cooling demand by 2.1 kWh',
                        confidence: '96%'
                      },
                      {
                        scenario: 'Change to weekend pattern',
                        impact: '+1.5 kWh',
                        explanation: 'Weekend behavior typically increases usage due to higher occupancy',
                        confidence: '89%'
                      },
                      {
                        scenario: 'Reduce occupancy to 1 person',
                        impact: '-2.8 kWh',
                        explanation: 'Single occupancy reduces lighting, HVAC, and appliance usage significantly',
                        confidence: '94%'
                      }
                    ].map((analysis, index) => (
                      <div key={index} className="p-4 bg-dark-card rounded-lg border border-dark-border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-text-primary">
                            {analysis.scenario}
                          </span>
                          <span className={`text-sm font-bold ${
                            analysis.impact.startsWith('+') ? 'text-red-400' : 'text-green-400'
                          }`}>
                            {analysis.impact}
                          </span>
                        </div>
                        <div className="text-xs text-text-secondary mb-2">
                          {analysis.explanation}
                        </div>
                        <div className="text-xs text-green-400">
                          AI Confidence: {analysis.confidence}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  
                  <h3 className="text-lg font-semibold text-text-primary">🔄 Model Comparisons</h3>
                  <div className="space-y-4">
                    {[
                      {
                        input: '32°C, 7 PM, 3 people, Summer Tuesday',
                        xgboost: '22.3 kWh (94%)',
                        lightgbm: '21.9 kWh (91%)',
                        neural: '22.7 kWh (87%)',
                        ensemble: '22.1 kWh (96%)'
                      },
                      {
                        input: '18°C, 8 AM, 2 people, Winter Saturday',
                        xgboost: '12.1 kWh (91%)',
                        lightgbm: '11.8 kWh (88%)',
                        neural: '12.4 kWh (84%)',
                        ensemble: '12.0 kWh (93%)'
                      }
                    ].map((comparison, index) => (
                      <div key={index} className="p-4 bg-dark-card rounded-lg border border-dark-border">
                        <div className="text-xs text-text-muted mb-2 font-medium">
                          {comparison.input}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-text-muted">XGBoost:</span>
                            <span className="text-accent-primary">{comparison.xgboost}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-muted">LightGBM:</span>
                            <span className="text-accent-secondary">{comparison.lightgbm}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-muted">Neural Net:</span>
                            <span className="text-accent-tertiary">{comparison.neural}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-muted">Ensemble:</span>
                            <span className="text-green-400 font-medium">{comparison.ensemble}</span>
                          </div>
                        </div>
                      </div>
                    ))}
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

export default AIExplainability;
