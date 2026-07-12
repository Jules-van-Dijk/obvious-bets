import { useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { CountdownRing } from '../components/CountdownRing';
import { PoolBar } from '../components/PoolBar';
import { logNormalStake, rand } from '../lib/random';
import { eur } from '../lib/format';
import type { Side } from '../types';

const SWIPE_THRESHOLD = 90;

export function BetScreen() {
  const phase = useGameStore((s) => s.phase);
  const question = useGameStore((s) => s.question);
  const roundLean = useGameStore((s) => s.roundLean);
  const yesPool = useGameStore((s) => s.yesPool);
  const noPool = useGameStore((s) => s.noPool);
  const yesCount = useGameStore((s) => s.yesCount);
  const noCount = useGameStore((s) => s.noCount);
  const decision = useGameStore((s) => s.userDecision);
  const stake = useGameStore((s) => s.currentStake);
  const addPoolEntry = useGameStore((s) => s.addPoolEntry);
  const decide = useGameStore((s) => s.decide);

  const open = phase === 'BET_OPEN';

  // --- Simulated-player spawner -------------------------------------------
  // While the window is open, fake players join at randomized intervals
  // (100–400ms). Each pick: a side weighted by the round's hidden "lean", and a
  // stake drawn from a log-normal distribution so the pot grows organically
  // (lots of small bets, the occasional whale) rather than in uniform steps.
  useEffect(() => {
    if (!open) return;
    let timer: number;

    // Seed a small opening burst so the pot isn't empty when the window opens.
    for (let i = 0; i < 4; i++) {
      const side: Side = Math.random() < roundLean ? 'YES' : 'NO';
      addPoolEntry(side, logNormalStake());
    }

    const spawn = () => {
      const side: Side = Math.random() < roundLean ? 'YES' : 'NO';
      addPoolEntry(side, logNormalStake());
      timer = window.setTimeout(spawn, rand(100, 400));
    };
    timer = window.setTimeout(spawn, rand(100, 400));
    return () => clearTimeout(timer);
  }, [open, roundLean, addPoolEntry]);

  // --- Swipe-to-decide -----------------------------------------------------
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const yesHint = useTransform(x, [20, 140], [0, 1]);
  const noHint = useTransform(x, [-140, -20], [1, 0]);

  const commit = (d: 'YES' | 'NO' | 'SKIP') => {
    if (decision || phase !== 'BET_OPEN') return;
    decide(d);
    animate(x, 0, { type: 'spring', stiffness: 300, damping: 30 });
  };

  const onDragEnd = (_: unknown, info: { offset: { x: number } }) => {
    if (info.offset.x > SWIPE_THRESHOLD) commit('YES');
    else if (info.offset.x < -SWIPE_THRESHOLD) commit('NO');
    else animate(x, 0, { type: 'spring', stiffness: 300, damping: 30 });
  };

  const locked = phase === 'LOCKED';

  return (
    <div className="flex-1 flex flex-col px-5 pb-5">
      {/* Ring */}
      <div className="flex justify-center pt-2 pb-4">
        <CountdownRing seconds={5} active={open} size={168} />
      </div>

      {/* Question card (draggable) */}
      <div className="relative flex-1 flex items-center">
        {/* swipe hints */}
        <motion.div
          style={{ opacity: noHint }}
          className="absolute left-2 top-1/2 -translate-y-1/2 num text-2xl font-bold text-no rotate-[-12deg] pointer-events-none"
        >
          NO
        </motion.div>
        <motion.div
          style={{ opacity: yesHint }}
          className="absolute right-2 top-1/2 -translate-y-1/2 num text-2xl font-bold text-yes rotate-[12deg] pointer-events-none"
        >
          YES
        </motion.div>

        <motion.div
          drag={open && !decision ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.7}
          style={{ x, rotate }}
          onDragEnd={onDragEnd}
          whileTap={{ cursor: 'grabbing' }}
          className="w-full rounded-3xl border border-border bg-surface p-6 select-none"
        >
          <div className="text-[11px] uppercase tracking-[0.2em] text-text-faint mb-2">
            {question?.category} · binary
          </div>
          <p className="font-display text-2xl font-bold leading-tight text-text min-h-[5rem]">
            {question?.text}
          </p>

          <div className="mt-5">
            <PoolBar yesPool={yesPool} noPool={noPool} yesCount={yesCount} noCount={noCount} />
          </div>

          {decision && (
            <div className="mt-4 text-center text-xs">
              {decision === 'SKIP' ? (
                <span className="text-text-dim">You skipped — riding the sidelines</span>
              ) : (
                <span className="num" style={{ color: decision === 'YES' ? '#3DFFB0' : '#FF4D6D' }}>
                  You're in · {decision} · {eur(stake)}
                </span>
              )}
            </div>
          )}
        </motion.div>

        {locked && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-bg/70 backdrop-blur-sm rounded-3xl"
          >
            <span className="num text-lg font-bold text-amber tracking-wide">Locking…</span>
          </motion.div>
        )}
      </div>

      {/* Decision buttons */}
      <div className="flex items-center justify-center gap-6 pt-5">
        <ActionButton
          kind="no"
          disabled={!open || !!decision}
          onClick={() => commit('NO')}
        />
        <button
          disabled={!open || !!decision}
          onClick={() => commit('SKIP')}
          className="num h-12 w-12 rounded-full border border-border bg-surface-2 text-xs font-semibold text-text-dim disabled:opacity-30 active:scale-95 transition-transform"
        >
          SKIP
        </button>
        <ActionButton
          kind="yes"
          disabled={!open || !!decision}
          onClick={() => commit('YES')}
        />
      </div>
      <p className="mt-3 text-center text-[11px] text-text-faint">
        Swipe the card · left = No · right = Yes
      </p>
    </div>
  );
}

function ActionButton({
  kind,
  disabled,
  onClick,
}: {
  kind: 'yes' | 'no';
  disabled: boolean;
  onClick: () => void;
}) {
  const yes = kind === 'yes';
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      disabled={disabled}
      onClick={onClick}
      className="h-[76px] w-[76px] rounded-full flex items-center justify-center font-display text-lg font-bold disabled:opacity-30 transition-opacity"
      style={{
        background: yes ? 'rgba(61,255,176,0.12)' : 'rgba(255,77,109,0.12)',
        border: `2px solid ${yes ? '#3DFFB0' : '#FF4D6D'}`,
        color: yes ? '#3DFFB0' : '#FF4D6D',
      }}
    >
      {yes ? 'YES' : 'NO'}
    </motion.button>
  );
}
