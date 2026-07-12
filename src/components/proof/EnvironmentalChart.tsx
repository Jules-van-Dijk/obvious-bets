import type { OracleResult } from '../../types';

// Environmental telemetry: a metric drifting across the window with the opening
// reading as a dashed threshold and before/after values called out.
export function EnvironmentalChart({ oracle }: { oracle: OracleResult }) {
  const series = oracle.series ?? [];
  const threshold = oracle.threshold ?? series[0] ?? 0;
  const w = 340;
  const h = 150;
  const pad = 12;

  const min = Math.min(...series, threshold);
  const max = Math.max(...series, threshold);
  const span = max - min || 1;

  const x = (i: number) => pad + (i / (series.length - 1)) * (w - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / span) * (h - pad * 2);
  const path = series.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

  const up = oracle.outcome === 'YES';
  const color = up ? '#3DFFB0' : '#FF4D6D';
  const before = oracle.before ?? series[0] ?? 0;
  const after = oracle.after ?? series[series.length - 1] ?? 0;

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        <line x1={pad} y1={y(threshold)} x2={w - pad} y2={y(threshold)} stroke="#888E97" strokeWidth="1" strokeDasharray="4 4" />
        <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(series.length - 1)} cy={y(after)} r="5" fill={color} stroke="#0A0B0D" strokeWidth="2" />
      </svg>
      <div className="mt-2 flex justify-between text-xs">
        <span className="text-text-dim">
          Open <span className="num text-text">{before.toFixed(2)}</span>
        </span>
        <span className="text-text-dim">
          Close <span className="num font-semibold" style={{ color }}>{after.toFixed(2)}</span>
        </span>
      </div>
    </div>
  );
}
