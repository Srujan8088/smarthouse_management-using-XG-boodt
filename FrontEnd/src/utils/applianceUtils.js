import { ALL_APPLIANCES } from '../constants/appliances';

/**
 * Get appliance by ID
 * @param {string} id - The appliance ID
 * @returns {Object|null} The appliance object or null if not found
 */
export const getApplianceById = (id) => {
  return ALL_APPLIANCES.find(appliance => appliance.id === id) || null;
};

/**
 * Get all appliances with optional filtering
 * @param {Object} filters - Optional filters
 * @returns {Array} Array of appliances
 */
export const getAllAppliances = (filters = {}) => {
  let result = [...ALL_APPLIANCES];
  
  // Apply filters if provided
  if (filters.type) {
    result = result.filter(appliance => appliance.type === filters.type);
  }
  
  if (filters.status) {
    result = result.filter(appliance => appliance.status === filters.status);
  }
  
  return result;
};

/**
 * Get appliance suggestions based on search query
 * @param {string} query - The search query
 * @returns {Array} Array of matching appliances
 */
export const getApplianceSuggestions = (query) => {
  if (!query) return [];
  
  const lowerQuery = query.toLowerCase();
  return ALL_APPLIANCES.filter(appliance => 
    appliance.name.toLowerCase().includes(lowerQuery) || 
    (appliance.type && appliance.type.toLowerCase().includes(lowerQuery))
  ).slice(0, 5); // Return top 5 matches
};

/**
 * Calculate total energy consumption for a list of appliances
 * @param {Array} appliances - Array of appliance objects
 * @returns {number} Total energy consumption in kWh
 */
export const calculateTotalConsumption = (appliances) => {
  return appliances.reduce((total, appliance) => {
    return total + (parseFloat(appliance.currentUsage) || 0);
  }, 0).toFixed(2);
};

/**
 * Get appliance statistics
 * @returns {Object} Statistics about appliances
 */
export const getApplianceStats = () => {
  const stats = {
    total: ALL_APPLIANCES.length,
    byType: {},
    active: ALL_APPLIANCES.filter(a => a.status === 'active').length,
    totalPower: ALL_APPLIANCES.reduce((sum, a) => sum + (a.powerRating || 0), 0)
  };
  
  // Count by type
  ALL_APPLIANCES.forEach(appliance => {
    const type = appliance.type || 'other';
    stats.byType[type] = (stats.byType[type] || 0) + 1;
  });
  
  return stats;
};

export default {
  getApplianceById,
  getAllAppliances,
  getApplianceSuggestions,
  calculateTotalConsumption,
  getApplianceStats
};
