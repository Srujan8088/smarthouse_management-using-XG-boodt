export const ALL_APPLIANCES = [
  // Major Appliances
  { 
    id: 'ac', 
    name: 'Air Conditioner', 
    type: 'cooling',
    powerRating: 2000, // Watts
    baseConsumption: 10.0, // kWh/day
    usagePattern: [0.6, 0.5, 0.4, 0.3, 0.4, 0.7, 1.0, 1.2, 1.1, 0.9, 0.7, 0.6],
    efficiency: 86,
    baseShare: 20
  },
  { 
    id: 'fridge', 
    name: 'Refrigerator', 
    type: 'refrigeration',
    powerRating: 150,
    baseConsumption: 1.5,
    usagePattern: [0.9, 0.8, 0.8, 0.8, 0.9, 1.0, 1.1, 1.2, 1.1, 1.0, 0.9, 0.9],
    efficiency: 92,
    baseShare: 16
  },
  { 
    id: 'washing_machine', 
    name: 'Washing Machine', 
    type: 'laundry',
    powerRating: 500,
    baseConsumption: 1.2,
    usagePattern: [1.1, 1.0, 1.0, 0.9, 0.9, 0.8, 0.8, 0.9, 1.0, 1.1, 1.1, 1.1],
    efficiency: 85,
    baseShare: 8
  },
  { 
    id: 'tv', 
    name: 'Television', 
    type: 'entertainment',
    powerRating: 150,
    baseConsumption: 2.0,
    usagePattern: [1.0, 1.0, 1.0, 0.9, 0.9, 0.9, 0.9, 1.0, 1.1, 1.1, 1.1, 1.1],
    efficiency: 87,
    baseShare: 10
  },
  { 
    id: 'microwave', 
    name: 'Microwave', 
    type: 'cooking',
    powerRating: 1000,
    baseConsumption: 0.9,
    usagePattern: [1.0, 1.0, 1.0, 0.9, 0.9, 0.8, 0.8, 0.9, 1.0, 1.1, 1.1, 1.1],
    efficiency: 85,
    baseShare: 5
  },
  { 
    id: 'water_heater', 
    name: 'Water Heater', 
    type: 'water',
    powerRating: 3000,
    baseConsumption: 8.0,
    usagePattern: [1.2, 1.1, 1.0, 0.9, 0.8, 0.7, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2],
    efficiency: 90,
    baseShare: 15
  },
  { 
    id: 'dishwasher', 
    name: 'Dishwasher', 
    type: 'kitchen',
    powerRating: 1200,
    baseConsumption: 1.5,
    usagePattern: [1.0, 1.0, 1.0, 0.9, 0.9, 0.9, 0.9, 1.0, 1.0, 1.1, 1.1, 1.1],
    efficiency: 90,
    baseShare: 7
  },
  { 
    id: 'oven', 
    name: 'Electric Oven', 
    type: 'cooking',
    powerRating: 2000,
    baseConsumption: 2.0,
    usagePattern: [1.1, 1.0, 1.0, 0.9, 0.9, 0.8, 0.8, 0.9, 1.0, 1.1, 1.2, 1.2],
    efficiency: 87,
    baseShare: 9
  },
  { 
    id: 'computer', 
    name: 'Desktop Computer', 
    type: 'electronics',
    powerRating: 300,
    baseConsumption: 2.4,
    usagePattern: [1.0, 1.0, 1.0, 0.9, 0.9, 0.9, 0.9, 1.0, 1.0, 1.0, 1.0, 1.0],
    efficiency: 92,
    baseShare: 8
  },
  { 
    id: 'lighting', 
    name: 'Lighting', 
    type: 'lighting',
    powerRating: 100,
    baseConsumption: 3.0,
    usagePattern: [1.2, 1.1, 1.0, 0.9, 0.8, 0.7, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3],
    efficiency: 90,
    baseShare: 12
  },
  { 
    id: 'wifi', 
    name: 'WiFi Router', 
    type: 'electronics',
    powerRating: 10,
    baseConsumption: 0.24,
    usagePattern: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
    efficiency: 95,
    baseShare: 2
  },
  { 
    id: 'fan', 
    name: 'Ceiling Fan', 
    type: 'cooling',
    powerRating: 100,
    baseConsumption: 0.8,
    usagePattern: [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2, 1.2, 1.0, 0.8, 0.6, 0.5],
    efficiency: 88,
    baseShare: 3
  },
  { 
    id: 'water_pump', 
    name: 'Water Pump', 
    type: 'water',
    powerRating: 500,
    baseConsumption: 1.2,
    usagePattern: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
    efficiency: 85,
    baseShare: 2
  },
  { 
    id: 'vacuum', 
    name: 'Vacuum Cleaner', 
    type: 'cleaning',
    powerRating: 1000,
    baseConsumption: 1.5,
    usagePattern: [1.1, 1.0, 1.0, 0.9, 0.9, 0.8, 0.8, 0.9, 1.0, 1.1, 1.1, 1.1],
    efficiency: 80,
    baseShare: 1
  },
  { 
    id: 'iron', 
    name: 'Clothes Iron', 
    type: 'laundry',
    powerRating: 1000,
    baseConsumption: 2.0,
    usagePattern: [1.1, 1.0, 1.0, 0.9, 0.9, 0.8, 0.8, 0.9, 1.0, 1.1, 1.1, 1.1],
    efficiency: 85,
    baseShare: 1
  }
];

export const APPLIANCE_TYPES = [
  'cooling',
  'heating',
  'lighting',
  'cooking',
  'refrigeration',
  'laundry',
  'cleaning',
  'entertainment',
  'electronics',
  'water_heating',
  'utility',
  'other'
];

export function getApplianceById(id) {
  return ALL_APPLIANCES.find(appliance => appliance.id === id) || null;
}

export function getAppliancesByType(type) {
  return ALL_APPLIANCES.filter(appliance => appliance.type === type);
}

export function getApplianceUsageStats() {
  return ALL_APPLIANCES.map(appliance => ({
    id: appliance.id,
    name: appliance.name,
    type: appliance.type,
    dailyConsumption: appliance.baseConsumption,
    monthlyConsumption: appliance.baseConsumption * 30,
    yearlyConsumption: appliance.baseConsumption * 365,
    costPerDay: (appliance.baseConsumption * 6).toFixed(2), // Assuming ₹6 per unit
    costPerMonth: (appliance.baseConsumption * 30 * 6).toFixed(2),
    costPerYear: (appliance.baseConsumption * 365 * 6).toFixed(2)
  }));
}
