const SENSOR_TYPES = ['Temperature', 'Humidity', 'CO2', 'Motion', 'Energy Meter'];

const ROOM_HINTS = {
  living: ['Temperature', 'CO2', 'Motion'],
  kitchen: ['Temperature', 'Humidity', 'Energy Meter'],
  bedroom: ['Temperature', 'Motion'],
  bathroom: ['Humidity', 'Motion'],
  garage: ['Energy Meter', 'Motion'],
};

const randomPick = (items, count) => {
  const shuffled = [...items].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const delay = (ms) => {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve();
    }, ms);
    return () => clearTimeout(timer);
  });
};

export const suggestSensors = async ({ name = 'Twin', tags = [] }) => {
  await delay(600);

  if (!tags.length) {
    return SENSOR_TYPES.slice(0, 3).map((type, index) => ({
      id: `${type.toLowerCase()}-${index + 1}`,
      type,
      location: 'General',
      note: `Recommended base sensor for ${name}`,
    }));
  }

  const suggestions = [];
  tags.forEach((tag) => {
    const normalized = tag.trim().toLowerCase();
    const hints = ROOM_HINTS[normalized];
    if (hints) {
      randomPick(hints, Math.min(2, hints.length)).forEach((type, idx) => {
        suggestions.push({
          id: `${normalized}-${type.toLowerCase()}-${idx + 1}`,
          type,
          location: tag,
          note: `Place near the ${tag} zone for optimal coverage`,
        });
      });
    }
  });

  if (!suggestions.length) {
    return randomPick(SENSOR_TYPES, 3).map((type, index) => ({
      id: `${type.toLowerCase()}-${index + 1}`,
      type,
      location: 'General',
      note: `Recommended standard sensor for ${name}`,
    }));
  }

  return suggestions;
};

export const suggestLayout = async ({ scale = 1, orientation = { x: 0, y: 0, z: 0 } }) => {
  await delay(400);
  return {
    camera: {
      orbit: `${Math.max(0.4, scale * 0.8)}rad ${orientation.y}rad ${Math.max(2.5, scale * 5)}m`,
      target: '0m 1.5m 0m',
    },
    lighting: {
      intensity: Math.min(1.2, 0.8 + scale * 0.1),
      preset: 'neutral',
    },
    notes: 'Adjust orientation based on natural lighting zones for optimal visualization.',
  };
};
