import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiFilter, FiGrid, FiList, FiDownload, FiInfo, FiPlus, FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment } from '@react-three/drei';

// Mock model data - in a real app, this would come from an API
const MODEL_CATEGORIES = [
  { id: 'all', name: 'All Models' },
  { id: 'furniture', name: 'Furniture' },
  { id: 'appliances', name: 'Appliances' },
  { id: 'decor', name: 'Decor' },
  { id: 'lighting', name: 'Lighting' },
  { id: 'electronics', name: 'Electronics' },
];

const MODEL_TAGS = [
  { id: 'modern', name: 'Modern' },
  { id: 'classic', name: 'Classic' },
  { id: 'minimalist', name: 'Minimalist' },
  { id: 'luxury', name: 'Luxury' },
  { id: 'sustainable', name: 'Sustainable' },
];

// Sample model data
const MODELS = [
  {
    id: 'modern-sofa-1',
    name: 'Modern Sofa',
    category: 'furniture',
    tags: ['modern', 'minimalist'],
    thumbnail: '/models/thumbnails/sofa.jpg',
    modelUrl: '/models/glb/sofa.glb',
    author: 'Design Studio',
    polyCount: '25k',
    fileSize: '2.4 MB',
    dimensions: { width: 2.1, height: 0.8, depth: 0.9 },
    createdAt: '2023-10-15',
    isFavorite: false,
  },
  // Add more models as needed
];

// 3D Model Preview Component
const ModelPreview = ({ modelUrl }) => {
  const { scene } = useGLTF(modelUrl);
  const { camera } = useThree();
  
  useEffect(() => {
    // Set up camera position based on model bounds
    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    
    camera.position.set(center.x, center.y, size.length() * 1.5);
    camera.lookAt(center);
    
    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 1);
    
    scene.add(ambientLight);
    scene.add(directionalLight);
    
    // Cleanup
    return () => {
      scene.remove(ambientLight);
      scene.remove(directionalLight);
    };
  }, [scene, camera]);
  
  useFrame(() => {
    // Rotate model slowly
    scene.rotation.y += 0.005;
  });
  
  return <primitive object={scene} />;
};

