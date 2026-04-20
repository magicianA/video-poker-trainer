import { GameStatistics, HandRank } from '../engine/types';
import { HAND_NAMES } from '../engine/payout';

interface StatisticsProps {
  stats: GameStatistics;
  showHandCounts?: boolean;
}

const HAND_ORDER: HandRank[] = [
  'royal_flush',
  'straight_flush',
  'four_of_a_kind',
  'full_house',
  'flush',
  'straight',
  'three_of_a_kind',
  'two_pair',
  'jacks_or_better',
  'nothing',
];

export function Statistics({ stats, showHandCounts = false }: StatisticsProps) {
  const totalDecisions = stats.optimalPlays + stats.suboptimalPlays;
  const optimalPercentage = totalDecisions > 0
    ? ((stats.optimalPlays / totalDecisions) * 100).toFixed(1)
    : '0.0';

  const netResult = stats.totalWon - stats.totalBet;
  const returnPercentage = stats.totalBet > 0
    ? ((stats.totalWon / stats.totalBet) * 100).toFixed(2)
    : '0.00';

  return (
    <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-4 border border-slate-700/50">
      <h3 className="text-sm font-medium text-slate-400 mb-3">Session Statistics</h3>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500">Hands Played</span>
          <span className="text-white font-medium">{stats.handsPlayed}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Total Bet</span>
          <span className="text-white font-medium">{stats.totalBet}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Total Won</span>
          <span className="text-emerald-400 font-medium">{stats.totalWon}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Net Result</span>
          <span className={`font-medium ${netResult >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {netResult >= 0 ? '+' : ''}{netResult}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Return</span>
          <span className="text-white font-medium">{returnPercentage}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Optimal Plays</span>
          <span className={`font-medium ${Number(optimalPercentage) >= 95 ? 'text-emerald-400' : Number(optimalPercentage) >= 80 ? 'text-amber-400' : 'text-rose-400'}`}>
            {optimalPercentage}%
          </span>
        </div>
      </div>

      {showHandCounts && stats.handsPlayed > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-700/50">
          <h4 className="text-xs font-medium text-slate-500 mb-2">Hand Distribution</h4>
          <div className="space-y-1 text-xs">
            {HAND_ORDER.map(handRank => {
              const count = stats.handCounts[handRank] || 0;
              const percentage = ((count / stats.handsPlayed) * 100).toFixed(1);
              if (count === 0) return null;
              return (
                <div key={handRank} className="flex justify-between text-slate-400">
                  <span>{HAND_NAMES[handRank]}</span>
                  <span className="text-slate-300">{count} ({percentage}%)</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
