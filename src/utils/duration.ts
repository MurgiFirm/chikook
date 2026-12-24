/** "30 s", "5 min", "1 h 30 min" */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${minutes / 60} h`;
}

/** A single time, or a range such as "12–15 min". */
export function formatRange(seconds: number, max?: number): string {
  if (!max) return formatDuration(seconds);
  const [from, to] = [formatDuration(seconds), formatDuration(max)];
  const unit = to.split(' ').pop()!;
  return from.endsWith(` ${unit}`) && from.split(' ').length === 2
    ? `${from.split(' ')[0]}–${to}`
    : `${from}–${to}`;
}
