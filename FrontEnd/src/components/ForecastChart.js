import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ForecastChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-gray-500">
        Forecast data unavailable for the selected period.
      </div>
    );
  }

  const labels = data.map(item =>
    new Date(item.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
  );

  const predicted = data.map(item => item.predicted_usage);
  const bandUpper = data.map(item => {
    const buffer = Math.max(0.3, (1 - item.confidence) * 0.35 * item.predicted_usage);
    return item.predicted_usage + buffer;
  });
  const bandLower = data.map(item => {
    const buffer = Math.max(0.3, (1 - item.confidence) * 0.35 * item.predicted_usage);
    return Math.max(0, item.predicted_usage - buffer);
  });

  const datasetStyle = {
    borderWidth: 2,
    tension: 0.35,
    pointRadius: 0,
    pointHoverRadius: 0
  };

  const chartData = {
    labels,
    datasets: [
      {
        ...datasetStyle,
        label: 'Confidence Lower',
        data: bandLower,
        borderColor: 'rgba(59, 130, 246, 0.0)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: '+1'
      },
      {
        ...datasetStyle,
        label: 'Confidence Upper',
        data: bandUpper,
        borderColor: 'rgba(59, 130, 246, 0.0)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: '-1'
      },
      {
        ...datasetStyle,
        label: 'Predicted Usage',
        data: predicted,
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.08)',
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#2563eb',
        fill: false
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index'
    },
    layout: {
      padding: {
        top: 16,
        right: 24,
        bottom: 32,
        left: 12
      }
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          boxWidth: 10,
          boxHeight: 10,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.92)',
        titleColor: '#f9fafb',
        bodyColor: '#f9fafb',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
        callbacks: {
          label: (context) => {
            const usage = context.parsed.y ?? 0;
            return `Usage: ${usage.toFixed(2)} kWh`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          maxRotation: 45,
          minRotation: 45,
          font: {
            size: 11
          }
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(209, 213, 219, 0.5)',
          drawBorder: false
        },
        ticks: {
          font: {
            size: 11
          },
          callback: (value) => `${value} kWh`
        }
      }
    }
  };

  return (
    <div className="absolute inset-0">
      <Line data={chartData} options={options} />
    </div>
  );
};

export default ForecastChart;
