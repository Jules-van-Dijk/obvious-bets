import type { OracleResult } from '../../types';

// Line chart of the 5-second price walk with the opening price as a dashed
// threshold and the final settling tick highlighted.
export function PriceChart({ oracle }: { oracle: OracleResult }) {
  const series = oracle.series ?? [];
  const threshold = oracle.threshold ?? series[0] ?? 0;
  const w = 340;
  const h = 160;
  const pad = 12;

  const min = Math.min(...series, threshold);
  const max = Math.max(...series, threshold);
  const span = max - min || 1;

  const x = (i: number) => pad + (i / (series.length - 1)) * (w - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / span) * (h - pad * 2);

  const path = series.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const up = oracle.outcome === 'YES';
  const color = up ? '#3DFFB0' : '#FF4D6D';
  const lastX = x(series.length - 1);
  const lastY = y(series[series.length - 1]);
  const thY = y(threshold);

  const area = `${path} L${lastX.toFixed(1)},${h - pad} L${pad},${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
      <defs>
        <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#priceFill)" />
      {/* opening-price threshold */}
      <line x1={pad} y1={thY} x2={w - pad} y2={thY} stroke="#888E97" strokeWidth="1" strokeDasharray="4 4" />
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {/* highlighted final tick */}
      <circle cx={lastX} cy={lastY} r="5" fill={color} stroke="#0A0B0D" strokeWidth="2" />
    </svg>
  );
}
