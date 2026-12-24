import React from 'react';
import { motion } from 'framer-motion';
import { AlarmClock, Check, Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { useNow } from '../../hooks/useNow';
import { secondsLeft, useTimerStore, type Timer } from '../../store/timerStore';
import { formatClock } from '../../utils/time';

interface TimerDisplayProps {
  timer: Timer;
  /** Tick the step. Leave out when the step can't be ticked yet. */
  onDone?: () => void;
}

const TimerDisplay: React.FC<TimerDisplayProps> = ({ timer, onDone }) => {
  const { pause, resume, restart, addTime, remove } = useTimerStore();
  const now = useNow(timer.status === 'running');
  const left = secondsLeft(timer, now);
  const percentage = Math.min(100, (left / timer.duration) * 100);

  if (timer.status === 'ringing') {
    return (
      <div className="timer-display timer-alarm">
        <div className="alarm-body">
          <motion.div
            className="alarm-icon-wrapper"
            animate={{ rotate: [-14, 14, -10, 10, -6, 6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 1.2 }}
          >
            <AlarmClock className="alarm-icon" />
          </motion.div>
          <p className="alarm-title">Time's up!</p>
          <div className="timer-actions">
            {onDone && (
              <button type="button" className="timer-btn solid" onClick={onDone}>
                <Check /> Done
              </button>
            )}
            <button type="button" className="timer-btn" onClick={() => addTime(timer.id, 120)}>
              +2 min
            </button>
            <button type="button" className="timer-btn" onClick={() => remove(timer.id)}>
              Stop alarm
            </button>
          </div>
        </div>
      </div>
    );
  }

  const paused = timer.status === 'paused';
  return (
    <div className="timer-display">
      <div className="timer-header">
        <div className={`timer-label${paused ? '' : ' running'}`}>
          <Clock />
          <span>{paused ? 'Paused' : 'Running'}</span>
        </div>
      </div>
      <div className="timer-value" role="timer">{formatClock(left)}</div>
      <div className="timer-progress">
        <div className="timer-progress-bar" style={{ width: `${percentage}%` }} />
      </div>
      <div className="timer-actions">
        {paused ? (
          <button type="button" className="timer-btn solid" onClick={() => resume(timer.id)}>
            <Play /> Resume
          </button>
        ) : (
          <button type="button" className="timer-btn" onClick={() => pause(timer.id)}>
            <Pause /> Pause
          </button>
        )}
        <button type="button" className="timer-btn" onClick={() => restart(timer.id)}>
          <RotateCcw /> Restart
        </button>
        <button type="button" className="timer-btn" onClick={() => addTime(timer.id, 120)}>
          +2 min
        </button>
      </div>
    </div>
  );
};

export default TimerDisplay;
