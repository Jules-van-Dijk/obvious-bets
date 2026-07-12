import { create } from 'zustand';
import type {
  Decision,
  OracleResult,
  PayoutBreakdown,
  Phase,
  Player,
  RoundHistoryEntry,
  Side,
} from '../types';
import { QUESTIONS } from '../data/questions';
import { buildPlayerPool } from '../lib/players';
import { settle } from '../lib/payout';
import { resolveOracle } from '../lib/oracle';
import { pick, rand, randInt } from '../lib/random';
import type { Question } from '../types';

const LS_KEY = 'obvious-bets:v1';
const STARTING_BALANCE = 200;

interface Persisted {
  balance: number;
  history: RoundHistoryEntry[];
  lastStake: number;
}

function loadPersisted(): Persisted {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Persisted;
      return {
        balance: typeof p.balance === 'number' ? p.balance : STARTING_BALANCE,
        history: Array.isArray(p.history) ? p.history : [],
        lastStake: typeof p.lastStake === 'number' ? p.lastStake : 5,
      };
    }
  } catch {
    /* ignore corrupt storage */
  }
  return { balance: STARTING_BALANCE, history: [], lastStake: 5 };
}

function persist(state: GameState) {
  const data: Persisted = {
    balance: state.balance,
    history: state.history,
    lastStake: state.lastStake,
  };
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  } catch {
    /* ignore quota errors */
  }
}

export type Tab = 'GAME' | 'PROFILE';

interface GameState {
  // persisted
  balance: number;
  history: RoundHistoryEntry[];
  lastStake: number;

  // session
  players: Player[];
  tab: Tab;
  showProof: boolean;

  // round
  phase: Phase;
  question: Question | null;
  roundLean: number; // hidden probability the sim crowd leans YES
  currentStake: number;
  yesPool: number;
  noPool: number;
  yesCount: number;
  noCount: number;
  userDecision: Decision | null;
  userStake: number;
  windowClose: number;
  oracle: OracleResult | null;
  payout: PayoutBreakdown | null;
  queueDuration: number;
  waitingPlayers: number;
  upcomingCategories: string[];

  // actions
  init: () => void;
  setTab: (t: Tab) => void;
  openProof: () => void;
  closeProof: () => void;
  setStake: (n: number) => void;
  setWaitingPlayers: (n: number) => void;

  toStake: () => void;
  openBets: () => void;
  addPoolEntry: (side: Side, stake: number) => void;
  decide: (d: Decision) => void;
  lockRound: () => void;
  resolveRound: () => void;
  finishRound: () => void;
  toQueue: () => void;
}

let lastQuestionId = '';
function nextQuestion(): Question {
  let q = pick(QUESTIONS);
  // Avoid immediately repeating the same question.
  let guard = 0;
  while (q.id === lastQuestionId && guard++ < 8) q = pick(QUESTIONS);
  lastQuestionId = q.id;
  return q;
}

function upcoming(): string[] {
  const cats = new Set<string>();
  while (cats.size < 3) cats.add(pick(QUESTIONS).category);
  return [...cats];
}

