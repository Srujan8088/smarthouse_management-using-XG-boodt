// AI-powered recommendation engine for energy efficiency

export const TIPS = {
  LIGHTING: {
    id: 'lighting',
    title: 'Upgrade to LED Lighting',
    description: 'Replace incandescent bulbs with LED bulbs to save up to 75% on lighting costs.',
    impact: 'high',
    savings: 'Up to $75/year',
    category: 'lighting',
    implementation: 'easy',
    co2Reduction: 0.1, // tons/year
    cost: 'low',
    paybackPeriod: '6-12 months',
    tags: ['lighting', 'quick-win', 'cost-effective']
  },
  THERMOSTAT: {
    id: 'thermostat',
    title: 'Install a Smart Thermostat',
    description: 'A smart thermostat can optimize your heating and cooling schedule, saving energy when you\'re away.',
    impact: 'high',
    savings: 'Up to 10-15% on heating/cooling',
    category: 'heating',
    implementation: 'medium',
    co2Reduction: 0.3,
    cost: 'medium',
    paybackPeriod: '1-2 years',
    tags: ['heating', 'cooling', 'smart-home']
  },
  // Add more tips as needed
};

export class RecommendationEngine {
  constructor(energySimulator, householdData) {
    this.energySimulator = energySimulator;
    this.householdData = householdData;
    this.recommendations = [];
    this.userPreferences = {
      budget: 'medium',
      implementationEase: 'medium',
      focusAreas: ['all'],
      goals: ['save-money', 'reduce-carbon']
    };
  }

  // Set user preferences for personalized recommendations
  setPreferences(preferences) {
    this.userPreferences = { ...this.userPreferences, ...preferences };
  }

  // Analyze energy usage and generate recommendations
  analyzeUsage() {
    const analysis = {
      highUsageAreas: [],
      potentialSavings: 0,
      recommendations: []
    };

    // Get appliance usage data
    const applianceUsage = this.energySimulator.appliances.map(appliance => ({
      type: appliance.type,
      monthlyConsumption: appliance.monthlyConsumption,
      cost: this.calculateCost(appliance.monthlyConsumption)
    }));

    // Sort by consumption (highest first)
    applianceUsage.sort((a, b) => b.monthlyConsumption - a.monthlyConsumption);

    // Identify high usage areas
    analysis.highUsageAreas = applianceUsage
      .filter(app => app.monthlyConsumption > 100) // Threshold for high usage
      .map(app => ({
        appliance: app.type,
        consumption: app.monthlyConsumption,
        cost: app.cost
      }));

    // Generate recommendations based on usage patterns
    analysis.recommendations = this.generateRecommendations(analysis.highUsageAreas);

    // Calculate potential savings
    analysis.potentialSavings = analysis.recommendations.reduce(
      (sum, rec) => sum + this.calculateSavings(rec),
      0
    );

    return analysis;
  }

  // Generate personalized recommendations
  generateRecommendations(highUsageAreas) {
    const recommendations = [];
    const seenTips = new Set();

    // Add recommendations based on high usage areas
    highUsageAreas.forEach(area => {
      if (area.appliance === 'airConditioner' && !seenTips.has('thermostat')) {
        recommendations.push(this.enhanceWithPersonalization(TIPS.THERMOSTAT, area));
        seenTips.add('thermostat');
      }
      // Add more condition-based recommendations
    });

    // Add general recommendations if not enough specific ones
    if (recommendations.length < 3) {
      if (!seenTips.has('lighting')) {
        recommendations.push(this.enhanceWithPersonalization(TIPS.LIGHTING));
      }
    }

    // Sort by impact and filter by user preferences
    return recommendations
      .filter(rec => this.matchesPreferences(rec))
      .sort((a, b) => this.calculatePriorityScore(b) - this.calculatePriorityScore(a));
  }

  // Enhance recommendation with personalized details
  enhanceWithPersonalization(tip, usageData = null) {
    const personalized = { ...tip };
    
    if (usageData) {
      // Add personalized savings estimate
      const savingsMultiplier = usageData.consumption / 100; // Example calculation
      personalized.personalizedSavings = `Could save ~$${Math.round(10 * savingsMultiplier * 10)/10}/month`;
      personalized.impactedAppliance = usageData.appliance;
    }
    
    return personalized;
  }

  // Check if recommendation matches user preferences
  matchesPreferences(recommendation) {
    // Filter by focus areas if specified
    if (!this.userPreferences.focusAreas.includes('all') && 
        !this.userPreferences.focusAreas.some(area => recommendation.tags.includes(area))) {
      return false;
    }

    // Filter by budget
    if (this.userPreferences.budget === 'low' && recommendation.cost === 'high') {
      return false;
    }

    // Filter by implementation ease
    if (this.userPreferences.implementationEase === 'easy' && recommendation.implementation === 'hard') {
      return false;
    }

    return true;
  }

  // Calculate priority score for sorting recommendations
  calculatePriorityScore(recommendation) {
    let score = 0;
    
    // Higher impact = higher priority
    if (recommendation.impact === 'high') score += 3;
    else if (recommendation.impact === 'medium') score += 2;
    else score += 1;
    
    // Lower cost = higher priority
    if (recommendation.cost === 'low') score += 2;
    else if (recommendation.cost === 'medium') score += 1;
    
    // Shorter payback period = higher priority
    if (recommendation.paybackPeriod.includes('month')) {
      score += 2;
    } else if (recommendation.paybackPeriod.includes('1')) {
      score += 1;
    }
    
    return score;
  }

  // Calculate cost based on energy consumption
  calculateCost(kwh, rate = 0.15) {
    return kwh * rate; // Default rate: $0.15 per kWh
  }

  // Estimate savings for a recommendation
  calculateSavings(recommendation) {
    // This would be more sophisticated in a real implementation
    if (recommendation.personalizedSavings) {
      const match = recommendation.personalizedSavings.match(/\$([\d.]+)\/month/);
      if (match) return parseFloat(match[1]) * 12; // Annual savings
    }
    
    // Fallback to default savings
    const match = recommendation.savings.match(/\$([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  // Track user interaction with recommendations
  trackInteraction(recommendationId, action) {
    // In a real app, this would send data to an analytics service
    console.log(`User ${action} recommendation: ${recommendationId}`);
  }
}
