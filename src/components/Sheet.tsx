import React, { useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useT } from '../i18n';
import { closePanel } from '../router';
import { useTimerStore } from '../store/timerStore';
import TimerRows from './Timer/TimerRows';

/**
 * A panel that slides up over the page. The browser's own dialog keeps focus inside,
 * closes on Escape and hands focus back.
 */
const Sheet: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const { t } = useT();
  const box = useRef<HTMLDialogElement>(null);
  const ringing = useTimerStore((s) => s.timers.some((timer) => timer.status === 'ringing'));

  useLayoutEffect(() => {
    const dialog = box.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={box}
      className="sheet"
      aria-labelledby="sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        closePanel();
      }}
      // Chrome may close it without asking, e.g. on a second Back.
      onClose={() => box.current && !box.current.open && closePanel()}
      onClick={(e) => e.target === box.current && closePanel()}
    >
      <div className="sheet-inside">
        <header className="sheet-head">
          <h2 id="sheet-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={closePanel} aria-label={t('close')}>
            <X />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
        {/* The page below can't be touched, so an alarm is answered here. */}
        {ringing && (
          <div className="sheet-alarm">
            <TimerRows only="ringing" />
          </div>
        )}
      </div>
    </dialog>
  );
};

export default Sheet;
