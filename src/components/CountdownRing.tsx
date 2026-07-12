import { useCountdown } from '../hooks/useCountdown';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface Props {
  seconds: number;
  active?: boolean;
  onComplete?: () => void;
  size?: number;
}

// A stopwatch-style ring. The stroke arc shrinks smoothly with real elapsed
// time (see useCountdown) so it reads as precise, not a chunky 1s-per-step
// timer. Respects prefers-reduced-motion by falling back to a plain number.
export function CountdownRing({ seconds, active = true, onComplete, size = 176 }: Props) {
  const reduced = useReducedMotion();
  const { remaining, progress } = useCountdown(seconds * 1000, active, onComplete);

  const secs = (remaining / 1000).toFixed(3);
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * (1 - progress);

  // Color shifts from green → amber → red as the window drains.
  const color = progress < 0.6 ? '#3DFFB0' : progress < 0.85 ? '#FFC857' : '#FF4D6D';

  if (reduced) {
    return (
      <div
        className="flex flex-col items-center justify-center rounded-full border-2"
        style={{ width: size, height: size, borderColor: color }}
        role="timer"
        aria-live="polite"
      >
        <span className="num text-4xl font-bold" style={{ color }}>
          {secs}
        </span>
        <span className="text-xs uppercase tracking-widest text-text-faint">seconds</span>
      </div>
    );
  }

  return (
    <div className="relative" style={{ width: size, height: size }} role="timer" aria-live="off">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#282C33" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={dash}
          style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-4xl font-bold tracking-tight" style={{ color }}>
          {secs}
        </span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-text-faint">seconds left</span>
      </div>
    </div>
  );
}
