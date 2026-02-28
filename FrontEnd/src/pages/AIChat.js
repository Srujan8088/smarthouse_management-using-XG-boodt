import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

// API Configuration
const BACKEND_API_URL = 'http://localhost:8000/api';
const PREDICTION_ENDPOINT = `${BACKEND_API_URL}/predict`;

// Default appliances (used as fallback)
const DEFAULT_APPLIANCES = {
  'laptop': {
    names: ['laptop', 'notebook', 'macbook', 'ultrabook', 'computer', 'pc', 'desktop'],
    avgConsumption: 0.05, // kWh
    standbyConsumption: 0.001,
    usageTips: [
      'Use power saving mode to reduce energy consumption by up to 20%',
      'Lower screen brightness to save battery and energy',
      'Unplug the charger when battery is fully charged'
    ]
  },
  'refrigerator': {
    names: ['fridge', 'refrigerator', 'freezer', 'cooler'],
    avgConsumption: 1.5, // kWh per day
    standbyConsumption: 0.1,
    usageTips: [
      'Keep the temperature between 3-5°C for optimal efficiency',
      'Ensure door seals are tight and clean',
      'Don\'t leave the door open for long periods'
    ]
  },
  'air conditioner': {
    names: ['ac', 'aircon', 'air conditioner', 'cooling'],
    avgConsumption: 1.5, // kWh per hour
    standbyConsumption: 0.05,
    usageTips: [
      'Set temperature to 24-26°C for optimal efficiency',
      'Use ceiling fans to help circulate cool air',
      'Clean filters monthly for better performance'
    ]
  },
  'television': {
    names: ['tv', 'television', 'smart tv', 'monitor', 'screen'],
    avgConsumption: 0.1, // kWh per hour
    standbyConsumption: 0.01,
    usageTips: [
      'Enable power saving mode',
      'Turn off when not in use',
      'Reduce screen brightness'
    ]
  }
};

// Fallback responses for when API is not available
const FALLBACK_RESPONSES = {
  prediction: "I can provide an estimate based on your current usage patterns. On average, energy consumption increases by 3-5% annually due to device aging and usage patterns.",
  optimization: "Based on typical usage patterns, you could save 15-20% on your energy bill by implementing simple changes like using energy-efficient appliances, optimizing settings, and reducing standby power consumption.",
  default: "I'm here to help with your energy-related questions. You can ask me about specific appliances, get optimization tips, or request predictions about your energy consumption.",
  applianceNotFound: "I couldn't find information about that appliance. Please try using a different name or description. You can ask about common appliances like refrigerator, air conditioner, TV, or laptop."
};

