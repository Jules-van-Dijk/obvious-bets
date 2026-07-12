import { useGameStore } from '../store/useGameStore';
import { eur } from '../lib/format';

export function TopBar() {
  const balance = useGameStore((s) => s.balance);
  return (
    <header className="shrink-0 flex items-center justify-between px-5 pt-5 pb-3">
      <div className="flex items-center gap-2">
        <span className="inline-block w-2.5 h-2.5 rounded-full bg-yes shadow-[0_0_8px_#3DFFB0]" />
        <span className="font-display font-bold tracking-tight text-[15px]">Obvious Bets</span>
      </div>
      <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5">
        <span className="text-[10px] uppercase tracking-widest text-text-faint">bal</span>
        <span className="num text-sm font-semibold text-text">{eur(balance)}</span>
      </div>
    </header>
  );
}
