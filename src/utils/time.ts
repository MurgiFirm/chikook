const pad = (n: number) => n.toString().padStart(2, '0');

/** Countdown display: 05:00, or 1:05:00 from an hour up. */
export function formatClock(seconds: number): string {
  const total = Math.ceil(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
