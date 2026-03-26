import React, { useState, useEffect } from 'react';
import { getMedicines, updateMedicine, deleteMedicine } from '../utils/storage';
import { IconTrash, SIMPLE_ICONS } from '../components/Icons';

export default function Cabinet({ isSimple, refreshKey, onRefresh }) {
  const [meds, setMeds] = useState([]);
  const [restockId, setRestockId] = useState(null);
  const [restockAmount, setRestockAmount] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    setMeds(getMedicines());
  }, [refreshKey]);

  function getStockLevel(med) {
    if (med.totalStock === 0) return 'none';
    const pct = (med.currentStock / med.totalStock) * 100;
    if (pct <= 20) return 'low';
    if (pct <= 50) return 'medium';
    return 'high';
  }

  function getDaysLeft(med) {
    if (med.totalStock === 0 || med.schedule.length === 0) return null;
    return Math.floor(med.currentStock / med.schedule.length);
  }

  function handleRestock(medId) {
    const amount = parseInt(restockAmount, 10);
    if (!amount || amount <= 0) return;
    const med = meds.find((m) => m.id === medId);
    if (med) {
      updateMedicine(medId, {
        currentStock: med.currentStock + amount,
        totalStock: med.currentStock + amount,
      });
      setMeds(getMedicines());
      setRestockId(null);
      setRestockAmount('');
      onRefresh();
    }
  }

  function handleDelete(medId) {
    deleteMedicine(medId);
    setMeds(getMedicines());
    setDeleteConfirm(null);
    onRefresh();
  }

  return (
    <div className="page-content">
      <div className="section-title" style={{ marginTop: 0 }}>
        <span className="section-icon">{isSimple ? '🗄️' : '◈'}</span>
        Medicine Cabinet
      </div>

      {meds.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">{isSimple ? '🗄️' : '◇'}</div>
          <div className="empty-state-text">Your cabinet is empty</div>
          <div className="empty-state-sub">Add medicines from the + button to track your inventory</div>
        </div>
      ) : (
        meds.map((med) => {
          const level = getStockLevel(med);
          const daysLeft = getDaysLeft(med);
          const pct = med.totalStock > 0 ? (med.currentStock / med.totalStock) * 100 : 0;

          return (
            <div key={med.id} className="stock-card">
              <div className="stock-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    className={`med-pill-icon shape-${med.shape}`}
                    style={{
                      background: `linear-gradient(135deg, ${med.color}, ${med.color}dd)`,
                      width: isSimple ? 44 : 36,
                      height: isSimple ? 44 : 36,
                      borderRadius: med.shape === 'round' ? '50%' : med.shape === 'oval' ? '50% / 40%' : med.shape === 'capsule' ? '20px' : '8px',
                      fontSize: isSimple ? '1.4rem' : '0.9rem',
                    }}
                  >
                    {isSimple ? '💊' : ''}
                  </div>
                  <div>
                    <div className="stock-med-name">{med.name}</div>
                    <div style={{ fontSize: isSimple ? '0.9rem' : '0.75rem', color: 'var(--text-muted)' }}>{med.dosage}</div>
                  </div>
                </div>
                <button
                  onClick={() => setDeleteConfirm(med.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: 6,
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => (e.target.style.color = 'var(--accent-danger)')}
                  onMouseLeave={(e) => (e.target.style.color = 'var(--text-muted)')}
                  aria-label={`Delete ${med.name}`}
                >
                  <IconTrash size={isSimple ? 24 : 18} />
                </button>
              </div>

              {med.totalStock > 0 && (
                <>
                  <div className="stock-bar">
                    <div
                      className={`stock-bar-fill ${level}`}
                      style={{ width: `${Math.max(pct, 2)}%` }}
                    />
                  </div>
                  <div className="stock-count">
                    <span className="stock-pills-left">
                      {isSimple ? `💊 ${med.currentStock} pills left` : `${med.currentStock} of ${med.totalStock} remaining`}
                      {daysLeft !== null && (
                        <span style={{ color: 'var(--text-muted)', marginLeft: 6 }}>
                          ({daysLeft} days)
                        </span>
                      )}
                    </span>
                  </div>
                </>
              )}

              {med.totalStock === 0 && (
                <div style={{ fontSize: isSimple ? '0.95rem' : '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {isSimple ? '📦 No stock tracking set up' : 'Stock tracking not set up'}
                </div>
              )}

              {/* Restock */}
              {restockId === med.id ? (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <input
                    type="number"
                    className="form-input"
                    placeholder={isSimple ? 'How many pills?' : 'Amount'}
                    value={restockAmount}
                    onChange={(e) => setRestockAmount(e.target.value)}
                    style={{ flex: 1 }}
                    autoFocus
                    min="1"
                  />
                  <button className="btn-primary" style={{ width: 'auto', padding: '8px 20px' }} onClick={() => handleRestock(med.id)}>
                    {isSimple ? '✅ Add' : 'Add'}
                  </button>
                  <button className="btn-secondary" style={{ width: 'auto', padding: '8px 14px' }} onClick={() => { setRestockId(null); setRestockAmount(''); }}>
                    ✕
                  </button>
                </div>
              ) : (
                <button
                  className="stock-restock-btn"
                  style={{ marginTop: 12 }}
                  onClick={() => { setRestockId(med.id); setRestockAmount(''); }}
                >
                  {isSimple ? '📦 I bought a new pack!' : '+ Restock'}
                </button>
              )}

              {/* Delete Confirmation */}
              {deleteConfirm === med.id && (
                <div style={{ marginTop: 12, padding: 12, background: 'rgba(196,92,92,0.1)', borderRadius: 8 }}>
                  <div style={{ fontSize: isSimple ? '1rem' : '0.85rem', color: 'var(--accent-danger)', marginBottom: 8 }}>
                    {isSimple ? '⚠️ Delete this medicine?' : 'Delete this medicine? This cannot be undone.'}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-primary btn-danger" style={{ fontSize: isSimple ? '1rem' : '0.85rem', padding: isSimple ? '14px' : '8px' }} onClick={() => handleDelete(med.id)}>
                      {isSimple ? '🗑️ Yes, Delete' : 'Delete'}
                    </button>
                    <button className="btn-secondary" style={{ fontSize: isSimple ? '1rem' : '0.85rem', padding: isSimple ? '14px' : '8px' }} onClick={() => setDeleteConfirm(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
