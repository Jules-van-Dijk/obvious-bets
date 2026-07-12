// Small randomness helpers used by the simulation.

export const rand = (min: number, max: number): number =>
  min + Math.random() * (max - min);

export const randInt = (min: number, max: number): number =>
  Math.floor(rand(min, max + 1));

export const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Draw a stake from a log-normal distribution centred around €5–15 with a long
// tail so occasional "whales" push €100–200 into a pool. This makes the pool
// totals feel organic rather than uniform.
export function logNormalStake(): number {
  // mu/sigma chosen so median ~ e^2.15 ≈ €8.6, with a fat right tail.
  const mu = 2.15;
  const sigma = 0.85;
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  const value = Math.exp(mu + sigma * z);
  return Math.min(200, Math.max(1, Math.round(value)));
}

// Deterministic-ish short hash for the mock verification reference id.
export function mockHash(seed: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const hex = (h >>> 0).toString(16).padStart(8, '0');
  const tail = Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, '0');
  return `0x${hex}${tail}`;
}
