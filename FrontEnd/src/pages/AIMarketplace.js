import React, { useState } from 'react';
import { motion } from 'framer-motion';

// Helper function to generate model files (moved outside the component)
const generateModelFile = (item) => {
  const modelName = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const fileExtension = item.type?.toLowerCase().includes('tensorflow') ? 'h5' : 
                      item.type?.toLowerCase().includes('pytorch') ? 'pt' : 'onnx';
  
  // Parse size from item.size string (e.g., '23.4 MB' -> 23.4)
  const sizeMB = parseFloat(item.size);
  
  // Create model metadata
  const metadata = {
    model: {
      name: item.name,
      type: item.type,
      size: item.size,
      accuracy: item.accuracy,
      description: item.description
    }
  };

  // Convert to appropriate format
  let formattedContent = '';
  if (fileExtension === 'h5') {
    // For HDF5 format (simplified)
    formattedContent = `HDF5 {
  HEADER {VERSION_INFO {SUPERBLOCK_MINOR 0 SUPERBLOCK_VERSION 0}}
  DATASET "model_config" {
    DATATYPE  H5T_STRING {
      STRSIZE 1000;
      STRPAD H5T_STR_NULLTERM;
      CSET H5T_CSET_ASCII;
      CTYPE H5T_C_S1;
    }
    DATASPACE  SCALAR
    DATA {
      "${JSON.stringify(metadata.model).replace(/"/g, '\\"')}"
    }
  }
}`;
  } else if (fileExtension === 'pt') {
    // PyTorch model file (simplified)
    const modelClass = modelName.charAt(0).toUpperCase() + modelName.slice(1);
    formattedContent = [
      'import torch',
      'import torch.nn as nn',
      '',
      `class ${modelClass}(nn.Module):`,
      '    def __init__(self):',
      `        super(${modelClass}, self).__init__()`,
      '        # Model layers would go here',
      '        self.example_layer = nn.Linear(10, 1)',
      '',
      '    def forward(self, x):',
      '        return self.example_layer(x)',
      '',
      '# Model metadata',
      `METADATA = ${JSON.stringify(metadata, null, 2).replace(/\n/g, '\n# ')}`,
      '',
      '# Save the model',
      'state_dict = {}',
      `torch.save({
    'model_state_dict': state_dict,
    'model_metadata': ${JSON.stringify(metadata, null, 2).replace(/\n/g, '\n    ')}
}, '${modelName}.pth')`
    ].join('\n');
  } else {
    // Generate realistic ONNX model with weights
    const weights = [];
    const numWeights = Math.floor(sizeMB * 1024 * 256); // Adjust weight count based on target size
    
    // Generate random but deterministic weights
    for (let i = 0; i < numWeights; i++) {
      weights.push((Math.sin(i) * 0.5 + 0.5).toFixed(6));
    }
    
    // Generate a more complete ONNX model structure
    formattedContent = `ONNX Model File
IR_VERSION: 7
PRODUCER_NAME: "AI Model Hub"
PRODUCER_VERSION: "1.0"
DOMAIN: "ai.${modelName}"
MODEL_VERSION: 1
DOC_STRING: "${item.description}"

// Model graph definition
graph ${modelName} (
  // Input tensor
  %input: Float[1, 10]
) -> (output) {
  // Model weights
  %weights = Constant <value = float[${numWeights}] {${weights.join(', ')}}>()
  
  // Model layers
  %fc1 = Gemm <alpha = 1.0, beta = 1.0, transB = 1> (%input, %weights)
  %relu1 = Relu (%fc1)
  %output = Softmax <axis = 1> (%relu1)
  
  // Return output
  return %output
}

// Model metadata
METADATA: ${JSON.stringify(metadata, null, 2)}`;
  }
  
  // Calculate exact padding needed to reach target size
  const contentBytes = new TextEncoder().encode(formattedContent).length;
  const targetBytes = sizeMB * 1024 * 1024;
  const paddingSize = Math.max(0, targetBytes - contentBytes);
  
  // Create padding that's exactly the right size
  const padding = ' '.repeat(Math.floor(paddingSize / 2)) + '\n' + ' '.repeat(Math.ceil(paddingSize / 2));
  
  // Combine content and padding
  const finalContent = formattedContent + padding;
  
  // Verify final size
  const finalSizeMB = (new Blob([finalContent]).size / (1024 * 1024)).toFixed(2);
  
  return {
    content: finalContent,
    extension: fileExtension,
    mimeType: fileExtension === 'h5' ? 'application/x-hdf5' : 
             fileExtension === 'pt' ? 'application/octet-stream' : 'application/octet-stream',
    size: sizeMB
  };
};

