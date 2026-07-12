import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { PriceChart } from '../components/proof/PriceChart';
import { SportsChart } from '../components/proof/SportsChart';
import { EnvironmentalChart } from '../components/proof/EnvironmentalChart';
import { clockTime } from '../lib/format';

export function ProofScreen() {
  const oracle = useGameStore((s) => s.oracle);
  const question = useGameStore((s) => s.question);
  const closeProof = useGameStore((s) => s.closeProof);

  if (!oracle || !question) return null;

  const accent = oracle.outcome === 'YES' ? '#3DFFB0' : '#FF4D6D';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 flex flex-col px-6 pt-5 pb-6 overflow-y-auto no-scrollbar"
    >
      <div className="flex items-center justify-between mb-5">
        <button onClick={closeProof} className="text-sm text-text-dim flex items-center gap-1">
          ← Back
        </button>
        <div className="flex items-center gap-1.5 rounded-full border px-2.5 py-1" style={{ borderColor: `${accent}55` }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="3">
            <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
            Verified
          </span>
        </div>
      </div>

      <h2 className="font-display text-lg font-bold leading-snug text-text mb-1">Proof of outcome</h2>
      <p className="text-sm text-text-dim mb-5">{question.text}</p>

      <div className="rounded-2xl border border-border bg-surface p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] uppercase tracking-wider text-text-faint">{oracle.sourceLabel}</span>
          <span className="num text-sm font-bold" style={{ color: accent }}>
            {oracle.outcome}
          </span>
        </div>

        {oracle.sourceType === 'price' && <PriceChart oracle={oracle} />}
        {oracle.sourceType === 'sports' && <SportsChart oracle={oracle} />}
        {oracle.sourceType === 'environmental' && <EnvironmentalChart oracle={oracle} />}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 space-y-2.5 text-sm">
        <Meta label="Data source" value={oracle.sourceLabel} />
        <Meta label="Source type" value={oracle.sourceType} mono />
        <Meta label="Window closed" value={clockTime(oracle.windowClose)} mono />
        <Meta label="Confirmed at" value={clockTime(oracle.confirmedAt)} mono />
        <div className="border-t border-border my-1" />
        <Meta label="Verification ref" value={oracle.refHash} mono truncate />
      </div>

      <p className="mt-4 text-center text-[10px] text-text-faint">
        Simulated feed for demo purposes · no real market data
      </p>
    </motion.div>
  );
}

function Meta({
  label,
  value,
  mono,
  truncate,
}: {
  label: string;
  value: string;
  mono?: boolean;
  truncate?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-text-dim shrink-0">{label}</span>
      <span className={`${mono ? 'num' : ''} text-text ${truncate ? 'truncate' : ''}`}>{value}</span>
    </div>
  );
}
