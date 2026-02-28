import { useState, useEffect, useRef, useCallback } from 'react';
import { EnergySimulator, createMockWeatherData } from '../services/energySimulator';
import { RecommendationEngine } from '../services/recommendationEngine';
import { GamificationService } from '../services/gamificationService';
import { dataStore } from '../services/dataService';

export const useEnergyData = () => {
  const [simulationData, setSimulationData] = useState({
    currentPower: 0,
    dailyConsumption: 0,
    monthlyConsumption: 0,
    efficiencyScore: 0,
    temperature: 20,
    time: new Date(),
    appliances: []
  });
  const [recommendations, setRecommendations] = useState([]);
  const [userStats, setUserStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const energySimulator = useRef(null);
  const recommendationEngine = useRef(null);
  const gamificationService = useRef(null);

  const addNotification = useCallback((notification) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { ...notification, id }]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  const updateDashboard = useCallback((data) => {
    setSimulationData(prev => ({
      currentPower: data.totalPower || 0,
      dailyConsumption: data.appliances?.reduce((sum, app) => sum + (app.dailyConsumption || 0), 0) || 0,
      monthlyConsumption: data.appliances?.reduce((sum, app) => sum + (app.monthlyConsumption || 0), 0) || 0,
      efficiencyScore: energySimulator.current?.calculateEfficiencyScore() || 75,
      temperature: data.temperature || 22,
      time: new Date(),
      appliances: data.appliances || []
    }));

    // Check for achievements
    const achievement = gamificationService.current?.logEnergySaved(0.1);
    if (achievement) {
      addNotification({
        type: 'achievement',
        title: 'Achievement Unlocked!',
        message: `You've earned the ${achievement.name} achievement!`,
        icon: '🏆'
      });
    }
  }, [addNotification]);

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        setIsLoading(true);
        const weatherData = createMockWeatherData();
        energySimulator.current = new EnergySimulator();
        energySimulator.current.setWeatherData(weatherData);
        
        // Get all appliances from dataService
        const allAppliances = dataStore.energyData?.appliances || [];
        
        const householdData = {
          squareFootage: 1800,
          occupants: 4,
          appliances: allAppliances
        };
        
        await energySimulator.current.initialize(householdData);
        recommendationEngine.current = new RecommendationEngine(energySimulator.current, householdData);
        
        gamificationService.current = new GamificationService('user123');
        gamificationService.current.initialize({
          points: 350,
          streak: 5,
          energySaved: 45.7,
          completedAchievements: [],
          completedChallenges: []
        });
        
        const analysis = recommendationEngine.current.analyzeUsage();
        setRecommendations(analysis.recommendations?.slice(0, 3) || []);
        setUserStats(gamificationService.current.getUserStats());
        
        energySimulator.current.startSimulation(updateDashboard, 2);
        
        updateDashboard({
          totalPower: 0,
          appliances: householdData.appliances,
          temperature: weatherData.getTemperature(0),
          hour: 0
        });
        
      } catch (err) {
        console.error('Error initializing dashboard:', err);
        setError('Failed to load energy data. Please try again later.');
        addNotification({
          type: 'error',
          title: 'Initialization Error',
          message: 'Failed to initialize energy dashboard.'
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    initializeDashboard();
    
    return () => {
      energySimulator.current?.stopSimulation();
    };
  }, [updateDashboard, addNotification]);

  const formatPower = useCallback((watts) => {
    return watts >= 1000 ? `${(watts / 1000).toFixed(1)} kW` : `${Math.round(watts)} W`;
  }, []);

  const formatEnergy = useCallback((kwh) => {
    return `${kwh.toFixed(1)} kWh`;
  }, []);

  return {
    simulationData,
    recommendations,
    userStats,
    isLoading,
    error,
    notifications,
    formatPower,
    formatEnergy
  };
};
