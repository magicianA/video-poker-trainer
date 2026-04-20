interface GameControlsProps {
  phase: 'betting' | 'deal' | 'draw' | 'showdown';
  credits: number;
  bet: number;
  onBetChange: (bet: number) => void;
  onDeal: () => void;
  onDraw: () => void;
  onNewGame: () => void;
  lastWin?: number;
}

export function GameControls({
  phase,
  credits,
  bet,
  onBetChange,
  onDeal,
  onDraw,
  onNewGame,
  lastWin = 0,
}: GameControlsProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      {/* Credits display */}
      <div className="flex gap-4 text-base">
        <div className="bg-slate-800/50 backdrop-blur px-5 py-2 rounded-xl border border-slate-700/50">
          <span className="text-slate-400">Credits </span>
          <span className="text-white font-semibold">{credits}</span>
        </div>
        {lastWin > 0 && phase === 'showdown' && (
          <div className="bg-emerald-500/20 backdrop-blur px-5 py-2 rounded-xl border border-emerald-500/30 animate-pulse">
            <span className="text-emerald-400">Win </span>
            <span className="text-emerald-300 font-semibold">+{lastWin}</span>
          </div>
        )}
      </div>

      {/* Bet controls */}
      {phase === 'betting' && (
        <div className="flex gap-3 items-center">
          <span className="text-slate-400 text-sm">Bet:</span>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map(b => (
              <button
                key={b}
                onClick={() => onBetChange(b)}
                disabled={b > credits}
                className={`
                  w-10 h-10 rounded-lg font-medium text-sm transition-all
                  ${bet === b
                    ? 'bg-white text-slate-900 scale-105'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}
                  disabled:opacity-30 disabled:cursor-not-allowed
                `}
              >
                {b}
              </button>
            ))}
          </div>
          <button
            onClick={() => onBetChange(Math.min(5, credits))}
            disabled={credits < 5}
            className="px-3 py-2 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg text-sm font-medium hover:bg-rose-500/30 transition-colors disabled:opacity-30"
          >
            MAX
          </button>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3">
        {phase === 'betting' && (
          <button
            onClick={onDeal}
            disabled={credits < bet}
            className="px-8 py-3 bg-emerald-500 text-white rounded-xl font-semibold text-lg hover:bg-emerald-400 transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20"
          >
            Deal
          </button>
        )}

        {phase === 'deal' && (
          <button
            onClick={onDraw}
            className="px-8 py-3 bg-emerald-500 text-white rounded-xl font-semibold text-lg hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
          >
            Draw
          </button>
        )}

        {phase === 'showdown' && (
          <button
            onClick={onNewGame}
            className="px-8 py-3 bg-slate-700 text-white rounded-xl font-semibold text-lg hover:bg-slate-600 transition-all"
          >
            New Hand
          </button>
        )}
      </div>

      {/* Instructions */}
      {phase === 'deal' && (
        <p className="text-slate-500 text-sm">Click cards to hold/discard, then click Draw</p>
      )}
    </div>
  );
}
