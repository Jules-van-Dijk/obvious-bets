import { useEffect, useRef, useState } from 'react';

interface Countdown {
  remaining: number; // ms left
  progress: number; // 0 (just started) → 1 (complete)
}

/**
 * A countdown driven by real elapsed time via performance.now(), sampled on
 * requestAnimationFrame. Because it reads the wall clock every frame rather than
 * decrementing a fixed step, it stays accurate even if the tab throttles the
 * frame rate for a moment.
 */
export function useCountdown(durationMs: number, active: boolean, onComplete?: () => void): Countdown {
  const [state, setState] = useState<Countdown>({ remaining: durationMs, progress: 0 });
  const startRef = useRef<number>(0);
  const doneRef = useRef(false);
  const cbRef = useRef(onComplete);
  cbRefSync(cbRef, onComplete);

  useEffect(() => {
    if (!active) return;
    doneRef.current = false;
    startRef.current = performance.now();
    let raf = 0;

    const tick = () => {
      const elapsed = performance.now() - startRef.current;
      const remaining = Math.max(0, durationMs - elapsed);
      const progress = Math.min(1, elapsed / durationMs);
      setState({ remaining, progress });
      if (progress >= 1) {
        if (!doneRef.current) {
          doneRef.current = true;
          cbRef.current?.();
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // Restart whenever the window (re)opens or its duration changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, durationMs]);

  return state;
}

function cbRefSync(ref: React.MutableRefObject<(() => void) | undefined>, cb?: () => void) {
  ref.current = cb;
}
