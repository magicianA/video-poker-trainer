export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14; // 11=J, 12=Q, 13=K, 14=A

export interface Card {
  rank: Rank;
  suit: Suit;
}

export type HandRank =
  | 'royal_flush'
  | 'straight_flush'
  | 'four_of_a_kind'
  | 'full_house'
  | 'flush'
  | 'straight'
  | 'three_of_a_kind'
  | 'two_pair'
  | 'jacks_or_better'
  | 'nothing';

export interface HandEvaluation {
  rank: HandRank;
  name: string;
  payout: number;
}

export interface HoldPattern {
  holds: boolean[]; // [card0, card1, card2, card3, card4]
  expectedValue: number;
  explanation: string;
  resultingHandType?: string;
}

export interface PriorityCategory {
  rank: number;           // Simplified rank (1-22)
  completeRank: number;   // Complete rank (1-36)
  name: string;
}

export interface StrategyResult {
  optimalHolds: boolean[];
  optimalEV: number;
  explanation: string;
  priorityCategory: PriorityCategory;
  allPatterns: HoldPattern[];
}

export interface GameState {
  deck: Card[];
  hand: Card[];
  heldCards: boolean[];
  phase: 'betting' | 'deal' | 'draw' | 'showdown';
  credits: number;
  bet: number;
  lastWin: number;
  statistics: GameStatistics;
}

export interface GameStatistics {
  handsPlayed: number;
  totalBet: number;
  totalWon: number;
  optimalPlays: number;
  suboptimalPlays: number;
  handCounts: Record<HandRank, number>;
}

export interface SimulationResult {
  totalHands: number;
  totalBet: number;
  totalWon: number;
  netResult: number;
  expectedValue: number;
  variance: number;
  standardDeviation: number;
  handDistribution: Record<HandRank, number>;
  outcomeDistribution: { bucket: number; count: number }[];
}
