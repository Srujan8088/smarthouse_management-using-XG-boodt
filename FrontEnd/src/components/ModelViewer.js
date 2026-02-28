import React, { Suspense, useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';

function Model({ modelPath, position = [0, 0, 0] }) {
  const { scene } = useGLTF(modelPath);
  const modelRef = useRef();
  const { camera, size } = useThree();

  // Center and scale the model to fill the view
  useEffect(() => {
    if (scene) {
      const box = new THREE.Box3().setFromObject(scene);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      
      // Calculate scale to make the model fill the view
      const scale = 2.5 / maxDim; // Increased scale factor
      scene.scale.set(scale, scale, scale);
      
      // Center the model
      const center = box.getCenter(new THREE.Vector3());
      scene.position.x = -center.x * scale;
      scene.position.y = -center.y * scale;
      scene.position.z = -center.z * scale;
      
      // Update camera to fit the model
      camera.position.z = 3;
      camera.fov = 50;
      camera.updateProjectionMatrix();
    }
  }, [scene, camera, size]);

  return (
    <primitive
      ref={modelRef}
      object={scene}
      position={position}
      dispose={null}
    />
  );
}

function CameraSetup() {
  const { camera } = useThree();
  
  // Camera setup is now handled in the Model component
  useEffect(() => {
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return null;
}

export default function ModelViewer({ 
  modelPath = '/models/appliances/air_conditioner.glb',
  className = '',
  autoRotate = false, // Disable auto-rotation by default
  cameraControls = true
}) {
  // Check if the model is from the appliances directory
  const isApplianceModel = modelPath.includes('/appliances/');
  const containerHeight = isApplianceModel ? '250px' : '600px';
  return (
    <div 
      className={`w-full h-full relative ${className || 'w-full'}`} 
      style={{ 
        height: containerHeight,
        minHeight: isApplianceModel ? '250px' : '600px',
        maxWidth: '100%'
      }}
    >
      <Canvas
        gl={{ antialias: true, alpha: true }}
        camera={{ 
          position: [0, 0, 3],
          fov: 50,
          near: 0.1,
          far: 1000
        }}
        style={{ 
          background: '#f0f0f0',
          width: '100%',
          height: '100%',
          minHeight: isApplianceModel ? '250px' : '600px',
          borderRadius: '0.5rem',
          overflow: 'hidden'
        }}
      >
        <color attach="background" args={['#f0f0f0']} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        
        <Suspense fallback={null}>
          <Model modelPath={modelPath} />
          {cameraControls && (
            <OrbitControls 
              autoRotate={false} // Force disable auto-rotation
              enableZoom={true}
              enablePan={true}
              enableRotate={true}
            />
          )}
          <CameraSetup />
          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
}