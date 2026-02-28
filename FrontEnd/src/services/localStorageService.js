// Local storage service for rooms and 3D models

const ROOMS_KEY = 'ar_interior_rooms';
const MODELS_KEY = 'ar_interior_models';

// Initialize with some sample data if empty
const initializeData = () => {
  // Initialize rooms
  if (!localStorage.getItem(ROOMS_KEY)) {
    localStorage.setItem(ROOMS_KEY, JSON.stringify([]));
  }
  
  // Initialize with sample 3D models if empty
  if (!localStorage.getItem(MODELS_KEY)) {
    const sampleModels = [
      {
        id: 'sofa',
        name: 'Modern Sofa',
        type: 'furniture',
        category: 'living_room',
        modelUrl: '/models/sofa.glb',
        thumbnail: '/thumbnails/sofa.jpg',
        dimensions: { width: 2, height: 0.8, depth: 0.9 },
        createdAt: new Date().toISOString()
      },
      {
        id: 'table',
        name: 'Dining Table',
        type: 'furniture',
        category: 'dining_room',
        modelUrl: '/models/table.glb',
        thumbnail: '/thumbnails/table.jpg',
        dimensions: { width: 1.2, height: 0.7, depth: 0.8 },
        createdAt: new Date().toISOString()
      },
      {
        id: 'bed',
        name: 'King Size Bed',
        type: 'furniture',
        category: 'bedroom',
        modelUrl: '/models/bed.glb',
        thumbnail: '/thumbnails/bed.jpg',
        dimensions: { width: 2, height: 0.5, depth: 2.2 },
        createdAt: new Date().toISOString()
      }
    ];
    
    localStorage.setItem(MODELS_KEY, JSON.stringify(sampleModels));
  }
};

// Initialize data on module load
initializeData();

const StorageService = {
  // Room operations
  async getRooms(userId) {
    try {
      const rooms = JSON.parse(localStorage.getItem(ROOMS_KEY) || '[]');
      return rooms.filter(room => room.ownerId === userId);
    } catch (error) {
      console.error('Error getting rooms:', error);
      return [];
    }
  },

  async getRoom(roomId) {
    try {
      const rooms = JSON.parse(localStorage.getItem(ROOMS_KEY) || '[]');
      return rooms.find(room => room.id === roomId) || null;
    } catch (error) {
      console.error('Error getting room:', error);
      return null;
    }
  },

  async saveRoom(roomData) {
    try {
      const rooms = JSON.parse(localStorage.getItem(ROOMS_KEY) || '[]');
      const existingIndex = roomData.id ? rooms.findIndex(r => r.id === roomData.id) : -1;
      
      const roomToSave = {
        ...roomData,
        updatedAt: new Date().toISOString()
      };

      if (existingIndex >= 0) {
        // Update existing room
        rooms[existingIndex] = roomToSave;
      } else {
        // Add new room
        roomToSave.id = `room_${Date.now()}`;
        roomToSave.createdAt = new Date().toISOString();
        rooms.push(roomToSave);
      }

      localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
      return { success: true, room: roomToSave };
    } catch (error) {
      console.error('Error saving room:', error);
      return { success: false, error: 'Failed to save room' };
    }
  },

  async deleteRoom(roomId) {
    try {
      let rooms = JSON.parse(localStorage.getItem(ROOMS_KEY) || '[]');
      rooms = rooms.filter(room => room.id !== roomId);
      localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
      return { success: true };
    } catch (error) {
      console.error('Error deleting room:', error);
      return { success: false, error: 'Failed to delete room' };
    }
  },

  // 3D Model operations
  async getModels(category = null) {
    try {
      let models = JSON.parse(localStorage.getItem(MODELS_KEY) || '[]');
      if (category) {
        models = models.filter(model => model.category === category);
      }
      return models;
    } catch (error) {
      console.error('Error getting models:', error);
      return [];
    }
  },

  async getModel(modelId) {
    try {
      const models = JSON.parse(localStorage.getItem(MODELS_KEY) || '[]');
      return models.find(model => model.id === modelId) || null;
    } catch (error) {
      console.error('Error getting model:', error);
      return null;
    }
  },

  async saveModel(modelData) {
    try {
      const models = JSON.parse(localStorage.getItem(MODELS_KEY) || '[]');
      const existingIndex = modelData.id ? models.findIndex(m => m.id === modelData.id) : -1;
      
      const modelToSave = {
        ...modelData,
        updatedAt: new Date().toISOString()
      };

      if (existingIndex >= 0) {
        // Update existing model
        models[existingIndex] = modelToSave;
      } else {
        // Add new model
        modelToSave.id = `model_${Date.now()}`;
        modelToSave.createdAt = new Date().toISOString();
        models.push(modelToSave);
      }

      localStorage.setItem(MODELS_KEY, JSON.stringify(models));
      return { success: true, model: modelToSave };
    } catch (error) {
      console.error('Error saving model:', error);
      return { success: false, error: 'Failed to save model' };
    }
  },

  async deleteModel(modelId) {
    try {
      let models = JSON.parse(localStorage.getItem(MODELS_KEY) || '[]');
      models = models.filter(model => model.id !== modelId);
      localStorage.setItem(MODELS_KEY, JSON.stringify(models));
      return { success: true };
    } catch (error) {
      console.error('Error deleting model:', error);
      return { success: false, error: 'Failed to delete model' };
    }
  },

  // Room sharing (simplified - in a real app, this would be more complex)
  async shareRoom(roomId, userId, permission = 'view') {
    try {
      const room = await this.getRoom(roomId);
      if (!room) {
        return { success: false, error: 'Room not found' };
      }

      // In a real app, you would store sharing information
      // For this demo, we'll just log it
      console.log(`Room ${roomId} shared with user ${userId} (${permission} access)`);
      return { success: true };
    } catch (error) {
      console.error('Error sharing room:', error);
      return { success: false, error: 'Failed to share room' };
    }
  }
};

export default StorageService;
