import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { useCountdown } from '../hooks/useCountdown';
import { randInt } from '../lib/random';

const CATEGORY_STYLE: Record<string, string> = {
  Crypto: '#FFC857',
  Sports: '#6EA8FF',
  Weather: '#5EEAD4',
  Esports: '#C77DFF',
  Markets: '#3DFFB0',
};

export function QueueScreen() {
  const queueDuration = useGameStore((s) => s.queueDuration);
  const waiting = useGameStore((s) => s.waitingPlayers);
  const setWaiting = useGameStore((s) => s.setWaitingPlayers);
  const categories = useGameStore((s) => s.upcomingCategories);
  const phase = useGameStore((s) => s.phase);

  const { remaining } = useCountdown(queueDuration, phase === 'QUEUE');
  const secs = Math.ceil(remaining / 1000);

  // Fluctuate the waiting-player count so the lobby feels alive.
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setWaiting(Math.max(12, useGameStore.getState().waitingPlayers + randInt(-3, 4)));
      force((n) => n + 1);
    }, 700);
    return () => clearInterval(id);
  }, [setWaiting]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
      <div className="text-[11px] uppercase tracking-[0.25em] text-text-faint mb-6">Next round opens in</div>

      <motion.div
        key={secs}
        initial={{ scale: 0.85, opacity: 0.4 }}
        animate={{ scale: 1, opacity: 1 }}
        className="num text-7xl font-bold text-text mb-2"
      >
        {secs}
      </motion.div>
      <div className="text-xs text-text-dim mb-10">seconds</div>

      <div className="flex items-center gap-2 rounded-full bg-surface border border-border px-4 py-2 mb-10">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yes opacity-60" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-yes" />
        </span>
        <span className="num text-sm font-semibold text-text">{waiting}</span>
        <span className="text-xs text-text-dim">players waiting</span>
      </div>

      <div className="w-full">
        <div className="text-[11px] uppercase tracking-[0.2em] text-text-faint mb-3">Up next</div>
        <div className="flex flex-wrap justify-center gap-2">
          {categories.map((c, i) => (
            <span
              key={`${c}-${i}`}
              className="rounded-full border px-3 py-1.5 text-xs font-medium"
              style={{ borderColor: `${CATEGORY_STYLE[c] ?? '#888E97'}55`, color: CATEGORY_STYLE[c] ?? '#EDEEF0' }}
            >
              {c}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
