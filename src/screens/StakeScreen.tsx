import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { StakeSelector } from '../components/StakeSelector';
import { eur } from '../lib/format';

const CATEGORY_COLOR: Record<string, string> = {
  Crypto: '#FFC857',
  Sports: '#6EA8FF',
  Weather: '#5EEAD4',
  Esports: '#C77DFF',
  Markets: '#3DFFB0',
};

export function StakeScreen() {
  const question = useGameStore((s) => s.question);
  const stake = useGameStore((s) => s.currentStake);
  const balance = useGameStore((s) => s.balance);
  const setStake = useGameStore((s) => s.setStake);
  const openBets = useGameStore((s) => s.openBets);

  const canPlay = balance >= 1;
  const color = question ? CATEGORY_COLOR[question.category] ?? '#EDEEF0' : '#EDEEF0';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 flex flex-col px-6 pb-6"
    >
      <div className="flex-1 flex flex-col justify-center">
        <div className="text-[11px] uppercase tracking-[0.25em] text-text-faint mb-3">Round loading</div>

        {question && (
          <div className="rounded-2xl border border-border bg-surface p-4 mb-6">
            <span
              className="inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider mb-3"
              style={{ background: `${color}1f`, color }}
            >
              {question.category}
            </span>
            <p className="font-display text-lg font-semibold leading-snug text-text">{question.text}</p>
            <p className="mt-2 text-[11px] text-text-faint">Resolves via {question.sourceLabel}</p>
          </div>
        )}

        <div className="text-[11px] uppercase tracking-[0.2em] text-text-faint mb-3">Pick your stake</div>
        <StakeSelector value={stake} balance={balance} onChange={setStake} />
      </div>

      <button
        disabled={!canPlay}
        onClick={openBets}
        className="mt-4 w-full rounded-2xl bg-yes py-4 font-display text-base font-bold text-bg disabled:opacity-40 active:scale-[0.98] transition-transform"
      >
        {canPlay ? (
          <>
            I'm in — <span className="num">{eur(stake)}</span>
          </>
        ) : (
          'Out of balance'
        )}
      </button>
      <p className="mt-2 text-center text-[11px] text-text-faint">The 5-second window opens the moment you tap.</p>
    </motion.div>
  );
}
