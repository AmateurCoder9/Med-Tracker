import React, { useState, useEffect } from 'react';
import { getMealTimes, saveMealTimes } from '../utils/storage';
import { requestNotificationPermission } from '../utils/notifications';
import { SIMPLE_ICONS } from '../components/Icons';

export default function Settings({ isSimple, onRefresh }) {
  const [mealTimes, setMealTimesState] = useState({});
  const [notifStatus, setNotifStatus] = useState('default');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setMealTimesState(getMealTimes());
    if ('Notification' in window) {
      setNotifStatus(Notification.permission);
    }
  }, []);

  function handleTimeChange(meal, value) {
    const updated = { ...mealTimes, [meal]: value };
    setMealTimesState(updated);
    saveMealTimes(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onRefresh();
  }

  async function handleEnableNotifications() {
    const granted = await requestNotificationPermission();
    setNotifStatus(granted ? 'granted' : 'denied');
  }

  const meals = [
    { key: 'breakfast', label: 'Breakfast', emoji: '☕', hint: 'When do you usually eat breakfast?' },
    { key: 'lunch', label: 'Lunch', emoji: '🍽️', hint: 'When do you usually eat lunch?' },
    { key: 'dinner', label: 'Dinner', emoji: '🌙', hint: 'When do you usually eat dinner?' },
  ];

  return (
    <div className="page-content">
      <div className="section-title" style={{ marginTop: 0 }}>
        <span className="section-icon">{isSimple ? '⚙️' : '◈'}</span>
        Settings
      </div>

      {/* Meal Times */}
      <div className="settings-section">
        <div className="settings-section-title">
          {isSimple ? '🕐 My Meal Times' : 'Meal Schedule'}
        </div>
        <div style={{ fontSize: isSimple ? '0.95rem' : '0.8rem', color: 'var(--text-muted)', marginBottom: 16 }}>
          {isSimple
            ? 'Set the times you normally eat. Reminders will be sent 30 minutes before and after each meal.'
            : 'Configure your typical meal times. Medicine reminders are calculated relative to these times (±30 min).'
          }
        </div>

        {meals.map((meal) => (
          <div key={meal.key} className="meal-time-row">
            <div>
              <span className="meal-time-label">
                {isSimple ? `${meal.emoji} ${meal.label}` : meal.label}
              </span>
              {isSimple && (
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {meal.hint}
                </div>
              )}
            </div>
            <input
              type="time"
              className="meal-time-input"
              value={mealTimes[meal.key] || ''}
              onChange={(e) => handleTimeChange(meal.key, e.target.value)}
              aria-label={`${meal.label} time`}
            />
          </div>
        ))}
      </div>

      {/* Notifications */}
      <div className="settings-section">
        <div className="settings-section-title">
          {isSimple ? '🔔 Reminders' : 'Notifications'}
        </div>

        {notifStatus === 'granted' ? (
          <div style={{
            padding: 16,
            background: 'rgba(107, 158, 107, 0.15)',
            border: '1px solid rgba(107, 158, 107, 0.3)',
            borderRadius: 'var(--border-radius)',
            color: 'var(--accent-success)',
            fontSize: isSimple ? '1.1rem' : '0.9rem',
            fontWeight: 500,
          }}>
            {isSimple ? '✅ Reminders are turned ON! You will get notified when it\'s time for your medicine.' : '✓ Notifications enabled. Reminders will be sent based on your meal schedule.'}
          </div>
        ) : notifStatus === 'denied' ? (
          <div style={{
            padding: 16,
            background: 'rgba(196, 92, 92, 0.15)',
            border: '1px solid rgba(196, 92, 92, 0.3)',
            borderRadius: 'var(--border-radius)',
            color: 'var(--accent-danger)',
            fontSize: isSimple ? '1.1rem' : '0.9rem',
          }}>
            {isSimple
              ? '⚠️ Reminders are blocked. Please go to your browser settings and allow notifications for this website.'
              : 'Notifications have been blocked. Enable them in your browser settings to receive reminders.'
            }
          </div>
        ) : (
          <button
            className="btn-primary"
            onClick={handleEnableNotifications}
          >
            {isSimple ? '🔔 Turn On Reminders' : 'Enable Notifications'}
          </button>
        )}
      </div>

      {/* About / Install */}
      <div className="settings-section">
        <div className="settings-section-title">
          {isSimple ? '📱 Install on Your Phone' : 'Install as App'}
        </div>
        <div style={{
          padding: 16,
          background: 'var(--bg-card)',
          borderRadius: 'var(--border-radius)',
          fontSize: isSimple ? '1rem' : '0.85rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
        }}>
          {isSimple ? (
            <>
              <p style={{ marginBottom: 12 }}>📱 To install MedTracker on your phone:</p>
              <p><strong>On iPhone:</strong> Tap the "Share" button (box with arrow), then tap "Add to Home Screen"</p>
              <p style={{ marginTop: 8 }}><strong>On Android:</strong> Tap the three dots menu ⋮, then tap "Add to Home Screen"</p>
            </>
          ) : (
            <>
              <p style={{ marginBottom: 8 }}>Install MedTracker as a standalone app on your device for the best experience.</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Use your browser's "Add to Home Screen" option to install. The app works offline once installed.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Save notification */}
      {saved && (
        <div style={{
          position: 'fixed',
          bottom: 100,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '10px 24px',
          background: 'var(--accent-success)',
          color: 'white',
          borderRadius: 50,
          fontSize: isSimple ? '1rem' : '0.85rem',
          fontWeight: 600,
          boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
          zIndex: 300,
          animation: 'fadeIn 0.2s ease',
        }}>
          {isSimple ? '✅ Saved!' : 'Settings saved'}
        </div>
      )}
    </div>
  );
}
