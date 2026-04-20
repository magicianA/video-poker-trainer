import { Card, HoldPattern, StrategyResult, Rank } from './types';
import { evaluateHand, getRoyalFlushDraw, getStraightFlushDraw, getFlushDraw, hasHighPair, hasLowPair, getHighCards } from './evaluator';
import { cardToString } from './deck';

// Get simplified priority rank (1-22)
// Based on common simplified strategy charts
function getSimplifiedRank(hand: Card[], holds: boolean[]): { rank: number; name: string } {
  const heldCards = hand.filter((_, i) => holds[i]);
  const heldCount = heldCards.length;

  if (heldCount === 0) {
    return { rank: 22, name: 'Nothing' };
  }

  if (heldCount === 5) {
    const evaluation = evaluateHand(hand);
    switch (evaluation.rank) {
      case 'royal_flush': return { rank: 1, name: 'Royal Flush' };
      case 'straight_flush': return { rank: 2, name: 'Straight Flush' };
      case 'four_of_a_kind': return { rank: 3, name: 'Four of a Kind' };
      case 'full_house': return { rank: 5, name: 'Full House' };
      case 'flush': return { rank: 6, name: 'Flush' };
      case 'straight': return { rank: 8, name: 'Straight' };
      default: return { rank: 22, name: 'Nothing' };
    }
  }

  const heldRanks = heldCards.map(c => c.rank);
  const heldSuits = heldCards.map(c => c.suit);
  const isSuited = new Set(heldSuits).size === 1;
  const sortedRanks = [...heldRanks].sort((a, b) => a - b);
  const highCards = heldCards.filter(c => c.rank >= 11);

  // Count for pairs/trips
  const rankCounts = new Map<Rank, number>();
  for (const r of heldRanks) rankCounts.set(r, (rankCounts.get(r) || 0) + 1);
  const maxCount = Math.max(...rankCounts.values());

  // Three of a Kind
  if (maxCount === 3) return { rank: 7, name: 'Three of a Kind' };

  // Two Pair
  if (heldCount === 4 && maxCount === 2 && [...rankCounts.values()].filter(c => c === 2).length === 2) {
    return { rank: 10, name: 'Two Pair' };
  }

  // High Pair
  if (maxCount === 2 && heldCount === 2) {
    const pairRank = [...rankCounts.entries()].find(([_, c]) => c === 2)?.[0];
    if (pairRank && pairRank >= 11) return { rank: 11, name: 'High Pair (J-A)' };
    return { rank: 14, name: 'Low Pair (2-10)' };
  }

  // 4 to Royal Flush
  const royalRanks = [10, 11, 12, 13, 14];
  if (isSuited && heldCount === 4 && heldCards.every(c => royalRanks.includes(c.rank))) {
    return { rank: 4, name: '4 to a Royal Flush' };
  }

  // 4 to Straight Flush
  if (isSuited && heldCount === 4) {
    const span = sortedRanks[3] - sortedRanks[0];
    if (span <= 4) return { rank: 9, name: '4 to a Straight Flush' };
  }

  // 3 to Royal Flush
  if (isSuited && heldCount === 3 && heldCards.every(c => royalRanks.includes(c.rank))) {
    return { rank: 12, name: '3 to a Royal Flush' };
  }

  // 4 to Flush
  if (isSuited && heldCount === 4) return { rank: 13, name: '4 to a Flush' };

  // AKQJ unsuited (inside straight with 4 high cards)
  if (heldCount === 4 && !isSuited) {
    const hasA = heldRanks.includes(14), hasK = heldRanks.includes(13);
    const hasQ = heldRanks.includes(12), hasJ = heldRanks.includes(11);
    const hasT = heldRanks.includes(10);
    if (hasT && hasJ && hasQ && hasK) return { rank: 15, name: 'AKQJ unsuited' };
    if (hasA && hasK && hasQ && hasJ) return { rank: 15, name: 'AKQJ unsuited' };
  }

  // 4 to Outside Straight
  if (heldCount === 4 && !isSuited) {
    const span = sortedRanks[3] - sortedRanks[0];
    if (span === 3 && sortedRanks[0] >= 2 && sortedRanks[3] <= 13) {
      return { rank: 16, name: '4 to Outside Straight' };
    }
  }

  // 2 Suited High Cards
  if (isSuited && heldCount === 2 && highCards.length === 2) {
    return { rank: 17, name: '2 Suited High Cards' };
  }

  // 3 to Straight Flush
  if (isSuited && heldCount === 3) {
    // Check for ace-low straight flush draws (any 3 from A-2-3-4-5 suited)
    const hasAce = heldRanks.includes(14);
    const lowCards = heldRanks.filter(r => r <= 5 || r === 14);
    const isAceLowDraw = hasAce && lowCards.length === 3 && heldRanks.every(r => r <= 5 || r === 14);
    if (isAceLowDraw) return { rank: 18, name: '3 to a Straight Flush' };

    const span = sortedRanks[2] - sortedRanks[0];
    if (span <= 4) return { rank: 18, name: '3 to a Straight Flush' };
  }

  // 2 Unsuited High Cards
  if (!isSuited && heldCount === 2 && highCards.length === 2) {
    return { rank: 19, name: '2 Unsuited High Cards' };
  }

  // Suited JT, QT, KT
  if (isSuited && heldCount === 2 && heldRanks.includes(10)) {
    if (heldRanks.includes(11) || heldRanks.includes(12) || heldRanks.includes(13)) {
      return { rank: 20, name: 'Suited JT, QT, KT' };
    }
  }

  // 1 High Card
  if (heldCount === 1 && highCards.length === 1) {
    return { rank: 21, name: '1 High Card (J-A)' };
  }

  return { rank: 22, name: 'Nothing' };
}

