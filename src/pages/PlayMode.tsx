import { useState, useEffect } from 'react';
import { useGame } from '../hooks/useGame';
import { Hand } from '../components/Hand';
import { PayTable } from '../components/PayTable';
import { GameControls } from '../components/GameControls';
import { Statistics } from '../components/Statistics';
import { HAND_NAMES } from '../engine/payout';
import { Card } from '../components/Card';

const HOLD_KEYS = ['j', 'k', 'l', ';', "'"];

export function PlayMode() {
  const {
    hand,
    heldCards,
    phase,
    credits,
    bet,
    lastWin,
    statistics,
    lastHandRank,
    deal,
    toggleHold,
    draw,
    newGame,
    setBet,
    resetStatistics,
    resetCredits,
    getOptimalPlay,
  } = useGame(false);

  const [showHint, setShowHint] = useState(false);
  const [hintsEnabled, setHintsEnabled] = useState(false);

  const optimalPlay = phase === 'deal' && hintsEnabled ? getOptimalPlay() : null;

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
      if (holdIndex !== -1 && phase === 'deal') {
        e.preventDefault();
        toggleHold(holdIndex);
        return;
      }

      // Deal/Draw with 'd'
      if (key === 'd') {
        e.preventDefault();
        if (phase === 'betting' && credits >= bet) {
          setShowHint(false);
          deal();
        } else if (phase === 'deal') {
          draw();
        } else if (phase === 'showdown') {
          setShowHint(false);
          newGame();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, credits, bet, deal, draw, newGame, toggleHold]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-white">Virtual Play</h2>
          <p className="text-slate-400 text-sm mt-1">
            Play for fun with virtual credits
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-1 space-y-4">
            <PayTable bet={bet} highlightedHand={lastHandRank || undefined} />
            <Statistics stats={statistics} showHandCounts />
            <div className="flex gap-2">
              <button
                onClick={resetStatistics}
                className="flex-1 py-2 bg-slate-800 text-slate-400 rounded-xl hover:bg-slate-700 hover:text-slate-300 text-sm transition-colors"
              >
                Reset Stats
              </button>
              <button
                onClick={resetCredits}
                className="flex-1 py-2 bg-slate-800 text-slate-400 rounded-xl hover:bg-slate-700 hover:text-slate-300 text-sm transition-colors"
              >
                Reset Credits
              </button>
            </div>

            {/* Hints toggle */}
            <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-4 border border-slate-700/50">
              <label className="flex items-center gap-3 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={hintsEnabled}
                    onChange={e => setHintsEnabled(e.target.checked)}
                    className="sr-only"
                  />
                  <div className={`w-10 h-6 rounded-full transition-colors ${hintsEnabled ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${hintsEnabled ? 'translate-x-5' : 'translate-x-1'}`} />
                  </div>
                </div>
                <span className="text-slate-300 text-sm">Show Optimal Play Hints</span>
              </label>
            </div>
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
                disabled={phase !== 'deal'}
              />
            </div>

            {/* Hint display */}
            {hintsEnabled && optimalPlay && phase === 'deal' && (
              <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-4 border border-slate-700/50">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-slate-300 text-sm">Optimal Play Hint</h4>
                  <button
                    onClick={() => setShowHint(!showHint)}
                    className="px-3 py-1 bg-slate-700 text-slate-300 rounded-lg text-sm hover:bg-slate-600 transition-colors"
                  >
                    {showHint ? 'Hide' : 'Show'}
                  </button>
                </div>

                {showHint && (
                  <div className="space-y-3">
                    <p className="text-slate-400 text-sm">
                      Best play: <span className="text-emerald-400">{optimalPlay.explanation}</span>
                    </p>
                    <div className="flex items-center justify-center gap-4 text-sm">
                      <p className="text-slate-400">
                        Expected Value: <span className="text-emerald-400 font-mono">{optimalPlay.optimalEV.toFixed(4)}</span>
                      </p>
                      {optimalPlay.priorityCategory && (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded">
                          <span className="text-emerald-500 text-xs">Rank</span>
                          <span className="text-emerald-400 font-mono text-xs">#{optimalPlay.priorityCategory.rank}</span>
                          <span className="text-emerald-600 text-xs">/</span>
                          <span className="text-emerald-500 font-mono text-xs">#{optimalPlay.priorityCategory.completeRank}</span>
                          <span className="text-emerald-400/70 text-xs">{optimalPlay.priorityCategory.name}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 justify-center">
                      {hand.map((card, i) => (
                        <div
                          key={i}
                          className={`transition-opacity ${!optimalPlay.optimalHolds[i] ? 'opacity-30' : ''}`}
                        >
                          <Card card={card} held={optimalPlay.optimalHolds[i]} showHeld size="sm" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Controls */}
            <GameControls
              phase={phase}
              credits={credits}
              bet={bet}
              onBetChange={setBet}
              onDeal={() => {
                setShowHint(false);
                deal();
              }}
              onDraw={draw}
              onNewGame={() => {
                setShowHint(false);
                newGame();
              }}
              lastWin={lastWin}
            />

            {/* Out of credits warning */}
            {credits < bet && phase === 'betting' && (
              <div className="text-center bg-rose-500/10 rounded-2xl p-4 border border-rose-500/20">
                <p className="text-rose-400 text-sm">
                  Not enough credits. Click "Reset Credits" to continue playing.
                </p>
              </div>
            )}

            {/* Keyboard shortcuts */}
            <div className="text-center">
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
  );
}
