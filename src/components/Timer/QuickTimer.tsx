import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useTimerStore } from '../../store/timerStore';
import { useDialog } from '../../hooks/useDialog';
import { formatDuration } from '../../utils/duration';

const PRESETS = [1, 3, 5, 10, 15, 20, 30, 45];

/** Each quick timer is its own: the clock gives it an id. */
const newId = () => Date.now();

/** A timer that doesn't belong to any recipe, e.g. for the rice. */
const QuickTimer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const start = useTimerStore((s) => s.start);
  const [name, setName] = useState('');
  const [minutes, setMinutes] = useState('');

  const dialog = useDialog<HTMLDivElement>(onClose);

  const begin = (mins: number) => {
    if (!(mins > 0)) return;
    const duration = Math.round(mins * 60);
    start({
      recipeId: 'quick',
      stepId: newId(),
      dish: name.trim() || 'Quick timer',
      label: formatDuration(duration),
      duration,
    });
    onClose();
  };

  return (
    <div className="quick-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} tabIndex={-1} className="quick-dialog" role="dialog" aria-modal="true" aria-labelledby="quick-title">
        <div className="quick-head">
          <h2 id="quick-title">Quick timer</h2>
          <button type="button" className="cook-icon-btn" onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
        <label>
          Name (optional)
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Rice" maxLength={40} />
        </label>
        <div className="quick-presets">
          {PRESETS.map((m) => (
            <button key={m} type="button" className="timer-btn" onClick={() => begin(m)}>
              {m} min
            </button>
          ))}
        </div>
        <form
          className="quick-custom"
          onSubmit={(e) => {
            e.preventDefault();
            begin(Number(minutes));
          }}
        >
          <label>
            Other (minutes)
            <input inputMode="decimal" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          </label>
          <button type="submit" className="timer-btn solid" disabled={!(Number(minutes) > 0)}>
            Start
          </button>
        </form>
      </div>
    </div>
  );
};

export default QuickTimer;
