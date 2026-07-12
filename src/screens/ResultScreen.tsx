import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { eur, eurSigned } from '../lib/format';

export function ResultScreen() {
  const phase = useGameStore((s) => s.phase);
  const question = useGameStore((s) => s.question);
  const oracle = useGameStore((s) => s.oracle);
  const payout = useGameStore((s) => s.payout);
  const decision = useGameStore((s) => s.userDecision);
  const openProof = useGameStore((s) => s.openProof);
  const toQueue = useGameStore((s) => s.toQueue);

  // RESOLVING: the oracle is confirming the outcome against its source.
  if (phase === 'RESOLVING') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <motion.div
          className="h-14 w-14 rounded-full border-2 border-border border-t-yes"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
        />
        <p className="mt-6 num text-sm text-text-dim">Confirming via</p>
        <p className="mt-1 font-display text-base font-semibold text-text">{question?.sourceLabel}</p>
        <p className="mt-4 text-[11px] text-text-faint">Reading the live feed at window close…</p>
      </div>
    );
  }

  if (!payout || !oracle) return null;

  const cancelled = payout.cancelled;
  const skipped = decision === 'SKIP';
  const won = payout.won;

  const headline = cancelled
    ? 'Round cancelled'
    : skipped
      ? 'You skipped'
      : won
        ? 'You won'
        : 'You lost';

  const accent = cancelled ? '#FFC857' : skipped ? '#888E97' : won ? '#3DFFB0' : '#FF4D6D';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 flex flex-col px-6 pb-6 overflow-y-auto no-scrollbar"
    >
      <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
        <div className="text-[11px] uppercase tracking-[0.25em] text-text-faint mb-2">
          Outcome · {oracle.outcome}
        </div>
        <motion.h1
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="font-display text-4xl font-bold"
          style={{ color: accent }}
        >
          {headline}
        </motion.h1>

        {!cancelled && !skipped && (
          <div className="num mt-2 text-2xl font-bold" style={{ color: accent }}>
            {eurSigned(payout.net)}
          </div>
        )}

        <p className="mt-4 text-sm text-text-dim max-w-[18rem]">{question?.text}</p>
      </div>

      {/* Payout breakdown */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-2.5 text-sm">
        {cancelled ? (
          <>
            <p className="text-text-dim">No one took the other side, so the pot was voided.</p>
            <Row label="Stake refunded" value={eur(payout.totalPaid)} valueClass="text-amber" />
          </>
        ) : skipped ? (
          <>
            <p className="text-text-dim">You sat this one out — no stake, no payout.</p>
            <Row label="Result would have been" value={oracle.outcome} />
          </>
        ) : (
          <>
            <Row label="Your stake" value={eur(payout.stake)} />
            <Row label={won ? 'Your winning pool' : 'Winning pool'} value={eur(payout.winningPool)} />
            <Row label="Losing pool" value={eur(payout.losingPool)} />
            <Row label="House fee (1%)" value={`- ${eur(payout.fee)}`} valueClass="text-text-dim" />
            {won && <Row label="Share of losing pool" value={`+ ${eur(payout.shareOfLosing)}`} valueClass="text-yes" />}
            <div className="border-t border-border my-1" />
            <Row
              label="Total paid out"
              value={eur(payout.totalPaid)}
              bold
              valueClass={won ? 'text-yes' : 'text-no'}
            />
          </>
        )}
      </div>

      <div className="mt-4 space-y-2">
        <button
          onClick={openProof}
          className="w-full rounded-2xl border border-border bg-surface-2 py-3.5 font-display text-sm font-semibold text-text active:scale-[0.98] transition-transform"
        >
          Show proof of outcome →
        </button>
        <button
          onClick={toQueue}
          className="w-full rounded-2xl bg-yes py-3.5 font-display text-sm font-bold text-bg active:scale-[0.98] transition-transform"
        >
          Next round
        </button>
      </div>
    </motion.div>
  );
}

function Row({
  label,
  value,
  valueClass,
  bold,
}: {
  label: string;
  value: string;
  valueClass?: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={`text-text-dim ${bold ? 'font-semibold text-text' : ''}`}>{label}</span>
      <span className={`num ${bold ? 'font-bold' : ''} ${valueClass ?? 'text-text'}`}>{value}</span>
    </div>
  );
}
