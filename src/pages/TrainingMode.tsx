import { useEffect } from 'react';
import { useGame } from '../hooks/useGame';
import { Hand } from '../components/Hand';
import { PayTable } from '../components/PayTable';
import { GameControls } from '../components/GameControls';
import { FeedbackPanel } from '../components/FeedbackPanel';
import { Statistics } from '../components/Statistics';
import { HAND_NAMES } from '../engine/payout';

const HOLD_KEYS = ['j', 'k', 'l', ';', "'"];

export function TrainingMode() {
  const {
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
    deal,
    toggleHold,
    draw,
    newGame,
    setBet,
    resetStatistics,
  } = useGame(true);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const key = e.key.toLowerCase();

      // Toggle hold with j, k, l, ;, '
      const holdIndex = HOLD_KEYS.indexOf(key);
      if (holdIndex !== -1 && phase === 'deal' && !feedbackShown) {
        e.preventDefault();
        toggleHold(holdIndex);
        return;
      }

      // Deal/Draw with 'd'
      if (key === 'd') {
        e.preventDefault();
        if (phase === 'betting' && credits >= bet) {
          deal();
        } else if (phase === 'deal') {
          draw();
        } else if (phase === 'showdown') {
          newGame();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, feedbackShown, credits, bet, deal, draw, newGame, toggleHold]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-white">Training Mode</h2>
          <p className="text-slate-400 text-sm mt-1">
            Practice optimal strategy and get feedback on every decision
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-1 space-y-4">
            <PayTable bet={bet} highlightedHand={lastHandRank || undefined} />
            <Statistics stats={statistics} showHandCounts />
            <button
              onClick={resetStatistics}
              className="w-full py-2 bg-slate-800 text-slate-400 rounded-xl hover:bg-slate-700 hover:text-slate-300 text-sm transition-colors"
            >
              Reset Statistics
            </button>
          </div>

          {/* Main game area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Result display */}
            {phase === 'showdown' && lastHandRank && (
              <div className="text-center">
                <div
                  className={`
                    text-2xl font-semibold py-4 px-6 rounded-2xl inline-block
                    ${lastWin > 0
                      ? 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-800/50 text-slate-400 border border-slate-700/50'}
                  `}
                >
                  {HAND_NAMES[lastHandRank]}
                  {lastWin > 0 && <span className="ml-3 text-emerald-400">+{lastWin}</span>}
                </div>
              </div>
            )}

            {/* Cards */}
            <div className="bg-slate-800/30 rounded-3xl p-6 md:p-8 border border-slate-700/30">
              <Hand
                cards={hand}
                heldCards={heldCards}
                onToggleHold={toggleHold}
                showHeld={phase === 'deal'}
                disabled={phase !== 'deal' || feedbackShown}
              />
            </div>

            {/* Feedback panel */}
            {feedbackData && (
              <FeedbackPanel
                show={feedbackShown}
                isOptimal={feedbackData.isOptimal}
                playerHolds={feedbackData.playerHolds}
                optimalHolds={feedbackData.optimalHolds}
                playerEV={feedbackData.playerEV}
                optimalEV={feedbackData.optimalEV}
                playerExplanation={feedbackData.playerExplanation}
                optimalExplanation={feedbackData.optimalExplanation}
                priorityCategory={feedbackData.priorityCategory}
                playerPriorityCategory={feedbackData.playerPriorityCategory}
                hand={feedbackData.originalHand}
              />
            )}

            {/* Controls */}
            {feedbackShown && phase === 'deal' ? (
              <div className="flex flex-col items-center gap-4">
                {/* Credits display */}
                <div className="flex gap-4 text-base">
                  <div className="bg-slate-800/50 backdrop-blur px-5 py-2 rounded-xl border border-slate-700/50">
                    <span className="text-slate-400">Credits </span>
                    <span className="text-white font-semibold">{credits}</span>
                  </div>
                </div>
                <button
                  onClick={draw}
                  className="px-8 py-3 bg-emerald-500 text-white rounded-xl font-semibold text-lg hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
                >
                  Continue to Draw
                </button>
                <p className="text-slate-500 text-sm">Click to see your final hand</p>
              </div>
            ) : (
              <GameControls
                phase={phase}
                credits={credits}
                bet={bet}
                onBetChange={setBet}
                onDeal={deal}
                onDraw={draw}
                onNewGame={newGame}
                lastWin={lastWin}
              />
            )}

            {/* Instructions */}
            <div className="bg-slate-800/30 rounded-2xl p-4 border border-slate-700/30">
              <h4 className="font-medium text-slate-300 mb-2 text-sm">How to Play</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm text-slate-500">
                <li>Select your bet (1-5 credits) and click Deal</li>
                <li>Click cards to hold or discard them</li>
                <li>Click Draw to see feedback on your decision</li>
                <li>Learn from the feedback and continue to see your final hand</li>
              </ol>
              <div className="mt-3 pt-3 border-t border-slate-700/50">
                <p className="text-slate-500 text-xs">
                  <span className="text-slate-400">Keyboard:</span>{' '}
                  <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-300">J</kbd>{' '}
                  <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-300">K</kbd>{' '}
                  <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-300">L</kbd>{' '}
                  <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-300">;</kbd>{' '}
                  <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-300">'</kbd>{' '}
                  to hold cards,{' '}
                  <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-300">D</kbd>{' '}
                  to deal/draw
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
