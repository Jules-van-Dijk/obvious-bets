import type { Player } from '../types';
import { pick } from './random';

// A pool of avatar colors picked to read well on the dark theme.
const AVATAR_COLORS = [
  '#3DFFB0', '#FF4D6D', '#FFC857', '#6EA8FF', '#C77DFF',
  '#4DD0E1', '#FF9F68', '#A0E57C', '#F76D9C', '#7C9CFF',
  '#FFD166', '#5EEAD4', '#F472B6', '#93C5FD', '#FCA5A5',
];

const FIRST = [
  'sanne', 'kdiaz', 'marc', 'lena', 'jules', 'tariq', 'noa', 'emre', 'yuki',
  'dvid', 'priya', 'omar', 'fien', 'kai', 'zoe', 'bram', 'nadia', 'liam',
  'suki', 'raf', 'imke', 'teo', 'anouk', 'joris', 'mila', 'sven', 'fatima',
  'wout', 'roos', 'hugo', 'nina', 'seb', 'tess', 'arjan', 'lucy',
];
const SUFFIX = ['_v', '88', '_x', 'T_', '99', '_dev', '21', 'xo', '_nl', '_7', 'zz', '__', '04', '_be', 'M'];

// Build a persistent pool of ~150 usernames once at app load so returning users
// see the same recognizable names across rounds within a session.
export function buildPlayerPool(count = 150): Player[] {
  const players: Player[] = [];
  const seen = new Set<string>();
  let id = 0;
  while (players.length < count) {
    const style = Math.random();
    let name: string;
    const base = pick(FIRST);
    if (style < 0.45) name = `${base}${pick(SUFFIX)}`;
    else if (style < 0.75) name = `${base}_${pick(FIRST)}`;
    else name = `${base[0]}${pick(FIRST)}${pick(SUFFIX)}`;

    if (seen.has(name)) continue;
    seen.add(name);
    players.push({ id: id++, name, color: pick(AVATAR_COLORS) });
  }
  return players;
}
