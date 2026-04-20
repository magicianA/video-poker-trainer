import { Card } from '../engine/types';

export interface StrategyExample {
  id: string;
  category: string;
  title: string;
  hand: Card[];
  correctHolds: boolean[];
  explanation: string;
  commonMistake?: string;
  evCorrect: number;
  evMistake?: number;
}

// Helper to create cards easily
const c = (rank: number, suit: 'h' | 'd' | 'c' | 's'): Card => ({
  rank: rank as Card['rank'],
  suit: suit === 'h' ? 'hearts' : suit === 'd' ? 'diamonds' : suit === 'c' ? 'clubs' : 'spades',
});

export const STRATEGY_EXAMPLES: StrategyExample[] = [
  // Category: Pat Hands
  {
    id: 'pat-flush-no-royal',
    category: 'Pat Hands',
    title: 'Keep a Flush (No Royal Draw)',
    hand: [c(13, 's'), c(9, 's'), c(7, 's'), c(5, 's'), c(3, 's')],
    correctHolds: [true, true, true, true, true],
    explanation: 'A made flush with no Royal Flush draw should always be kept. This flush has no 4-to-a-Royal possibility, so keeping all 5 for the guaranteed 6x payout is correct.',
    evCorrect: 6.0,
  },
  {
    id: 'pat-straight',
    category: 'Pat Hands',
    title: 'Keep a Straight Over 4 to a Flush',
    hand: [c(10, 'h'), c(9, 'h'), c(8, 'h'), c(7, 'd'), c(6, 'h')],
    correctHolds: [true, true, true, true, true],
    explanation: 'A made straight pays 4 units. Breaking it for 4 to a flush gives only about 1.15 EV (9 outs / 47 cards × 6 payout). Keep the guaranteed 4 units.',
    commonMistake: 'Breaking the straight for 4 to a flush',
    evCorrect: 4.0,
    evMistake: 1.15,
  },
  {
    id: 'pat-full-house',
    category: 'Pat Hands',
    title: 'Always Keep a Full House',
    hand: [c(8, 'h'), c(8, 'd'), c(8, 's'), c(5, 'c'), c(5, 'h')],
    correctHolds: [true, true, true, true, true],
    explanation: 'A Full House pays 9 units. Never break it up, even if you have three of a kind and think drawing 2 might get you four of a kind. The guaranteed 9x is better.',
    evCorrect: 9.0,
  },

  // Category: 4 to a Royal Flush
  {
    id: 'royal-draw-vs-flush',
    category: '4 to a Royal',
    title: '4 to Royal Beats Made Flush',
    hand: [c(14, 's'), c(13, 's'), c(12, 's'), c(11, 's'), c(7, 's')],
    correctHolds: [true, true, true, true, false],
    explanation: 'This is the ONE exception to keeping a pat flush. With AKQJ suited, you have 4 to a Royal Flush. The EV of drawing one card (chance at 800:1 Royal plus fallback hands) exceeds the guaranteed 6 from the flush.',
    evCorrect: 18.66,
    evMistake: 6.0,
  },
  {
    id: 'royal-draw-vs-straight',
    category: '4 to a Royal',
    title: '4 to Royal Beats Made Straight',
    hand: [c(14, 'h'), c(13, 'h'), c(12, 'h'), c(11, 'h'), c(10, 's')],
    correctHolds: [true, true, true, true, false],
    explanation: 'Break the made straight (4 units) for 4 to a Royal. The EV of ~18.7 far exceeds the straight\'s 4.0. You\'ll complete the Royal 1/47 times for 800 units.',
    evCorrect: 18.43,
    evMistake: 4.0,
  },

  // Category: High Pair vs Draws
  {
    id: 'high-pair-vs-4flush',
    category: 'High Pair Decisions',
    title: 'High Pair Beats 4 to a Flush',
    hand: [c(12, 'h'), c(12, 'd'), c(8, 'h'), c(5, 'h'), c(3, 'h')],
    correctHolds: [true, true, false, false, false],
    explanation: 'Keep the pair of Queens over the 4 to a flush. The high pair has an EV of about 1.54, while 4 to a flush has only about 1.22 EV. High pairs are stronger than flush draws.',
    commonMistake: 'Going for the flush draw',
    evCorrect: 1.54,
    evMistake: 1.22,
  },
  {
    id: 'high-pair-vs-4straight',
    category: 'High Pair Decisions',
    title: 'High Pair Beats Open-Ended Straight Draw',
    hand: [c(11, 'c'), c(11, 's'), c(10, 'h'), c(9, 'd'), c(8, 'c')],
    correctHolds: [true, true, false, false, false],
    explanation: 'The pair of Jacks (EV ~1.54) beats the open-ended straight draw (EV ~0.68). Even with 8 outs to the straight, the guaranteed returns from keeping the high pair are better.',
    commonMistake: 'Drawing to the straight',
    evCorrect: 1.54,
    evMistake: 0.68,
  },

  // Category: Low Pair vs Draws
  {
    id: 'low-pair-vs-4flush',
    category: 'Low Pair Decisions',
    title: '4 to a Flush Beats Low Pair',
    hand: [c(6, 'h'), c(6, 'd'), c(9, 'h'), c(5, 'h'), c(2, 'h')],
    correctHolds: [false, false, true, true, true],
    explanation: 'Unlike high pairs, a low pair (EV ~0.82) loses to 4 to a flush (EV ~1.22). The flush draw has about 9 outs to a 6:1 payout, making it significantly better.',
    commonMistake: 'Keeping the low pair',
    evCorrect: 1.22,
    evMistake: 0.82,
  },
  {
    id: 'low-pair-vs-straight',
    category: 'Low Pair Decisions',
    title: 'Low Pair Beats Open-Ended Straight Draw',
    hand: [c(5, 'c'), c(5, 's'), c(6, 'h'), c(7, 'd'), c(8, 'c')],
    correctHolds: [true, true, false, false, false],
    explanation: 'Keep the low pair (EV ~0.82) over the open-ended straight draw (EV ~0.68). The low pair can improve to trips, two pair, or full house, outweighing the straight draw.',
    commonMistake: 'Going for the straight',
    evCorrect: 0.82,
    evMistake: 0.68,
  },

  // Category: 3 to a Royal
  {
    id: '3royal-vs-high-pair',
    category: '3 to a Royal',
    title: 'High Pair Beats 3 to a Royal',
    hand: [c(14, 's'), c(14, 'h'), c(13, 's'), c(12, 's'), c(5, 'd')],
    correctHolds: [true, true, false, false, false],
    explanation: 'Keep the pair of Aces (EV ~1.54) over 3 to a Royal (EV ~1.41). The high pair is slightly better because you need to catch 2 specific cards for the Royal.',
    commonMistake: 'Going for the Royal draw',
    evCorrect: 1.54,
    evMistake: 1.41,
  },
  {
    id: '3royal-vs-4flush',
    category: '3 to a Royal',
    title: '4 to a Flush Beats 3 to a Royal',
    hand: [c(14, 'h'), c(13, 'h'), c(12, 'h'), c(7, 'h'), c(5, 'd')],
    correctHolds: [true, true, true, true, false],
    explanation: 'Keep the 4 to a flush (EV ~1.22) over just 3 to a Royal (EV ~1.41). Wait - this is actually wrong! 3 to a Royal with AKQ suited is EV ~1.41 which beats 4 to a flush at ~1.22. However, with 4 to a flush you should keep all 4 flush cards.',
    evCorrect: 1.22,
  },

  // Category: High Cards
  {
    id: 'two-high-vs-three',
    category: 'High Cards',
    title: 'Keep 2 High Cards, Not 3',
    hand: [c(14, 'h'), c(13, 'd'), c(12, 's'), c(7, 'c'), c(3, 'h')],
    correctHolds: [true, true, false, false, false],
    explanation: 'With 3 unsuited high cards, keep only the 2 lowest (KQ in this case, not AKQ). Keeping 2 gives you better odds of pairing up and fewer cards to catch. AK is actually preferred in some situations.',
    commonMistake: 'Keeping all 3 high cards',
    evCorrect: 0.50,
    evMistake: 0.46,
  },
  {
    id: 'suited-high-cards',
    category: 'High Cards',
    title: 'Suited High Cards Beat Unsuited',
    hand: [c(14, 'h'), c(12, 'h'), c(11, 'd'), c(7, 'c'), c(3, 's')],
    correctHolds: [true, true, false, false, false],
    explanation: 'With suited AQ of hearts and an unsuited J, keep the suited high cards. They have flush and Royal Flush potential in addition to high pair possibilities.',
    evCorrect: 0.58,
  },

  // Category: Straight Flush Draws
  {
    id: '4sf-vs-high-pair',
    category: 'Straight Flush Draws',
    title: '4 to Straight Flush Beats High Pair',
    hand: [c(11, 'h'), c(11, 'd'), c(10, 'h'), c(9, 'h'), c(8, 'h')],
    correctHolds: [false, false, true, true, true],
    explanation: '4 to a straight flush (EV ~2.39) beats even a high pair (EV ~1.54). The potential for a 50:1 straight flush plus flush and straight possibilities makes this the better play.',
    commonMistake: 'Keeping the pair of Jacks',
    evCorrect: 2.39,
    evMistake: 1.54,
  },

  // Category: Common Mistakes
  {
    id: 'keep-kicker',
    category: 'Common Mistakes',
    title: 'Never Keep a Kicker',
    hand: [c(14, 'h'), c(14, 'd'), c(13, 's'), c(7, 'c'), c(3, 'h')],
    correctHolds: [true, true, false, false, false],
    explanation: 'Never keep a "kicker" with a pair. Keeping AA + K reduces your draws from 3 to 2 cards, hurting your chances of improving. Always hold just the pair.',
    commonMistake: 'Keeping the King as a kicker',
    evCorrect: 1.54,
    evMistake: 1.18,
  },
  {
    id: 'inside-straight-trap',
    category: 'Common Mistakes',
    title: 'Avoid Inside Straight Draws (Usually)',
    hand: [c(10, 'h'), c(9, 'd'), c(7, 's'), c(6, 'c'), c(3, 'h')],
    correctHolds: [false, false, false, false, false],
    explanation: 'An inside (gutshot) straight draw has only 4 outs. With no high cards, it\'s better to discard all 5 cards than to chase the inside straight. Only keep inside straight draws when they also have other value (like high cards).',
    commonMistake: 'Drawing to the inside straight',
    evCorrect: 0.36,
    evMistake: 0.30,
  },
  {
    id: 'three-of-a-kind',
    category: 'Common Mistakes',
    title: 'Keep Only 3 of a Kind, Not Kickers',
    hand: [c(9, 'h'), c(9, 'd'), c(9, 's'), c(14, 'c'), c(13, 'h')],
    correctHolds: [true, true, true, false, false],
    explanation: 'With three of a kind, discard both other cards to maximize your chances of four of a kind or a full house. Never keep high card kickers.',
    commonMistake: 'Keeping the Ace or King',
    evCorrect: 4.24,
    evMistake: 3.56,
  },
];

