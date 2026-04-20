import { useState, useCallback, useEffect } from 'react';
import { Card, GameStatistics, HandRank } from '../engine/types';
import { createDeck, shuffleDeck, dealHand, drawCards } from '../engine/deck';
import { evaluateHand } from '../engine/evaluator';
import { getPayout } from '../engine/payout';
import { analyzeHand, compareToOptimal } from '../engine/strategy';

const INITIAL_CREDITS = 1000;

const INITIAL_STATISTICS: GameStatistics = {
  handsPlayed: 0,
  totalBet: 0,
  totalWon: 0,
  optimalPlays: 0,
  suboptimalPlays: 0,
  handCounts: {} as Record<HandRank, number>,
};

// LocalStorage keys
const STORAGE_KEYS = {
  TRAINING_STATS: 'videoPoker_trainingStats',
  TRAINING_CREDITS: 'videoPoker_trainingCredits',
  PLAY_STATS: 'videoPoker_playStats',
  PLAY_CREDITS: 'videoPoker_playCredits',
};

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Error loading from localStorage:', e);
  }
  return defaultValue;
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
}

export function useGame(trainingMode: boolean = false) {
  const statsKey = trainingMode ? STORAGE_KEYS.TRAINING_STATS : STORAGE_KEYS.PLAY_STATS;
  const creditsKey = trainingMode ? STORAGE_KEYS.TRAINING_CREDITS : STORAGE_KEYS.PLAY_CREDITS;

  const [deck, setDeck] = useState<Card[]>([]);
  const [hand, setHand] = useState<Card[]>([]);
  const [heldCards, setHeldCards] = useState<boolean[]>([false, false, false, false, false]);
  const [phase, setPhase] = useState<'betting' | 'deal' | 'draw' | 'showdown'>('betting');
  const [credits, setCredits] = useState(() => loadFromStorage(creditsKey, INITIAL_CREDITS));
  const [bet, setBet] = useState(5);
  const [lastWin, setLastWin] = useState(0);
  const [statistics, setStatistics] = useState<GameStatistics>(() => loadFromStorage(statsKey, INITIAL_STATISTICS));
  const [lastHandRank, setLastHandRank] = useState<HandRank | null>(null);

  // Persist statistics to localStorage whenever they change
  useEffect(() => {
    saveToStorage(statsKey, statistics);
  }, [statistics, statsKey]);

  // Persist credits to localStorage whenever they change
  useEffect(() => {
    saveToStorage(creditsKey, credits);
  }, [credits, creditsKey]);

  // Training mode specific state
  const [feedbackShown, setFeedbackShown] = useState(false);
  const [feedbackData, setFeedbackData] = useState<{
    isOptimal: boolean;
    playerHolds: boolean[];
    optimalHolds: boolean[];
    playerEV: number;
    optimalEV: number;
    playerExplanation: string;
    optimalExplanation: string;
    priorityCategory: { rank: number; completeRank: number; name: string };
    playerPriorityCategory: { rank: number; completeRank: number; name: string };
    feedback: string;
    originalHand: Card[];
  } | null>(null);

  const deal = useCallback(() => {
    if (credits < bet) return;

    const newDeck = shuffleDeck(createDeck());
    const { hand: newHand, remainingDeck } = dealHand(newDeck);

    setDeck(remainingDeck);
    setHand(newHand);
    setHeldCards([false, false, false, false, false]);
    setPhase('deal');
    setCredits(c => c - bet);
    setLastWin(0);
    setLastHandRank(null);
    setFeedbackShown(false);
    setFeedbackData(null);
  }, [bet, credits]);

  const toggleHold = useCallback((index: number) => {
    if (phase !== 'deal') return;
    setHeldCards(h => {
      const newHolds = [...h];
      newHolds[index] = !newHolds[index];
      return newHolds;
    });
  }, [phase]);

  const draw = useCallback(() => {
    if (phase !== 'deal') return;

    // In training mode, show feedback before drawing
    if (trainingMode && !feedbackShown) {
      const fullDeck = createDeck();
      const comparison = compareToOptimal(hand, heldCards, fullDeck);

      setFeedbackData({
        isOptimal: comparison.isOptimal,
        playerHolds: [...heldCards],
        optimalHolds: comparison.optimalHolds,
        playerEV: comparison.playerEV,
        optimalEV: comparison.optimalEV,
        playerExplanation: comparison.playerExplanation,
        optimalExplanation: comparison.optimalExplanation,
        priorityCategory: comparison.priorityCategory,
        playerPriorityCategory: comparison.playerPriorityCategory,
        feedback: comparison.feedback,
        originalHand: [...hand],
      });

      setStatistics(s => ({
        ...s,
        optimalPlays: s.optimalPlays + (comparison.isOptimal ? 1 : 0),
        suboptimalPlays: s.suboptimalPlays + (comparison.isOptimal ? 0 : 1),
      }));

      setFeedbackShown(true);
      return; // Don't draw yet, show feedback first
    }

    // Perform the draw
    const { newHand, remainingDeck } = drawCards(hand, heldCards, deck);

    setHand(newHand);
    setDeck(remainingDeck);
    setPhase('showdown');

    // Evaluate final hand
    const evaluation = evaluateHand(newHand);
    const win = getPayout(evaluation.rank, bet);

    setLastWin(win);
    setLastHandRank(evaluation.rank);
    setCredits(c => c + win);

    // Update statistics
    setStatistics(s => ({
      ...s,
      handsPlayed: s.handsPlayed + 1,
      totalBet: s.totalBet + bet,
      totalWon: s.totalWon + win,
      handCounts: {
        ...s.handCounts,
        [evaluation.rank]: (s.handCounts[evaluation.rank] || 0) + 1,
      },
    }));
  }, [phase, hand, heldCards, deck, bet, trainingMode, feedbackShown]);

  const newGame = useCallback(() => {
    setHand([]);
    setHeldCards([false, false, false, false, false]);
    setPhase('betting');
    setFeedbackShown(false);
    setFeedbackData(null);
  }, []);

  const resetStatistics = useCallback(() => {
    setStatistics(INITIAL_STATISTICS);
    saveToStorage(statsKey, INITIAL_STATISTICS);
    setCredits(INITIAL_CREDITS);
    saveToStorage(creditsKey, INITIAL_CREDITS);
  }, [statsKey, creditsKey]);

  const resetCredits = useCallback(() => {
    setCredits(INITIAL_CREDITS);
    saveToStorage(creditsKey, INITIAL_CREDITS);
  }, [creditsKey]);

  const getOptimalPlay = useCallback(() => {
    if (hand.length !== 5) return null;
    const fullDeck = createDeck();
    return analyzeHand(hand, fullDeck);
  }, [hand]);

  return {
    // State
    hand,
    heldCards,
    phase,
    credits,
    bet,
    lastWin,
    statistics,
    lastHandRank,
    feedbackShown,
    feedbackData,

    // Actions
    deal,
    toggleHold,
    draw,
    newGame,
    setBet,
    resetStatistics,
    resetCredits,
    getOptimalPlay,
  };
}
