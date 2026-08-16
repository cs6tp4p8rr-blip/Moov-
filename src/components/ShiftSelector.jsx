import { SHIFT_PRESETS, shiftDurationHours } from '../utils/time'

export default function ShiftSelector({ shiftKey, shift, onSelectPreset, onCustomChange }) {
  return (
    <div className="shift-selector">
      <div className="shift-buttons">
        {Object.entries(SHIFT_PRESETS).map(([key, preset]) => (
          <button
            key={key}
            type="button"
            className={`shift-btn ${shiftKey === key ? 'active' : ''}`}
            onClick={() => onSelectPreset(key)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {shiftKey === 'personnalise' && (
        <div className="shift-custom">
          <label>
            Début
            <input
              type="time"
              value={shift.start}
              onChange={(e) => onCustomChange({ ...shift, start: e.target.value })}
            />
          </label>
          <label>
            Fin
            <input
              type="time"
              value={shift.end}
              onChange={(e) => onCustomChange({ ...shift, end: e.target.value })}
            />
          </label>
        </div>
      )}

      <p className="shift-duration">
        Quart actuel : <strong>{shift.start}</strong> → <strong>{shift.end}</strong> (
        {shiftDurationHours(shift.start, shift.end)} h)
      </p>
    </div>
  )
}
