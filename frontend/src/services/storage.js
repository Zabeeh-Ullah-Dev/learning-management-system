const STORAGE_PREFIX = 'gdcb_lms_v1_';

export const readStorage = (key, fallbackData) => {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (raw === null) {
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(fallbackData));
      return structuredClone(fallbackData);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallbackData);
  }
};

export const writeStorage = (key, data) => {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to persist LMS data:', err);
  }
  return data;
};

export const removeStorage = (key) => {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
  } catch {
    // ignore storage errors
  }
};

export const generateId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
