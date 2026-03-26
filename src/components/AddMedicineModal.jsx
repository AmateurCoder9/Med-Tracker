import React, { useState } from 'react';
import { addMedicine, SCHEDULE_SLOTS, PILL_SHAPES, PILL_COLORS } from '../utils/storage';
import { SIMPLE_ICONS } from '../components/Icons';

const SLOT_EMOJIS = {
  'before-breakfast': '☕ Before Breakfast',
  'after-breakfast': '☕ After Breakfast',
  'before-lunch': '🍽️ Before Lunch',
  'after-lunch': '🍽️ After Lunch',
  'before-dinner': '🌙 Before Dinner',
  'after-dinner': '🌙 After Dinner',
};

export default function AddMedicineModal({ isSimple, onClose, onAdded }) {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('1 tablet');
  const [shape, setShape] = useState('round');
  const [color, setColor] = useState('#c4956a');
  const [schedule, setSchedule] = useState([]);
  const [totalStock, setTotalStock] = useState('');
  const [lowThreshold, setLowThreshold] = useState('5');
  const [error, setError] = useState('');

  function toggleSlot(slotId) {
    setSchedule((prev) =>
      prev.includes(slotId) ? prev.filter((s) => s !== slotId) : [...prev, slotId]
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError(isSimple ? '⚠️ Please enter the medicine name' : 'Medicine name is required');
      return;
    }
    if (schedule.length === 0) {
      setError(isSimple ? '⚠️ Please select when to take it' : 'Select at least one schedule slot');
      return;
    }

    addMedicine({
      name: name.trim(),
      dosage: dosage.trim() || '1 tablet',
      shape,
      color,
      schedule,
      totalStock: parseInt(totalStock, 10) || 0,
      lowStockThreshold: parseInt(lowThreshold, 10) || 5,
    });

    onAdded();
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">
          {isSimple ? '💊 Add New Medicine' : 'New Medicine'}
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{
              padding: 10,
              background: 'rgba(196,92,92,0.15)',
              borderRadius: 8,
              color: 'var(--accent-danger)',
              fontSize: isSimple ? '1rem' : '0.85rem',
              marginBottom: 16,
            }}>
              {error}
            </div>
          )}

          {/* Name */}
          <div className="form-group">
            <label className="form-label">
              {isSimple ? '💊 Medicine Name' : 'Name'}
            </label>
            <input
              className="form-input"
              type="text"
              placeholder={isSimple ? 'e.g. Aspirin, Vitamin D...' : 'Medicine name'}
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              autoFocus
            />
          </div>

          {/* Dosage */}
          <div className="form-group">
            <label className="form-label">
              {isSimple ? '📋 How much to take?' : 'Dosage'}
            </label>
            <input
              className="form-input"
              type="text"
              placeholder={isSimple ? 'e.g. 1 tablet, 2 capsules...' : '1 tablet'}
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
            />
          </div>

          {/* Pill Appearance */}
          <div className="form-group">
            <label className="form-label">
              {isSimple ? '🔵 What does it look like?' : 'Shape'}
            </label>
            <div className="shape-selector">
              {PILL_SHAPES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`shape-option ${s} ${shape === s ? 'selected' : ''}`}
                  onClick={() => setShape(s)}
                  aria-label={`${s} shape`}
                  style={{ background: shape === s ? `${color}33` : undefined }}
                >
                  <span style={{ fontSize: isSimple ? '0.9rem' : '0.7rem', textTransform: 'capitalize' }}>{s}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              {isSimple ? '🎨 Color' : 'Color'}
            </label>
            <div className="color-selector">
              {PILL_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`color-option ${color === c ? 'selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setColor(c)}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div className="form-group">
            <label className="form-label">
              {isSimple ? '🕐 When do you take it?' : 'Schedule'}
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {SCHEDULE_SLOTS.map((slot) => {
                const isSelected = schedule.includes(slot.id);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => toggleSlot(slot.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: isSimple ? '14px 16px' : '10px 14px',
                      background: isSelected ? 'rgba(196, 149, 106, 0.15)' : 'var(--bg-card)',
                      border: `${isSelected ? '2px' : '1px'} solid ${isSelected ? 'var(--accent-terracotta)' : 'var(--glass-border)'}`,
                      borderRadius: isSimple ? 14 : 10,
                      color: isSelected ? 'var(--accent-terracotta)' : 'var(--text-secondary)',
                      fontFamily: 'var(--font-body)',
                      fontSize: isSimple ? '1.05rem' : '0.9rem',
                      fontWeight: isSelected ? 600 : 400,
                      cursor: 'pointer',
                      transition: 'var(--transition)',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{
                      width: isSimple ? 24 : 18,
                      height: isSimple ? 24 : 18,
                      borderRadius: 4,
                      border: `2px solid ${isSelected ? 'var(--accent-terracotta)' : 'var(--text-muted)'}`,
                      background: isSelected ? 'var(--accent-terracotta)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      color: 'white',
                      flexShrink: 0,
                    }}>
                      {isSelected ? '✓' : ''}
                    </span>
                    {isSimple ? SLOT_EMOJIS[slot.id] : slot.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock (Optional) */}
          <div className="form-group">
            <label className="form-label">
              {isSimple ? '📦 How many pills do you have? (optional)' : 'Total Stock (optional)'}
            </label>
            <input
              className="form-input"
              type="number"
              placeholder={isSimple ? 'e.g. 30' : 'Number of pills'}
              value={totalStock}
              onChange={(e) => setTotalStock(e.target.value)}
              min="0"
            />
          </div>

          {totalStock && parseInt(totalStock) > 0 && (
            <div className="form-group">
              <label className="form-label">
                {isSimple ? '⚠️ Alert me when I have this many left:' : 'Low Stock Alert Threshold'}
              </label>
              <input
                className="form-input"
                type="number"
                value={lowThreshold}
                onChange={(e) => setLowThreshold(e.target.value)}
                min="1"
              />
            </div>
          )}

          {/* Submit */}
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button type="submit" className="btn-primary">
              {isSimple ? '✅ Add Medicine' : 'Add Medicine'}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ width: 'auto', padding: '14px 24px' }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
