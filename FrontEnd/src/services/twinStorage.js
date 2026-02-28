const STORAGE_KEY = 'ai-digital-twin-creations';

const readStore = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (error) {
    console.warn('Failed to read twin storage', error);
    return [];
  }
};

const writeStore = (entries) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.error('Failed to persist twins', error);
    throw error;
  }
};

const generateId = () => `twin-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;

export const listTwins = () => readStore().map(({ assetDataUrl, ...rest }) => rest);

export const loadTwin = (id) => {
  const entries = readStore();
  return entries.find((entry) => entry.id === id) || null;
};

export const deleteTwin = (id) => {
  const entries = readStore();
  const next = entries.filter((entry) => entry.id !== id);
  writeStore(next);
};

export const saveTwin = (twin) => {
  const entries = readStore();
  const timestamp = new Date().toISOString();
  const existingIndex = entries.findIndex((entry) => entry.id === twin.id);
  const entry = {
    ...twin,
    id: twin.id || generateId(),
    createdAt: twin.createdAt || timestamp,
    updatedAt: timestamp,
  };

  if (!entry.assetDataUrl) {
    throw new Error('Twin must include assetDataUrl for persistence.');
  }

  if (existingIndex >= 0) {
    entries.splice(existingIndex, 1, entry);
  } else {
    entries.push(entry);
  }

  writeStore(entries);
  const { assetDataUrl, ...summary } = entry;
  return summary;
};
