import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { useSimulator } from '../hooks/useSimulator';
import { HAND_NAMES, EXPECTED_RETURN, HOUSE_EDGE } from '../engine/payout';
import { HandRank } from '../engine/types';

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

const THEORETICAL_FREQUENCIES: Record<HandRank, number> = {
  royal_flush: 0.0000248,
  straight_flush: 0.0001093,
  four_of_a_kind: 0.002363,
  full_house: 0.01151,
  flush: 0.01102,
  straight: 0.01123,
  three_of_a_kind: 0.07445,
  two_pair: 0.1293,
  jacks_or_better: 0.2146,
  nothing: 0.5455,
};

export function SimulatorMode() {
  const [numHands, setNumHands] = useState(100000);
  const [betSize, setBetSize] = useState(5);

  const {
    isRunning,
    progress,
    result,
    runSimulation,
    stopSimulation,
    resetSimulation,
  } = useSimulator();

  const hasResults = result.totalHands > 0;

  const formatNumber = (n: number) => n.toLocaleString();
  const formatPercent = (n: number) => (n * 100).toFixed(4) + '%';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-white">Strategy Simulator</h2>
          <p className="text-slate-400 text-sm mt-1">
            Run Monte Carlo simulations to analyze long-term results
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-sm font-medium text-slate-400 mb-4">Simulation Settings</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-slate-500 text-xs mb-2">Number of Hands</label>
                  <select
                    value={numHands}
                    onChange={e => setNumHands(Number(e.target.value))}
                    disabled={isRunning}
                    className="w-full bg-slate-900 text-white rounded-xl px-4 py-2.5 border border-slate-700 focus:border-slate-600 focus:outline-none disabled:opacity-50"
                  >
                    <option value={1000}>1,000</option>
                    <option value={10000}>10,000</option>
                    <option value={100000}>100,000</option>
                    <option value={500000}>500,000</option>
                    <option value={1000000}>1,000,000</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 text-xs mb-2">Bet Size</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(b => (
                      <button
                        key={b}
                        onClick={() => setBetSize(b)}
                        disabled={isRunning}
                        className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-colors ${
                          betSize === b
                            ? 'bg-white text-slate-900'
                            : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-700'
                        } disabled:opacity-50`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  {!isRunning ? (
                    <button
                      onClick={() => runSimulation(numHands, betSize)}
                      className="w-full py-3 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
                    >
                      Run Simulation
                    </button>
                  ) : (
                    <button
                      onClick={stopSimulation}
                      className="w-full py-3 bg-rose-500 text-white rounded-xl font-medium hover:bg-rose-400 transition-colors"
                    >
                      Stop Simulation
                    </button>
                  )}

                  {hasResults && !isRunning && (
                    <button
                      onClick={resetSimulation}
                      className="w-full mt-2 py-2.5 bg-slate-800 text-slate-400 rounded-xl hover:text-white hover:bg-slate-700 text-sm transition-colors"
                    >
                      Reset Results
                    </button>
                  )}
                </div>

                {/* Progress bar */}
                {isRunning && (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-slate-500 mb-2">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-2 rounded-full transition-all duration-200"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Theoretical info */}
            <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-5 border border-slate-700/50">
              <h4 className="text-sm font-medium text-slate-400 mb-3">Theoretical Values</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Expected Return</span>
                  <span className="text-emerald-400 font-mono">{(EXPECTED_RETURN * 100).toFixed(2)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">House Edge</span>
                  <span className="text-rose-400 font-mono">{(HOUSE_EDGE * 100).toFixed(2)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Royal Flush Odds</span>
                  <span className="text-slate-300 font-mono">1 in 40,391</span>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-2 space-y-4">
            {!hasResults && !isRunning ? (
              <div className="bg-slate-800/30 rounded-3xl p-12 border border-slate-700/30 text-center">
                <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <p className="text-slate-500">
                  Configure your settings and click "Run Simulation" to start
                </p>
              </div>
            ) : (
              <>
                {/* Summary stats */}
                <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-5 border border-slate-700/50">
                  <h3 className="text-sm font-medium text-slate-400 mb-4">Results Summary</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-slate-900/50 rounded-xl p-4">
                      <div className="text-slate-500 text-xs mb-1">Hands</div>
                      <div className="text-white font-semibold">{formatNumber(result.totalHands)}</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-4">
                      <div className="text-slate-500 text-xs mb-1">Total Bet</div>
                      <div className="text-white font-semibold">{formatNumber(result.totalBet)}</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-4">
                      <div className="text-slate-500 text-xs mb-1">Total Won</div>
                      <div className="text-emerald-400 font-semibold">{formatNumber(result.totalWon)}</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-4">
                      <div className="text-slate-500 text-xs mb-1">Net Result</div>
                      <div className={`font-semibold ${result.netResult >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {result.netResult >= 0 ? '+' : ''}{formatNumber(result.netResult)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-3">
                    <div className="bg-slate-900/50 rounded-xl p-4">
                      <div className="text-slate-500 text-xs mb-1">Return %</div>
                      <div className={`font-semibold font-mono ${result.expectedValue >= 1 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {(result.expectedValue * 100).toFixed(3)}%
                      </div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-4">
                      <div className="text-slate-500 text-xs mb-1">Std Dev</div>
                      <div className="text-white font-semibold font-mono">{result.standardDeviation.toFixed(2)}</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-4">
                      <div className="text-slate-500 text-xs mb-1">Variance</div>
                      <div className="text-white font-semibold font-mono">{result.variance.toFixed(2)}</div>
                    </div>
                  </div>
                </div>

                {/* Hand distribution */}
                <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-5 border border-slate-700/50">
                  <h3 className="text-sm font-medium text-slate-400 mb-4">Hand Distribution</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-slate-500 border-b border-slate-700/50">
                          <th className="text-left py-2 font-medium">Hand</th>
                          <th className="text-right font-medium">Count</th>
                          <th className="text-right font-medium">Actual</th>
                          <th className="text-right font-medium">Expected</th>
                          <th className="text-right font-medium">Diff</th>
                        </tr>
                      </thead>
                      <tbody>
                        {HAND_ORDER.map(handRank => {
                          const count = result.handDistribution[handRank] || 0;
                          const actualPct = result.totalHands > 0 ? count / result.totalHands : 0;
                          const expectedPct = THEORETICAL_FREQUENCIES[handRank];
                          const diff = actualPct - expectedPct;

                          return (
                            <tr key={handRank} className="border-b border-slate-800/50">
                              <td className="py-2 text-slate-300">{HAND_NAMES[handRank]}</td>
                              <td className="text-right text-slate-400 font-mono">{formatNumber(count)}</td>
                              <td className="text-right text-emerald-400 font-mono">{formatPercent(actualPct)}</td>
                              <td className="text-right text-slate-500 font-mono">{formatPercent(expectedPct)}</td>
                              <td className={`text-right font-mono ${diff >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {diff >= 0 ? '+' : ''}{formatPercent(diff)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Outcome distribution chart */}
                {result.outcomeDistribution.length > 0 && (
                  <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-5 border border-slate-700/50">
                    <h3 className="text-sm font-medium text-slate-400 mb-4">Outcome Distribution</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={result.outcomeDistribution}>
                          <XAxis
                            dataKey="bucket"
                            tick={{ fill: '#64748B', fontSize: 10 }}
                            tickFormatter={v => (v >= 0 ? '+' : '') + v}
                            axisLine={{ stroke: '#334155' }}
                            tickLine={{ stroke: '#334155' }}
                          />
                          <YAxis
                            tick={{ fill: '#64748B', fontSize: 10 }}
                            tickFormatter={v => formatNumber(v)}
                            axisLine={{ stroke: '#334155' }}
                            tickLine={{ stroke: '#334155' }}
                          />
                          <Tooltip
                            formatter={(value) => [formatNumber(Number(value)), 'Hands']}
                            labelFormatter={(v) => `Outcome: ${Number(v) >= 0 ? '+' : ''}${v}`}
                            contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '12px' }}
                            labelStyle={{ color: '#94A3B8' }}
                          />
                          <ReferenceLine x={0} stroke="#FBBF24" strokeDasharray="3 3" />
                          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                            {result.outcomeDistribution.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={entry.bucket >= 0 ? '#10B981' : '#F43F5E'}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <p className="text-slate-500 text-xs text-center mt-3">
                      Distribution of outcomes per hand (green = profit, red = loss)
                    </p>
                  </div>
                )}

                {/* Interpretation */}
                <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-5 border border-slate-700/50">
                  <h4 className="font-medium text-white mb-3">Analysis</h4>
                  <div className="text-sm text-slate-400 space-y-2">
                    <p>
                      With optimal play, 9/6 Jacks or Better has a theoretical return of{' '}
                      <span className="text-emerald-400 font-mono">99.54%</span>. Your simulation achieved{' '}
                      <span className={result.expectedValue >= EXPECTED_RETURN - 0.01 ? 'text-emerald-400' : 'text-amber-400'}>
                        {(result.expectedValue * 100).toFixed(3)}%
                      </span>.
                    </p>
                    <p>
                      Over {formatNumber(result.totalHands)} hands with standard deviation of {result.standardDeviation.toFixed(2)},
                      about 68% of sessions will fall within ±{result.standardDeviation.toFixed(0)} units of expected value.
                    </p>
                    {result.handDistribution.royal_flush > 0 && (
                      <p className="text-amber-400">
                        You hit {result.handDistribution.royal_flush} Royal Flush
                        {result.handDistribution.royal_flush > 1 ? 'es' : ''}! (Expected: ~
                        {Math.round(result.totalHands * THEORETICAL_FREQUENCIES.royal_flush)})
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
