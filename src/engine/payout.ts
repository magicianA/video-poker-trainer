import { HandRank } from './types';

// 9/6 Jacks or Better payout table (per coin bet)
export const PAYOUT_TABLE: Record<HandRank, number> = {
  royal_flush: 800,      // 4000 for max bet (5 coins)
  straight_flush: 50,
  four_of_a_kind: 25,
  full_house: 9,
  flush: 6,
  straight: 4,
  three_of_a_kind: 3,
  two_pair: 2,
  jacks_or_better: 1,
  nothing: 0,
};

export const HAND_NAMES: Record<HandRank, string> = {
  royal_flush: 'Royal Flush',
  straight_flush: 'Straight Flush',
  four_of_a_kind: 'Four of a Kind',
  full_house: 'Full House',
  flush: 'Flush',
  straight: 'Straight',
  three_of_a_kind: 'Three of a Kind',
  two_pair: 'Two Pair',
  jacks_or_better: 'Jacks or Better',
  nothing: 'Nothing',
};

// Royal flush pays 4000 for max bet (5 coins) instead of 800*5=4000
// Actually 9/6 JoB usually pays 800:1 for royal with max bet (4000 coins for 5 coin bet)
export function getPayout(handRank: HandRank, bet: number): number {
  if (handRank === 'royal_flush' && bet === 5) {
    return 4000; // Bonus for max bet
  }
  return PAYOUT_TABLE[handRank] * bet;
}

// Expected return of 9/6 JoB with optimal play: 99.54%
export const EXPECTED_RETURN = 0.9954;
export const HOUSE_EDGE = 1 - EXPECTED_RETURN; // ~0.46%
