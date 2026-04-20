import { useState, useCallback, useRef } from 'react';
import { HandRank, SimulationResult } from '../engine/types';
import { createDeck, shuffleDeck, dealHand, drawCards } from '../engine/deck';
import { evaluateHand } from '../engine/evaluator';
import { getPayout } from '../engine/payout';
import { analyzeHand } from '../engine/strategy';

const INITIAL_RESULT: SimulationResult = {
  totalHands: 0,
  totalBet: 0,
  totalWon: 0,
  netResult: 0,
  expectedValue: 0,
  variance: 0,
  standardDeviation: 0,
  handDistribution: {} as Record<HandRank, number>,
  outcomeDistribution: [],
};

export function useSimulator() {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<SimulationResult>(INITIAL_RESULT);
  const abortRef = useRef(false);

  const runSimulation = useCallback(async (
    numHands: number,
    betSize: number,
    batchSize: number = 1000
  ) => {
    setIsRunning(true);
    setProgress(0);
    abortRef.current = false;

    const handCounts: Record<HandRank, number> = {
      royal_flush: 0,
      straight_flush: 0,
      four_of_a_kind: 0,
      full_house: 0,
      flush: 0,
      straight: 0,
      three_of_a_kind: 0,
      two_pair: 0,
      jacks_or_better: 0,
      nothing: 0,
    };

    let totalWon = 0;
    let totalBet = 0;
    const outcomes: number[] = [];

    // Process in batches to allow UI updates
    const batches = Math.ceil(numHands / batchSize);

    for (let batch = 0; batch < batches; batch++) {
      if (abortRef.current) break;

      const start = batch * batchSize;
      const end = Math.min(start + batchSize, numHands);

      // Simulate batch
      for (let i = start; i < end; i++) {
        const fullDeck = createDeck();
        const shuffled = shuffleDeck(fullDeck);
        const { hand, remainingDeck } = dealHand(shuffled);

        // Get optimal play
        const analysis = analyzeHand(hand, fullDeck);

        // Draw cards based on optimal holds
        const { newHand } = drawCards(hand, analysis.optimalHolds, remainingDeck);

        // Evaluate final hand
        const evaluation = evaluateHand(newHand);
        const win = getPayout(evaluation.rank, betSize);

        handCounts[evaluation.rank]++;
        totalWon += win;
        totalBet += betSize;
        outcomes.push(win - betSize);
      }

      // Update progress
      setProgress(Math.round((end / numHands) * 100));

      // Yield to UI
      await new Promise(resolve => setTimeout(resolve, 0));
    }

    if (!abortRef.current) {
      // Calculate statistics
      const netResult = totalWon - totalBet;
      const ev = totalWon / totalBet;

      // Calculate variance
      const mean = netResult / numHands;
      const squaredDiffs = outcomes.map(o => Math.pow(o - mean, 2));
      const variance = squaredDiffs.reduce((a, b) => a + b, 0) / numHands;
      const stdDev = Math.sqrt(variance);

      // Create outcome distribution (histogram)
      const bucketSize = betSize * 5; // Group by 5x bet increments
      const buckets = new Map<number, number>();

      for (const outcome of outcomes) {
        const bucket = Math.floor(outcome / bucketSize) * bucketSize;
        buckets.set(bucket, (buckets.get(bucket) || 0) + 1);
      }

      const outcomeDistribution = Array.from(buckets.entries())
        .map(([bucket, count]) => ({ bucket, count }))
        .sort((a, b) => a.bucket - b.bucket);

      setResult({
        totalHands: numHands,
        totalBet,
        totalWon,
        netResult,
        expectedValue: ev,
        variance,
        standardDeviation: stdDev,
        handDistribution: handCounts,
        outcomeDistribution,
      });
    }

    setIsRunning(false);
  }, []);

  const stopSimulation = useCallback(() => {
    abortRef.current = true;
  }, []);

  const resetSimulation = useCallback(() => {
    setResult(INITIAL_RESULT);
    setProgress(0);
  }, []);

  return {
    isRunning,
    progress,
    result,
    runSimulation,
    stopSimulation,
    resetSimulation,
  };
}