// Get complete priority rank (1-36)
// Based on Wizard of Odds 9/6 Jacks or Better optimal strategy
// https://wizardofodds.com/games/video-poker/strategy/jacks-or-better/9-6/optimal/
function getCompleteRank(hand: Card[], holds: boolean[]): { rank: number; name: string } {
  const heldCards = hand.filter((_, i) => holds[i]);
  const heldCount = heldCards.length;

  // Rank 36: Discard Everything
  if (heldCount === 0) {
    return { rank: 36, name: 'Discard Everything' };
  }

  // Pat hands (hold all 5)
  if (heldCount === 5) {
    const evaluation = evaluateHand(hand);
    switch (evaluation.rank) {
      case 'royal_flush': return { rank: 1, name: 'Royal Flush' };
      case 'straight_flush': return { rank: 2, name: 'Straight Flush' };
      case 'four_of_a_kind': return { rank: 3, name: 'Four of a Kind' };
      case 'full_house': return { rank: 5, name: 'Full House' };
      case 'flush': return { rank: 6, name: 'Flush' };
      case 'straight': return { rank: 8, name: 'Straight' };
      default: return { rank: 36, name: 'Discard Everything' };
    }
  }

  const heldRanks = heldCards.map(c => c.rank);
  const heldSuits = heldCards.map(c => c.suit);
  const isSuited = new Set(heldSuits).size === 1;
  const sortedRanks = [...heldRanks].sort((a, b) => a - b);
  const highCards = heldCards.filter(c => c.rank >= 11);
  const highCardCount = highCards.length;

  // Count for pairs/trips
  const rankCounts = new Map<Rank, number>();
  for (const r of heldRanks) rankCounts.set(r, (rankCounts.get(r) || 0) + 1);
  const maxCount = Math.max(...rankCounts.values());

  // Rank 7: Three of a Kind
  if (maxCount === 3) return { rank: 7, name: 'Three of a Kind' };

  // Rank 10: Two Pair
  if (heldCount === 4 && maxCount === 2 && [...rankCounts.values()].filter(c => c === 2).length === 2) {
    return { rank: 10, name: 'Two Pair' };
  }

  // Rank 11: High Pair (J-A)
  if (maxCount === 2 && heldCount === 2) {
    const pairRank = [...rankCounts.entries()].find(([_, c]) => c === 2)?.[0];
    if (pairRank && pairRank >= 11) return { rank: 11, name: 'High Pair (J-A)' };
  }

  // Rank 15: Low Pair (2-10)
  if (maxCount === 2 && heldCount === 2) {
    const pairRank = [...rankCounts.entries()].find(([_, c]) => c === 2)?.[0];
    if (pairRank && pairRank <= 10) return { rank: 15, name: 'Low Pair (2-10)' };
  }

  // Check royal flush draws (suited cards from 10-A)
  const royalRanks = [10, 11, 12, 13, 14];
  const isAllRoyal = heldCards.every(c => royalRanks.includes(c.rank));

  // Rank 4: 4 to a Royal Flush
  if (isSuited && heldCount === 4 && isAllRoyal) {
    return { rank: 4, name: '4 to a Royal Flush' };
  }

  // Rank 12: 3 to a Royal Flush
  if (isSuited && heldCount === 3 && isAllRoyal) {
    return { rank: 12, name: '3 to a Royal Flush' };
  }

  // 4-card straight flush draws
  if (isSuited && heldCount === 4) {
    const span = sortedRanks[3] - sortedRanks[0];
    // Rank 9: 4 to a Straight Flush (any type - open or inside)
    if (span <= 4) {
      return { rank: 9, name: '4 to a Straight Flush' };
    }
    // Rank 13: 4 to a Flush (not a straight flush draw)
    return { rank: 13, name: '4 to a Flush' };
  }

  // 4-card straight draws (unsuited)
  if (!isSuited && heldCount === 4 && new Set(heldRanks).size === 4) {
    const span = sortedRanks[3] - sortedRanks[0];
    const hasT = heldRanks.includes(10), hasJ = heldRanks.includes(11);
    const hasQ = heldRanks.includes(12), hasK = heldRanks.includes(13);
    const hasA = heldRanks.includes(14);

    // Rank 14: Unsuited TJQK
    if (hasT && hasJ && hasQ && hasK) {
      return { rank: 14, name: 'Unsuited TJQK' };
    }

    // Rank 16: 4 to an Outside Straight (0-2 high cards)
    // Open-ended: span of 3, not at edges (2-5 through 10-K)
    if (span === 3 && sortedRanks[0] >= 2 && sortedRanks[3] <= 13) {
      return { rank: 16, name: '4 to an Outside Straight' };
    }

    // Rank 19: 4 to an Inside Straight (4 high cards) - AKQJ
    if (hasA && hasK && hasQ && hasJ) {
      return { rank: 19, name: '4 to an Inside Straight (4 high cards)' };
    }

    // Rank 22: 4 to an Inside Straight (3 high cards)
    if (span <= 4 && highCardCount === 3) {
      return { rank: 22, name: '4 to an Inside Straight (3 high cards)' };
    }
  }

  // 3-card straight flush draws (suited)
  if (isSuited && heldCount === 3 && !isAllRoyal) {
    const hasAce = heldRanks.includes(14);

    // For ace-low straights, treat Ace as 1
    // Ace-low SF draws: A-2-3, A-2-4, A-2-5, A-3-4, A-3-5, A-4-5 (any 3 from A-2-3-4-5)
    const lowCards = heldRanks.filter(r => r <= 5 || r === 14);
    const isAceLowDraw = hasAce && lowCards.length === 3 && heldRanks.every(r => r <= 5 || r === 14);

    if (isAceLowDraw) {
      // All ace-low SF draws are Type 2 (Rank 23)
      return { rank: 23, name: '3 to a Straight Flush (Type 2)' };
    }

    // For non-ace-low, check normal span
    const span = sortedRanks[2] - sortedRanks[0];
    if (span <= 4) {
      // Calculate gaps: span - (cards - 1) = span - 2
      const gaps = span - 2;
      const is234 = sortedRanks[0] === 2 && sortedRanks[1] === 3 && sortedRanks[2] === 4;

      // Type 1: high cards >= gaps (Rank 17)
      // Examples: 6-7-8 (0 gaps, 0 high), 5-7-8 suited (1 gap, 0 high? No - needs 1 high)
      // 9-T-Q (1 gap, 1 high), 9-J-Q (1 gap, 2 high), 8-9-T (0 gaps, 0 high)
      if (highCardCount >= gaps) {
        return { rank: 17, name: '3 to a Straight Flush (Type 1)' };
      }

      // Type 3: 2 gaps, 0 high cards (Rank 35) - check BEFORE Type 2
      // Examples: 3-5-7, 4-6-8, 5-7-9 (all with 2 gaps, no high cards)
      if (gaps === 2 && highCardCount === 0 && !is234) {
        return { rank: 35, name: '3 to a Straight Flush (Type 3)' };
      }

      // Type 2: 1 gap 0 high, 2 gaps 1 high, or 2-3-4 (Rank 23)
      // Examples: 5-6-8 (1 gap, 0 high), 5-7-J (2 gaps, 1 high), 2-3-4
      if ((gaps === 1 && highCardCount === 0) ||
          (gaps === 2 && highCardCount === 1) ||
          is234) {
        return { rank: 23, name: '3 to a Straight Flush (Type 2)' };
      }

      // Default fallback for any other 3 to SF case
      return { rank: 35, name: '3 to a Straight Flush (Type 3)' };
    }
  }

  // 2-card suited high card combinations
  if (isSuited && heldCount === 2 && highCardCount === 2) {
    const hasA = heldRanks.includes(14), hasK = heldRanks.includes(13);
    const hasQ = heldRanks.includes(12), hasJ = heldRanks.includes(11);

    // Rank 18: Suited QJ
    if (hasQ && hasJ) return { rank: 18, name: 'Suited QJ' };

    // Rank 20: Suited KQ or KJ
    if (hasK && (hasQ || hasJ)) return { rank: 20, name: 'Suited KQ or KJ' };

    // Rank 21: Suited AK, AQ, or AJ
    if (hasA && (hasK || hasQ || hasJ)) return { rank: 21, name: 'Suited AK, AQ, or AJ' };
  }

  // Rank 24: Unsuited JQK (3 cards)
  if (!isSuited && heldCount === 3 && highCardCount === 3) {
    const hasK = heldRanks.includes(13), hasQ = heldRanks.includes(12), hasJ = heldRanks.includes(11);
    if (hasJ && hasQ && hasK) {
      return { rank: 24, name: 'Unsuited JQK' };
    }
  }

  // 2-card unsuited high card combinations
  if (!isSuited && heldCount === 2 && highCardCount === 2) {
    const hasA = heldRanks.includes(14), hasK = heldRanks.includes(13);
    const hasQ = heldRanks.includes(12), hasJ = heldRanks.includes(11);

    // Rank 25: Unsuited JQ
    if (hasJ && hasQ && !hasK && !hasA) return { rank: 25, name: 'Unsuited JQ' };

    // Rank 27: 2 Unsuited High Cards (K highest) - KJ, KQ
    if (hasK && !hasA) return { rank: 27, name: '2 Unsuited High Cards (K highest)' };

    // Rank 29: 2 Unsuited High Cards (A highest) - AK, AQ, AJ
    if (hasA) return { rank: 29, name: '2 Unsuited High Cards (A highest)' };
  }

  // Suited T + face card combinations
  if (isSuited && heldCount === 2 && heldRanks.includes(10)) {
    const other = heldRanks.find(r => r !== 10);
    // Rank 26: Suited TJ
    if (other === 11) return { rank: 26, name: 'Suited TJ' };
    // Rank 28: Suited TQ
    if (other === 12) return { rank: 28, name: 'Suited TQ' };
    // Rank 31: Suited TK
    if (other === 13) return { rank: 31, name: 'Suited TK' };
  }

  // Single high cards
  if (heldCount === 1 && highCardCount === 1) {
    const card = highCards[0];
    // Rank 30: J only
    if (card.rank === 11) return { rank: 30, name: 'J only' };
    // Rank 32: Q only
    if (card.rank === 12) return { rank: 32, name: 'Q only' };
    // Rank 33: K only
    if (card.rank === 13) return { rank: 33, name: 'K only' };
    // Rank 34: A only
    if (card.rank === 14) return { rank: 34, name: 'A only' };
  }

  // Default: Discard Everything
  return { rank: 36, name: 'Discard Everything' };
}

