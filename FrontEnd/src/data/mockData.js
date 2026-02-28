// Mock data for the application
export const mockHomes = [
  {
    id: 'home1',
    name: 'My Smart Home',
    location: 'Living Room',
    devices: 5,
    energyUsage: 45.2,
    lastUpdated: '2025-11-03T12:00:00Z'
  },
  {
    id: 'home2',
    name: 'Vacation Home',
    location: 'Beach House',
    devices: 3,
    energyUsage: 12.7,
    lastUpdated: '2025-11-02T18:30:00Z'
  }
];

export const mockDevices = [
  {
    id: 'device1',
    name: 'Smart Light',
    type: 'light',
    status: 'on',
    powerUsage: 10.5,
    room: 'Living Room'
  },
  {
    id: 'device2',
    name: 'Smart Thermostat',
    type: 'thermostat',
    status: 'on',
    powerUsage: 5.2,
    room: 'Living Room',
    temperature: 22
  },
  {
    id: 'device3',
    name: 'Smart TV',
    type: 'entertainment',
    status: 'off',
    powerUsage: 0,
    room: 'Living Room'
  }
];

export const mockEnergyData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    {
      label: 'Energy Usage (kWh)',
      data: [12, 19, 3, 5, 2, 3, 8],
      borderColor: '#4CAF50',
      backgroundColor: 'rgba(76, 175, 80, 0.2)'
    }
  ]
};

export const mockNotifications = [
  {
    id: 1,
    message: 'Living Room Light was turned on',
    timestamp: '2025-11-03T10:30:00Z',
    read: false
  },
  {
    id: 2,
    message: 'Energy usage is higher than usual',
    timestamp: '2025-11-03T09:15:00Z',
    read: true
  }
];

export const stats = [
  {
    number: 2,
    label: 'Smart Homes',
    icon: '🏠'
  },
  {
    number: 12,
    label: 'Active Devices',
    icon: '💡'
  },
  {
    number: 45.2,
    label: 'kWh Saved',
    icon: '⚡',
    isDecimal: true
  },
  {
    number: 120.5,
    label: 'Monthly Savings ($)',
    icon: '💰',
    isDecimal: true
  },
  {
    number: 8,
    label: 'AI Models',
    icon: '🤖'
  },
  {
    number: 24,
    label: 'Alerts Resolved',
    icon: '🔔'
  }
];
