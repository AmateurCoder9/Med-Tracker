// localStorage wrapper for MedTracker data persistence

const KEYS = {
  MEDICINES: 'medtracker_medicines',
  LOGS: 'medtracker_logs',
  MEAL_TIMES: 'medtracker_meal_times',
  THEME: 'medtracker_theme',
};

const DEFAULT_MEAL_TIMES = {
  breakfast: '08:00',
  lunch: '13:00',
  dinner: '19:30',
};

// Generic helpers
function getItem(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setItem(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---- Medicines ----
export function getMedicines() {
  return getItem(KEYS.MEDICINES, []);
}

export function saveMedicines(meds) {
  setItem(KEYS.MEDICINES, meds);
}

export function addMedicine(med) {
  const meds = getMedicines();
  const newMed = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: med.name,
    dosage: med.dosage || '1 tablet',
    shape: med.shape || 'round',
    color: med.color || '#c4956a',
    schedule: med.schedule || [],  // ['before-breakfast', 'after-dinner', ...]
    totalStock: Number(med.totalStock) || 0,
    currentStock: Number(med.currentStock) || Number(med.totalStock) || 0,
    lowStockThreshold: Number(med.lowStockThreshold) || 5,
    createdAt: new Date().toISOString(),
  };
  meds.push(newMed);
  saveMedicines(meds);
  return newMed;
}

export function updateMedicine(id, updates) {
  const meds = getMedicines().map((m) =>
    m.id === id ? { ...m, ...updates } : m
  );
  saveMedicines(meds);
}

export function deleteMedicine(id) {
  saveMedicines(getMedicines().filter((m) => m.id !== id));
}

// ---- Dose Logs ----
export function getLogs() {
  return getItem(KEYS.LOGS, {});
}

export function getLogsForDate(dateStr) {
  const logs = getLogs();
  return logs[dateStr] || {};
}

export function logDose(dateStr, medId, slot) {
  const logs = getLogs();
  if (!logs[dateStr]) logs[dateStr] = {};
  if (!logs[dateStr][medId]) logs[dateStr][medId] = {};
  logs[dateStr][medId][slot] = new Date().toISOString();
  setItem(KEYS.LOGS, logs);

  // Auto-decrement stock
  const meds = getMedicines();
  const med = meds.find((m) => m.id === medId);
  if (med && med.currentStock > 0) {
    med.currentStock -= 1;
    saveMedicines(meds);
  }
}

export function unlogDose(dateStr, medId, slot) {
  const logs = getLogs();
  if (logs[dateStr] && logs[dateStr][medId]) {
    delete logs[dateStr][medId][slot];
    if (Object.keys(logs[dateStr][medId]).length === 0) delete logs[dateStr][medId];
    if (Object.keys(logs[dateStr]).length === 0) delete logs[dateStr];
    setItem(KEYS.LOGS, logs);

    // Re-increment stock
    const meds = getMedicines();
    const med = meds.find((m) => m.id === medId);
    if (med) {
      med.currentStock += 1;
      saveMedicines(meds);
    }
  }
}

export function isDoseTaken(dateStr, medId, slot) {
  const logs = getLogs();
  return !!(logs[dateStr] && logs[dateStr][medId] && logs[dateStr][medId][slot]);
}

// ---- Meal times ----
export function getMealTimes() {
  return getItem(KEYS.MEAL_TIMES, DEFAULT_MEAL_TIMES);
}

export function saveMealTimes(times) {
  setItem(KEYS.MEAL_TIMES, times);
}

// ---- Theme ----
export function getTheme() {
  return getItem(KEYS.THEME, 'modern');
}

export function saveTheme(theme) {
  setItem(KEYS.THEME, theme);
}

// ---- Helpers ----
export function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

export const SCHEDULE_SLOTS = [
  { id: 'before-breakfast', label: 'Before Breakfast', meal: 'breakfast', when: 'before' },
  { id: 'after-breakfast', label: 'After Breakfast', meal: 'breakfast', when: 'after' },
  { id: 'before-lunch', label: 'Before Lunch', meal: 'lunch', when: 'before' },
  { id: 'after-lunch', label: 'After Lunch', meal: 'lunch', when: 'after' },
  { id: 'before-dinner', label: 'Before Dinner', meal: 'dinner', when: 'before' },
  { id: 'after-dinner', label: 'After Dinner', meal: 'dinner', when: 'after' },
];

export const MEAL_GROUPS = [
  { meal: 'breakfast', label: 'Breakfast', icon: 'breakfast' },
  { meal: 'lunch', label: 'Lunch', icon: 'lunch' },
  { meal: 'dinner', label: 'Dinner', icon: 'dinner' },
];

export const PILL_SHAPES = ['round', 'oval', 'square', 'capsule'];
export const PILL_COLORS = ['#c4956a', '#d4a843', '#2a4a7f', '#6b9e6b', '#c45c5c', '#6b5b73', '#4a7ab5', '#e8e0d0'];