// Combined function that returns both simplified and complete ranks
function getPriorityCategory(hand: Card[], holds: boolean[], _ev: number): { rank: number; completeRank: number; name: string } {
  const simplified = getSimplifiedRank(hand, holds);
  const complete = getCompleteRank(hand, holds);

  // Use the complete name as it's more specific
  return {
    rank: simplified.rank,
    completeRank: complete.rank,
    name: complete.name
  };
}

// Generate all 32 possible hold patterns for 5 cards
function generateAllHoldPatterns(): boolean[][] {
  const patterns: boolean[][] = [];
  for (let i = 0; i < 32; i++) {
    patterns.push([
      (i & 1) !== 0,
      (i & 2) !== 0,
      (i & 4) !== 0,
      (i & 8) !== 0,
      (i & 16) !== 0,
    ]);
  }
  return patterns;
}

// Calculate the expected value for a given hold pattern
// This uses combinatorics to calculate exact EV
export function calculateEV(hand: Card[], holds: boolean[], deck: Card[]): number {
  const heldCards = hand.filter((_, i) => holds[i]);
  const discardCount = 5 - heldCards.length;

  if (discardCount === 0) {
    // No cards to draw, EV is just the payout
    const evaluation = evaluateHand(hand);
    return evaluation.payout;
  }

  // Build remaining deck (excluding held cards)
  const remainingDeck = deck.filter(
    deckCard => !heldCards.some(
      heldCard => heldCard.rank === deckCard.rank && heldCard.suit === deckCard.suit
    )
  );

  // Also exclude the discarded cards from the original hand
  const discardedCards = hand.filter((_, i) => !holds[i]);
  const availableDeck = remainingDeck.filter(
    deckCard => !discardedCards.some(
      discCard => discCard.rank === deckCard.rank && discCard.suit === deckCard.suit
    )
  );

  // Calculate all possible final hands and their probabilities
  let totalEV = 0;
  const combinations = getCombinations(availableDeck, discardCount);

  for (const drawn of combinations) {
    const finalHand = [...heldCards, ...drawn];
    const evaluation = evaluateHand(finalHand);
    totalEV += evaluation.payout;
  }

  return totalEV / combinations.length;
}

