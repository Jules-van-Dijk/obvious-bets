import type { Player } from '../types';

export function Avatar({ player, size = 24 }: { player: Player; size?: number }) {
  const initials = player.name.replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase();
  return (
    <span
      className="inline-flex items-center justify-center rounded-full font-semibold text-bg shrink-0"
      style={{ width: size, height: size, background: player.color, fontSize: size * 0.4 }}
    >
      {initials}
    </span>
  );
}
