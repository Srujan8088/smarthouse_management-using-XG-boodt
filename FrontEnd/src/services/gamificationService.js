// Gamification service for energy-saving challenges and achievements

export const ACHIEVEMENTS = {
  ENERGY_SAVER: {
    id: 'energy_saver',
    title: 'Energy Saver',
    description: 'Save 100 kWh of energy',
    icon: '🌱',
    target: 100, // kWh
    progress: 0,
    reward: 50, // points
    category: 'savings'
  },
  CONSISTENCY_KING: {
    id: 'consistency_king',
    title: 'Consistency King',
    description: 'Complete 7 consecutive days of energy tracking',
    icon: '🔥',
    target: 7, // days
    progress: 0,
    reward: 100,
    category: 'consistency'
  },
  // Add more achievements as needed
};

export const CHALLENGES = {
  WEEKLY_REDUCTION: {
    id: 'weekly_reduction',
    title: 'Weekly Energy Reduction',
    description: 'Reduce your energy usage by 10% this week',
    duration: 7, // days
    target: 10, // % reduction
    reward: 200,
    participants: [],
    startDate: null,
    endDate: null,
    active: false
  },
  // Add more challenges as needed
};

export class GamificationService {
  constructor(userId) {
    this.userId = userId;
    this.achievements = { ...ACHIEVEMENTS };
    this.challenges = { ...CHALLENGES };
    this.points = 0;
    this.streak = 0;
    this.lastActiveDate = null;
    this.energySaved = 0; // in kWh
    this.completedAchievements = new Set();
    this.completedChallenges = new Set();
  }

  // Initialize with user data
  initialize(userData) {
    this.points = userData.points || 0;
    this.streak = userData.streak || 0;
    this.lastActiveDate = userData.lastActiveDate ? new Date(userData.lastActiveDate) : null;
    this.energySaved = userData.energySaved || 0;
    this.completedAchievements = new Set(userData.completedAchievements || []);
    this.completedChallenges = new Set(userData.completedChallenges || []);
    
    // Update progress for achievements
    this.updateAchievementProgress('ENERGY_SAVER', this.energySaved);
    this.updateAchievementProgress('CONSISTENCY_KING', this.streak);
    
    // Check for streak updates
    this.checkAndUpdateStreak();
  }

  // Check and update user's streak
  checkAndUpdateStreak() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (!this.lastActiveDate) {
      this.streak = 1;
    } else {
      const lastActive = new Date(this.lastActiveDate);
      lastActive.setHours(0, 0, 0, 0);
      
      const diffTime = today - lastActive;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        // Consecutive day
        this.streak++;
      } else if (diffDays > 1) {
        // Streak broken
        this.streak = 1;
      }
      // Same day, don't update streak
    }
    
    this.lastActiveDate = today;
    this.updateAchievementProgress('CONSISTENCY_KING', this.streak);
  }

  // Update energy saved and check for achievements
  logEnergySaved(amount) {
    this.energySaved += amount;
    this.updateAchievementProgress('ENERGY_SAVER', this.energySaved);
    
    // Check for completion
    return this.checkAchievementCompletion('ENERGY_SAVER');
  }

  // Update progress for a specific achievement
  updateAchievementProgress(achievementId, progress) {
    if (this.achievements[achievementId] && !this.completedAchievements.has(achievementId)) {
      this.achievements[achievementId].progress = Math.min(
        progress,
        this.achievements[achievementId].target
      );
      
      return this.checkAchievementCompletion(achievementId);
    }
    return null;
  }

  // Check if an achievement is completed
  checkAchievementCompletion(achievementId) {
    const achievement = this.achievements[achievementId];
    
    if (!achievement || this.completedAchievements.has(achievementId)) {
      return null;
    }
    
    if (achievement.progress >= achievement.target) {
      this.completeAchievement(achievementId);
      return {
        ...achievement,
        completed: true,
        reward: achievement.reward
      };
    }
    
    return null;
  }

  // Mark an achievement as completed
  completeAchievement(achievementId) {
    if (!this.completedAchievements.has(achievementId) && this.achievements[achievementId]) {
      this.completedAchievements.add(achievementId);
      this.addPoints(this.achievements[achievementId].reward);
      return true;
    }
    return false;
  }

  // Start a new challenge
  startChallenge(challengeId) {
    if (this.challenges[challengeId] && !this.challenges[challengeId].active) {
      const today = new Date();
      const challenge = this.challenges[challengeId];
      
      challenge.startDate = today;
      challenge.endDate = new Date(today);
      challenge.endDate.setDate(today.getDate() + challenge.duration);
      challenge.active = true;
      
      if (!challenge.participants.includes(this.userId)) {
        challenge.participants.push(this.userId);
      }
      
      return true;
    }
    return false;
  }

  // Complete a challenge
  completeChallenge(challengeId) {
    if (this.challenges[challengeId] && this.challenges[challengeId].active) {
      const challenge = this.challenges[challengeId];
      
      if (!this.completedChallenges.has(challengeId)) {
        this.completedChallenges.add(challengeId);
        this.addPoints(challenge.reward);
        challenge.active = false;
        
        return {
          ...challenge,
          completed: true,
          reward: challenge.reward
        };
      }
    }
    return null;
  }

  // Add points to user's total
  addPoints(amount) {
    this.points += amount;
    return this.points;
  }

  // Get user's current level based on points
  getLevel() {
    return Math.floor(Math.sqrt(this.points / 100));
  }

  // Get user's progress to next level (0-100%)
  getLevelProgress() {
    const currentLevel = this.getLevel();
    const pointsForCurrentLevel = Math.pow(currentLevel, 2) * 100;
    const pointsForNextLevel = Math.pow(currentLevel + 1, 2) * 100;
    const pointsInCurrentLevel = this.points - pointsForCurrentLevel;
    const pointsNeededForNextLevel = pointsForNextLevel - pointsForCurrentLevel;
    
    return (pointsInCurrentLevel / pointsNeededForNextLevel) * 100;
  }

  // Get leaderboard data (simplified for demo)
  getLeaderboard(limit = 10) {
    // In a real app, this would fetch from a server
    return [
      { userId: 'user1', name: 'Eco Warrior', points: 1500, rank: 1 },
      { userId: 'user2', name: 'Green Thumb', points: 1200, rank: 2 },
      // ... more users
    ].slice(0, limit);
  }

  // Share achievement on social media
  shareAchievement(achievementId, platform = 'twitter') {
    const achievement = this.achievements[achievementId];
    if (!achievement) return null;
    
    const message = `I just earned the "${achievement.title}" achievement on EcoHome! ${achievement.icon} #EcoHome #Sustainability`;
    
    // In a real app, this would open the appropriate sharing dialog
    switch (platform.toLowerCase()) {
      case 'twitter':
        return `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`;
      case 'facebook':
        return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://ecohome.example.com')}&quote=${encodeURIComponent(message)}`;
      default:
        return message;
    }
  }

  // Get user stats
  getUserStats() {
    return {
      points: this.points,
      level: this.getLevel(),
      levelProgress: this.getLevelProgress(),
      streak: this.streak,
      energySaved: this.energySaved,
      achievementsCompleted: this.completedAchievements.size,
      totalAchievements: Object.keys(this.achievements).length,
      challengesCompleted: this.completedChallenges.size,
      activeChallenges: Object.values(this.challenges).filter(c => c.active).length
    };
  }
}