// Generate all combinations of k elements from array
function getCombinations<T>(array: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (array.length < k) return [];

  const result: T[][] = [];

  function combine(start: number, combo: T[]) {
    if (combo.length === k) {
      result.push([...combo]);
      return;
    }

    for (let i = start; i < array.length; i++) {
      combo.push(array[i]);
      combine(i + 1, combo);
      combo.pop();
    }
  }

  combine(0, []);
  return result;
}

// Describe what type of hand/draw the held cards represent
function describeHold(hand: Card[], holds: boolean[]): string {
  const heldCards = hand.filter((_, i) => holds[i]);
  const heldCount = heldCards.length;

  if (heldCount === 0) return 'Discard all';
  if (heldCount === 5) {
    const evaluation = evaluateHand(hand);
    return `Keep ${evaluation.name}`;
  }

  // Check for specific patterns
  const heldRanks = heldCards.map(c => c.rank);
  const heldSuits = heldCards.map(c => c.suit);
  const uniqueRanks = [...new Set(heldRanks)];
  const uniqueSuits = [...new Set(heldSuits)];

  // All same suit
  const isSuited = uniqueSuits.length === 1;

  // Check for pairs/trips
  const rankCounts = new Map<Rank, number>();
  for (const rank of heldRanks) {
    rankCounts.set(rank, (rankCounts.get(rank) || 0) + 1);
  }
  const counts = Array.from(rankCounts.values()).sort((a, b) => b - a);

  if (counts[0] === 4) return 'Four of a Kind';
  if (counts[0] === 3 && counts[1] === 2) return 'Full House';
  if (counts[0] === 3) return 'Three of a Kind';
  if (counts[0] === 2 && counts[1] === 2) return 'Two Pair';

  if (counts[0] === 2) {
    const pairRank = [...rankCounts.entries()].find(([_, c]) => c === 2)?.[0];
    if (pairRank && pairRank >= 11) {
      const rankName = pairRank === 14 ? 'Aces' : pairRank === 13 ? 'Kings' : pairRank === 12 ? 'Queens' : 'Jacks';
      return `High pair (${rankName})`;
    }
    return `Low pair`;
  }

  // Check for royal flush draw
  const royalRanks = [10, 11, 12, 13, 14];
  if (isSuited && heldCards.every(c => royalRanks.includes(c.rank))) {
    return `${heldCount} to a Royal Flush`;
  }

  // Check for straight flush draw
  if (isSuited) {
    const sortedRanks = [...heldRanks].sort((a, b) => a - b);
    const span = sortedRanks[sortedRanks.length - 1] - sortedRanks[0];
    if (span <= 4) {
      return `${heldCount} to a Straight Flush`;
    }
    return `${heldCount} to a Flush`;
  }

  // Check for straight draw
  const sortedRanks = [...uniqueRanks].sort((a, b) => a - b);
  const span = sortedRanks[sortedRanks.length - 1] - sortedRanks[0];
  if (uniqueRanks.length === heldCount && span <= 4) {
    const isOpenEnded = sortedRanks[0] > 2 && sortedRanks[sortedRanks.length - 1] < 14;
    return isOpenEnded ? `${heldCount} to an Outside Straight` : `${heldCount} to an Inside Straight`;
  }

  // High cards
  const highCards = heldCards.filter(c => c.rank >= 11);
  if (highCards.length === heldCount && heldCount <= 3) {
    const names = highCards.map(c =>
      c.rank === 14 ? 'A' : c.rank === 13 ? 'K' : c.rank === 12 ? 'Q' : 'J'
    );
    if (isSuited) {
      return `Suited ${names.join('')}`;
    }
    return `${names.join('')} (high cards)`;
  }

  // Generic description
  return `Hold ${heldCards.map(cardToString).join(' ')}`;
}

