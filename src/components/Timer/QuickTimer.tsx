import React, { useState } from 'react';
import { useT } from '../../i18n';
import { closePanel } from '../../router';
import { useTimerStore } from '../../store/timerStore';
import Sheet from '../Sheet';

const PRESETS = [1, 3, 5, 10, 15, 20, 30, 45];

/** Each quick timer is its own: the clock gives it an id. */
const newId = () => Date.now();

/** A timer that doesn't belong to any recipe, e.g. for the rice. */
const QuickTimer: React.FC = () => {
  const { t, digits, duration } = useT();
  const start = useTimerStore((s) => s.start);
  const [name, setName] = useState('');
  const [minutes, setMinutes] = useState('');

  const begin = (mins: number) => {
    if (!(mins > 0)) return;
    start({ recipeId: 'quick', stepId: newId(), dish: name.trim(), label: '', duration: Math.round(mins * 60) });
    closePanel();
  };
  // A Bangla keyboard types Bangla digits.
  const typed = Number(minutes.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))));

  return (
    <Sheet title={t('quickTimer')}>
      <label className="field">
        {t('timerName')}
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('timerExample')} maxLength={40} />
      </label>
      <div className="presets" role="group" aria-labelledby="minutes">
        <h3 id="minutes">{t('minutes')}</h3>
        {PRESETS.map((m) => (
          <button key={m} type="button" className="btn" onClick={() => begin(m)} aria-label={duration(m * 60)}>
            {digits(m)}
          </button>
        ))}
      </div>
      <form
        className="custom-time"
        onSubmit={(e) => {
          e.preventDefault();
          begin(typed);
        }}
      >
        <label className="field">
          {t('otherMinutes')}
          <input inputMode="decimal" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
        </label>
        <button type="submit" className="btn main" disabled={!(typed > 0)}>
          {t('start')}
        </button>
      </form>
    </Sheet>
  );
};

export default QuickTimer;
