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

const EnergyChart = React.memo(({ data = [] }) => {

  // Process data for the chart
  const { chartData, suggestedMin, suggestedMax } = React.useMemo(() => {
    if (!data || data.length === 0) {
      return {
        chartData: null,
        suggestedMin: 0,
        suggestedMax: 1
      };
    }

    const values = data.map(item => item.usage);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;
    const padding = range * 0.15;

    return {
      chartData: {
        labels: data.map(item =>
          new Date(item.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
          })
        ),
        datasets: [{
          label: 'Energy Usage (kWh)',
          data: values,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.12)',
          pointBackgroundColor: '#f9fafb',
          pointBorderColor: '#2563eb',
          pointHoverBackgroundColor: '#2563eb',
          pointHoverBorderColor: '#1d4ed8',
          borderWidth: 2.5,
          pointBorderWidth: 2,
          pointRadius: 4.5,
          pointHoverRadius: 6,
          fill: true,
          tension: 0.35,
          spanGaps: true
        }]
      },
      suggestedMin: Math.max(0, min - padding),
      suggestedMax: max + padding
    };
  }, [data]);

  if (!chartData) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-gray-500">
        No usage data available for the selected period.
      </div>
    );
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index'
    },
    layout: {
      padding: {
        top: 12,
        right: 18,
        bottom: 24,
        left: 8
      }
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          boxWidth: 12,
          boxHeight: 12,
          usePointStyle: true,
          padding: 16,
          font: {
            size: 13
          }
        }
      },
      title: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#111827',
        bodyColor: '#111827',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
        displayColors: false,
        callbacks: {
          label: (context) => `Usage: ${context.parsed.y?.toFixed(1)} kWh`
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
            size: 12
          }
        }
      },
      y: {
        beginAtZero: false,
        suggestedMin,
        suggestedMax,
        grid: {
          color: 'rgba(209, 213, 219, 0.6)',
          drawBorder: false
        },
        ticks: {
          font: {
            size: 12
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
});

export default EnergyChart;