// Model Card Component
const ModelCard = ({ model, onSelect, onFavorite }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  
  return (
    <div 
      className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-48 bg-gray-100">
        <Canvas>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} />
          <ModelPreview modelUrl={model.modelUrl} />
          <OrbitControls enableZoom={false} enablePan={false} />
          <Environment preset="city" />
        </Canvas>
        
        <button 
          className={`absolute top-2 right-2 p-2 rounded-full ${model.isFavorite ? 'text-yellow-400' : 'text-white bg-black bg-opacity-30'}`}
          onClick={(e) => {
            e.stopPropagation();
            onFavorite(model.id);
          }}
        >
          {model.isFavorite ? '★' : '☆'}
        </button>
        
        <AnimatePresence>
          {isHovered && (
            <motion.div 
              className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex space-x-4">
                <button 
                  className="p-2 bg-white rounded-full hover:bg-gray-100"
                  onClick={() => onSelect(model)}
                >
                  <FiPlus className="w-5 h-5" />
                </button>
                <button 
                  className="p-2 bg-white rounded-full hover:bg-gray-100"
                  onClick={() => setShowDetails(true)}
                >
                  <FiInfo className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <div className="p-4">
        <h3 className="font-medium text-gray-900 truncate">{model.name}</h3>
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm text-gray-500">{model.category}</span>
          <div className="flex space-x-1">
            {model.tags.slice(0, 2).map(tag => (
              <span key={tag} className="text-xs px-2 py-1 bg-gray-100 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
      
      {/* Model Details Modal */}
      <AnimatePresence>
        {showDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <motion.div 
              className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-xl font-semibold">{model.name}</h3>
                <button onClick={() => setShowDetails(false)}>
                  <FiX className="w-6 h-6" />
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 flex-1 overflow-hidden">
                <div className="h-96 bg-gray-100">
                  <Canvas>
                    <ambientLight intensity={0.5} />
                    <pointLight position={[10, 10, 10]} />
                    <ModelPreview modelUrl={model.modelUrl} />
                    <OrbitControls />
                    <Environment preset="city" />
                  </Canvas>
                </div>
                
                <div className="p-6 overflow-y-auto">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-700">Description</h4>
                      <p className="text-gray-600 mt-1">
                        High-quality 3D model of a {model.name.toLowerCase()}. Perfect for interior design visualizations and architectural presentations.
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-700">Dimensions</h4>
                        <p className="text-gray-600 mt-1">
                          {model.dimensions.width}m × {model.dimensions.height}m × {model.dimensions.depth}m
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-gray-700">File Size</h4>
                        <p className="text-gray-600 mt-1">{model.fileSize}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-gray-700">Polygons</h4>
                        <p className="text-gray-600 mt-1">{model.polyCount}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-gray-700">Category</h4>
                        <p className="text-gray-600 mt-1 capitalize">{model.category}</p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-700">Tags</h4>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {model.tags.map(tag => (
                          <span key={tag} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="pt-4 flex space-x-4">
                      <button 
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
                        onClick={() => {
                          onSelect(model);
                          setShowDetails(false);
                        }}
                      >
                        <FiPlus />
                        <span>Add to Scene</span>
                      </button>
                      
                      <button className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center space-x-2">
                        <FiDownload />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Main Model Library Component
const ModelLibrary = ({ onModelSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTags, setSelectedTags] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [models, setModels] = useState(MODELS);
  const [isLoading, setIsLoading] = useState(true);
  
  // In a real app, you would fetch models from an API
  useEffect(() => {
    const fetchModels = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setModels(MODELS);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching models:', error);
        setIsLoading(false);
      }
    };
    
    fetchModels();
  }, []);
  
  // Filter models based on search, category, and tags
  const filteredModels = models.filter(model => {
    const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || model.category === selectedCategory;
    const matchesTags = selectedTags.length === 0 || 
      selectedTags.every(tag => model.tags.includes(tag));
    
    return matchesSearch && matchesCategory && matchesTags;
  });
  
  const toggleTag = (tagId) => {
    setSelectedTags(prev => 
      prev.includes(tagId) 
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };
  
  const toggleFavorite = (modelId) => {
    setModels(prev => 
      prev.map(model => 
        model.id === modelId 
          ? { ...model, isFavorite: !model.isFavorite }
          : model
      )
    );
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">3D Model Library</h1>
          <p className="text-gray-600">Browse and manage your 3D models for AR/VR experiences</p>
        </div>
        
        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Search models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                <FiGrid className="w-5 h-5" />
              </button>
              <button 
                className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
                onClick={() => setViewMode('list')}
                title="List View"
              >
                <FiList className="w-5 h-5" />
              </button>
              
              <button 
                className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                onClick={() => setShowFilters(!showFilters)}
              >
                <FiFilter className="mr-2 h-4 w-4" />
                Filters
                {selectedTags.length > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center h-5 w-5 rounded-full bg-blue-100 text-blue-800 text-xs">
                    {selectedTags.length}
                  </span>
                )}
              </button>
            </div>
          </div>
          
          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div 
                className="mt-4 pt-4 border-t border-gray-200"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Categories</h3>
                    <div className="flex flex-wrap gap-2">
                      {MODEL_CATEGORIES.map(category => (
                        <button
                          key={category.id}
                          onClick={() => setSelectedCategory(category.id)}
                          className={`px-3 py-1 rounded-full text-sm ${selectedCategory === category.id 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        >
                          {category.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {MODEL_TAGS.map(tag => (
                        <button
                          key={tag.id}
                          onClick={() => toggleTag(tag.id)}
                          className={`px-3 py-1 rounded-full text-sm flex items-center ${selectedTags.includes(tag.id) 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        >
                          {tag.name}
                          {selectedTags.includes(tag.id) && (
                            <FiX className="ml-1" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Model Grid */}
        {filteredModels.length > 0 ? (
          <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'} gap-6`}>
            {filteredModels.map(model => (
              <ModelCard 
                key={model.id} 
                model={model} 
                onSelect={onModelSelect}
                onFavorite={toggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="mx-auto w-16 h-16 text-gray-400 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 8h.01M12 8h.01M8 8h.01M12 12h.01M8 12h.01M12 16h.01M8 16h.01M16 12h.01" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900">No models found</h3>
            <p className="mt-1 text-sm text-gray-500">Try adjusting your search or filter criteria</p>
            <div className="mt-6">
              <button 
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedTags([]);
                  setShowFilters(false);
                }}
              >
                Clear all filters
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModelLibrary;
