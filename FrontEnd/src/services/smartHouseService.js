// SmartHouse Digital Twin Service
// This service handles data operations for the AI-powered SmartHouse system

import axios from 'axios';
import dataSimulator from './dataSimulator';
import { ALL_APPLIANCES } from '../constants/appliances';

class SmartHouseService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
    this.mockMode = false;
    this.api = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Helper method to handle API requests
  async makeRequest(method, endpoint, data = null) {
    try {
      const response = await this.api({
        method,
        url: endpoint,
        data,
      });
      return response.data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Get energy usage data
  async getEnergyUsage(days = 30) {
    try {
      const data = await this.makeRequest('get', `/usage?days=${days}`);
      return data.map(item => ({
        date: item.date,
        usage: item.usage,
        cost: item.cost || this.calculateCost(item.usage, 'Slab')
      }));
    } catch (error) {
      console.error('Error fetching energy usage:', error);
      // Fallback to mock data if API fails
      return this.generateMockUsageData(days);
    }
  }

  // Alias for getEnergyUsage to match component usage
  // Implementation moved to the more comprehensive version below

  // Get appliance data
  async getAppliances() {
    try {
      // Updated endpoint to match the backend
      return await this.makeRequest('get', '/appliances');
    } catch (error) {
      console.error('Error fetching appliances:', error);
      // Fallback to mock data if API fails
      return this.generateApplianceData();
    }
  }

  // Get energy forecast
  async getForecast(days = 30) {
    try {
      return await this.makeRequest('get', `/api/forecast?days=${days}`);
    } catch (error) {
      console.error('Error fetching forecast:', error);
      return [];
    }
  }

  // getAnomalies and getRecommendations implementations moved to more comprehensive versions below

  // Run what-if analysis
  async runWhatIfAnalysis(adjustments) {
    try {
      return await this.makeRequest('post', '/api/what-if', { adjustments });
    } catch (error) {
      console.error('Error running what-if analysis:', error);
      return null;
    }
  }

  // Generate mock data for development (fallback)
  generateMockUsageData(days = 30) {
    const csv = dataSimulator.generateUsageCsv(days);
    const rows = dataSimulator.parseCsv(csv);

    return rows.map((row) => {
      const usage = parseFloat(row.usage);
      return {
        date: row.date,
        usage: Math.round(usage * 100) / 100,
        cost: this.calculateCost(usage, 'Slab')
      };
    });
  }

    // Generate appliance breakdown data
  generateApplianceData() {
    // Generate mock data for all appliances in our constants
    return ALL_APPLIANCES.map(appliance => {
      const baseUsage = appliance.baseConsumption || 1;
      const randomFactor = 0.8 + Math.random() * 0.4; // Random factor between 0.8 and 1.2
      const status = ['active', 'idle', 'standby'][Math.floor(Math.random() * 3)];
      
      return {
        id: appliance.id,
        name: appliance.name,
        type: appliance.type || 'other',
        powerRating: appliance.powerRating,
        baseConsumption: baseUsage,
        currentUsage: (baseUsage * randomFactor).toFixed(2),
        status: status,
        efficiency: appliance.efficiency || 80 + Math.floor(Math.random() * 20),
        icon: `/images/appliances/${appliance.id || 'default'}.png`,
        lastUpdated: new Date().toISOString()
      };
    });
  }

  // Get appliance data
  async getApplianceData() {
    try {
      if (this.mockMode) {
        return this.generateApplianceData();
      }
      
      const response = await fetch(`${this.baseURL}/api/appliances`);
      if (!response.ok) {
        throw new Error('Failed to fetch appliance data');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching appliance data:', error);
      // Fallback to mock data if API call fails
      return this.generateApplianceData();
    }
  }

  // Calculate cost based on BESCOM slab rates
  calculateCost(units, tariff = 'Slab', flatRate = 8.20) {
    if (tariff === 'Flat') {
      return units * flatRate;
    }
    
    // BESCOM slab rates
    let remaining = units;
    let cost = 0;
    
    if (remaining <= 0) return 0;
    
    // First 50 units
    const slab1 = Math.min(remaining, 50);
    cost += slab1 * 4.15;
    remaining -= slab1;
    
    if (remaining > 0) {
      // Next 50 units (51-100)
      const slab2 = Math.min(remaining, 50);
      cost += slab2 * 5.60;
      remaining -= slab2;
    }
    
    if (remaining > 0) {
      // Next 100 units (101-200)
      const slab3 = Math.min(remaining, 100);
      cost += slab3 * 7.15;
      remaining -= slab3;
    }
    
    if (remaining > 0) {
      // Above 200 units
      cost += remaining * 8.20;
    }
    
    return Math.round(cost * 100) / 100;
  }

  // Generate forecast data
  generateForecastData(days = 30) {
    const csv = dataSimulator.generateForecastCsv(days);
    const rows = dataSimulator.parseCsv(csv);

    return rows.map((row) => {
      const predictedUsage = parseFloat(row.predicted_usage);
      const confidence = parseFloat(row.confidence);

      return {
        date: row.date,
        predicted_usage: Math.round(predictedUsage * 100) / 100,
        confidence,
        cost: this.calculateCost(predictedUsage, 'Slab')
      };
    });
  }

  // Generate anomaly detection results
  generateAnomalyData() {
    const anomalies = [];
    
    // Simulate some anomalies
    if (Math.random() > 0.7) {
      anomalies.push({
        appliance: 'Air Conditioner',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        usage: 8.5,
        expected: 6.2,
        severity: 'medium',
        reason: 'Higher than usual consumption detected'
      });
    }
    
    if (Math.random() > 0.8) {
      anomalies.push({
        appliance: 'Refrigerator',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        usage: 4.2,
        expected: 2.8,
        severity: 'high',
        reason: 'Possible efficiency issue or door seal problem'
      });
    }
    
    return anomalies;
  }

  // Generate recommendations
  generateRecommendations() {
    return [
      {
        id: 1,
        title: 'Reduce Air Conditioner usage by 15% in evenings',
        category: 'Energy Saving',
        impact_30days_kWh: 45.6,
        est_saving_rupees: 324.50,
        difficulty: 'Easy',
        description: 'Set AC temperature to 26°C during evening hours (6-10 PM) to reduce consumption.',
        implementation: [
          'Install a programmable thermostat',
          'Set evening temperature to 26°C',
          'Use ceiling fans to improve air circulation'
        ]
      },
      {
        id: 2,
        title: 'Replace Refrigerator with inverter model',
        category: 'Appliance Upgrade',
        impact_30days_kWh: 38.4,
        est_saving_rupees: 275.20,
        difficulty: 'Medium',
        description: 'Upgrading to an inverter refrigerator can save 20-30% energy consumption.',
        implementation: [
          'Research 5-star rated inverter models',
          'Compare energy consumption ratings',
          'Consider government rebates for energy-efficient appliances'
        ]
      },
      {
        id: 3,
        title: 'Switch to LED bulbs',
        category: 'Lighting',
        impact_30days_kWh: 24.0,
        est_saving_rupees: 172.80,
        difficulty: 'Easy',
        description: 'Replace all incandescent and CFL bulbs with LED alternatives.',
        implementation: [
          'Audit current lighting setup',
          'Purchase appropriate wattage LED bulbs',
          'Replace bulbs gradually as old ones fail'
        ]
      }
    ];
  }

  async getUsageData(days = 30) {
    try {
      if (this.mockMode) {
        return this.generateMockUsageData(days);
      }
      const response = await fetch(`${this.baseURL}/api/usage?days=${days}`);
      const payload = await response.json();
      return payload.map((row) => ({
        ...row,
        cost: row.cost ?? this.calculateCost(row.usage, 'Slab')
      }));
    } catch (error) {
      console.error('Error fetching usage data:', error);
      return this.generateMockUsageData(days);
    }
  }

  async getForecastData(days = 30) {
    try {
      if (this.mockMode) {
        return this.generateForecastData(days);
      }
      const response = await fetch(`${this.baseURL}/api/forecast?days=${days}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching forecast data:', error);
      return this.generateForecastData(days);
    }
  }

  async getAnomalies() {
    try {
      if (this.mockMode) {
        return this.generateAnomalyData();
      }
      const response = await fetch(`${this.baseURL}/api/anomalies`);
      const data = await response.json();
      return data.map(item => ({
        ...item,
        date: item.date ? item.date.split('T')[0] : new Date().toISOString().split('T')[0],
        usage: Number(item.usage || 0),
        expected: Number(item.expected || 0),
        severity: item.severity ? item.severity.toLowerCase() : 'medium',
        reason: item.reason || 'Unknown reason'
      }));
    } catch (error) {
      console.error('Error fetching anomalies:', error);
      return this.generateAnomalyData();
    }
  }

  async getRecommendations() {
    if (this.mockMode) {
      return Promise.resolve(this.generateRecommendations());
    }

    try {
      const response = await fetch(`${this.baseURL}/api/recommendations`);
      const payload = await response.json();
      return payload.map((item) => ({
        ...item,
        impact_30days_kWh: Number(item.impact_30days_kWh),
        est_saving_rupees: Number(item.est_saving_rupees),
        difficulty: item.difficulty.toLowerCase(),
      }));
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      return this.generateRecommendations();
    }
  }

  async runWhatIfScenario(adjustments) {
    if (this.mockMode) {
      // Simulate what-if calculation
      const baseUsage = 15.0;
      const appliances = this.generateApplianceData();
      
      const results = appliances.map(app => {
        const adjustment = adjustments[app.name] || 0;
        const baseKwh = (baseUsage * app.share) / 100;
        const scenarioKwh = baseKwh * (1 + adjustment / 100);
        
        return {
          name: app.name,
          base_kWh: Math.round(baseKwh * 100) / 100,
          adjustment_percent: adjustment,
          scenario_kWh: Math.round(scenarioKwh * 100) / 100,
          cost_rupees: this.calculateCost(scenarioKwh, 'Slab')
        };
      });
      
      const totalScenarioKwh = results.reduce((sum, r) => sum + r.scenario_kWh, 0);
      const totalCost = this.calculateCost(totalScenarioKwh, 'Slab');
      
      return Promise.resolve({
        results,
        totals: {
          base_kWh: baseUsage,
          scenario_kWh: Math.round(totalScenarioKwh * 100) / 100,
          total_cost: Math.round(totalCost * 100) / 100,
          savings: Math.round((this.calculateCost(baseUsage, 'Slab') - totalCost) * 100) / 100
        }
      });
    }
    
    try {
      const response = await fetch(`${this.baseURL}/api/whatif`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adjustments })
      });
      const payload = await response.json();
      return {
        ...payload,
        results: payload.results?.map((item) => ({
          ...item,
          cost_rupees: item.cost_rupees ?? item.cost ?? this.calculateCost(item.scenario_kWh, 'Slab')
        })) ?? [],
      };
    } catch (error) {
      console.error('Error running what-if scenario:', error);
      return null;
    }
  }

  // Utility methods
  formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  }

  formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getUsageStatus(current, average) {
    const ratio = current / average;
    if (ratio > 1.2) return { status: 'high', color: 'red' };
    if (ratio < 0.8) return { status: 'low', color: 'green' };
    return { status: 'normal', color: 'blue' };
  }
}

const smartHouseServiceInstance = new SmartHouseService();

export default smartHouseServiceInstance;
