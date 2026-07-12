import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from './store/useGameStore';
import { PhoneFrame } from './components/PhoneFrame';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { QueueScreen } from './screens/QueueScreen';
import { StakeScreen } from './screens/StakeScreen';
import { BetScreen } from './screens/BetScreen';
import { ResultScreen } from './screens/ResultScreen';
import { ProofScreen } from './screens/ProofScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { rand } from './lib/random';

export default function App() {
  const init = useGameStore((s) => s.init);
  const phase = useGameStore((s) => s.phase);
  const tab = useGameStore((s) => s.tab);
  const showProof = useGameStore((s) => s.showProof);
  const queueDuration = useGameStore((s) => s.queueDuration);

  const toStake = useGameStore((s) => s.toStake);
  const lockRound = useGameStore((s) => s.lockRound);
  const resolveRound = useGameStore((s) => s.resolveRound);
  const finishRound = useGameStore((s) => s.finishRound);
  const toQueue = useGameStore((s) => s.toQueue);

  useEffect(() => {
    init();
  }, [init]);

  // Central state-machine clock. Each phase gets exactly one timer; the effect's
  // cleanup clears it whenever the phase changes, so transitions never stack.
  // Timers live here (not in screens) so the round keeps advancing even when the
  // user is on the Profile tab.
  useEffect(() => {
    if (phase === 'QUEUE') {
      const t = setTimeout(toStake, queueDuration);
      return () => clearTimeout(t);
    }
    if (phase === 'BET_OPEN') {
      const t = setTimeout(lockRound, 5000); // the hard 5s window
      return () => clearTimeout(t);
    }
    if (phase === 'LOCKED') {
      const t = setTimeout(resolveRound, 300); // brief freeze
      return () => clearTimeout(t);
    }
    if (phase === 'RESOLVING') {
      const t = setTimeout(finishRound, rand(1200, 1900)); // oracle confirming
      return () => clearTimeout(t);
    }
    if (phase === 'RESULT' && !showProof) {
      const t = setTimeout(toQueue, 8000); // auto-loop back to queue
      return () => clearTimeout(t);
    }
    // STAKE waits on the user; no timer.
  }, [phase, queueDuration, showProof, toStake, lockRound, resolveRound, finishRound, toQueue]);

  const renderGame = () => {
    if (showProof) return <ProofScreen key="proof" />;
    switch (phase) {
      case 'QUEUE':
        return <QueueScreen key="queue" />;
      case 'STAKE':
        return <StakeScreen key="stake" />;
      case 'BET_OPEN':
      case 'LOCKED':
        return <BetScreen key="bet" />;
      case 'RESOLVING':
      case 'RESULT':
        return <ResultScreen key="result" />;
    }
  };

  return (
    <PhoneFrame>
      <TopBar />
      <main className="flex-1 min-h-0 flex flex-col relative">
        {tab === 'PROFILE' ? (
          <motion.div
            key="profile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <ProfileScreen />
          </motion.div>
        ) : (
          <motion.div key="game" className="flex-1 min-h-0 flex flex-col">
            {renderGame()}
          </motion.div>
        )}
      </main>
      <BottomNav />
    </PhoneFrame>
  );
}