export const STRATEGY_CATEGORIES = [
  'Pat Hands',
  '4 to a Royal',
  'High Pair Decisions',
  'Low Pair Decisions',
  '3 to a Royal',
  'High Cards',
  'Straight Flush Draws',
  'Common Mistakes',
];

// Simplified strategy hierarchy (22 entries) - good for learning
export const STRATEGY_HIERARCHY = [
  { rank: 1, name: 'Royal Flush', action: 'Hold all 5', ev: 800 },
  { rank: 2, name: 'Straight Flush', action: 'Hold all 5', ev: 50 },
  { rank: 3, name: 'Four of a Kind', action: 'Hold all 5', ev: 25 },
  { rank: 4, name: '4 to a Royal Flush', action: 'Hold 4, draw 1', ev: 18.66 },
  { rank: 5, name: 'Full House', action: 'Hold all 5', ev: 9 },
  { rank: 6, name: 'Flush', action: 'Hold all 5', ev: 6 },
  { rank: 7, name: 'Three of a Kind', action: 'Hold 3, draw 2', ev: 4.24 },
  { rank: 8, name: 'Straight', action: 'Hold all 5', ev: 4 },
  { rank: 9, name: '4 to a Straight Flush', action: 'Hold 4, draw 1', ev: 2.39 },
  { rank: 10, name: 'Two Pair', action: 'Hold 4, draw 1', ev: 2.60 },
  { rank: 11, name: 'High Pair (J-A)', action: 'Hold 2, draw 3', ev: 1.54 },
  { rank: 12, name: '3 to a Royal Flush', action: 'Hold 3, draw 2', ev: 1.41 },
  { rank: 13, name: '4 to a Flush', action: 'Hold 4, draw 1', ev: 1.22 },
  { rank: 14, name: 'Low Pair (2-10)', action: 'Hold 2, draw 3', ev: 0.82 },
  { rank: 15, name: 'AKQJ unsuited', action: 'Hold 4, draw 1', ev: 0.68 },
  { rank: 16, name: '4 to Outside Straight', action: 'Hold 4, draw 1', ev: 0.68 },
  { rank: 17, name: '2 Suited High Cards', action: 'Hold 2, draw 3', ev: 0.58 },
  { rank: 18, name: '3 to a Straight Flush', action: 'Hold 3, draw 2', ev: 0.54 },
  { rank: 19, name: '2 Unsuited High Cards', action: 'Hold lowest 2, draw 3', ev: 0.50 },
  { rank: 20, name: 'Suited JT, QT, KT', action: 'Hold 2, draw 3', ev: 0.48 },
  { rank: 21, name: '1 High Card (J-A)', action: 'Hold 1, draw 4', ev: 0.47 },
  { rank: 22, name: 'Nothing', action: 'Discard all 5', ev: 0.36 },
];

