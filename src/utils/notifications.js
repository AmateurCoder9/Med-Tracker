// Notification & reminder system using the browser Notifications API

let reminderIntervalId = null;

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

export function sendNotification(title, body) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      vibrate: [200, 100, 200],
      tag: 'med-reminder-' + Date.now(),
      requireInteraction: true,
    });
  }
}

function getMinutesSinceMidnight(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function getCurrentMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function startReminderEngine(getMealTimes, getMedicines, getLogsForDate, getTodayStr, isSimple) {
  stopReminderEngine();

  reminderIntervalId = setInterval(() => {
    const currentMin = getCurrentMinutes();
    const mealTimes = getMealTimes();
    const meds = getMedicines();
    const todayStr = getTodayStr();
    const todayLogs = getLogsForDate(todayStr);

    const slots = [
      { id: 'before-breakfast', meal: 'breakfast', offset: -30, label: isSimple ? '🥣 Before Breakfast' : 'Before Breakfast' },
      { id: 'after-breakfast', meal: 'breakfast', offset: 30, label: isSimple ? '🥣 After Breakfast' : 'After Breakfast' },
      { id: 'before-lunch', meal: 'lunch', offset: -30, label: isSimple ? '🍽️ Before Lunch' : 'Before Lunch' },
      { id: 'after-lunch', meal: 'lunch', offset: 30, label: isSimple ? '🍽️ After Lunch' : 'After Lunch' },
      { id: 'before-dinner', meal: 'dinner', offset: -30, label: isSimple ? '🥘 Before Dinner' : 'Before Dinner' },
      { id: 'after-dinner', meal: 'dinner', offset: 30, label: isSimple ? '🥘 After Dinner' : 'After Dinner' },
    ];

    for (const slot of slots) {
      const mealMin = getMinutesSinceMidnight(mealTimes[slot.meal]);
      const triggerMin = mealMin + slot.offset;

      // Trigger exactly at the right minute
      if (currentMin === triggerMin) {
        const dueMeds = meds.filter((m) => {
          if (!m.schedule.includes(slot.id)) return false;
          // Not already taken
          if (todayLogs[m.id] && todayLogs[m.id][slot.id]) return false;
          return true;
        });

        if (dueMeds.length > 0) {
          const names = dueMeds.map((m) => m.name).join(', ');
          sendNotification(
            `${slot.label}`,
            `Time to take: ${names}`
          );
        }
      }
    }
  }, 60000); // Check every minute
}

export function stopReminderEngine() {
  if (reminderIntervalId) {
    clearInterval(reminderIntervalId);
    reminderIntervalId = null;
  }
}
