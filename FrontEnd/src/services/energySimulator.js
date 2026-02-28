// Energy simulation service for advanced energy modeling
import { ALL_APPLIANCES } from '../constants/appliances';

// Create APPLIANCE_PROFILES from our centralized list
export const APPLIANCE_PROFILES = ALL_APPLIANCES.reduce((acc, appliance) => {
  acc[appliance.id] = {
    powerRating: appliance.powerRating,
    usagePattern: appliance.usagePattern,
    baseConsumption: appliance.baseConsumption,
    type: appliance.type
  };
  return acc;
}, {});

export class EnergySimulator {
  constructor() {
    this.appliances = [];
    this.weatherData = null;
    this.householdData = null;
    this.simulationInterval = null;
  }

  // Initialize with household data
  initialize(householdData) {
    this.householdData = householdData;
    this.initializeAppliances(householdData.appliances);
  }

  // Set weather data for simulation
  setWeatherData(weatherData) {
    this.weatherData = weatherData;
  }

  // Initialize appliances from household data
  initializeAppliances(appliances) {
    this.appliances = appliances.map(appliance => ({
      ...appliance,
      ...APPLIANCE_PROFILES[appliance.type],
      currentPower: 0,
      dailyConsumption: 0,
      monthlyConsumption: 0,
    }));
  }

  // Calculate appliance power consumption based on time and weather
  calculateAppliancePower(appliance, hour, temperature) {
    const { powerRating, usagePattern } = appliance;
    const month = Math.floor((hour % 8760) / 730);
    
    // Base usage pattern
    let usageFactor = usagePattern[month] || 1;
    
    // Temperature effect (for AC/Heating)
    if (appliance.type === 'airConditioner' && temperature > 25) {
      usageFactor *= Math.min(1.5, 1 + (temperature - 25) * 0.1);
    }
    
    // Random variation
    const randomFactor = 0.9 + Math.random() * 0.2;
    
    return powerRating * usageFactor * randomFactor;
  }

  // Run simulation for a single time step
  simulateStep(hour, temperature) {
    let totalPower = 0;
    
    this.appliances.forEach(appliance => {
      const power = this.calculateAppliancePower(appliance, hour, temperature);
      appliance.currentPower = power;
      appliance.dailyConsumption += power / 1000; // Convert to kWh
      totalPower += power;
    });
    
    return totalPower;
  }

  // Start real-time simulation
  startSimulation(updateCallback, timeScale = 1) {
    let hour = 0;
    this.simulationInterval = setInterval(() => {
      const temperature = this.weatherData?.getTemperature(hour) || 20; // Default to 20°C
      const totalPower = this.simulateStep(hour, temperature);
      
      // Reset daily consumption at midnight
      if (hour % 24 === 0) {
        this.appliances.forEach(appliance => {
          appliance.monthlyConsumption += appliance.dailyConsumption;
          appliance.dailyConsumption = 0;
        });
      }
      
      updateCallback({
        hour: hour % 24,
        day: Math.floor(hour / 24) % 30,
        month: Math.floor(hour / 730) % 12,
        totalPower,
        appliances: [...this.appliances],
        temperature
      });
      
      hour++;
    }, 1000 / timeScale);
  }

  // Stop the simulation
  stopSimulation() {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
  }

  // Get energy consumption forecast
  getForecast(days = 7) {
    const forecast = [];
    const hours = days * 24;
    
    for (let h = 0; h < hours; h++) {
      const temperature = this.weatherData?.getTemperature(h) || 20;
      const totalPower = this.simulateStep(h, temperature);
      forecast.push({
        hour: h,
        power: totalPower,
        temperature
      });
    }
    
    return forecast;
  }

  // Calculate energy efficiency score (0-100)
  calculateEfficiencyScore() {
    // This is a simplified calculation - in a real app, this would compare
    // against benchmarks and consider more factors
    const totalConsumption = this.appliances.reduce(
      (sum, app) => sum + app.monthlyConsumption, 0
    );
    
    // Lower consumption is better, scale to 0-100
    const maxExpected = 1000; // kWh/month benchmark
    const score = Math.max(0, 100 - (totalConsumption / maxExpected) * 50);
    
    return Math.round(score);
  }
}

// Helper function to create a mock weather data provider
export const createMockWeatherData = () => {
  return {
    getTemperature: (hour) => {
      const day = Math.floor(hour / 24) % 365;
      // Simple seasonal variation
      const baseTemp = 15 + 10 * Math.sin((day / 365) * Math.PI * 2);
      // Daily variation
      const hourOfDay = hour % 24;
      const dailyVariation = 5 * Math.sin((hourOfDay / 24) * Math.PI * 2 - Math.PI/2);
      // Random variation
      const randomVariation = (Math.random() - 0.5) * 2;
      
      return Math.round((baseTemp + dailyVariation + randomVariation) * 10) / 10;
    }
  };
};