// Main strategy function - analyzes hand and returns optimal play
export function analyzeHand(hand: Card[], fullDeck: Card[]): StrategyResult {
  const allPatterns = generateAllHoldPatterns();

  // Build deck without the dealt hand
  const remainingDeck = fullDeck.filter(
    deckCard => !hand.some(
      handCard => handCard.rank === deckCard.rank && handCard.suit === deckCard.suit
    )
  );

  // Calculate EV for all 32 hold patterns
  const evaluatedPatterns: HoldPattern[] = allPatterns.map(holds => {
    const ev = calculateEV(hand, holds, remainingDeck);
    const explanation = describeHold(hand, holds);
    return {
      holds,
      expectedValue: ev,
      explanation,
    };
  });

  // Sort by EV (descending)
  evaluatedPatterns.sort((a, b) => b.expectedValue - a.expectedValue);

  const optimal = evaluatedPatterns[0];
  const priorityCategory = getPriorityCategory(hand, optimal.holds, optimal.expectedValue);

  return {
    optimalHolds: optimal.holds,
    optimalEV: optimal.expectedValue,
    explanation: optimal.explanation,
    priorityCategory,
    allPatterns: evaluatedPatterns,
  };
}

// Compare player's hold to optimal and generate feedback
export function compareToOptimal(
  hand: Card[],
  playerHolds: boolean[],
  fullDeck: Card[]
): {
  isOptimal: boolean;
  playerEV: number;
  optimalEV: number;
  evDifference: number;
  optimalHolds: boolean[];
  playerExplanation: string;
  optimalExplanation: string;
  priorityCategory: { rank: number; completeRank: number; name: string };
  playerPriorityCategory: { rank: number; completeRank: number; name: string };
  feedback: string;
} {
  const analysis = analyzeHand(hand, fullDeck);

  const remainingDeck = fullDeck.filter(
    deckCard => !hand.some(
      handCard => handCard.rank === deckCard.rank && handCard.suit === deckCard.suit
    )
  );

  const playerEV = calculateEV(hand, playerHolds, remainingDeck);
  const playerExplanation = describeHold(hand, playerHolds);
  const playerPriorityCategory = getPriorityCategory(hand, playerHolds, playerEV);

  const isOptimal = JSON.stringify(playerHolds) === JSON.stringify(analysis.optimalHolds);
  const evDifference = analysis.optimalEV - playerEV;

  let feedback: string;
  if (isOptimal) {
    feedback = `Correct! ${analysis.explanation} is the optimal play with an expected value of ${analysis.optimalEV.toFixed(4)}.`;
  } else {
    feedback = `Suboptimal play. You chose "${playerExplanation}" (EV: ${playerEV.toFixed(4)}) but the optimal play is "${analysis.explanation}" (EV: ${analysis.optimalEV.toFixed(4)}). This costs you ${evDifference.toFixed(4)} expected units per hand.`;
  }

  return {
    isOptimal,
    playerEV,
    optimalEV: analysis.optimalEV,
    evDifference,
    optimalHolds: analysis.optimalHolds,
    playerExplanation,
    optimalExplanation: analysis.explanation,
    priorityCategory: analysis.priorityCategory,
    playerPriorityCategory,
    feedback,
  };
}

