import React from 'react';
import PropTypes from 'prop-types';

const StatCard = ({ icon, title, value, change, changeType }) => (
  <div className="bg-white p-4 rounded-lg shadow">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
      </div>
      <div className="p-2 bg-blue-50 rounded-lg">
        {icon}
      </div>
    </div>
    {change && (
      <p className={`text-sm mt-2 ${changeType === 'increase' ? 'text-green-500' : 'text-red-500'}`}>
        {changeType === 'increase' ? '↑' : '↓'} {change}
      </p>
    )}
  </div>
);

StatCard.propTypes = {
  icon: PropTypes.node.isRequired,
  title: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  change: PropTypes.string,
  changeType: PropTypes.oneOf(['increase', 'decrease'])
};

export default StatCard;