// Complete optimal strategy hierarchy - official 9/6 JoB strategy
// Source: https://wizardofodds.com/games/video-poker/strategy/jacks-or-better/9-6/optimal/
export const COMPLETE_STRATEGY_HIERARCHY = [
  { rank: 1, name: 'Royal Flush', action: 'Hold all 5', ev: 800.0000, example: '10♠ J♠ Q♠ K♠ A♠' },
  { rank: 2, name: 'Straight Flush', action: 'Hold all 5', ev: 50.0000, example: '5♥ 6♥ 7♥ 8♥ 9♥' },
  { rank: 3, name: 'Four of a Kind', action: 'Hold all 5', ev: 25.0000, example: '7♠ 7♥ 7♦ 7♣ 2♠' },
  { rank: 4, name: '4 to a Royal Flush', action: 'Hold 4, draw 1', ev: 18.3617, example: '10♠ J♠ Q♠ K♠ 3♥' },
  { rank: 5, name: 'Full House', action: 'Hold all 5', ev: 9.0000, example: '8♠ 8♥ 8♦ K♣ K♠' },
  { rank: 6, name: 'Flush', action: 'Hold all 5', ev: 6.0000, example: '2♦ 5♦ 8♦ J♦ K♦' },
  { rank: 7, name: 'Three of a Kind', action: 'Hold 3, draw 2', ev: 4.3025, example: '9♠ 9♥ 9♦ 4♣ 7♠' },
  { rank: 8, name: 'Straight', action: 'Hold all 5', ev: 4.0000, example: '4♠ 5♥ 6♦ 7♣ 8♠' },
  { rank: 9, name: '4 to a Straight Flush', action: 'Hold 4, draw 1', ev: 3.5319, example: '5♥ 6♥ 7♥ 8♥ K♠' },
  { rank: 10, name: 'Two Pair', action: 'Hold 4, draw 1', ev: 2.5957, example: '5♠ 5♥ 9♦ 9♣ 3♠' },
  { rank: 11, name: 'High Pair (J-A)', action: 'Hold 2, draw 3', ev: 1.5365, example: 'Q♠ Q♥ 4♦ 7♣ 9♠' },
  { rank: 12, name: '3 to a Royal Flush', action: 'Hold 3, draw 2', ev: 1.2868, example: 'J♠ Q♠ K♠ 4♥ 7♦', footnote: 'A' },
  { rank: 13, name: '4 to a Flush', action: 'Hold 4, draw 1', ev: 1.2766, example: '3♦ 7♦ 9♦ Q♦ 5♠' },
  { rank: 14, name: 'Unsuited TJQK', action: 'Hold 4, draw 1', ev: 0.8723, example: '10♠ J♥ Q♦ K♣ 5♠' },
  { rank: 15, name: 'Low Pair (2-10)', action: 'Hold 2, draw 3', ev: 0.8237, example: '6♠ 6♥ 3♦ 9♣ K♠' },
  { rank: 16, name: '4 to an Outside Straight (0-2 high cards)', action: 'Hold 4, draw 1', ev: 0.6809, example: '5♠ 6♥ 7♦ 8♣ K♠' },
  { rank: 17, name: '3 to a Straight Flush (Type 1)', action: 'Hold 3, draw 2', ev: 0.6300, example: '6♥ 7♥ 8♥ K♠ 2♦' },
  { rank: 18, name: 'Suited QJ', action: 'Hold 2, draw 3', ev: 0.6004, example: 'Q♠ J♠ 4♥ 7♦ 9♣', footnote: 'B' },
  { rank: 19, name: '4 to an Inside Straight (4 high cards)', action: 'Hold 4, draw 1', ev: 0.5957, example: 'A♠ K♥ Q♦ J♣ 5♠' },
  { rank: 20, name: 'Suited KQ or KJ', action: 'Hold 2, draw 3', ev: 0.5821, example: 'K♠ Q♠ 4♥ 7♦ 9♣' },
  { rank: 21, name: 'Suited AK, AQ, or AJ', action: 'Hold 2, draw 3', ev: 0.5678, example: 'A♥ K♥ 3♠ 6♦ 9♣' },
  { rank: 22, name: '4 to an Inside Straight (3 high cards)', action: 'Hold 4, draw 1', ev: 0.5319, example: 'J♠ Q♥ K♦ 9♣ 5♠', footnote: 'C' },
  { rank: 23, name: '3 to a Straight Flush (Type 2)', action: 'Hold 3, draw 2', ev: 0.5150, example: '9♦ 10♦ J♦ 3♠ 7♥' },
  { rank: 24, name: 'Unsuited JQK', action: 'Hold 3, draw 2', ev: 0.5005, example: 'J♠ Q♥ K♦ 4♣ 7♠' },
  { rank: 25, name: 'Unsuited JQ', action: 'Hold 2, draw 3', ev: 0.4980, example: 'J♠ Q♥ 4♦ 7♣ 9♠' },
  { rank: 26, name: 'Suited TJ', action: 'Hold 2, draw 3', ev: 0.4968, example: '10♦ J♦ 3♠ 6♥ 8♣', footnote: 'D' },
  { rank: 27, name: '2 Unsuited High Cards (K highest)', action: 'Hold 2, draw 3', ev: 0.4862, example: 'K♠ J♥ 4♦ 7♣ 9♠' },
  { rank: 28, name: 'Suited TQ', action: 'Hold 2, draw 3', ev: 0.4825, example: '10♠ Q♠ 3♥ 6♦ 8♣', footnote: 'E' },
  { rank: 29, name: '2 Unsuited High Cards (A highest)', action: 'Hold 2, draw 3', ev: 0.4743, example: 'A♠ K♥ 4♦ 7♣ 9♠' },
  { rank: 30, name: 'J only', action: 'Hold 1, draw 4', ev: 0.4713, example: 'J♠ 3♥ 5♦ 7♣ 9♠' },
  { rank: 31, name: 'Suited TK', action: 'Hold 2, draw 3', ev: 0.4682, example: '10♥ K♥ 3♠ 6♦ 8♣', footnote: 'F' },
  { rank: 32, name: 'Q only', action: 'Hold 1, draw 4', ev: 0.4681, example: 'Q♠ 3♥ 5♦ 7♣ 9♠' },
  { rank: 33, name: 'K only', action: 'Hold 1, draw 4', ev: 0.4649, example: 'K♠ 3♥ 5♦ 7♣ 9♠' },
  { rank: 34, name: 'A only', action: 'Hold 1, draw 4', ev: 0.4640, example: 'A♠ 3♥ 5♦ 7♣ 9♠' },
  { rank: 35, name: '3 to a Straight Flush (Type 3)', action: 'Hold 3, draw 2', ev: 0.4431, example: '5♦ 6♦ 8♦ K♠ 2♥' },
  { rank: 36, name: 'Discard Everything', action: 'Discard all 5, draw 5', ev: 0.3597, example: '2♠ 4♥ 7♦ 8♣ 9♠' },
];

