import React, { useState } from 'react';
import { motion } from 'framer-motion';

const AICreatorStudio = () => {
  const [activeTab, setActiveTab] = useState('create');
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [currentModel, setCurrentModel] = useState(null);
  const [models, setModels] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('');
  const [modelConfig, setModelConfig] = useState({
    name: '',
    type: 'XGBoost',
    parameters: {
      n_estimators: 100,
      learning_rate: 0.1,
      max_depth: 6
    }
  });

  // Simulate AI model creation and training
  const createModel = async () => {
    if (!modelConfig.name || !selectedDataset) {
      alert('Please provide model name and select a dataset');
      return;
    }

    setIsTraining(true);
    setTrainingProgress(0);

    // Simulate model creation process
    const modelId = Date.now();
    const newModel = {
      id: modelId,
      name: modelConfig.name,
      type: modelConfig.type,
      dataset: selectedDataset,
      status: 'training',
      accuracy: 0,
      createdAt: new Date().toISOString(),
      parameters: modelConfig.parameters
    };

    setCurrentModel(newModel);
    setModels(prev => [...prev, newModel]);

    // Simulate training progress
    for (let i = 0; i <= 100; i += 5) {
      setTrainingProgress(i);
      await new Promise(resolve => setTimeout(resolve, 200));

      if (i === 100) {
        // Complete training
        setCurrentModel(prev => ({
          ...prev,
          status: 'completed',
          accuracy: 0.85 + Math.random() * 0.1
        }));
        setModels(prev => prev.map(m =>
          m.id === modelId ? { ...m, status: 'completed', accuracy: 0.85 + Math.random() * 0.1 } : m
        ));
      }
    }

    setIsTraining(false);
  };

  const deployModel = (modelId) => {
    setModels(prev => prev.map(m =>
      m.id === modelId ? { ...m, status: 'deployed' } : m
    ));
    alert('Model deployed successfully! It is now available for real-time predictions.');
  };

  const deleteModel = (modelId) => {
    setModels(prev => prev.filter(m => m.id !== modelId));
    if (currentModel?.id === modelId) {
      setCurrentModel(null);
    }
  };

  const availableDatasets = [
    { id: 'energy-2024', name: 'Energy Consumption 2024', size: '2.3GB', features: 12 },
    { id: 'smart-home-iot', name: 'Smart Home IoT Data', size: '1.8GB', features: 8 },
    { id: 'historical-patterns', name: 'Historical Usage Patterns', size: '1.2GB', features: 15 },
    { id: 'custom-upload', name: 'Upload Custom Dataset', size: '0GB', features: 0 }
  ];

  const modelTypes = [
    { id: 'xgboost', name: 'XGBoost', description: 'High performance gradient boosting', speed: 'Fast', accuracy: 'High' },
    { id: 'lightgbm', name: 'LightGBM', description: 'Lightweight gradient boosting', speed: 'Very Fast', accuracy: 'High' },
    { id: 'neural-network', name: 'Neural Network', description: 'Deep learning approach', speed: 'Slow', accuracy: 'Very High' },
    { id: 'random-forest', name: 'Random Forest', description: 'Ensemble tree method', speed: 'Medium', accuracy: 'Medium' }
  ];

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
              🏗️ <span className="text-gradient">AI Creator Studio</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Build, train, and deploy custom AI models for energy prediction and optimization
            </p>
          </motion.div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-2 bg-dark-card rounded-lg p-1 border border-dark-border">
              {[
                { id: 'create', name: 'Create Model', icon: '🧠' },
                { id: 'train', name: 'Train & Test', icon: '⚡' },
                { id: 'deploy', name: 'Deploy', icon: '🚀' },
                { id: 'models', name: 'My Models', icon: '📚' }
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

      <section className="section-padding">
        <div className="container-custom max-w-6xl mx-auto">

          {/* Create Model Tab */}
          {activeTab === 'create' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              {/* Model Configuration */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-text-primary">🤖 Model Configuration</h2>
                  <div className="text-sm text-text-muted">Step 1: Define your AI model</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-text-primary">Model Name</label>
                      <input
                        type="text"
                        value={modelConfig.name}
                        onChange={(e) => setModelConfig(prev => ({...prev, name: e.target.value}))}
                        placeholder="Energy Predictor v2.0"
                        className="w-full input-field"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-text-primary">Model Type</label>
                      <select
                        value={modelConfig.type}
                        onChange={(e) => setModelConfig(prev => ({...prev, type: e.target.value}))}
                        className="w-full input-field"
                      >
                        {modelTypes.map(type => (
                          <option key={type.id} value={type.name}>{type.name} - {type.description}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-text-primary">Training Dataset</label>
                      <select
                        value={selectedDataset}
                        onChange={(e) => setSelectedDataset(e.target.value)}
                        className="w-full input-field"
                      >
                        <option value="">Select a dataset...</option>
                        {availableDatasets.map(dataset => (
                          <option key={dataset.id} value={dataset.name}>
                            {dataset.name} ({dataset.size}, {dataset.features} features)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-dark-card rounded-lg border border-dark-border">
                      <h4 className="text-sm font-semibold text-text-primary mb-3">📊 Selected Model Details</h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-text-muted">Type:</span>
                          <span className="text-accent-primary">{modelConfig.type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-muted">Dataset:</span>
                          <span className="text-accent-secondary">{selectedDataset || 'None selected'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-muted">Features:</span>
                          <span className="text-accent-tertiary">12 input, 1 output</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-muted">Target:</span>
                          <span className="text-green-400">Energy Consumption (kWh)</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-accent-primary/10 rounded-lg border border-accent-primary/30">
                      <h4 className="text-sm font-semibold text-accent-primary mb-2">💡 AI Recommendation</h4>
                      <div className="text-xs text-text-secondary">
                        Based on your dataset size and prediction requirements, XGBoost would provide the best balance of speed and accuracy for real-time energy forecasting.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Advanced Parameters */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-text-primary">⚙️ Advanced Parameters</h2>
                  <button className="btn-ghost text-sm">Auto-tune</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text-primary">Learning Rate</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      max="1.0"
                      value={modelConfig.parameters.learning_rate}
                      onChange={(e) => setModelConfig(prev => ({
                        ...prev,
                        parameters: {...prev.parameters, learning_rate: parseFloat(e.target.value)}
                      }))}
                      className="w-full input-field"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text-primary">Max Depth</label>
                    <input
                      type="number"
                      min="3"
                      max="10"
                      value={modelConfig.parameters.max_depth}
                      onChange={(e) => setModelConfig(prev => ({
                        ...prev,
                        parameters: {...prev.parameters, max_depth: parseInt(e.target.value)}
                      }))}
                      className="w-full input-field"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text-primary">N Estimators</label>
                    <input
                      type="number"
                      min="50"
                      max="500"
                      step="50"
                      value={modelConfig.parameters.n_estimators}
                      onChange={(e) => setModelConfig(prev => ({
                        ...prev,
                        parameters: {...prev.parameters, n_estimators: parseInt(e.target.value)}
                      }))}
                      className="w-full input-field"
                    />
                  </div>
                </div>

                <div className="mt-6 p-4 bg-dark-card rounded-lg border border-dark-border">
                  <h4 className="text-sm font-semibold text-text-primary mb-2">🔧 Parameter Effects</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <div className="text-accent-primary font-medium">Learning Rate: {modelConfig.parameters.learning_rate}</div>
                      <div className="text-text-muted">Controls training speed vs accuracy trade-off</div>
                    </div>
                    <div>
                      <div className="text-accent-secondary font-medium">Max Depth: {modelConfig.parameters.max_depth}</div>
                      <div className="text-text-muted">Maximum tree depth (overfitting control)</div>
                    </div>
                    <div>
                      <div className="text-accent-tertiary font-medium">Estimators: {modelConfig.parameters.n_estimators}</div>
                      <div className="text-text-muted">Number of trees in ensemble</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Create Button */}
              <div className="card">
                <div className="text-center">
                  <button
                    onClick={createModel}
                    disabled={!modelConfig.name || !selectedDataset || isTraining}
                    className="btn-primary px-8 py-3 text-lg disabled:opacity-50"
                  >
                    {isTraining ? 'Creating Model...' : '🚀 Create AI Model'}
                  </button>
                  <div className="text-xs text-text-muted mt-2">
                    This will initialize your custom AI model and prepare it for training
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Train & Test Tab */}
          {activeTab === 'train' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              {currentModel ? (
                <>
                  {/* Training Progress */}
                  <div className="card">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-text-primary">⚡ Training Progress</h2>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        currentModel.status === 'training' ? 'bg-yellow-500/20 text-yellow-400' :
                        currentModel.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {currentModel.status.toUpperCase()}
                      </div>
                    </div>

                    {isTraining && (
                      <div className="space-y-4 mb-6">
                        <div className="flex justify-between text-sm">
                          <span className="text-text-secondary">Training Progress</span>
                          <span className="text-accent-primary font-medium">{trainingProgress}%</span>
                        </div>
                        <div className="w-full bg-dark-border rounded-full h-3">
                          <div
                            className="h-3 bg-gradient-to-r from-accent-primary to-accent-secondary rounded-full transition-all duration-300"
                            style={{ width: `${trainingProgress}%` }}
                          />
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                          <div>
                            <div className="text-lg font-bold text-accent-primary">
                              {trainingProgress}%
                            </div>
                            <div className="text-xs text-text-muted">Progress</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-green-400">
                              {(0.5 + (trainingProgress / 100) * 0.4).toFixed(1)}%
                            </div>
                            <div className="text-xs text-text-muted">Accuracy</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-accent-secondary">
                              {Math.floor(trainingProgress / 10)}min
                            </div>
                            <div className="text-xs text-text-muted">Elapsed</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-accent-tertiary">
                              {Math.floor((100 - trainingProgress) / 10)}min
                            </div>
                            <div className="text-xs text-text-muted">Remaining</div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                        <div className="text-2xl font-bold text-accent-primary mb-1">
                          {currentModel.type}
                        </div>
                        <div className="text-xs text-text-muted">Model Architecture</div>
                      </div>
                      <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                        <div className="text-2xl font-bold text-accent-secondary mb-1">
                          {currentModel.dataset}
                        </div>
                        <div className="text-xs text-text-muted">Training Dataset</div>
                      </div>
                      <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                        <div className="text-2xl font-bold text-green-400 mb-1">
                          {currentModel.status === 'completed' ? (currentModel.accuracy * 100).toFixed(1) + '%' : 'Training...'}
                        </div>
                        <div className="text-xs text-text-muted">Model Accuracy</div>
                      </div>
                    </div>
                  </div>

                  {/* Model Testing */}
                  <div className="card">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-text-primary">🧪 Model Testing</h2>
                      <button className="btn-primary">Run Test Suite</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-text-primary">📊 Test Results</h3>
                        <div className="space-y-3">
                          {[
                            { metric: 'Mean Absolute Error', value: '1.23 kWh', status: 'good' },
                            { metric: 'Root Mean Square Error', value: '1.87 kWh', status: 'good' },
                            { metric: 'R² Score', value: '0.94', status: 'excellent' },
                            { metric: 'Mean Absolute Percentage Error', value: '8.2%', status: 'good' }
                          ].map((test, index) => (
                            <div key={index} className="flex justify-between items-center p-3 bg-dark-card rounded-lg">
                              <span className="text-sm text-text-primary">{test.metric}</span>
                              <div className="text-right">
                                <span className={`text-sm font-medium ${
                                  test.status === 'excellent' ? 'text-green-400' :
                                  test.status === 'good' ? 'text-accent-primary' : 'text-yellow-400'
                                }`}>
                                  {test.value}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-text-primary">🔍 Prediction Examples</h3>
                        <div className="space-y-3">
                          {[
                            { input: 'Summer afternoon, 32°C, 3 people', prediction: '22.3 kWh', confidence: '94%' },
                            { input: 'Winter evening, 18°C, 2 people', prediction: '12.1 kWh', confidence: '91%' },
                            { input: 'Weekend morning, 24°C, 4 people', prediction: '18.7 kWh', confidence: '89%' }
                          ].map((example, index) => (
                            <div key={index} className="p-3 bg-dark-card rounded-lg border border-dark-border">
                              <div className="text-xs text-text-muted mb-1">{example.input}</div>
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-accent-primary font-medium">
                                  Predicted: {example.prediction}
                                </span>
                                <span className="text-xs text-green-400">
                                  Confidence: {example.confidence}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="card">
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🤖</div>
                    <h3 className="text-xl font-semibold text-text-primary mb-2">No Model Selected</h3>
                    <p className="text-text-secondary mb-6">Create a new AI model to start training and testing</p>
                    <button
                      onClick={() => setActiveTab('create')}
                      className="btn-primary"
                    >
                      Create Your First Model
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Deploy Tab */}
          {activeTab === 'deploy' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-text-primary">🚀 Model Deployment</h2>
                  <div className="text-sm text-text-muted">Deploy trained models to production</div>
                </div>

                {models.filter(m => m.status === 'completed').length > 0 ? (
                  <div className="space-y-4">
                    {models.filter(m => m.status === 'completed').map((model) => (
                      <div key={model.id} className="p-4 bg-dark-card rounded-lg border border-dark-border">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-text-primary">{model.name}</h3>
                            <div className="text-sm text-text-muted">
                              {model.type} • {(model.accuracy * 100).toFixed(1)}% accuracy
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => deployModel(model.id)}
                              className="btn-primary"
                            >
                              Deploy
                            </button>
                            <button className="btn-ghost">Test</button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="flex justify-between">
                            <span className="text-text-muted">Dataset:</span>
                            <span className="text-text-primary">{model.dataset}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-muted">Created:</span>
                            <span className="text-text-primary">
                              {new Date(model.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-muted">Status:</span>
                            <span className="text-green-400">{model.status}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🚀</div>
                    <h3 className="text-xl font-semibold text-text-primary mb-2">No Models Ready for Deployment</h3>
                    <p className="text-text-secondary mb-6">Train and complete a model first</p>
                    <button
                      onClick={() => setActiveTab('create')}
                      className="btn-primary"
                    >
                      Create & Train Model
                    </button>
                  </div>
                )}
              </div>

              {/* Deployment Configuration */}
              <div className="card">
                <h3 className="text-lg font-semibold text-text-primary mb-4">⚙️ Deployment Configuration</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-text-primary">Deployment Environment</label>
                      <select className="w-full input-field">
                        <option>Production API</option>
                        <option>Staging Environment</option>
                        <option>Edge Computing</option>
                        <option>Local Deployment</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-text-primary">API Endpoint</label>
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          defaultValue="/api/v1/predict/energy"
                          className="flex-1 input-field"
                        />
                        <button className="btn-ghost">Generate</button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-text-primary">Auto-scaling</label>
                      <select className="w-full input-field">
                        <option>Enabled (0-10 instances)</option>
                        <option>Disabled</option>
                        <option>Custom Rules</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-text-primary">Response Format</label>
                      <select className="w-full input-field">
                        <option>JSON with confidence scores</option>
                        <option>Simple numeric prediction</option>
                        <option>Detailed explanation included</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* My Models Tab */}
          {activeTab === 'models' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-text-primary">📚 My AI Models</h2>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="btn-primary"
                  >
                    Create New Model
                  </button>
                </div>

                {models.length > 0 ? (
                  <div className="space-y-4">
                    {models.map((model) => (
                      <div key={model.id} className="p-4 bg-dark-card rounded-lg border border-dark-border">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-text-primary">{model.name}</h3>
                            <div className="text-sm text-text-muted">
                              {model.type} • {model.dataset} •
                              <span className={`ml-1 ${
                                model.status === 'completed' ? 'text-green-400' :
                                model.status === 'training' ? 'text-yellow-400' :
                                model.status === 'deployed' ? 'text-accent-primary' : 'text-gray-400'
                              }`}>
                                {model.status}
                              </span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            {model.status === 'completed' && (
                              <button
                                onClick={() => deployModel(model.id)}
                                className="btn-primary"
                              >
                                Deploy
                              </button>
                            )}
                            <button
                              onClick={() => deleteModel(model.id)}
                              className="btn-ghost"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                          <div className="flex justify-between">
                            <span className="text-text-muted">Accuracy:</span>
                            <span className="text-accent-primary font-medium">
                              {model.status === 'completed' ? (model.accuracy * 100).toFixed(1) + '%' : 'Training...'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-muted">Created:</span>
                            <span className="text-text-primary">
                              {new Date(model.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-muted">Dataset:</span>
                            <span className="text-text-primary">{model.dataset}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-text-muted">Parameters:</span>
                            <span className="text-text-primary">{model.parameters.n_estimators} trees</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🧠</div>
                    <h3 className="text-xl font-semibold text-text-primary mb-2">No Models Created Yet</h3>
                    <p className="text-text-secondary mb-6">Start by creating your first AI model</p>
                    <button
                      onClick={() => setActiveTab('create')}
                      className="btn-primary"
                    >
                      Create Your First Model
                    </button>
                  </div>
                )}
              </div>

              {/* Model Analytics */}
              {models.length > 0 && (
                <div className="card">
                  <h3 className="text-lg font-semibold text-text-primary mb-4">📊 Model Analytics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                      <div className="text-2xl font-bold text-accent-primary mb-1">
                        {models.filter(m => m.status === 'completed').length}
                      </div>
                      <div className="text-xs text-text-muted">Trained Models</div>
                    </div>
                    <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                      <div className="text-2xl font-bold text-green-400 mb-1">
                        {models.filter(m => m.status === 'deployed').length}
                      </div>
                      <div className="text-xs text-text-muted">Deployed Models</div>
                    </div>
                    <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                      <div className="text-2xl font-bold text-accent-secondary mb-1">
                        {(models.reduce((acc, m) => acc + (m.accuracy || 0), 0) / models.filter(m => m.status === 'completed').length * 100 || 0).toFixed(1)}%
                      </div>
                      <div className="text-xs text-text-muted">Avg Accuracy</div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

        </div>
      </section>
    </div>
  );
};

export default AICreatorStudio;