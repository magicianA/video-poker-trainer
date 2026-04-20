import { HandRank } from '../engine/types';
import { PAYOUT_TABLE, HAND_NAMES } from '../engine/payout';

interface PayTableProps {
  bet: number;
  highlightedHand?: HandRank;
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
];

export function PayTable({ bet, highlightedHand }: PayTableProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-4 border border-slate-700/50">
      <h3 className="text-center text-sm font-medium text-slate-400 mb-3">9/6 JACKS OR BETTER</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-slate-500 text-xs">
            <th className="text-left py-1 font-medium">Hand</th>
            {[1, 2, 3, 4, 5].map(b => (
              <th key={b} className={`text-center px-2 font-medium ${bet === b ? 'text-white' : ''}`}>
                {b}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HAND_ORDER.map(handRank => {
            const basePayout = PAYOUT_TABLE[handRank];
            const isHighlighted = highlightedHand === handRank;

            return (
              <tr
                key={handRank}
                className={`
                  border-t border-slate-700/50 transition-colors
                  ${isHighlighted ? 'bg-emerald-500/20' : ''}
                `}
              >
                <td className={`py-1.5 ${isHighlighted ? 'text-emerald-400 font-medium' : 'text-slate-300'}`}>
                  {HAND_NAMES[handRank]}
                </td>
                {[1, 2, 3, 4, 5].map(b => {
                  let payout = basePayout * b;
                  if (handRank === 'royal_flush' && b === 5) {
                    payout = 4000;
                  }
                  return (
                    <td
                      key={b}
                      className={`text-center px-2 ${
                        isHighlighted
                          ? 'text-emerald-400 font-medium'
                          : bet === b
                            ? 'text-white'
                            : 'text-slate-500'
                      }`}
                    >
                      {payout}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