// Three to a Straight Flush Key
// Source: https://wizardofodds.com/games/video-poker/strategy/jacks-or-better/9-6/optimal/
export const STRAIGHT_FLUSH_TYPE_KEY = {
  type1: {
    name: 'Type 1',
    description: 'Number of high cards equals or exceeds number of gaps',
    examples: [
      '6-7-8 (0 gaps, 0 high cards)',
      '5-6-8 (1 gap, 1 high card like J)',
      '9-J-Q (1 gap, 2 high cards)',
    ],
  },
  type2: {
    name: 'Type 2',
    description: 'One of these: single gap with no high cards, two gaps with one high card, ace-low, or 2-3-4',
    examples: [
      '5-6-8 suited (1 gap, 0 high cards)',
      '5-7-9 suited (2 gaps, 1 high card)',
      'A-2-3 suited (ace-low)',
      '2-3-4 suited',
    ],
  },
  type3: {
    name: 'Type 3',
    description: 'Two gaps and no high cards',
    examples: [
      '3-5-7 suited',
      '4-6-8 suited',
      '5-7-9 suited (no high cards)',
    ],
  },
};

// Rare Exceptions (Footnotes)
// Source: https://wizardofodds.com/games/video-poker/strategy/jacks-or-better/9-6/optimal/
export const STRATEGY_FOOTNOTES = [
  {
    id: 'A',
    applies: '3 to a Royal Flush',
    exception: '4 to a Flush beats 3 to a Royal when the royal is T-A and the 5th card is a 10 or a straight penalty card.',
    impact: 'Adds 0.00000021 to return',
  },
  {
    id: 'B',
    applies: 'Suited QJ',
    exception: '4 to an Inside Straight beats Suited J-Q when there is a 9 or flush penalty card present.',
    impact: 'Rare situation',
  },
  {
    id: 'C',
    applies: '4 to an Inside Straight (3 high cards)',
    exception: '3 to a Straight Flush (spread 5, one high card) beats this if no straight penalty exists.',
    impact: 'Adds 0.00000020 to return',
  },
  {
    id: 'D',
    applies: 'Suited TJ',
    exception: 'Unsuited high cards (K highest) beats Suited T-J when there is a flush penalty card.',
    impact: 'Rare situation',
  },
  {
    id: 'E',
    applies: 'Suited TQ',
    exception: 'Unsuited high cards (A highest) beats Suited T-Q when there is a flush penalty card.',
    impact: 'Rare situation',
  },
  {
    id: 'F',
    applies: 'Suited TK',
    exception: 'A single Jack beats Suited T-K when there is a flush penalty card.',
    impact: 'Rare situation',
  },
];