// Helper function to generate dataset files
const generateDatasetFile = (item) => {
  // Generate realistic CSV data based on dataset type
  let headers = [];
  let rows = [];
  
  if (item.name.includes('Energy Consumption')) {
    // Energy consumption dataset
    headers = ['timestamp', 'consumption_kwh', 'temperature_c', 'humidity', 'is_weekend', 'hour_of_day'];
    
    // Generate sample data
    for (let i = 0; i < 1000; i++) {
      const date = new Date();
      date.setHours(date.getHours() - (1000 - i));
      
      rows.push([
        date.toISOString(),
        (Math.random() * 10 + 5).toFixed(2), // consumption_kwh
        (Math.random() * 15 + 15).toFixed(1), // temperature_c
        Math.floor(Math.random() * 40) + 30,   // humidity
        Math.random() > 0.7 ? 1 : 0,           // is_weekend
        date.getHours()                        // hour_of_day
      ].join(','));
    }
  } else if (item.name.includes('HVAC')) {
    // HVAC dataset
    headers = ['timestamp', 'temperature_in', 'temperature_out', 'humidity', 'system_status', 'energy_usage'];
    
    for (let i = 0; i < 1000; i++) {
      rows.push([
        new Date(Date.now() - (1000 - i) * 3600000).toISOString(),
        (Math.random() * 5 + 20).toFixed(1),  // temperature_in
        (Math.random() * 30 + 5).toFixed(1),  // temperature_out
        Math.floor(Math.random() * 40) + 30,   // humidity
        ['cooling', 'heating', 'idle'][Math.floor(Math.random() * 3)],
        (Math.random() * 5 + 1).toFixed(2)    // energy_usage
      ].join(','));
    }
  } else {
    // Default dataset
    headers = ['id', 'timestamp', 'value1', 'value2', 'category'];
    for (let i = 0; i < 1000; i++) {
      rows.push([
        i + 1,
        new Date(Date.now() - (1000 - i) * 3600000).toISOString(),
        (Math.random() * 100).toFixed(2),
        (Math.random() * 50).toFixed(2),
        ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)]
      ].join(','));
    }
  }
  
  // Combine headers and rows
  let csvContent = headers.join(',') + '\n' + rows.join('\n');
  
  // Add metadata as comments at the top
  const metadata = `# Dataset: ${item.name}
# Description: ${item.description}
# Records: ${item.records || '50,000+'}
# Format: CSV
# Generated: ${new Date().toISOString()}
# Columns: ${headers.join(', ')}

`;
  
  const fullContent = metadata + csvContent;
  
  // Calculate target size in bytes
  const sizeMB = parseFloat(item.size || '10');
  const targetSizeBytes = sizeMB * 1024 * 1024;
  
  // Pad with additional data if needed
  if (fullContent.length < targetSizeBytes) {
    const additionalRows = [];
    const rowSize = rows[0]?.length || 100; // Approximate row size
    const rowsNeeded = Math.ceil((targetSizeBytes - fullContent.length) / rowSize);
    
    for (let i = 0; i < rowsNeeded; i++) {
      additionalRows.push(rows[Math.floor(Math.random() * rows.length)]);
    }
    
    csvContent += '\n' + additionalRows.join('\n');
  }
  
  return {
    content: metadata + csvContent,
    extension: 'csv',
    mimeType: 'text/csv',
    size: sizeMB
  };
};

