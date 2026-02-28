// Import all appliances
import { ALL_APPLIANCES } from '../constants/appliances';

// Simple in-memory data store
const dataStore = {
  rooms: new Map(),
  energyData: null,
  
  // Helper to generate IDs
  generateId: () => Math.random().toString(36).substr(2, 9),
  
  // Helper to get current timestamp
  getTimestamp: () => new Date().toISOString()
};

// Add a sample room
dataStore.rooms.set('room1', {
  id: 'room1',
  name: 'Living Room',
  dimensions: { width: 5, height: 3, depth: 4 },
  appliances: ALL_APPLIANCES.map(appliance => ({
    id: appliance.id,
    type: appliance.type,
    name: appliance.name,
    power: appliance.powerRating,
    status: 'on',
    usage: appliance.baseConsumption,
    efficiency: appliance.efficiency,
    icon: `/images/appliances/${appliance.id}.png`,
    baseShare: appliance.baseShare
  })),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

// API client for in-memory operations
const api = {
  // Room operations
  async getRooms() {
    return Array.from(dataStore.rooms.values());
  },
  
  async getRoom(roomId) {
    return dataStore.rooms.get(roomId) || null;
  },
  
  async saveRoom(roomData) {
    if (roomData.id) {
      const existing = await this.getRoom(roomData.id);
      if (!existing) return null;
      
      const updatedRoom = {
        ...existing,
        ...roomData,
        updatedAt: dataStore.getTimestamp()
      };
      
      dataStore.rooms.set(roomData.id, updatedRoom);
      return updatedRoom;
    } else {
      const newRoom = {
        ...roomData,
        id: dataStore.generateId(),
        createdAt: dataStore.getTimestamp(),
        updatedAt: dataStore.getTimestamp()
      };
      
      dataStore.rooms.set(newRoom.id, newRoom);
      return newRoom;
    }
  },
  
  async deleteRoom(roomId) {
    return dataStore.rooms.delete(roomId);
  },
  
  // 3D Models (simplified for in-memory)
  async get3DModels() {
    return Array.from(dataStore.rooms.values())
      .filter(room => room.is3DModel);
  },
  
  async uploadModel(modelData) {
    const modelId = dataStore.generateId();
    const model = {
      ...modelData,
      id: modelId,
      is3DModel: true,
      createdAt: dataStore.getTimestamp(),
      updatedAt: dataStore.getTimestamp()
    };
    
    dataStore.rooms.set(modelId, model);
    return model;
  }
};

// Energy data management
class EnergyDataService {
  static async getEnergyUsage(homeId, { startDate, endDate, granularity = 'day' } = {}) {
    // In a real app, this would query your energy database
    // For demo, return mock data
    const now = new Date();
    const start = startDate || new Date(now.getFullYear(), now.getMonth(), 1);
    const end = endDate || now;
    
    // Generate mock data
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return Array.from({ length: days }, (_, i) => {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      return {
        id: `reading_${i}`,
        homeId,
        value: Math.random() * 30 + 5, // Random usage between 5-35
        timestamp: date.toISOString(),
        type: 'electricity'
      };
    });
  }
  
  static async saveEnergyReading(homeId, reading) {
    // In a real app, this would save to a database
    const readingId = `reading_${Date.now()}`;
    return {
      ...reading,
      id: readingId,
      homeId,
      timestamp: reading.timestamp || new Date().toISOString()
    };
  }
  
  static async getEnergyStats(homeId) {
    const now = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(now.getMonth() - 1);
    
    const usageData = await this.getEnergyUsage(homeId, { 
      startDate: oneMonthAgo,
      endDate: now
    });
    
    const totalUsage = usageData.reduce((sum, entry) => sum + (entry.value || 0), 0);
    const averageDailyUsage = totalUsage / 30; // Rough estimate
    
    return {
      totalUsage: parseFloat(totalUsage.toFixed(2)),
      averageDailyUsage: parseFloat(averageDailyUsage.toFixed(2)),
      usageByDay: usageData.reduce((acc, entry) => {
        const date = new Date(entry.timestamp).toISOString().split('T')[0];
        acc[date] = parseFloat(((acc[date] || 0) + (entry.value || 0)).toFixed(2));
        return acc;
      }, {})
    };
  }
}

// Initial energy data
const initialEnergyData = {
  currentPower: 0,
  dailyConsumption: 0,
  monthlyConsumption: 0,
  efficiencyScore: 75,
  temperature: 22,
  time: new Date().toISOString(),
  appliances: ALL_APPLIANCES.map(appliance => ({
    id: appliance.id,
    type: appliance.type,
    name: appliance.name,
    power: appliance.powerRating,
    status: 'on',
    usage: appliance.baseConsumption,
    efficiency: appliance.efficiency,
    icon: `/images/appliances/${appliance.id}.png`,
    baseShare: appliance.baseShare
  }))
};

// Initialize energy data
dataStore.energyData = initialEnergyData;

// Export the API and dataStore
export { api, dataStore, EnergyDataService };
