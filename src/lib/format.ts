// Consistent EUR + time formatting. All money is rendered in the mono font by
// the caller (className="num").

export function eur(value: number): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}€${Math.abs(value).toFixed(2)}`;
}

export function eurSigned(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}€${Math.abs(value).toFixed(2)}`;
}

export function seconds(ms: number): string {
  return (ms / 1000).toFixed(3);
}

export function clockTime(epochMs: number): string {
  const d = new Date(epochMs);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  const mmm = String(d.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${mmm}`;
}

export function relativeTime(epochMs: number): string {
  const diff = Date.now() - epochMs;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
