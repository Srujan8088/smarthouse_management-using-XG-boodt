import React from 'react';

const TwinEventTimeline = ({ events }) => {
  if (!events || events.length === 0) {
    return <div className="p-4 text-gray-500">No events or anomalies detected for this digital twin.</div>;
  }
  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Event Timeline</h3>
      <ul className="timeline timeline-vertical">
        {events.map((event, idx) => (
          <li key={idx} className="timeline-item mb-6">
            <div className="timeline-marker bg-blue-500"></div>
            <div className="timeline-content bg-white p-4 rounded shadow">
              <div className="text-xs text-gray-400 mb-1">{new Date(event.date).toLocaleString()}</div>
              <div className="font-medium text-gray-800">{event.title || event.type}</div>
              <div className="text-sm text-gray-600">{event.description}</div>
              {event.severity && (
                <span className={`inline-block mt-2 px-2 py-1 rounded text-xs ${event.severity === 'high' ? 'bg-red-100 text-red-600' : event.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{event.severity} severity</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TwinEventTimeline;
