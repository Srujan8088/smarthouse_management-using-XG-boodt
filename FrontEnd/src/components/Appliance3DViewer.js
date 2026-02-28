import React, { useState, useEffect } from 'react';
import ModelViewer from './ModelViewer';

const Appliance3DViewer = ({ 
  applianceId, 
  name,
  className = '',
  autoRotate = true,
  cameraControls = true,
  interactive = false
}) => {
  const [modelPath, setModelPath] = useState('');
  const [error, setError] = useState(null);
  const [cameraOrbit, setCameraOrbit] = useState('30deg 45deg 1.5m');

  useEffect(() => {
    // Map appliance IDs to their corresponding 3D model paths
    const modelPaths = {
      // Existing appliances
      ac: '/models/appliances/air_conditioner.glb',
      fridge: '/models/appliances/refrigerator.glb',
      washing_machine: '/models/appliances/washing_machine.glb',
      tv: '/models/appliances/television.glb',
      microwave: '/models/appliances/microwave.glb',
      water_heater: '/models/appliances/water_heater.glb',
      dishwasher: '/models/appliances/dishwasher.glb',
      oven: '/models/appliances/oven.glb',
      computer: '/models/appliances/computer.glb',
      lighting: '/models/appliances/lighting.glb',
      wifi: '/models/appliances/wifi_router.glb',
      fan: '/models/appliances/ceiling_fan.glb',
      water_pump: '/models/appliances/water_pump.glb',
      vacuum: '/models/appliances/vacuum_cleaner.glb',
      iron: '/models/appliances/clothes_iron.glb'
    };

    // Camera presets for different appliances
    const cameraPresets = {
      ac: '45deg 55deg 2.5m',
      fridge: '30deg 60deg 1.5m',
      tv: '15deg 30deg 1.2m',
      microwave: '20deg 25deg 0.8m',
      water_heater: '30deg 45deg 1.8m',
      dishwasher: '25deg 35deg 1.5m',
      oven: '30deg 40deg 1.2m',
      computer: '20deg 30deg 1.0m',
      lighting: '45deg 60deg 1.2m',
      wifi: '20deg 30deg 0.5m',
      fan: '60deg 45deg 1.2m',
      water_pump: '30deg 45deg 1.5m',
      vacuum: '30deg 40deg 1.0m',
      iron: '30deg 35deg 0.8m',
      default: '30deg 45deg 1.5m'
    };

    const path = modelPaths[applianceId];
    if (path) {
      setModelPath(path);
      setCameraOrbit(cameraPresets[applianceId] || cameraPresets.default);
      setError(null);
    } else {
      setError('3D model not available for this appliance');
    }
  }, [applianceId]);

  if (error) {
    return (
      <div className={`w-24 h-24 bg-dark-surface/50 rounded-lg flex items-center justify-center p-2 ${className}`}>
        <div className="text-xs text-center text-text-secondary">
          {error}
        </div>
      </div>
    );
  }
  
  return (
    <div className={`${interactive ? 'w-full' : 'w-24 h-24'} ${className}`}>
      <ModelViewer 
        modelPath={modelPath}
        autoRotate={autoRotate}
        cameraControls={cameraControls}
        cameraOrbit={cameraOrbit}
        className={`${interactive ? 'h-64' : 'h-24'}`}
      />
    </div>
  );
};

export default React.memo(Appliance3DViewer);
