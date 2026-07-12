import { motion } from 'framer-motion';
import type { OracleResult } from '../../types';

// Before/after telemetry readout: a stat that ticks up when the tracked event
// fires within the window.
export function SportsChart({ oracle }: { oracle: OracleResult }) {
  const before = oracle.before ?? 0;
  const after = oracle.after ?? 0;
  const changed = after !== before;
  const color = oracle.outcome === 'YES' ? '#3DFFB0' : '#FF4D6D';

  const bar = (label: string, value: number, active: boolean) => {
    const max = Math.max(before, after, 1);
    return (
      <div className="flex items-center gap-3">
        <span className="w-14 text-xs text-text-dim">{label}</span>
        <div className="flex-1 h-8 rounded-lg bg-surface-2 overflow-hidden">
          <motion.div
            className="h-full rounded-lg"
            style={{ background: active ? color : '#3A3F47' }}
            initial={{ width: 0 }}
            animate={{ width: `${(value / max) * 100}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
        <span className="num w-10 text-right text-sm font-semibold" style={{ color: active ? color : '#EDEEF0' }}>
          {value}
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {bar('Window open', before, false)}
      {bar('Window close', after, true)}
      <div className="flex items-center gap-2 pt-1">
        <span className="inline-block w-2 h-2 rounded-full" style={{ background: color }} />
        <span className="text-xs text-text-dim">
          {oracle.eventLabel} · {changed ? `+${after - before} logged` : 'no change'}
        </span>
      </div>
    </div>
  );
}
