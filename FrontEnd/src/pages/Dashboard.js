import React from 'react';
import { Helmet } from 'react-helmet-async';
import EnergyDashboard from '../components/dashboard/EnergyDashboard';

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Energy Dashboard | Smart Home Analytics</title>
        <meta name="description" content="Monitor and optimize your home's energy usage in real-time" />
      </Helmet>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Energy Dashboard</h1>
          <p className="mt-2 text-sm text-gray-600">
            Monitor and optimize your home's energy consumption in real-time
          </p>
        </div>
        
        <div className="bg-white shadow rounded-lg p-6">
          <EnergyDashboard />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
