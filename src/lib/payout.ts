import type { PayoutBreakdown, Side } from '../types';

/**
 * Pari-mutuel settlement.
 *
 * Unlike fixed-odds betting, everyone on the winning side splits the losing
 * side's money in proportion to how much they staked. The house takes a flat
 * 1% of the total pot as a fee.
 *
 *   fee            = 0.01 * totalPot
 *   distributable  = losingPool - fee            (the losers' money, minus fee)
 *   payout(winner) = winner.stake                (they get their own stake back)
 *                  + (winner.stake / winningPool) * distributable   (their share)
 *
 * Edge case: if either side has zero stakes when the window locks, there is no
 * counterparty, so the round is cancelled and every stake is refunded.
 */
export function settle(
  userSide: Side,
  userStake: number,
  yesPool: number,
  noPool: number,
  outcome: Side,
): PayoutBreakdown {
  const totalPot = yesPool + noPool;

  // No counterparty on one side → cancel and refund.
  if (yesPool <= 0 || noPool <= 0) {
    return {
      cancelled: true,
      won: false,
      stake: userStake,
      winningPool: 0,
      losingPool: 0,
      fee: 0,
      shareOfLosing: 0,
      totalPaid: userStake, // refund
      net: 0,
    };
  }

  const winningPool = outcome === 'YES' ? yesPool : noPool;
  const losingPool = outcome === 'YES' ? noPool : yesPool;
  const fee = 0.01 * totalPot;
  const distributable = losingPool - fee;

  const won = userSide === outcome;

  if (!won) {
    return {
      cancelled: false,
      won: false,
      stake: userStake,
      winningPool,
      losingPool,
      fee,
      shareOfLosing: 0,
      totalPaid: 0,
      net: -userStake,
    };
  }

  // Winner's proportional slice of the (fee-adjusted) losing pool.
  const shareOfLosing = (userStake / winningPool) * distributable;
  const totalPaid = userStake + shareOfLosing;

  return {
    cancelled: false,
    won: true,
    stake: userStake,
    winningPool,
    losingPool,
    fee,
    shareOfLosing,
    totalPaid,
    net: totalPaid - userStake,
  };
}
