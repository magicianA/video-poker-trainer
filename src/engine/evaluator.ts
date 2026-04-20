import { Card, HandRank, HandEvaluation, Rank } from './types';
import { PAYOUT_TABLE, HAND_NAMES } from './payout';

// Check if all cards are the same suit
function isFlush(cards: Card[]): boolean {
  return cards.every(c => c.suit === cards[0].suit);
}

// Check if cards form a straight (including A-2-3-4-5 wheel)
function isStraight(cards: Card[]): boolean {
  const ranks = cards.map(c => c.rank).sort((a, b) => a - b);

  // Check normal straight
  let isNormalStraight = true;
  for (let i = 1; i < ranks.length; i++) {
    if (ranks[i] !== ranks[i - 1] + 1) {
      isNormalStraight = false;
      break;
    }
  }
  if (isNormalStraight) return true;

  // Check wheel (A-2-3-4-5)
  const wheel = [2, 3, 4, 5, 14];
  if (ranks.length === wheel.length && ranks.every((r, i) => r === wheel[i])) {
    return true;
  }

  return false;
}

// Get rank counts (e.g., {14: 2, 10: 2, 5: 1} for two pair)
function getRankCounts(cards: Card[]): Map<Rank, number> {
  const counts = new Map<Rank, number>();
  for (const card of cards) {
    counts.set(card.rank, (counts.get(card.rank) || 0) + 1);
  }
  return counts;
}

// Check for royal flush (10, J, Q, K, A of same suit)
function isRoyalFlush(cards: Card[]): boolean {
  if (!isFlush(cards)) return false;
  const ranks = new Set(cards.map(c => c.rank));
  return ranks.has(10) && ranks.has(11) && ranks.has(12) && ranks.has(13) && ranks.has(14);
}

// Evaluate a 5-card hand
export function evaluateHand(cards: Card[]): HandEvaluation {
  if (cards.length !== 5) {
    throw new Error('Hand must contain exactly 5 cards');
  }

  const flush = isFlush(cards);
  const straight = isStraight(cards);
  const rankCounts = getRankCounts(cards);
  const counts = Array.from(rankCounts.values()).sort((a, b) => b - a);

  let rank: HandRank;

  if (isRoyalFlush(cards)) {
    rank = 'royal_flush';
  } else if (flush && straight) {
    rank = 'straight_flush';
  } else if (counts[0] === 4) {
    rank = 'four_of_a_kind';
  } else if (counts[0] === 3 && counts[1] === 2) {
    rank = 'full_house';
  } else if (flush) {
    rank = 'flush';
  } else if (straight) {
    rank = 'straight';
  } else if (counts[0] === 3) {
    rank = 'three_of_a_kind';
  } else if (counts[0] === 2 && counts[1] === 2) {
    rank = 'two_pair';
  } else if (counts[0] === 2) {
    // Check if pair is Jacks or better (J, Q, K, A)
    for (const [cardRank, count] of rankCounts) {
      if (count === 2 && cardRank >= 11) {
        rank = 'jacks_or_better';
        return {
          rank,
          name: HAND_NAMES[rank],
          payout: PAYOUT_TABLE[rank],
        };
      }
    }
    rank = 'nothing';
  } else {
    rank = 'nothing';
  }

  return {
    rank,
    name: HAND_NAMES[rank],
    payout: PAYOUT_TABLE[rank],
  };
}

// Helper to check specific hand types for strategy calculations
export function hasHighPair(cards: Card[]): { has: boolean; rank?: Rank } {
  const rankCounts = getRankCounts(cards);
  for (const [rank, count] of rankCounts) {
    if (count === 2 && rank >= 11) {
      return { has: true, rank };
    }
  }
  return { has: false };
}

export function hasLowPair(cards: Card[]): { has: boolean; rank?: Rank } {
  const rankCounts = getRankCounts(cards);
  for (const [rank, count] of rankCounts) {
    if (count === 2 && rank < 11) {
      return { has: true, rank };
    }
  }
  return { has: false };
}

export function getHighCards(cards: Card[]): Card[] {
  return cards.filter(c => c.rank >= 11);
}

// Count cards to a flush
export function getFlushDraw(cards: Card[]): { cards: Card[]; suit: string } | null {
  const suitCounts = new Map<string, Card[]>();
  for (const card of cards) {
    const existing = suitCounts.get(card.suit) || [];
    existing.push(card);
    suitCounts.set(card.suit, existing);
  }

  for (const [suit, suitCards] of suitCounts) {
    if (suitCards.length >= 4) {
      return { cards: suitCards, suit };
    }
  }
  return null;
}

// Check for straight draws
export function getStraightDraw(cards: Card[]): { cards: Card[]; type: 'open' | 'inside' } | null {
  const ranks = [...new Set(cards.map(c => c.rank))].sort((a, b) => a - b);

  // Check for 4-card open-ended straight draw
  for (let i = 0; i <= ranks.length - 4; i++) {
    const slice = ranks.slice(i, i + 4);
    if (slice[3] - slice[0] === 3) {
      // Open-ended if not at the edges (A-2-3-4 or J-Q-K-A)
      const isOpenEnded = slice[0] > 2 && slice[3] < 14;
      const straightCards = cards.filter(c => slice.includes(c.rank)).slice(0, 4);
      if (straightCards.length === 4) {
        return { cards: straightCards, type: isOpenEnded ? 'open' : 'inside' };
      }
    }
  }

  // Check for inside straight draw (4 cards with one gap)
  for (let i = 0; i <= ranks.length - 4; i++) {
    const slice = ranks.slice(i, i + 4);
    if (slice[3] - slice[0] === 4) {
      // One gap inside
      const straightCards = cards.filter(c => slice.includes(c.rank)).slice(0, 4);
      if (straightCards.length === 4) {
        return { cards: straightCards, type: 'inside' };
      }
    }
  }

  return null;
}

// Check for royal flush draw
export function getRoyalFlushDraw(cards: Card[]): Card[] | null {
  const royalRanks = [10, 11, 12, 13, 14];

  for (const suit of ['hearts', 'diamonds', 'clubs', 'spades'] as const) {
    const royalCards = cards.filter(
      c => c.suit === suit && royalRanks.includes(c.rank)
    );
    if (royalCards.length >= 3) {
      return royalCards;
    }
  }
  return null;
}

// Check for straight flush draw
export function getStraightFlushDraw(cards: Card[]): Card[] | null {
  for (const suit of ['hearts', 'diamonds', 'clubs', 'spades'] as const) {
    const suitedCards = cards.filter(c => c.suit === suit);
    if (suitedCards.length >= 3) {
      const ranks = suitedCards.map(c => c.rank).sort((a, b) => a - b);
      // Check if they can form a straight
      for (let i = 0; i <= ranks.length - 3; i++) {
        const slice = ranks.slice(i, i + 3);
        // Within 4 ranks of each other (can complete with 2 cards)
        if (slice[slice.length - 1] - slice[0] <= 4) {
          return suitedCards.filter(c => slice.includes(c.rank));
        }
      }
    }
  }
  return null;
}