// Simplified strategy using the strategy hierarchy
// This is faster than computing all EVs but less precise
export function getQuickStrategy(hand: Card[]): { holds: boolean[]; explanation: string } {
  const evaluation = evaluateHand(hand);

  // 1. Keep pat hands (winning hands)
  if (['royal_flush', 'straight_flush', 'four_of_a_kind', 'full_house', 'flush', 'straight'].includes(evaluation.rank)) {
    return { holds: [true, true, true, true, true], explanation: `Keep ${evaluation.name}` };
  }

  // 2. Four to a Royal Flush
  const royalDraw = getRoyalFlushDraw(hand);
  if (royalDraw && royalDraw.length === 4) {
    const holds = hand.map(c => royalDraw.some(r => r.rank === c.rank && r.suit === c.suit));
    return { holds, explanation: '4 to a Royal Flush' };
  }

  // 3. Three of a Kind
  if (evaluation.rank === 'three_of_a_kind') {
    const rankCounts = new Map<Rank, number>();
    for (const card of hand) {
      rankCounts.set(card.rank, (rankCounts.get(card.rank) || 0) + 1);
    }
    const tripRank = [...rankCounts.entries()].find(([_, c]) => c === 3)?.[0];
    const holds = hand.map(c => c.rank === tripRank);
    return { holds, explanation: 'Three of a Kind' };
  }

  // 4. Two Pair
  if (evaluation.rank === 'two_pair') {
    const rankCounts = new Map<Rank, number>();
    for (const card of hand) {
      rankCounts.set(card.rank, (rankCounts.get(card.rank) || 0) + 1);
    }
    const holds = hand.map(c => (rankCounts.get(c.rank) || 0) >= 2);
    return { holds, explanation: 'Two Pair' };
  }

  // 5. Four to a Straight Flush
  const sfDraw = getStraightFlushDraw(hand);
  if (sfDraw && sfDraw.length === 4) {
    const holds = hand.map(c => sfDraw.some(s => s.rank === c.rank && s.suit === c.suit));
    return { holds, explanation: '4 to a Straight Flush' };
  }

  // 6. High Pair (Jacks or Better)
  const highPair = hasHighPair(hand);
  if (highPair.has && highPair.rank) {
    const holds = hand.map(c => c.rank === highPair.rank);
    return { holds, explanation: `High Pair (${highPair.rank === 14 ? 'Aces' : highPair.rank === 13 ? 'Kings' : highPair.rank === 12 ? 'Queens' : 'Jacks'})` };
  }

  // 7. Three to a Royal Flush
  if (royalDraw && royalDraw.length === 3) {
    const holds = hand.map(c => royalDraw.some(r => r.rank === c.rank && r.suit === c.suit));
    return { holds, explanation: '3 to a Royal Flush' };
  }

  // 8. Four to a Flush
  const flushDraw = getFlushDraw(hand);
  if (flushDraw && flushDraw.cards.length === 4) {
    const holds = hand.map(c => c.suit === flushDraw.suit);
    return { holds, explanation: '4 to a Flush' };
  }

  // 9. Low Pair
  const lowPair = hasLowPair(hand);
  if (lowPair.has && lowPair.rank) {
    const holds = hand.map(c => c.rank === lowPair.rank);
    return { holds, explanation: 'Low Pair' };
  }

  // 10. Four to an Outside Straight
  // (Simplified - would need more complex logic for full accuracy)

  // 11-14. High cards
  const highCards = getHighCards(hand);
  if (highCards.length > 0) {
    // Keep up to 2 high cards (prefer suited, prefer lower)
    const holds = hand.map(c => c.rank >= 11);
    const heldCount = holds.filter(h => h).length;
    if (heldCount <= 2) {
      return { holds, explanation: `${heldCount} High Card${heldCount > 1 ? 's' : ''}` };
    }
    // If more than 2 high cards, keep the 2 lowest
    const sorted = [...highCards].sort((a, b) => a.rank - b.rank);
    const toKeep = sorted.slice(0, 2);
    return {
      holds: hand.map(c => toKeep.some(k => k.rank === c.rank && k.suit === c.suit)),
      explanation: '2 High Cards (lowest)',
    };
  }

  // 15. Discard all
  return { holds: [false, false, false, false, false], explanation: 'Discard all (no draws)' };
}
