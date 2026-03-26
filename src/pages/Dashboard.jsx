import React, { useState, useEffect, useMemo } from 'react';
import {
  getMedicines, getMealTimes, getLogsForDate, logDose, unlogDose,
  isDoseTaken, getTodayStr, formatTime, SCHEDULE_SLOTS, MEAL_GROUPS, getLogs
} from '../utils/storage';
import { IconBreakfast, IconLunch, IconDinner, IconCheck, SIMPLE_ICONS } from '../components/Icons';

const MEAL_ICONS = {
  breakfast: IconBreakfast,
  lunch: IconLunch,
  dinner: IconDinner,
};

export default function Dashboard({ isSimple, refreshKey }) {
  const [now, setNow] = useState(new Date());
  const [meds, setMeds] = useState([]);
  const [mealTimes, setMealTimes] = useState({});
  const [todayLogs, setTodayLogs] = useState({});
  const [selectedDate, setSelectedDate] = useState(getTodayStr());

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Load data
  useEffect(() => {
    setMeds(getMedicines());
    setMealTimes(getMealTimes());
    setTodayLogs(getLogsForDate(selectedDate));
  }, [selectedDate, refreshKey]);

  const todayStr = getTodayStr();

  // Calendar strip (7 days centered on today)
  const calDays = useMemo(() => {
    const days = [];
    for (let i = -3; i <= 3; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: d,
        dateStr,
        dayName: d.toLocaleDateString('en', { weekday: 'short' }),
        dayNum: d.getDate(),
        isToday: dateStr === todayStr,
      });
    }
    return days;
  }, [todayStr]);

  // Compute status for calendar dots
  function getDayStatus(dateStr) {
    const logs = getLogsForDate(dateStr);
    const allSlots = [];
    meds.forEach((m) => m.schedule.forEach((s) => allSlots.push({ medId: m.id, slot: s })));
    if (allSlots.length === 0) return 'none';
    const taken = allSlots.filter((s) => logs[s.medId] && logs[s.medId][s.slot]).length;
    if (taken === 0) return 'none';
    if (taken === allSlots.length) return 'completed';
    return 'partial';
  }

  // Stats
  const totalDoses = meds.reduce((sum, m) => sum + m.schedule.length, 0);
  const takenDoses = meds.reduce((sum, m) => {
    return sum + m.schedule.filter((s) => todayLogs[m.id] && todayLogs[m.id][s]).length;
  }, 0);
  const lowStockMeds = meds.filter(m => m.totalStock > 0 && m.currentStock <= m.lowStockThreshold);

  // Time formatting
  const hours = now.getHours() % 12 || 12;
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
  const dateFormatted = now.toLocaleDateString('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Greeting
  const hourOfDay = now.getHours();
  let greeting = 'Good morning';
  if (hourOfDay >= 12 && hourOfDay < 17) greeting = 'Good afternoon';
  else if (hourOfDay >= 17) greeting = 'Good evening';

  function handleToggleDose(medId, slotId) {
    if (isDoseTaken(selectedDate, medId, slotId)) {
      unlogDose(selectedDate, medId, slotId);
    } else {
      logDose(selectedDate, medId, slotId);
    }
    setTodayLogs(getLogsForDate(selectedDate));
    setMeds(getMedicines());
  }

  return (
    <div className="page-content">
      {/* Hero — Large clock, date, greeting (AddictionTracker style) */}
      <div className="dashboard-hero animate-fade-in">
        <div className="hero-clock" aria-live="polite">
          {hours}<span className="clock-blink">:</span>{minutes}
          <span style={{ fontSize: '0.35em', marginLeft: 8, fontWeight: 300, opacity: 0.5 }}>{ampm}</span>
        </div>
        <div className="hero-date">{dateFormatted}</div>
        <div className="hero-greeting">{isSimple ? `${greeting} 👋` : greeting}.</div>

        {/* Stats Strip */}
        {meds.length > 0 && (
          <div className="stats-strip">
            <div className="stat-item">
              <div className="stat-value">{takenDoses}</div>
              <div className="stat-label">Taken</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{totalDoses - takenDoses}</div>
              <div className="stat-label">Remaining</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{totalDoses}</div>
              <div className="stat-label">Total</div>
            </div>
            <div className="stat-item">
              <div className="stat-value" style={lowStockMeds.length > 0 ? { color: isSimple ? '#ff6b6b' : '#a3a3a3' } : {}}>
                {lowStockMeds.length}
              </div>
              <div className="stat-label">Low Stock</div>
            </div>
          </div>
        )}

        {/* Calendar Strip */}
        <div className="calendar-strip" role="tablist" aria-label="Date selector">
          {calDays.map((day) => {
            const status = getDayStatus(day.dateStr);
            return (
              <button
                key={day.dateStr}
                className={`cal-day ${day.isToday ? 'today' : ''} ${day.dateStr === selectedDate && !day.isToday ? 'today' : ''}`}
                onClick={() => setSelectedDate(day.dateStr)}
                role="tab"
                aria-selected={day.dateStr === selectedDate}
              >
                <span className="cal-day-name">{day.dayName}</span>
                <span className="cal-day-num">{day.dayNum}</span>
                <span className={`cal-day-dot ${status}`}></span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Low Stock Alerts */}
      {lowStockMeds.map((m) => (
        <div key={m.id} className="low-stock-alert">
          <span style={{ fontSize: isSimple ? '1.2rem' : '0.8rem' }}>{isSimple ? '⚠️' : '!'}</span>
          <span className="low-stock-alert-text">
            <strong>{m.name}</strong> — {m.currentStock} {isSimple ? '💊 left' : 'remaining'}
          </span>
        </div>
      ))}

      {/* Medicine Timeline */}
      {meds.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">{isSimple ? '💊' : '—'}</div>
          <div className="empty-state-text">No medicines yet</div>
          <div className="empty-state-sub">Tap + to add your first medicine</div>
        </div>
      ) : (
        <>
          <div className="section-header">
            <div className="section-label">
              {isSimple ? '💊 Your medicines' : 'Your medicines'}
            </div>
            <div className="section-title">
              {takenDoses === totalDoses && totalDoses > 0
                ? (isSimple ? 'All done! ✅' : 'All taken.')
                : `${totalDoses - takenDoses} remaining.`
              }
            </div>
          </div>

          {MEAL_GROUPS.map((group) => {
            const MealIcon = MEAL_ICONS[group.meal];
            const slotsForMeal = SCHEDULE_SLOTS.filter((s) => s.meal === group.meal);
            const medsForMeal = slotsForMeal.flatMap((slot) =>
              meds.filter((m) => m.schedule.includes(slot.id)).map((m) => ({ ...m, slot }))
            );

            if (medsForMeal.length === 0) return null;

            return (
              <div key={group.meal} style={{ marginBottom: 24 }}>
                <div className="meal-label">
                  {isSimple ? `${SIMPLE_ICONS[group.icon]} ${group.label}` : group.label}
                  <span style={{ opacity: 0.5, marginLeft: 8 }}>{formatTime(mealTimes[group.meal])}</span>
                </div>

                {slotsForMeal.map((slot) => {
                  const slotMeds = meds.filter((m) => m.schedule.includes(slot.id));
                  if (slotMeds.length === 0) return null;

                  return (
                    <div key={slot.id}>
                      <div style={{ fontSize: isSimple ? '0.7rem' : '0.6rem', color: 'var(--text-muted)', padding: '6px 0 2px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        {slot.when === 'before' ? 'Before' : 'After'}
                      </div>
                      {slotMeds.map((med) => {
                        const taken = todayLogs[med.id] && todayLogs[med.id][slot.id];
                        return (
                          <div
                            key={`${med.id}-${slot.id}`}
                            className={`med-card ${taken ? 'taken' : ''}`}
                            onClick={() => handleToggleDose(med.id, slot.id)}
                            role="button"
                            tabIndex={0}
                            aria-label={`${med.name} ${med.dosage} — ${taken ? 'Taken' : 'Not taken'}`}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleToggleDose(med.id, slot.id); }}
                          >
                            <div className={`med-pill-icon shape-${med.shape}`} style={{ background: `linear-gradient(135deg, ${med.color}cc, ${med.color}88)` }}>
                              {isSimple ? '💊' : ''}
                            </div>
                            <div className="med-info">
                              <div className="med-name">{med.name}</div>
                              <div className="med-dosage">{med.dosage}</div>
                            </div>
                            <button
                              className={`med-take-btn ${taken ? 'taken' : ''}`}
                              onClick={(e) => { e.stopPropagation(); handleToggleDose(med.id, slot.id); }}
                            >
                              {taken
                                ? (isSimple ? '✅ Taken' : 'Taken')
                                : (isSimple ? 'Take Now' : 'Take')
                              }
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
