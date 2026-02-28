import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

// Pages
import Home from './pages/Home';
import SmartHouse from './pages/SmartHouse';
import Forecasting from './pages/Forecasting';
import WhatIf from './pages/WhatIf';
import Analytics from './pages/Analytics';
import Models from './pages/Models';
import TwinCreator from './pages/TwinCreator';
import AdvancedAnalytics from './pages/AdvancedAnalytics';
import AIExecutionEngine from './pages/AIExecutionEngine';
import AIChat from './pages/AIChat';
import AIExplainability from './pages/AIExplainability';
import AIMarketplace from './pages/AIMarketplace';
import Dashboard from './pages/Dashboard';
import UnderConstruction from './pages/UnderConstruction';
import NotFound from './pages/NotFound';
import EnergyDashboard from './components/dashboard/EnergyDashboard';

function App() {
  return (
    <div className="min-h-screen bg-dark-bg">
      <Navbar />
      
      {/* Floating AI Status Widget */}
      <div className="fixed top-4 right-4 z-40">
        <div className="bg-dark-card/90 backdrop-blur border border-accent-primary/30 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-accent-primary rounded-full animate-pulse"></div>
            <span className="text-xs text-accent-primary font-medium">AI Active: 94% Accuracy</span>
          </div>
          <div className="text-xs text-text-muted mt-1">XGBoost Model • Real-time</div>
        </div>
      </div>

      <main className="min-h-screen">
        <ScrollToTop />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/energy-audit" element={<EnergyDashboard />} />
            <Route path="/smarthouse" element={<SmartHouse />} />
            <Route path="/ai-engine" element={<AIExecutionEngine />} />
            <Route path="/ai-chat" element={<AIChat />} />
            <Route path="/ai-explainability" element={<AIExplainability />} />
            <Route path="/ai-marketplace" element={<AIMarketplace />} />
            <Route path="/forecasting" element={<Forecasting />} />
            <Route path="/whatif" element={<WhatIf />} />
            <Route path="/advanced-analytics" element={<AdvancedAnalytics />} />
            <Route path="/models" element={<Models />} />
            <Route path="/creator" element={<TwinCreator />} />
            <Route path="/under-construction" element={<UnderConstruction />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.div>
      </main>
      
      <Footer />
    </div>
  );
}

export default App;