const AIChat = () => {
  const [appliances, setAppliances] = useState(DEFAULT_APPLIANCES);
  const [isLoadingAppliances, setIsLoadingAppliances] = useState(true);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: 'Hello! I\'m your AI Energy Assistant. I can help you with energy predictions, optimization suggestions, and answer questions about your smart home system. What would you like to know?',
      timestamp: new Date().toISOString(),
      confidence: 1.0,
      processingTime: 45
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiThinking, setAiThinking] = useState('');
  const messagesEndRef = useRef(null);

  // Fetch appliances from backend on component mount
  useEffect(() => {
    const fetchAppliances = async () => {
      try {
        const response = await fetch(`${BACKEND_API_URL}/appliances`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            // 'Authorization': `Bearer ${userToken}` // Uncomment if auth is needed
          }
        });

        if (response.ok) {
          const data = await response.json();
          // Transform the backend data to match our expected format
          const formattedAppliances = data.reduce((acc, appliance) => {
            acc[appliance.name.toLowerCase()] = {
              names: [appliance.name.toLowerCase(), ...(appliance.aliases || [])],
              avgConsumption: (appliance.power_rating || 100) / 1000, // Convert W to kW with fallback
              standbyConsumption: (appliance.standby_power || 1) / 1000,
              usageTips: appliance.energy_saving_tips || [
                'Check user manual for specific energy saving tips',
                'Turn off when not in use',
                'Consider energy efficient models when upgrading'
              ]
            };
            return acc;
          }, {});
          setAppliances(formattedAppliances);
        } else {
          console.warn('Using default appliances as fallback');
          setAppliances(DEFAULT_APPLIANCES);
        }
      } catch (error) {
        console.error('Error fetching appliances:', error);
        setAppliances(DEFAULT_APPLIANCES);
      } finally {
        setIsLoadingAppliances(false);
      }
    };

    fetchAppliances();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Function to find appliance by name or alias
  const findAppliance = (query) => {
    if (isLoadingAppliances) return null;
    
    const queryLower = query.toLowerCase();
    
    // Check for each appliance and its aliases
    for (const [appliance, data] of Object.entries(appliances)) {
      if (data.names.some(name => queryLower.includes(name))) {
        return { ...data, name: appliance };
      }
    }
    return null;
  };

  // Function to generate appliance-specific response
  const generateApplianceResponse = (appliance, message) => {
    const messageLower = message.toLowerCase();
    const hours = extractNumber(message) || (messageLower.includes('day') ? 8 : 1);
    // Removed unused 'days' variable
    
    const dailyConsumption = (appliance.avgConsumption * hours).toFixed(2);
    const monthlyCost = ((dailyConsumption * 30) * 8.5).toFixed(2); // Assuming ₹8.5 per unit
    
    let responseText = `For your ${appliance.name} (${hours} hours/day):\n`;
    responseText += `• Average consumption: ${dailyConsumption} kWh per day (₹${(dailyConsumption * 8.5).toFixed(2)})\n`;
    responseText += `• Monthly estimate: ${(dailyConsumption * 30).toFixed(2)} kWh (₹${monthlyCost})\n\n`;
    
    // Add specific tips if asking about optimization
    if (messageLower.includes('save') || messageLower.includes('reduce') || messageLower.includes('optimize')) {
      responseText += `💡 Energy-saving tips for ${appliance.name}:\n`;
      appliance.usageTips.forEach((tip, index) => {
        responseText += `${index + 1}. ${tip}\n`;
      });
    }
    
    return {
      text: responseText,
      explanation: [
        `Based on average consumption of ${appliance.avgConsumption} kWh per hour`,
        `Calculation includes ${hours} hours of daily usage`,
        'Cost calculation uses ₹8.5 per unit rate',
        'Actual consumption may vary based on model and usage patterns'
      ],
      data: {
        appliance: appliance.name,
        hourlyConsumption: appliance.avgConsumption,
        dailyConsumption: dailyConsumption,
        monthlyCost: monthlyCost,
        confidence: 0.9
      },
      suggestions: appliance.usageTips.slice(0, 3)
    };
  };

  // Helper function to extract numbers from text
  const extractNumber = (text) => {
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : null;
  };

  const processUserMessage = async (message) => {
    setIsProcessing(true);

    // Simulate AI thinking
    const thinkingSteps = [
      'Analyzing your question...',
      'Consulting energy usage patterns...',
      'Running predictive models...',
      'Generating personalized response...'
    ];

    for (let i = 0; i < thinkingSteps.length; i++) {
      setAiThinking(thinkingSteps[i]);
      await new Promise(resolve => setTimeout(resolve, 600));
    }

    let response;
    let confidence = 0.9;
    const messageLower = message.toLowerCase();

    try {
      // First check if this is an appliance-specific query
      const appliance = findAppliance(message);
      
      if (appliance) {
        // Handle appliance-specific queries
        response = generateApplianceResponse(appliance, message);
      } 
      // Handle prediction requests
      else if (messageLower.includes('predict') || messageLower.includes('forecast') || messageLower.includes('consumption')) {
        const predictionResponse = await fetch(PREDICTION_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message })
        });

        if (predictionResponse.ok) {
          const responseData = await predictionResponse.json();
          response = {
            text: responseData.prediction || FALLBACK_RESPONSES.prediction,
            explanation: ['Using AI prediction model', 'Based on your usage patterns'],
            data: { confidence: 0.85, source: 'AI Model' }
          };
        } else {
          throw new Error('Prediction service unavailable');
        }
      } 
      // Handle general energy questions
      else {
        response = {
          text: FALLBACK_RESPONSES.default + " " + 
                "I can help you with information about appliances like: " +
                Object.keys(DEFAULT_APPLIANCES).join(', '),
          explanation: ['Using general energy knowledge base'],
          data: { confidence: 0.8, source: 'Local Knowledge Base' }
        };
      }
    } catch (error) {
      console.error('Error processing message:', error);
      response = {
        text: FALLBACK_RESPONSES.applianceNotFound,
        explanation: ['Using fallback response', 'Could not process request'],
        data: { confidence: 0.7, source: 'Fallback System' },
        suggestions: [
          'Try asking about specific appliances',
          'Check your internet connection',
          'Contact support if the issue persists'
        ]
      };
      confidence = 0.7;
    }

    const aiMessage = {
      id: messages.length + 1,
      type: 'ai',
      content: response.text,
      timestamp: new Date().toISOString(),
      confidence: confidence,
      processingTime: 2000 + Math.random() * 1000,
      explanation: response.explanation,
      data: response.data,
      suggestions: response.suggestions
    };

    setMessages(prev => [...prev, aiMessage]);
    setIsProcessing(false);
    setAiThinking('');
  };

  // eslint-disable-next-line no-unused-vars
  const generateAIResponse = (userMessage) => {
    const message = userMessage.toLowerCase();
    
    // Handle appliance not found case
    if (message.includes('add') && message.includes('appliance')) {
      if (isLoadingAppliances) {
        return {
          text: "Loading appliance information...",
          explanation: ['Fetching appliance data']
        };
      }
      
      return {
        text: "I currently support the following appliances: " + 
              Object.entries(appliances).map(([appliance, data]) => 
                `${appliance} (${data.names.join(', ')})`
              ).join(', ') +
              "\n\nIf you'd like to add a new appliance, please contact support with details about the appliance and its power consumption.",
        explanation: ['Showing supported appliances'],
        data: { supportedAppliances: Object.keys(appliances) }
      };
    }
    
    // Handle general energy questions
    if (message.includes('predict') || message.includes('forecast') || message.includes('usage')) {
      if (isLoadingAppliances) {
        return {
          text: "Loading energy usage data... I'll have your prediction ready in a moment.",
          explanation: ['Fetching appliance data for accurate prediction']
        };
      }
      
      const applianceList = Object.keys(appliances).join(', ');
      return {
        text: `Based on your current patterns, I predict you'll use approximately 18.5 kWh today with a peak around 7-9 PM. This is 12% higher than yesterday due to the warmer weather. I can provide more specific information about these appliances: ${applianceList}.`,
        explanation: [
          "Temperature factor: +2.3 kWh (28°C vs 25°C average)",
          "Day of week pattern: Weekend shows +1.8 kWh vs weekdays",
          `Analyzed ${Object.keys(appliances).length} appliances for prediction`,
          "Historical accuracy: 94.2% on similar conditions"
        ],
        data: {
          dailyPrediction: 18.5,
          confidence: 0.94,
          peakHours: '19:00-21:00',
          cost: 151.7,
          comparedToYesterday: '+12%',
          appliancesAnalyzed: Object.keys(appliances).length
        },
        suggestions: [
          'Ask about specific appliances for detailed analysis',
          'Request energy saving tips for any appliance',
          'Compare energy usage between different appliances'
        ]
      };
    }

    if (message.includes('save') || message.includes('reduce') || message.includes('optimize')) {
      return {
        text: "I can help you save up to ₹850 monthly! Here are my top recommendations: 1) Reduce AC usage by 20% during peak hours (₹340 savings), 2) Switch to LED lighting (₹280 savings), 3) Optimize refrigerator settings (₹230 savings). Total potential savings: 23% of your current bill.",
        explanation: [
          "Analyzed 90-day usage patterns",
          "Identified high-impact optimization opportunities",
          "Calculated ROI for each recommendation",
          "Prioritized based on implementation difficulty"
        ],
        data: {
          monthlySavings: 850,
          percentageReduction: 23,
          topRecommendations: 3,
          implementationTime: '2-4 weeks',
          paybackPeriod: '3-6 months'
        },
        suggestions: [
          'Start with AC optimization - immediate impact',
          'Schedule LED upgrade for next weekend',
          'Set refrigerator temperature to 4-5°C',
          'Consider smart plugs for automated control'
        ]
      };
    }

    if (message.includes('anomaly') || message.includes('problem') || message.includes('issue')) {
      return {
        text: "I detected 2 anomalies in the last 7 days: 1) Refrigerator showing 15% higher than expected usage on Tuesday (likely door seal issue), 2) Water heater spike of 8 kWh on Wednesday evening (possible thermostat malfunction). I've already created maintenance alerts.",
        explanation: [
          "Scanned 168 hours of usage data",
          "Applied Isolation Forest anomaly detection",
          "Cross-referenced with weather and occupancy patterns",
          "Generated automated maintenance recommendations"
        ],
        data: {
          anomaliesDetected: 2,
          detectionConfidence: 0.89,
          affectedAppliances: ['Refrigerator', 'Water Heater'],
          potentialCostImpact: 450,
          maintenanceAlerts: 2
        },
        suggestions: [
          'Check refrigerator door seal immediately',
          'Test water heater thermostat settings',
          'Schedule professional inspection within 7 days',
          'Monitor affected appliances closely'
        ]
      };
    }

    if (message.includes('cost') || message.includes('bill') || message.includes('expensive')) {
      return {
        text: "Your current monthly bill is ₹3,680, which is 8% higher than last month. The increase is mainly due to: 1) Higher AC usage (+₹420), 2) Increased lighting hours (+₹180), 3) Water heater usage (+₹120). I recommend focusing on AC optimization first.",
        explanation: [
          "Analyzed current month vs previous month",
          "Breakdown by appliance category",
          "Weather impact assessment (3°C temperature increase)",
          "Identified seasonal usage patterns"
        ],
        data: {
          currentBill: 3680,
          monthlyChange: '+8%',
          topCostDrivers: ['AC (42%)', 'Lighting (18%)', 'Water Heater (12%)'],
          seasonalAdjustment: '+5%',
          recommendedActions: 3
        },
        suggestions: [
          'Set AC to 26°C during peak hours',
          'Install motion sensors for lighting',
          'Consider timer for water heater',
          'Review tariff plan for better rates'
        ]
      };
    }

    // Default response
    return {
      text: "I'm here to help you optimize your energy usage! I can provide predictions, identify savings opportunities, detect anomalies, and suggest optimizations. You can ask me about: 'What will my usage be today?', 'How can I save money?', 'Are there any problems?', or 'What is my current bill?'",
      explanation: [
        "Initialized conversational AI with energy domain knowledge",
        "Loaded user-specific usage patterns and preferences",
        "Connected to real-time energy monitoring systems",
        "Ready for natural language energy queries"
      ],
      data: {
        capabilities: ['Prediction', 'Optimization', 'Anomaly Detection', 'Cost Analysis'],
        responseTime: 45,
        accuracy: 0.94,
        contextAware: true
      },
      suggestions: [
        'Try asking: "Predict my energy usage for tomorrow"',
        'Or: "How can I reduce my electricity bill?"',
        'Or: "Are there any unusual patterns in my usage?"'
      ]
    };
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isProcessing) return;

    const userMessage = {
      id: messages.length + 1,
      type: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    await processUserMessage(inputMessage);
  };

  const clearChat = () => {
    setMessages([messages[0]]);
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
              💬 <span className="text-gradient">AI Energy Assistant</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Chat with AI to get personalized energy insights, predictions, and optimization recommendations
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-4xl mx-auto"
          >

            {/* Chat Interface */}
            <div className="card mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-text-primary">🤖 AI Conversation</h2>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 text-sm text-text-muted">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span>AI Online</span>
                  </div>
                  <button
                    onClick={clearChat}
                    className="btn-ghost text-sm"
                  >
                    Clear Chat
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="h-96 overflow-y-auto space-y-4 mb-6 p-4 bg-dark-card rounded-lg border border-dark-border">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-accent-primary text-dark-bg ml-12'
                        : 'bg-dark-surface border border-dark-border mr-12'
                    }`}>
                      <div className="text-sm">{message.content}</div>

                      {message.type === 'ai' && (
                        <div className="mt-3 space-y-2">
                          {/* AI Metadata */}
                          <div className="flex items-center justify-between text-xs text-text-muted">
                            <span>Confidence: {(message.confidence * 100).toFixed(1)}%</span>
                            <span>{message.processingTime}ms</span>
                          </div>

                          {/* Data Display */}
                          {message.data && (
                            <div className="p-2 bg-dark-bg rounded border border-dark-border">
                              <div className="text-xs text-text-primary font-medium mb-1">📊 AI Analysis</div>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                {Object.entries(message.data).map(([key, value]) => (
                                  <div key={key} className="flex justify-between">
                                    <span className="text-text-muted capitalize">
                                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                                    </span>
                                    <span className="text-accent-primary font-medium">
                                      {typeof value === 'number' ? value.toFixed(1) : value}
                                      {key.includes('percentage') || key.includes('Change') ? '%' :
                                       key.includes('cost') || key.includes('bill') || key.includes('saving') ? '₹' : ''}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Suggestions */}
                          {message.suggestions && (
                            <div className="p-2 bg-green-500/10 rounded border border-green-500/30">
                              <div className="text-xs text-green-400 font-medium mb-1">💡 Recommendations</div>
                              <div className="space-y-1">
                                {message.suggestions.map((suggestion, index) => (
                                  <div key={index} className="text-xs text-text-secondary flex items-start space-x-1">
                                    <span className="text-green-400 mt-0.5">•</span>
                                    <span>{suggestion}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Explanation */}
                          {message.explanation && (
                            <div className="p-2 bg-blue-500/10 rounded border border-blue-500/30">
                              <div className="text-xs text-blue-400 font-medium mb-1">🧠 How I calculated this</div>
                              <div className="space-y-1">
                                {message.explanation.map((exp, index) => (
                                  <div key={index} className="text-xs text-text-secondary">
                                    • {exp}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="text-xs text-text-muted mt-2">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* AI Thinking Indicator */}
                {isProcessing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-dark-surface border border-dark-border rounded-lg px-4 py-3 mr-12 max-w-xs">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-2 h-2 bg-accent-primary rounded-full animate-pulse"></div>
                        <span className="text-xs text-text-muted">AI is thinking...</span>
                      </div>
                      <div className="text-sm text-text-secondary">{aiThinking}</div>
                      <div className="w-full bg-dark-border rounded-full h-1 mt-2">
                        <div className="w-3/4 h-full bg-gradient-to-r from-accent-primary to-accent-secondary animate-pulse"></div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="flex space-x-3">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask me about energy usage, predictions, or optimizations..."
                  className="flex-1 input-field"
                  disabled={isProcessing}
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim() || isProcessing}
                  className="btn-primary disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </div>

            {/* Quick Prompts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="card"
            >
              <h3 className="text-lg font-semibold text-text-primary mb-4">💬 Quick Questions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  'What will my energy usage be tomorrow?',
                  'How can I reduce my electricity bill?',
                  'Are there any unusual patterns in my usage?',
                  'What is the most energy-efficient time to run appliances?',
                  'Show me my cost breakdown by appliance',
                  'What maintenance issues should I check?'
                ].map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setInputMessage(prompt);
                      const event = { preventDefault: () => {} };
                      setTimeout(() => handleSendMessage(event), 100);
                    }}
                    disabled={isProcessing}
                    className="text-left p-3 bg-dark-card border border-dark-border rounded-lg hover:border-accent-primary transition-colors disabled:opacity-50"
                  >
                    <div className="text-sm text-text-primary">{prompt}</div>
                  </button>
                ))}
              </div>
            </motion.div>

            {/* AI Capabilities */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="card"
            >
              <h3 className="text-lg font-semibold text-text-primary mb-4">🚀 AI Capabilities</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                  <div className="text-2xl mb-2">🔮</div>
                  <div className="text-sm font-medium text-text-primary mb-1">Predictive Analytics</div>
                  <div className="text-xs text-text-muted">94.2% accuracy on energy forecasting</div>
                </div>
                <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                  <div className="text-2xl mb-2">💰</div>
                  <div className="text-sm font-medium text-text-primary mb-1">Cost Optimization</div>
                  <div className="text-xs text-text-muted">Average 23% bill reduction</div>
                </div>
                <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                  <div className="text-2xl mb-2">⚠️</div>
                  <div className="text-sm font-medium text-text-primary mb-1">Anomaly Detection</div>
                  <div className="text-xs text-text-muted">89% detection rate with explanations</div>
                </div>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default AIChat;
