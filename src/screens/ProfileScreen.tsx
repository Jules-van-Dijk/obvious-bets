import { useGameStore } from '../store/useGameStore';
import { eur, eurSigned, relativeTime } from '../lib/format';
import type { RoundHistoryEntry } from '../types';

function computeStats(history: RoundHistoryEntry[]) {
  const played = history.filter((h) => !h.cancelled && h.side !== 'SKIP');
  const wins = played.filter((h) => h.won).length;
  const winRate = played.length > 0 ? Math.round((wins / played.length) * 100) : 0;

  // Current streak: consecutive wins (or losses) from the most recent staked round.
  let streak = 0;
  let streakWin = true;
  for (const h of played) {
    if (streak === 0) {
      streakWin = h.won;
      streak = 1;
    } else if (h.won === streakWin) {
      streak++;
    } else break;
  }

  return { roundsPlayed: played.length, winRate, streak, streakWin };
}

export function ProfileScreen() {
  const balance = useGameStore((s) => s.balance);
  const history = useGameStore((s) => s.history);
  const { roundsPlayed, winRate, streak, streakWin } = computeStats(history);

  return (
    <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar px-5 pt-5 pb-6">
      <h1 className="font-display text-2xl font-bold mb-4">Profile</h1>

      <div className="rounded-2xl border border-border bg-surface p-5 mb-4">
        <div className="text-[11px] uppercase tracking-widest text-text-faint mb-1">Balance</div>
        <div className="num text-4xl font-bold text-text">{eur(balance)}</div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <Stat label="Win rate" value={`${winRate}%`} />
        <Stat label="Rounds" value={String(roundsPlayed)} />
        <Stat
          label="Streak"
          value={streak > 0 ? `${streak}${streakWin ? 'W' : 'L'}` : '—'}
          color={streak > 0 ? (streakWin ? '#3DFFB0' : '#FF4D6D') : undefined}
        />
      </div>

      <div className="text-[11px] uppercase tracking-[0.2em] text-text-faint mb-3">Recent rounds</div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-text-dim">
          No rounds yet. Head to Play and take your first bet.
        </div>
      ) : (
        <div className="space-y-2">
          {history.map((h) => (
            <HistoryRow key={h.id} entry={h} />
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-3 text-center">
      <div className="num text-xl font-bold" style={{ color: color ?? '#EDEEF0' }}>
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-wider text-text-faint mt-1">{label}</div>
    </div>
  );
}

function HistoryRow({ entry }: { entry: RoundHistoryEntry }) {
  const tag = entry.cancelled
    ? { label: 'VOID', color: '#FFC857' }
    : entry.side === 'SKIP'
      ? { label: 'SKIP', color: '#888E97' }
      : entry.won
        ? { label: 'WON', color: '#3DFFB0' }
        : { label: 'LOST', color: '#FF4D6D' };

  return (
    <div className="rounded-xl border border-border bg-surface p-3 flex items-center gap-3">
      <span
        className="num text-[10px] font-bold px-1.5 py-1 rounded shrink-0 w-12 text-center"
        style={{ background: `${tag.color}1f`, color: tag.color }}
      >
        {tag.label}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-text truncate">{entry.questionText}</p>
        <p className="text-[10px] text-text-faint mt-0.5">
          {entry.category} · {entry.side}
          {entry.side !== 'SKIP' && ` · ${eur(entry.stake)}`} · {relativeTime(entry.at)}
        </p>
      </div>
      {!entry.cancelled && entry.side !== 'SKIP' && (
        <span className="num text-sm font-semibold shrink-0" style={{ color: entry.net >= 0 ? '#3DFFB0' : '#FF4D6D' }}>
          {eurSigned(entry.net)}
        </span>
      )}
    </div>
  );
}
