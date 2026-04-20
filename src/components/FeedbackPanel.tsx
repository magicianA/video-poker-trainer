import { Card as CardType } from '../engine/types';
import { Card } from './Card';

interface FeedbackPanelProps {
  show: boolean;
  isOptimal: boolean;
  playerHolds: boolean[];
  optimalHolds: boolean[];
  playerEV: number;
  optimalEV: number;
  playerExplanation: string;
  optimalExplanation: string;
  priorityCategory?: { rank: number; completeRank: number; name: string };
  playerPriorityCategory?: { rank: number; completeRank: number; name: string };
  hand: CardType[];
}

export function FeedbackPanel({
  show,
  isOptimal,
  playerHolds,
  optimalHolds,
  playerEV,
  optimalEV,
  playerExplanation,
  optimalExplanation,
  priorityCategory,
  playerPriorityCategory,
  hand,
}: FeedbackPanelProps) {
  if (!show) return null;

  const evDifference = optimalEV - playerEV;

  return (
    <div
      className={`
        p-5 rounded-2xl max-w-2xl mx-auto backdrop-blur border
        ${isOptimal
          ? 'bg-emerald-500/10 border-emerald-500/30'
          : 'bg-rose-500/10 border-rose-500/30'}
      `}
    >
      <h3 className={`text-lg font-semibold mb-4 flex items-center gap-2 ${isOptimal ? 'text-emerald-400' : 'text-rose-400'}`}>
        {isOptimal ? (
          <>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Optimal Play
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Suboptimal Play
          </>
        )}
      </h3>

      {!isOptimal && (
        <div className="space-y-4">
          {/* Player's choice */}
          <div className="bg-slate-900/50 p-4 rounded-xl">
            <div className="text-slate-400 text-sm mb-3">Your choice: <span className="text-slate-300">{playerExplanation}</span></div>
            <div className="flex gap-2 justify-center mb-3">
              {hand.map((card, i) => (
                <div key={i} className={`transition-opacity ${!playerHolds[i] ? 'opacity-30' : ''}`}>
                  <Card card={card} held={playerHolds[i]} showHeld={false} size="sm" />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-4 text-sm">
              <div>
                <span className="text-slate-500">EV: </span>
                <span className="text-slate-300 font-mono">{playerEV.toFixed(4)}</span>
              </div>
              {playerPriorityCategory && (
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-800/50 rounded">
                  <span className="text-slate-500 text-xs">Rank</span>
                  <span className="text-slate-400 font-mono text-xs">#{playerPriorityCategory.rank}</span>
                  <span className="text-slate-600 text-xs">/</span>
                  <span className="text-slate-500 font-mono text-xs">#{playerPriorityCategory.completeRank}</span>
                </div>
              )}
            </div>
          </div>

          {/* Optimal choice */}
          <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20">
            <div className="text-slate-400 text-sm mb-3">Optimal play: <span className="text-emerald-400">{optimalExplanation}</span></div>
            <div className="flex gap-2 justify-center mb-3">
              {hand.map((card, i) => (
                <div key={i} className={`transition-opacity ${!optimalHolds[i] ? 'opacity-30' : ''}`}>
                  <Card card={card} held={optimalHolds[i]} showHeld={false} size="sm" />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-4 text-sm">
              <div>
                <span className="text-slate-500">EV: </span>
                <span className="text-emerald-400 font-mono">{optimalEV.toFixed(4)}</span>
              </div>
              {priorityCategory && (
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded">
                  <span className="text-emerald-500 text-xs">Rank</span>
                  <span className="text-emerald-400 font-mono text-xs">#{priorityCategory.rank}</span>
                  <span className="text-emerald-600 text-xs">/</span>
                  <span className="text-emerald-500 font-mono text-xs">#{priorityCategory.completeRank}</span>
                  <span className="text-emerald-400/70 text-xs">{priorityCategory.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Cost */}
          <div className="text-center py-2 px-4 bg-rose-500/10 rounded-lg inline-block mx-auto w-full">
            <span className="text-slate-400 text-sm">EV Lost: </span>
            <span className="text-rose-400 font-semibold">-{evDifference.toFixed(4)}</span>
            <span className="text-slate-500 text-xs ml-2">
              (${(evDifference * 1.25).toFixed(2)} per hand at $1.25/credit)
            </span>
          </div>
        </div>
      )}

      {isOptimal && (
        <div className="text-center space-y-3">
          <p className="text-emerald-300">{optimalExplanation}</p>
          <p className="text-slate-400 text-sm">
            Expected Value: <span className="text-emerald-400 font-mono">{optimalEV.toFixed(4)}</span>
          </p>
          {priorityCategory && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <div className="flex items-center gap-1">
                <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">
                  {priorityCategory.rank}
                </span>
                <span className="text-emerald-600 text-xs">/</span>
                <span className="w-6 h-6 rounded bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xs font-bold">
                  {priorityCategory.completeRank}
                </span>
              </div>
              <span className="text-emerald-300 text-sm">{priorityCategory.name}</span>
              <span className="text-slate-500 text-xs">on priority list</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
