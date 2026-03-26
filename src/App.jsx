import React, { useState, useEffect, useCallback } from 'react';
import './index.css';
import Dashboard from './pages/Dashboard';
import Cabinet from './pages/Cabinet';
import Settings from './pages/Settings';
import AddMedicineModal from './components/AddMedicineModal';
import { IconHome, IconCabinet, IconSettings, IconPlus, SIMPLE_ICONS } from './components/Icons';
import { getTheme, saveTheme, getMealTimes, getMedicines, getLogsForDate, getTodayStr } from './utils/storage';
import { startReminderEngine, stopReminderEngine, requestNotificationPermission } from './utils/notifications';

const PAGES = {
  dashboard: 'dashboard',
  cabinet: 'cabinet',
  settings: 'settings',
};

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Today', simpleLabel: '🏠 Today' },
  { id: 'cabinet', label: 'Cabinet', simpleLabel: '🗄️ Cabinet' },
  { id: 'settings', label: 'Settings', simpleLabel: '⚙️ Settings' },
];

export default function App() {
  const [page, setPage] = useState(PAGES.dashboard);
  const [isSimple, setIsSimple] = useState(() => getTheme() === 'simple');
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isSimple ? 'simple' : 'modern');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isSimple ? '#f0c040' : '#000000');
  }, [isSimple]);

  // Start reminder engine
  useEffect(() => {
    requestNotificationPermission();
    startReminderEngine(getMealTimes, getMedicines, getLogsForDate, getTodayStr, isSimple);
    return () => stopReminderEngine();
  }, [isSimple, refreshKey]);

  function toggleTheme() {
    const newSimple = !isSimple;
    setIsSimple(newSimple);
    saveTheme(newSimple ? 'simple' : 'modern');
  }

  const navIcons = {
    dashboard: isSimple ? null : <IconHome size={18} />,
    cabinet: isSimple ? null : <IconCabinet size={18} />,
    settings: isSimple ? null : <IconSettings size={18} />,
  };

  return (
    <>
      {/* Background layers — matching AddictionTracker */}
      <div className="vignette" />
      <div className="noise-overlay" />

      <div className="app-container">
        {/* Sticky Navbar */}
        <header className="app-header">
          <div className="app-header-inner">
            <div className="app-logo">
              {isSimple ? '💊 MedTracker' : 'MedTracker'}
            </div>
            <button className="mode-toggle" onClick={toggleTheme} aria-label="Toggle simple mode">
              <span>{isSimple ? '🌟 Simple' : 'Simple'}</span>
              <div className={`toggle-switch ${isSimple ? 'active' : ''}`} />
            </button>
          </div>
        </header>

        {/* Desktop Navigation Tabs */}
        <nav className="desktop-nav" role="navigation" aria-label="Main navigation (desktop)">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`desktop-nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              {isSimple ? item.simpleLabel : item.label}
            </button>
          ))}
        </nav>

        {/* Page Content */}
        {page === PAGES.dashboard && (
          <Dashboard isSimple={isSimple} refreshKey={refreshKey} />
        )}
        {page === PAGES.cabinet && (
          <Cabinet isSimple={isSimple} refreshKey={refreshKey} onRefresh={refresh} />
        )}
        {page === PAGES.settings && (
          <Settings isSimple={isSimple} onRefresh={refresh} />
        )}

        {/* FAB */}
        <button
          className="fab"
          onClick={() => setShowAddModal(true)}
          aria-label="Add new medicine"
        >
          {isSimple ? '➕' : <IconPlus size={22} />}
        </button>

        {/* Mobile Bottom Navigation */}
        <nav className="bottom-nav" role="navigation" aria-label="Main navigation (mobile)">
          <div className="bottom-nav-inner">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${page === item.id ? 'active' : ''}`}
                onClick={() => setPage(item.id)}
                aria-label={item.label}
              >
                <span className="nav-icon">
                  {isSimple
                    ? item.simpleLabel.split(' ')[0]
                    : navIcons[item.id]
                  }
                </span>
                <span className="nav-label">{item.label}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Add Medicine Modal */}
        {showAddModal && (
          <AddMedicineModal
            isSimple={isSimple}
            onClose={() => setShowAddModal(false)}
            onAdded={refresh}
          />
        )}
      </div>
    </>
  );
}
