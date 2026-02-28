import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import * as THREE from 'three';
import './index.css';
import App from './App';

// Make Three.js globally available to prevent multiple imports
window.THREE = THREE;

// Initialize the root
const root = ReactDOM.createRoot(document.getElementById('root'));

// Add WebGL context loss handler
const handleContextLoss = () => {
  const canvas = document.querySelector('canvas');
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (event) => {
      console.log('WebGL context lost');
      event.preventDefault();
    }, false);
  }
};

// Render the app with BrowserRouter
root.render(
  <React.StrictMode>
    <BrowserRouter 
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// Initialize WebGL context loss handler
handleContextLoss();