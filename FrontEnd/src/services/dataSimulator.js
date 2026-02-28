import { ALL_APPLIANCES } from '../constants/appliances';

const formatDate = (date) => date.toISOString().split('T')[0];

const randomInRange = (min, max) => Math.random() * (max - min) + min;

const generateUsageCsv = (days = 30) => {
  const today = new Date();
  const rows = ['date,usage'];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    const seasonal = Math.sin(i * 0.15) * 3; // periodic variation
    const weekendBoost = [0, 6].includes(date.getDay()) ? 2 : 0;
    const usage = Math.max(6, 11 + seasonal + weekendBoost + randomInRange(-2.5, 2.5));

    rows.push(`${formatDate(date)},${usage.toFixed(2)}`);
  }

  return rows.join('\n');
};

const generateForecastCsv = (days = 30) => {
  const today = new Date();
  const rows = ['date,predicted_usage,confidence'];
  let baseline = 14.5;

  for (let i = 1; i <= days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);

    const drift = i * 0.04;
    const seasonal = Math.sin((i / 5) * Math.PI) * 2.5;
    const noise = randomInRange(-2, 2);
    baseline = Math.max(7.5, baseline + drift * 0.2 + seasonal * 0.1 + noise * 0.05);

    const predicted = Math.max(8, baseline + seasonal + noise);
    const confidence = Math.max(0.65, 0.95 - i * 0.006);

    rows.push(`${formatDate(date)},${predicted.toFixed(2)},${confidence.toFixed(3)}`);
  }

  return rows.join('\n');
};


const generateApplianceCsv = () => {
  const appliances = ALL_APPLIANCES;
  const rows = ['name,share,status,efficiency'];

  appliances.forEach((appliance) => {
    const share = Math.max(5, randomInRange(appliance.baseShare - 3, appliance.baseShare + 3));
    const efficiency = Math.max(60, Math.min(95, randomInRange(appliance.efficiency - 4, appliance.efficiency + 4)));
    const status = efficiency < 75 ? 'attention' : efficiency < 85 ? 'normal' : 'optimal';

    rows.push(`${appliance.name},${share.toFixed(2)},${status},${efficiency.toFixed(0)}`);
  });

  return rows.join('\n');
};

const parseCsv = (csv) => {
  const [headerLine, ...lines] = csv.trim().split(/\r?\n/);
  const headers = headerLine.split(',');

  return lines.filter(Boolean).map((line) => {
    const values = line.split(',');
    return headers.reduce((acc, header, index) => {
      acc[header] = values[index];
      return acc;
    }, {});
  });
};

const dataSimulator = {
  generateUsageCsv,
  generateForecastCsv,
  generateApplianceCsv,
  parseCsv,
};

export default dataSimulator;
