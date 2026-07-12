// Shared domain types for the Obvious Bets prototype.

export type SourceType = 'price' | 'sports' | 'environmental';

export interface Question {
  id: string;
  category: string;
  text: string;
  sourceType: SourceType;
  sourceLabel: string;
}

export type Side = 'YES' | 'NO';
export type Decision = 'YES' | 'NO' | 'SKIP';

// Explicit game-loop state machine.
export type Phase =
  | 'QUEUE'
  | 'STAKE'
  | 'BET_OPEN'
  | 'LOCKED'
  | 'RESOLVING'
  | 'RESULT';

export interface Player {
  id: number;
  name: string;
  color: string;
}

// A single simulated bet placed into a pool during BET_OPEN.
export interface PoolEntry {
  player: Player;
  side: Side;
  stake: number;
}

// The verifiable data produced by an oracle when a round resolves.
export interface OracleResult {
  outcome: Side; // did the question resolve YES or NO
  sourceType: SourceType;
  sourceLabel: string;
  // Price feed
  series?: number[];
  threshold?: number;
  // Sports / environmental before-after readings
  before?: number;
  after?: number;
  unit?: string;
  eventLabel?: string; // e.g. "3-pointer made"
  // Provenance
  windowClose: number; // epoch ms
  confirmedAt: number; // epoch ms
  refHash: string;
}

// The full payout math for a resolved round.
export interface PayoutBreakdown {
  cancelled: boolean;
  won: boolean;
  stake: number;
  winningPool: number;
  losingPool: number;
  fee: number;
  shareOfLosing: number;
  totalPaid: number;
  net: number;
}

export interface RoundHistoryEntry {
  id: string;
  questionText: string;
  category: string;
  side: Decision;
  stake: number;
  outcome: Side;
  won: boolean;
  cancelled: boolean;
  net: number;
  at: number;
}