export const useGameStore = create<GameState>((set, get) => ({
  balance: STARTING_BALANCE,
  history: [],
  lastStake: 5,

  players: [],
  tab: 'GAME',
  showProof: false,

  phase: 'QUEUE',
  question: null,
  roundLean: 0.5,
  currentStake: 5,
  yesPool: 0,
  noPool: 0,
  yesCount: 0,
  noCount: 0,
  userDecision: null,
  userStake: 0,
  windowClose: 0,
  oracle: null,
  payout: null,
  queueDuration: 5000,
  waitingPlayers: 40,
  upcomingCategories: [],

  init: () => {
    const p = loadPersisted();
    set({
      balance: p.balance,
      history: p.history,
      lastStake: p.lastStake,
      currentStake: p.lastStake,
      players: buildPlayerPool(150),
      phase: 'QUEUE',
      queueDuration: randInt(4000, 9000),
      waitingPlayers: randInt(28, 74),
      upcomingCategories: upcoming(),
    });
  },

  setTab: (t) => set({ tab: t }),
  openProof: () => set({ showProof: true }),
  closeProof: () => set({ showProof: false }),

  setStake: (n) => {
    const bal = get().balance;
    const clamped = Math.max(1, Math.min(Math.floor(n), Math.max(1, Math.floor(bal))));
    set({ currentStake: clamped });
  },

  setWaitingPlayers: (n) => set({ waitingPlayers: n }),

  // QUEUE -> STAKE: choose the next question and the round's hidden lean.
  toStake: () => {
    const bal = get().balance;
    const desired = get().lastStake;
    const stake = Math.max(1, Math.min(desired, Math.max(1, Math.floor(bal))));
    set({
      phase: 'STAKE',
      question: nextQuestion(),
      roundLean: rand(0.35, 0.75),
      currentStake: stake,
      yesPool: 0,
      noPool: 0,
      yesCount: 0,
      noCount: 0,
      userDecision: null,
      userStake: 0,
      oracle: null,
      payout: null,
    });
  },

  // STAKE -> BET_OPEN: lock in the stake choice and open the 5s window.
  openBets: () => {
    set({ phase: 'BET_OPEN', lastStake: get().currentStake });
    persist(get());
  },

  // Simulated player joins a pool. Called rapidly by the spawner.
  addPoolEntry: (side, stake) =>
    set((s) => ({
      yesPool: side === 'YES' ? s.yesPool + stake : s.yesPool,
      noPool: side === 'NO' ? s.noPool + stake : s.noPool,
      yesCount: side === 'YES' ? s.yesCount + 1 : s.yesCount,
      noCount: side === 'NO' ? s.noCount + 1 : s.noCount,
    })),

  // The user commits. YES/NO deducts stake now and joins the pool; SKIP is free.
  decide: (d) => {
    const s = get();
    if (s.userDecision) return; // one decision per round
    if (d === 'SKIP') {
      set({ userDecision: 'SKIP', userStake: 0 });
      return;
    }
    const stake = Math.min(s.currentStake, s.balance);
    if (stake <= 0) {
      set({ userDecision: 'SKIP', userStake: 0 });
      return;
    }
    set((st) => ({
      userDecision: d,
      userStake: stake,
      balance: st.balance - stake,
      yesPool: d === 'YES' ? st.yesPool + stake : st.yesPool,
      noPool: d === 'NO' ? st.noPool + stake : st.noPool,
      yesCount: d === 'YES' ? st.yesCount + 1 : st.yesCount,
      noCount: d === 'NO' ? st.noCount + 1 : st.noCount,
    }));
    persist(get());
  },

  lockRound: () => set({ phase: 'LOCKED', windowClose: Date.now() }),

  resolveRound: () => {
    const s = get();
    if (!s.question) return;
    const oracle = resolveOracle(s.question, s.windowClose || Date.now());
    set({ phase: 'RESOLVING', oracle });
  },

  // RESOLVING -> RESULT: run the pari-mutuel settlement and bank the outcome.
  finishRound: () => {
    const s = get();
    if (!s.oracle || !s.question) return;
    const outcome = s.oracle.outcome;
    const decision = s.userDecision ?? 'SKIP';

    let payout: PayoutBreakdown;
    if (decision === 'SKIP') {
      payout = {
        cancelled: false,
        won: false,
        stake: 0,
        winningPool: outcome === 'YES' ? s.yesPool : s.noPool,
        losingPool: outcome === 'YES' ? s.noPool : s.yesPool,
        fee: 0,
        shareOfLosing: 0,
        totalPaid: 0,
        net: 0,
      };
    } else {
      payout = settle(decision, s.userStake, s.yesPool, s.noPool, outcome);
    }

    // Credit the payout (stake was already deducted at decision time).
    const newBalance = s.balance + payout.totalPaid;

    const entry: RoundHistoryEntry = {
      id: `${s.question.id}-${s.windowClose}`,
      questionText: s.question.text,
      category: s.question.category,
      side: decision,
      stake: payout.stake,
      outcome,
      won: payout.won,
      cancelled: payout.cancelled,
      net: payout.net,
      at: Date.now(),
    };

    set({
      phase: 'RESULT',
      payout,
      balance: newBalance,
      history: [entry, ...s.history].slice(0, 40),
    });
    persist(get());
  },

  // RESULT -> QUEUE: reset transient round state for the next loop.
  toQueue: () =>
    set({
      phase: 'QUEUE',
      showProof: false,
      question: null,
      oracle: null,
      payout: null,
      yesPool: 0,
      noPool: 0,
      yesCount: 0,
      noCount: 0,
      userDecision: null,
      userStake: 0,
      queueDuration: randInt(4000, 9000),
      waitingPlayers: randInt(28, 74),
      upcomingCategories: upcoming(),
    }),
}));
