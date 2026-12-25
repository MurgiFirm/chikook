/**
 * Looping alarm using Web Audio API — no audio files required.
 * Plays a repeating beep pattern until stopAlarm() is called.
 */
import { useSettingsStore } from '../store/settingsStore';

let context: AudioContext | null = null;
let alarmIntervalId: ReturnType<typeof setInterval> | null = null;

/** One shared context. iPhones only let it make sound once a tap has started it. */
function audio(): AudioContext {
  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

/** Call once: the first tap or key press readies sound for alarms that start later. */
export function unlockAudioOnFirstTap() {
  const unlock = () => {
    try {
      audio();
    } catch {
      // No Web Audio on this device.
    }
  };
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });
}

/** Safari 16.4+: "playback" sounds even with the iPhone's ring switch on silent. */
function audioSession(type: 'playback' | 'auto') {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) session.type = type;
}

const tone = (type: OscillatorType, freq: number, start: number, duration: number, volume: number) => {
  const ctx = audio();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.start(start);
  osc.stop(start + duration);
};

/** One "ding-ding" burst, plus a buzz where the phone supports it. */
const burst = () => {
  if ('vibrate' in navigator) navigator.vibrate([400, 200, 400]);
  if (!useSettingsStore.getState().alarmSound) return;
  try {
    const t = audio().currentTime;
    tone('square', 880, t, 0.18, 0.25);
    tone('square', 880, t + 0.25, 0.18, 0.25);
  } catch (e) {
    console.warn('Web Audio alarm error:', e);
  }
};

export const startAlarm = () => {
  stopAlarm(); // clear any previous instance
  audioSession('playback');
  burst();
  alarmIntervalId = setInterval(burst, 1200);
};

export const stopAlarm = () => {
  if (alarmIntervalId !== null) {
    clearInterval(alarmIntervalId);
    alarmIntervalId = null;
  }
  audioSession('auto');
  if ('vibrate' in navigator) navigator.vibrate(0);
};

/** A soft rising chime and a light buzz when a step is ticked. */
export const playChime = () => {
  if (!useSettingsStore.getState().tapSound) return;
  if ('vibrate' in navigator) navigator.vibrate(12);
  try {
    const t = audio().currentTime;
    tone('sine', 523.25, t, 0.55, 0.28);
    tone('sine', 659.25, t + 0.12, 0.6, 0.22);
    tone('sine', 783.99, t + 0.24, 0.7, 0.16);
  } catch {
    // Web Audio not available, silently skip
  }
};
