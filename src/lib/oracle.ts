import type { OracleResult, Question, Side } from '../types';
import { mockHash, rand, randInt } from './random';

// The oracle decides the outcome first (a near-coin-flip, independent of how the
// crowd bet) and then generates a data series that is consistent with that
// outcome. This guarantees the proof-of-outcome chart always matches the result.

function priceOracle(q: Question, outcome: Side, windowClose: number): OracleResult {
  const points = 26; // ~5s sampled every ~200ms
  const base = rand(90, 65000); // arbitrary asset scale
  const vol = base * rand(0.0006, 0.0025);
  const series: number[] = [base];
  for (let i = 1; i < points; i++) {
    series.push(series[i - 1] + rand(-vol, vol));
  }

  // Nudge the final tick to agree with the pre-decided outcome. "YES" means the
  // question's condition (usually "closed up / crossed threshold") held.
  const start = series[0];
  const target = outcome === 'YES' ? start + vol * rand(1, 3) : start - vol * rand(1, 3);
  series[series.length - 1] = target;

  return {
    outcome,
    sourceType: 'price',
    sourceLabel: q.sourceLabel,
    series,
    threshold: start,
    windowClose,
    confirmedAt: windowClose + randInt(600, 1400),
    refHash: mockHash(q.id + windowClose),
  };
}

function sportsOracle(q: Question, outcome: Side, windowClose: number): OracleResult {
  // A stat that ticks up when the tracked event happens.
  const before = randInt(0, 120);
  const bump = randInt(1, 3);
  const after = outcome === 'YES' ? before + bump : before;
  return {
    outcome,
    sourceType: 'sports',
    sourceLabel: q.sourceLabel,
    before,
    after,
    unit: 'events',
    eventLabel: outcome === 'YES' ? 'Tracked event confirmed' : 'No event in window',
    windowClose,
    confirmedAt: windowClose + randInt(500, 1200),
    refHash: mockHash(q.id + windowClose),
  };
}

function environmentalOracle(q: Question, outcome: Side, windowClose: number): OracleResult {
  const points = 26;
  const base = rand(8, 30);
  const drift = outcome === 'YES' ? rand(0.02, 0.08) : rand(-0.08, -0.02);
  const series: number[] = [base];
  for (let i = 1; i < points; i++) {
    series.push(series[i - 1] + drift + rand(-0.06, 0.06));
  }
  const before = series[0];
  // Ensure direction matches outcome.
  if (outcome === 'YES' && series[points - 1] <= before) series[points - 1] = before + rand(0.1, 0.4);
  if (outcome === 'NO' && series[points - 1] >= before) series[points - 1] = before - rand(0.1, 0.4);

  return {
    outcome,
    sourceType: 'environmental',
    sourceLabel: q.sourceLabel,
    series,
    threshold: before,
    before,
    after: series[points - 1],
    unit: 'reading',
    windowClose,
    confirmedAt: windowClose + randInt(500, 1200),
    refHash: mockHash(q.id + windowClose),
  };
}

export function resolveOracle(q: Question, windowClose: number): OracleResult {
  // Slight bias toward NO so lopsided "obvious" crowds sometimes get burned.
  const outcome: Side = Math.random() < 0.48 ? 'YES' : 'NO';
  switch (q.sourceType) {
    case 'price':
      return priceOracle(q, outcome, windowClose);
    case 'sports':
      return sportsOracle(q, outcome, windowClose);
    case 'environmental':
      return environmentalOracle(q, outcome, windowClose);
  }
}
