import React from 'react';

const TwinApiIntegration = () => {
  return (
    <div className="p-4 bg-white rounded shadow mb-4">
      <h3 className="text-lg font-semibold mb-3">Digital Twin API & Data Export</h3>
      <p className="text-gray-600 mb-2">Export your digital twin data or integrate with other systems. No IoT device required—100% AI-powered simulation!</p>
      <div className="mb-2">
        <button
          onClick={() => {
            const data = JSON.stringify(window.mockTwinData || { message: 'Sample twin data' }, null, 2);
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'digital-twin-export.json';
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="btn btn-secondary"
        >
          Export Twin Data (JSON)
        </button>
      </div>
      <div className="bg-gray-100 rounded p-2 text-xs font-mono">
        <div>GET <span className="text-blue-700">/api/twin/&lt;id&gt;/export</span></div>
        <div>GET <span className="text-blue-700">/api/twin/&lt;id&gt;/events</span></div>
        <div>GET <span className="text-blue-700">/api/twin/&lt;id&gt;/recommendations</span></div>
      </div>
      <div className="mt-2 text-xs text-gray-400">These endpoints are simulated for demo—no IoT device required.</div>
    </div>
  );
};

export default TwinApiIntegration;