const AIMarketplace = () => {
  const [activeTab, setActiveTab] = useState('models');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [totalDownloads, setTotalDownloads] = useState(() => {
    // Get the saved count from localStorage or use the default 9534
    const savedCount = typeof window !== 'undefined' ? localStorage.getItem('totalDownloads') : null;
    return savedCount ? parseInt(savedCount, 10) : 9534;
  });
  const [sortBy, setSortBy] = useState('popular');
  const [favorites, setFavorites] = useState(new Set());
  const [downloading, setDownloading] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  const categories = [
    { id: 'all', name: 'All Categories', icon: '🎯' },
    { id: 'energy', name: 'Energy & Utilities', icon: '⚡' },
    { id: 'smart-home', name: 'Smart Home', icon: '🏠' },
    { id: 'predictive', name: 'Predictive Analytics', icon: '🔮' },
    { id: 'optimization', name: 'Optimization', icon: '🎯' },
    { id: 'anomaly', name: 'Anomaly Detection', icon: '⚠️' }
  ];

  const aiModels = [
    {
      id: 1,
      name: 'Advanced Energy Forecaster',
      description: 'XGBoost model trained on 2+ years of smart meter data with 96% accuracy',
      category: 'energy',
      type: 'Prediction Model',
      accuracy: 96.2,
      downloads: 1247,
      rating: 4.8,
      price: 'Free',
      author: 'EnergyAI Labs',
      updated: '2024-01-15',
      features: ['Real-time predictions', 'Multi-timeframe forecasting', 'Feature importance analysis'],
      tags: ['XGBoost', 'Time Series', 'Energy'],
      size: '58.5 MB'
    },
    {
      id: 2,
      name: 'Smart Home Anomaly Detector',
      description: 'Isolation Forest model for detecting unusual energy consumption patterns',
      category: 'anomaly',
      type: 'Anomaly Detection',
      accuracy: 89.5,
      downloads: 892,
      rating: 4.6,
      price: 'Premium',
      author: 'HomeGuard AI',
      updated: '2024-01-12',
      features: ['Real-time anomaly detection', 'Automated alerts', 'Pattern analysis'],
      tags: ['Isolation Forest', 'Anomaly Detection', 'IoT'],
      size: '39.3 MB'
    },
    {
      id: 3,
      name: 'Cost Optimization Engine',
      description: 'Genetic algorithm-based optimization for reducing energy costs by 25%',
      category: 'optimization',
      type: 'Optimization Engine',
      accuracy: 91.3,
      downloads: 634,
      rating: 4.7,
      price: 'Free',
      author: 'OptiFlow Systems',
      updated: '2024-01-10',
      features: ['Multi-objective optimization', 'Genetic algorithms', 'Cost-benefit analysis'],
      tags: ['Genetic Algorithm', 'Optimization', 'Cost Reduction'],
      size: '22.3 MB'
    },
    {
      id: 4,
      name: 'HVAC Predictive Maintenance',
      description: 'Neural network for predicting HVAC system failures before they occur',
      category: 'predictive',
      type: 'Maintenance Model',
      accuracy: 94.8,
      downloads: 445,
      rating: 4.9,
      price: 'Premium',
      author: 'MaintenanceAI Pro',
      updated: '2024-01-08',
      features: ['Failure prediction', 'Maintenance scheduling', 'Cost estimation'],
      tags: ['Neural Network', 'Predictive Maintenance', 'HVAC'],
      size: '113 MB'
    }
  ];

  const datasets = [
    {
      id: 1,
      name: 'Global Energy Consumption Dataset',
      description: 'Comprehensive dataset with 5+ years of hourly energy consumption from 10,000+ households',
      category: 'energy',
      type: 'Time Series Data',
      size: '2.3 GB',
      records: '45M+',
      downloads: 2847,
      rating: 4.9,
      price: 'Free',
      author: 'Open Energy Initiative',
      updated: '2024-01-14',
      features: ['Temperature', 'Humidity', 'Occupancy', 'Time features', 'Seasonal patterns'],
      format: 'CSV, JSON, Parquet',
      license: 'MIT License',
      tags: ['energy', 'time-series', 'household', 'consumption']
    },
    {
      id: 2,
      name: 'Smart Home IoT Sensor Data',
      description: 'Real-time IoT sensor data from 500+ smart homes with 50+ sensor types',
      category: 'smart-home',
      type: 'IoT Sensor Data',
      size: '1.8 GB',
      records: '120M+',
      downloads: 1923,
      rating: 4.7,
      price: 'Free',
      author: 'IoT Research Lab',
      updated: '2024-01-11',
      features: ['Motion sensors', 'Temperature', 'Light levels', 'Door sensors', 'Energy meters'],
      format: 'MQTT, CSV, HDF5',
      license: 'Apache 2.0',
      tags: ['iot', 'sensors', 'smart-home', 'real-time']
    },
    {
      id: 3,
      name: 'Appliance Usage Patterns',
      description: 'Detailed appliance-level energy consumption patterns with 15+ appliance types',
      category: 'energy',
      type: 'Usage Analytics',
      size: '856 MB',
      records: '8M+',
      downloads: 1546,
      rating: 4.6,
      price: 'Premium',
      author: 'Appliance Analytics Inc',
      updated: '2024-01-09',
      features: ['Individual appliance tracking', 'Usage patterns', 'Efficiency metrics', 'Cost analysis'],
      format: 'CSV, Excel',
      license: 'Commercial License',
      tags: ['appliances', 'usage-patterns', 'efficiency', 'analytics']
    }
  ];

  const currentItems = activeTab === 'models' ? (aiModels || []) : (datasets || []);
  const filteredItems = currentItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.tags || []).some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Helper function to generate a file of specific size in MB
  const generateFileOfSizeMB = (sizeMB, isModel = true, item) => {
    // Convert MB to bytes
    const targetSize = Math.round(sizeMB * 1024 * 1024);
    
    // Create metadata header (first 2KB)
    const metadata = {
      name: item.name,
      type: item.type || (isModel ? 'AI Model' : 'Dataset'),
      size: `${sizeMB} MB`,
      description: item.description,
      created: new Date().toISOString(),
      framework: isModel ? (item.type?.toLowerCase().includes('tensorflow') ? 'TensorFlow' : 
                           item.type?.toLowerCase().includes('pytorch') ? 'PyTorch' : 'ONNX') : 'CSV',
      version: '1.0.0',
      parameters: isModel ? Math.floor(sizeMB * 250000) : undefined, // Approx 4 bytes per parameter
      records: !isModel ? Math.floor(sizeMB * 50000) : undefined, // Approx 20 bytes per record
      ...(isModel ? {
        input_shape: [1, 224, 224, 3],
        output_shape: [1, 10],
        accuracy: item.accuracy,
        training: {
          epochs: 100,
          batch_size: 32,
          optimizer: 'adam',
          loss: 'categorical_crossentropy'
        }
      } : {
        columns: ['timestamp', 'consumption', 'temperature', 'humidity', 'occupancy'],
        frequency: '15min',
        time_range: '2023-01-01 to 2023-12-31'
      })
    };

    // Start with metadata as JSON (first 2KB)
    let content = JSON.stringify(metadata, null, 2);
    const headerSize = 2048; // Fixed size for metadata
    content = content.padEnd(headerSize, ' ');
    
    // Generate binary data to fill the remaining size
    const remainingBytes = targetSize - content.length;
    if (remainingBytes > 0) {
      // Use ArrayBuffer for more accurate size control
      const buffer = new ArrayBuffer(remainingBytes);
      const view = new Uint8Array(buffer);
      for (let i = 0; i < remainingBytes; i++) {
        // Fill with pseudo-random but deterministic data
        view[i] = (i * 251 + (item.id || 0)) % 256;
      }
      // Convert to string and append
      content += String.fromCharCode(...view);
    }
    
    return content;
  };

  const handleDownload = async (e, item) => {
    // Make event parameter optional
    if (e && e.preventDefault) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    // If first argument is the item (happens when called from some places)
    if (e && !item && typeof e === 'object') {
      item = e;
    }
    
    if (!item) {
      console.error('No item provided for download');
      showNotification('❌ Download failed: Invalid item', 'error');
      return;
    }
    
    setDownloading(true);
    let blob;
    
    try {
      // Set default size if not provided
      const defaultSizes = {
        'Advanced Energy Forecaster': '58.5 MB',
        'Smart Home Anomaly Detector': '39.3 MB',
        'Cost Optimization Engine': '22.3 MB',
        'HVAC Predictive Maintenance': '113 MB'
      };
      
      const expectedSize = item.size || defaultSizes[item.name] || '10 MB';
      showNotification(`⏳ Preparing ${activeTab === 'models' ? 'model' : 'dataset'} for download...`, 'info');
      
      // Generate appropriate file based on type
      const { content, extension, mimeType } = activeTab === 'models' 
        ? generateModelFile(item) 
        : generateDatasetFile(item);
      
      // Create a more realistic file name
      const fileName = `${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-v1.0.0.${extension}`;
      
      // Create blob with exact size
      blob = new Blob([content], { type: mimeType });
      
      // Create and trigger download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
      
      // Update total downloads counter and save to localStorage
      const newCount = totalDownloads + 1;
      setTotalDownloads(newCount);
      if (typeof window !== 'undefined') {
        localStorage.setItem('totalDownloads', newCount.toString());
      }
      
    } catch (error) {
      console.error('Download failed:', error);
      showNotification('❌ Download failed. Please try again.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const [previewData, setPreviewData] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState('overview');
  
  const handlePreview = async (item) => {
    setPreviewItem(item);
    setActivePreviewTab('overview');
    
    // Set preview data immediately
    const previewData = {
      overview: {
        name: item.name,
        type: activeTab === 'models' ? 'AI Model' : 'Dataset',
        size: item.size,
        lastUpdated: item.updated,
        author: item.author,
        rating: item.rating,
        description: item.description
      },
      features: item.features || [],
      stats: activeTab === 'models' ? {
        'Model Type': item.type,
        'Accuracy': `${item.accuracy}%`,
        'Input Features': item.features?.length || 'N/A',
        'Framework': 'XGBoost 1.7.0',
        'Training Data': 'Jan 2022 - Dec 2023',
        'Version': '1.0.0',
        'Records': item.records || '50,000+'
      } : {
        'Records': item.records || '50,000+',
        'Time Range': 'Jan 2022 - Dec 2023',
        'Update Frequency': 'Daily',
        'Format': 'CSV',
        'Columns': '15+',
        'Version': '1.0.0'
      },
      sampleData: activeTab === 'models' ? null : [
        { timestamp: '2023-12-01T08:00:00Z', consumption: 12.5, temperature: 22.5, humidity: 65, occupancy: 2 },
        { timestamp: '2023-12-01T09:00:00Z', consumption: 15.2, temperature: 23.1, humidity: 63, occupancy: 3 },
        { timestamp: '2023-12-01T10:00:00Z', consumption: 18.7, temperature: 23.8, humidity: 61, occupancy: 4 },
        { timestamp: '2023-12-01T11:00:00Z', consumption: 20.1, temperature: 24.5, humidity: 60, occupancy: 4 },
        { timestamp: '2023-12-01T12:00:00Z', consumption: 22.3, temperature: 25.2, humidity: 58, occupancy: 5 }
      ]
    };
    
    setPreviewData(previewData);
    setIsPreviewOpen(true);
  };
  
  const closePreview = () => {
    setIsPreviewOpen(false);
    setPreviewData(null);
    setActivePreviewTab('overview');
  };

  // Toast notification system
  const [notifications, setNotifications] = useState([]);
  
  const showNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };
  
  const toggleFavorite = (itemId) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(itemId)) {
      newFavorites.delete(itemId);
    } else {
      newFavorites.add(itemId);
    }
    setFavorites(newFavorites);
  };

  const ItemCard = ({ item, isModel = true }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card group hover:border-accent-primary/50 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-text-primary mb-2 group-hover:text-accent-primary transition-colors">
            {item.name}
          </h3>
          <p className="text-sm text-text-secondary mb-3 line-clamp-2">
            {item.description}
          </p>
          <div className="flex items-center space-x-4 text-xs text-text-muted">
            <span className="flex items-center space-x-1">
              <span>👤</span>
              <span>{item.author}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span>📅</span>
              <span>{new Date(item.updated).toLocaleDateString()}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span>⬇️</span>
              <span>{item.downloads.toLocaleString()}</span>
            </span>
          </div>
        </div>
        <div className="ml-4">
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            item.price === 'Free' ? 'bg-green-500/20 text-green-400' : 'bg-accent-primary/20 text-accent-primary'
          }`}>
            {item.price}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {isModel ? (
          <>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-text-muted">Accuracy:</span>
                <span className="text-green-400 font-medium">{item.accuracy}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Rating:</span>
                <span className="text-yellow-400 font-medium">⭐ {item.rating}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Type:</span>
                <span className="text-accent-primary">{item.type}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {(item.features || []).slice(0, 3).map((feature, index) => (
                <span key={index} className="px-2 py-1 bg-dark-card text-xs rounded border border-dark-border">
                  {feature}
                </span>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-text-muted">Records:</span>
                <span className="text-accent-primary font-medium">{item.records}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Rating:</span>
                <span className="text-yellow-400 font-medium">⭐ {item.rating}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Format:</span>
                <span className="text-text-primary">CSV</span>
              </div>
            </div>

            <div className="text-xs text-text-muted">
              <span className="font-medium">License:</span> {item.license}
            </div>
          </>
        )}

        <div className="flex flex-wrap gap-1 mb-4">
          {(item.tags || []).map((tag, index) => (
            <span key={index} className="px-2 py-1 bg-accent-primary/10 text-accent-primary text-xs rounded">
              #{tag}
            </span>
          ))}
        </div>

        <div className="flex space-x-2">
          <button 
            className={`flex-1 btn-primary text-sm ${downloading ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => handleDownload(item)}
            disabled={downloading}
          >
            {downloading ? 'Downloading...' : isModel ? 'Download Model' : 'Download Dataset'}
          </button>
          <button 
            className="btn-ghost text-sm hover:bg-accent-primary/10 transition-colors"
            onClick={() => handlePreview(item)}
          >
            Preview
          </button>
          <button 
            className={`btn-ghost text-sm hover:text-yellow-400 transition-colors ${favorites.has(item.id) ? 'text-yellow-400' : ''}`}
            onClick={() => toggleFavorite(item.id)}
            title={favorites.has(item.id) ? 'Remove from favorites' : 'Add to favorites'}
          >
            {favorites.has(item.id) ? '⭐' : '☆'}
          </button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="pt-16 md:pt-20 min-h-screen relative">
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2 w-80">
        {notifications.map(notification => (
          <motion.div
            key={notification.id}
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className={`p-4 rounded-lg shadow-lg ${
              notification.type === 'error' ? 'bg-red-500' :
              notification.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
            } text-white`}
          >
            {notification.message}
          </motion.div>
        ))}
      </div>
      
      {/* Preview Modal */}
      {isPreviewOpen && previewItem && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-dark-surface w-full max-w-4xl max-h-[90vh] rounded-xl overflow-hidden flex flex-col"
          >
            <div className="flex justify-between items-center p-4 border-b border-dark-border">
              <h2 className="text-xl font-bold">{previewItem.name}</h2>
              <button 
                onClick={closePreview}
                className="text-text-secondary hover:text-text-primary"
              >
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex space-x-2 mb-6">
                {['overview', 'features', 'stats'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActivePreviewTab(tab)}
                    className={`px-4 py-2 rounded-md text-sm font-medium ${
                      activePreviewTab === tab 
                        ? 'bg-accent-primary text-dark-bg' 
                        : 'text-text-secondary hover:bg-dark-card'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
              
              {!previewData ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-primary"></div>
                </div>
              ) : (
                <div className="space-y-6">
                  {activePreviewTab === 'overview' && (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 rounded-lg bg-accent-primary/10 flex items-center justify-center text-2xl">
                          {activeTab === 'models' ? '🤖' : '📊'}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold">{previewData.overview.name}</h3>
                          <p className="text-text-secondary">{previewData.overview.type}</p>
                        </div>
                      </div>
                      <p className="text-text-primary">{previewData.overview.description}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                        {Object.entries(activeTab === 'models' ? {
                          'Author': previewData.overview.author,
                          'Rating': `${previewData.overview.rating}/5.0`,
                          'Last Updated': previewData.overview.lastUpdated,
                          'Type': 'AI Model'
                        } : {
                          'Author': previewData.overview.author,
                          'Records': previewData.stats.Records,
                          'Last Updated': previewData.overview.lastUpdated,
                          'Format': 'CSV'
                        }).map(([key, value]) => (
                          <div key={key} className="bg-dark-card p-3 rounded-lg text-center">
                            <div className="text-xs text-text-secondary">{key}</div>
                            <div className="font-medium">{value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {activePreviewTab === 'features' && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Key Features</h3>
                      <div className="bg-dark-card rounded-lg p-4 pr-8">
                        <div className="space-y-2">
                          {previewData.features.map((feature, i) => (
                            <div key={i} className="flex items-start space-x-2">
                              <span className="text-accent-primary">✓</span>
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {activePreviewTab === 'stats' && previewData.stats && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">
                        {activeTab === 'models' ? 'Model Statistics' : 'Dataset Statistics'}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(previewData.stats).map(([key, value]) => (
                          <div key={key} className="bg-dark-card p-4 rounded-lg">
                            <div className="text-sm text-text-secondary">{key}</div>
                            <div className="text-3xl font-bold">{totalDownloads.toLocaleString()}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {activePreviewTab === 'preview' && previewData.sampleData && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Sample Data</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-dark-border">
                              {Object.keys(previewData.sampleData[0]).map(key => (
                                <th key={key} className="text-left py-2 px-4 text-text-secondary">
                                  {key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {previewData.sampleData.map((row, i) => (
                              <tr key={i} className="border-b border-dark-border hover:bg-dark-card/50">
                                {Object.values(row).map((value, j) => (
                                  <td key={j} className="py-2 px-4">
                                    {typeof value === 'number' ? 
                                      (value % 1 === 0 ? value : value.toFixed(2)) : 
                                      value}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <p className="text-sm text-text-secondary text-center">
                        Showing 5 sample records out of {previewData.stats?.Records || 'many'}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-dark-border flex justify-end space-x-3">
              <button 
                onClick={closePreview}
                className="px-4 py-2 border border-dark-border rounded-md hover:bg-dark-card"
              >
                Close
              </button>
              <button 
                onClick={() => handleDownload(previewItem)}
                disabled={downloading}
                className={`px-4 py-2 rounded-md ${
                  downloading 
                    ? 'bg-accent-primary/50 cursor-not-allowed' 
                    : 'bg-accent-primary hover:bg-accent-primary/90'
                } text-dark-bg font-medium`}
              >
                {downloading ? 'Downloading...' : 'Download'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
      {/* Header */}
      <section className="section-padding bg-gradient-to-br from-dark-bg to-dark-surface">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
              🏪 <span className="text-gradient">AI Marketplace</span>
            </h1>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Discover, share, and download AI models and datasets for energy management
            </p>
          </motion.div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-2 bg-dark-card rounded-lg p-1 border border-dark-border">
              {[
                { id: 'models', name: 'AI Models', icon: '🤖', count: (aiModels || []).length },
                { id: 'datasets', name: 'Datasets', icon: '📊', count: (datasets || []).length },
                { id: 'solutions', name: 'Solutions', icon: '🔧', count: 8 },
                { id: 'my-items', name: 'My Items', icon: '📁', count: 3 }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-3 rounded-md text-sm font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-accent-primary text-dark-bg shadow-lg shadow-accent-primary/30'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {tab.icon} {tab.name} ({tab.count})
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom max-w-7xl mx-auto space-y-8">

          {/* Search and Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="card"
          >
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full input-field"
                />
              </div>

              <div className="flex space-x-2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="input-field"
                >
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-field"
                >
                  <option value="popular">Most Popular</option>
                  <option value="recent">Most Recent</option>
                  <option value="rating">Highest Rated</option>
                  <option value="downloads">Most Downloaded</option>
                </select>
              </div>
            </div>

            {/* Active Filters */}
            {(searchTerm || selectedCategory !== 'all') && (
              <div className="flex flex-wrap gap-2 mt-4">
                {searchTerm && (
                  <span className="px-3 py-1 bg-accent-primary/20 text-accent-primary text-sm rounded-full">
                    Search: {searchTerm}
                  </span>
                )}
                {selectedCategory !== 'all' && (
                  <span className="px-3 py-1 bg-accent-secondary/20 text-accent-secondary text-sm rounded-full">
                    Category: {categories.find(c => c.id === selectedCategory)?.name}
                  </span>
                )}
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                  }}
                  className="px-3 py-1 bg-dark-card text-text-muted text-sm rounded-full hover:text-text-primary"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </motion.div>

          {/* Results */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            {filteredItems && filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    isModel={activeTab === 'models'}
                  />
                ))}
              </div>
            ) : (
              <div className="card text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-text-primary mb-2">No items found</h3>
                <p className="text-text-secondary mb-6">
                  Try adjusting your search terms or filters
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                  }}
                  className="btn-primary"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </motion.div>

          {/* Featured Section */}
          {activeTab === 'models' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-text-primary">🏆 Featured AI Models</h2>
                <div className="text-sm text-text-muted">Editor's picks this week</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {aiModels.slice(0, 3).map((model, index) => (
                  <div key={model.id} className="p-4 bg-gradient-to-br from-accent-primary/10 to-accent-secondary/10 rounded-lg border border-accent-primary/30">
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        index === 1 ? 'bg-gray-500/20 text-gray-400' :
                        'bg-orange-500/20 text-orange-400'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="text-xs text-accent-primary font-medium">Featured</span>
                    </div>
                    <h3 className="text-sm font-semibold text-text-primary mb-2">
                      {model.name}
                    </h3>
                    <div className="space-y-1 text-xs text-text-muted mb-3">
                      <div>🎯 {model.accuracy}% accuracy</div>
                      <div>⬇️ {model.downloads.toLocaleString()} downloads</div>
                      <div>⭐ {model.rating} rating</div>
                    </div>
                    <button 
                      className="w-full btn-primary text-xs py-2"
                      onClick={(e) => handleDownload(e, model)}
                      disabled={downloading}
                    >
                      {downloading ? 'Downloading...' : 'Download Now'}
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="card"
          >
            <h3 className="text-lg font-semibold text-text-primary mb-4">📈 Marketplace Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                <div className="text-2xl font-bold text-accent-primary mb-1">
                  {(aiModels || []).length + (datasets || []).length}
                </div>
                <div className="text-xs text-text-muted">Total Items</div>
              </div>
              <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                <div className="text-2xl font-bold text-green-400 mb-1">
                  {totalDownloads.toLocaleString()}
                </div>
                <div className="text-xs text-text-muted">Total Downloads</div>
              </div>
              <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                <div className="text-2xl font-bold text-accent-secondary mb-1">
                  {(aiModels.length > 0 ? (aiModels.reduce((acc, m) => acc + m.rating, 0) / aiModels.length).toFixed(1) : '0.0')}
                </div>
                <div className="text-xs text-text-muted">Avg Rating</div>
              </div>
              <div className="text-center p-4 bg-dark-card rounded-lg border border-dark-border">
                <div className="text-2xl font-bold text-accent-tertiary mb-1">
                  24
                </div>
                <div className="text-xs text-text-muted">Contributors</div>
              </div>
            </div>
          </motion.div>

        </div>
      </section>
    </div>
  );
};

export default AIMarketplace;
