import { useState } from 'react';
import { Card } from '../components/Card';
import { STRATEGY_EXAMPLES, STRATEGY_HIERARCHY, COMPLETE_STRATEGY_HIERARCHY, STRATEGY_CATEGORIES, StrategyExample, STRAIGHT_FLUSH_TYPE_KEY, STRATEGY_FOOTNOTES } from '../data/strategyExamples';
import { Card as CardType, Suit } from '../engine/types';
import { analyzeHand } from '../engine/strategy';
import { createDeck } from '../engine/deck';

// Helper to create example cards
const c = (rank: number, suit: 'h' | 'd' | 'c' | 's'): CardType => ({
  rank: rank as CardType['rank'],
  suit: suit === 'h' ? 'hearts' : suit === 'd' ? 'diamonds' : suit === 'c' ? 'clubs' : 'spades',
});

type Tab = 'intro' | 'hands' | 'strategy' | 'priority' | 'calculator' | 'practice';

function IntroductionTab() {
  return (
    <div className="space-y-8">
      {/* What is Video Poker */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🎰</span> What is Video Poker?
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>
            Video Poker is like a slot machine, but <span className="text-emerald-400 font-medium">you make decisions that affect the outcome</span>.
            It's based on 5-card draw poker, and if you play correctly, it's one of the best games in any casino!
          </p>
          <p>
            <span className="text-white font-medium">Here's how it works:</span>
          </p>
          <ol className="list-decimal list-inside space-y-2 ml-2">
            <li>You put in some credits and press <span className="text-amber-400">DEAL</span></li>
            <li>You get 5 cards</li>
            <li>You choose which cards to <span className="text-emerald-400">KEEP</span> (hold) and which to throw away</li>
            <li>You press <span className="text-amber-400">DRAW</span> and get new cards for the ones you threw away</li>
            <li>If your final 5 cards make a winning hand, you get paid!</li>
          </ol>
        </div>
      </section>

      {/* Why 9/6 Jacks or Better */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">💎</span> Why "9/6 Jacks or Better"?
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>
            There are many types of video poker. <span className="text-white font-medium">"Jacks or Better"</span> is
            the most common and easiest to learn.
          </p>
          <p>
            The <span className="text-white font-medium">"9/6"</span> part tells you what it pays:
          </p>
          <ul className="list-disc list-inside ml-2 space-y-1">
            <li><span className="text-emerald-400">9</span> credits for a Full House (per credit bet)</li>
            <li><span className="text-emerald-400">6</span> credits for a Flush (per credit bet)</li>
          </ul>
          <p className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mt-4">
            <span className="text-emerald-400 font-medium">Why this matters:</span> With perfect play, 9/6 Jacks or Better
            returns <span className="text-white font-semibold">99.54%</span> of your money over time. That's only a 0.46%
            house edge — one of the best odds in any casino game!
          </p>
        </div>
      </section>

      {/* The Goal */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🎯</span> The Goal
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>
            Your goal is simple: <span className="text-white font-medium">end up with the best possible 5-card poker hand</span>.
          </p>
          <p>
            The minimum winning hand is a <span className="text-amber-400 font-medium">Pair of Jacks or Better</span>
            (Jacks, Queens, Kings, or Aces). That's why it's called "Jacks or Better"!
          </p>
          <p>
            Lower pairs (like 2s through 10s) don't win anything. You need at least a pair of Jacks to get your money back.
          </p>
        </div>
      </section>

      {/* Key Concept: Expected Value */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🧮</span> The Secret: Expected Value (EV)
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>
            Here's the key to winning at video poker: <span className="text-white font-medium">some holds are better than others</span>,
            even if they don't look like it!
          </p>
          <p>
            <span className="text-emerald-400 font-medium">Expected Value (EV)</span> tells you how much you'll win
            <span className="text-white"> on average</span> with a particular hold.
          </p>
          <div className="bg-slate-900/50 rounded-xl p-4 space-y-2">
            <p><span className="text-white font-medium">Example:</span></p>
            <p>If a hold has an EV of <span className="text-emerald-400 font-mono">1.50</span>, it means:</p>
            <p className="ml-4">→ If you bet 1 credit, you'll get back 1.50 credits on average</p>
            <p className="ml-4">→ That's a <span className="text-emerald-400">profit</span> of 0.50 credits!</p>
            <p className="mt-2">If a hold has an EV of <span className="text-rose-400 font-mono">0.50</span>, it means:</p>
            <p className="ml-4">→ If you bet 1 credit, you'll only get back 0.50 credits on average</p>
            <p className="ml-4">→ That's a <span className="text-rose-400">loss</span> of 0.50 credits</p>
          </div>
          <p className="text-amber-400 font-medium mt-4">
            Always choose the hold with the highest EV!
          </p>
        </div>
      </section>
    </div>
  );
}

function HandRankingsTab() {
  const handExamples: { name: string; payout: number; description: string; cards: CardType[]; highlight: string }[] = [
    {
      name: 'Royal Flush',
      payout: 800,
      description: 'The BEST hand possible! 10, J, Q, K, A all in the same suit.',
      cards: [c(10, 'h'), c(11, 'h'), c(12, 'h'), c(13, 'h'), c(14, 'h')],
      highlight: 'This is the jackpot! With max bet (5 credits), you win 4,000 credits!',
    },
    {
      name: 'Straight Flush',
      payout: 50,
      description: '5 cards in a row, all the same suit (but not Royal).',
      cards: [c(5, 's'), c(6, 's'), c(7, 's'), c(8, 's'), c(9, 's')],
      highlight: 'Very rare! About 1 in 9,000 hands.',
    },
    {
      name: 'Four of a Kind',
      payout: 25,
      description: '4 cards with the same number/letter.',
      cards: [c(7, 'h'), c(7, 'd'), c(7, 'c'), c(7, 's'), c(3, 'h')],
      highlight: 'Also called "Quads". The 5th card doesn\'t matter.',
    },
    {
      name: 'Full House',
      payout: 9,
      description: '3 of one kind + 2 of another kind.',
      cards: [c(9, 'h'), c(9, 'd'), c(9, 'c'), c(5, 's'), c(5, 'h')],
      highlight: 'Three 9s + Two 5s = Full House!',
    },
    {
      name: 'Flush',
      payout: 6,
      description: '5 cards all the same suit (hearts, diamonds, clubs, or spades).',
      cards: [c(2, 'd'), c(6, 'd'), c(9, 'd'), c(11, 'd'), c(13, 'd')],
      highlight: 'The numbers don\'t need to be in order, just all the same suit.',
    },
    {
      name: 'Straight',
      payout: 4,
      description: '5 cards in a row (any suits).',
      cards: [c(4, 'h'), c(5, 'd'), c(6, 's'), c(7, 'c'), c(8, 'h')],
      highlight: 'Ace can be high (10-J-Q-K-A) or low (A-2-3-4-5).',
    },
    {
      name: 'Three of a Kind',
      payout: 3,
      description: '3 cards with the same number.',
      cards: [c(11, 'h'), c(11, 'd'), c(11, 'c'), c(4, 's'), c(8, 'h')],
      highlight: 'Also called "Trips". Good hand to have!',
    },
    {
      name: 'Two Pair',
      payout: 2,
      description: '2 cards of one number + 2 cards of another number.',
      cards: [c(10, 'h'), c(10, 'd'), c(6, 'c'), c(6, 's'), c(2, 'h')],
      highlight: 'Two 10s + Two 6s = Two Pair!',
    },
    {
      name: 'Jacks or Better',
      payout: 1,
      description: 'A pair of Jacks, Queens, Kings, or Aces.',
      cards: [c(12, 'h'), c(12, 'd'), c(3, 'c'), c(7, 's'), c(9, 'h')],
      highlight: 'This is the minimum winning hand. Pairs of 2-10 don\'t pay!',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-2">Winning Hands (Best to Worst)</h3>
        <p className="text-slate-400 text-sm mb-6">
          Here are all the winning hands, from best to worst. Memorize these!
        </p>

        <div className="space-y-4">
          {handExamples.map((hand, index) => (
            <div key={hand.name} className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 font-medium text-sm">
                    {index + 1}
                  </span>
                  <div>
                    <h4 className="font-semibold text-white">{hand.name}</h4>
                    <p className="text-slate-400 text-sm">{hand.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 font-semibold">{hand.payout}x</div>
                  <div className="text-slate-500 text-xs">per credit</div>
                </div>
              </div>

              <div className="flex gap-2 justify-center mb-3">
                {hand.cards.map((card, i) => (
                  <Card key={i} card={card} size="sm" />
                ))}
              </div>

              <p className="text-amber-400/80 text-sm text-center">{hand.highlight}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-6">
        <h4 className="font-semibold text-rose-400 mb-2">Remember!</h4>
        <p className="text-slate-300">
          A pair of <span className="text-white font-medium">2s, 3s, 4s, 5s, 6s, 7s, 8s, 9s, or 10s</span> does NOT win anything!
          You need at least Jacks or Better to get paid.
        </p>
      </div>
    </div>
  );
}

function StrategyTab() {
  return (
    <div className="space-y-8">
      {/* The Big Picture */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🗺️</span> The Big Picture
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>
            When you get your 5 cards, you need to decide: <span className="text-white font-medium">which cards should I keep?</span>
          </p>
          <p>
            The answer depends on what you're holding. Sometimes you have a complete winning hand (keep it all!).
            Sometimes you have part of a good hand (keep those cards, throw away the rest).
          </p>
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
            <p className="text-emerald-400 font-medium mb-2">The Golden Rule:</p>
            <p>Go through the steps below <span className="text-white font-medium">IN ORDER</span>.
            As soon as you find something that matches your hand, do that! Don't keep looking.</p>
          </div>
        </div>
      </section>

      {/* Step 1: Pat Hands */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">👑</span> Step 1: Do You Have a "Pat" Hand? (Keep All 5)
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>
            A "pat" hand is a complete hand that you should <span className="text-white font-medium">never break up</span>.
            If you have one of these, hold all 5 cards!
          </p>
          <div className="bg-slate-900/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3 py-2 border-b border-slate-700/50">
              <span className="w-6 h-6 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold">1</span>
              <span className="text-white font-medium">Royal Flush</span>
              <span className="text-slate-500 text-sm ml-auto">800x — The jackpot! Never draw.</span>
            </div>
            <div className="flex items-center gap-3 py-2 border-b border-slate-700/50">
              <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">2</span>
              <span className="text-white font-medium">Straight Flush</span>
              <span className="text-slate-500 text-sm ml-auto">50x — Keep it!</span>
            </div>
            <div className="flex items-center gap-3 py-2 border-b border-slate-700/50">
              <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">3</span>
              <span className="text-white font-medium">Four of a Kind</span>
              <span className="text-slate-500 text-sm ml-auto">25x — Hold all 5 (the 5th card doesn't matter)</span>
            </div>
            <div className="flex items-center gap-3 py-2">
              <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">4</span>
              <span className="text-white font-medium">Full House</span>
              <span className="text-slate-500 text-sm ml-auto">9x — Three of a kind + a pair</span>
            </div>
          </div>
          <p className="text-slate-400 text-sm">
            These hands are so good that there's no reason to try for anything better.
          </p>
        </div>
      </section>

      {/* Step 2: 4 to a Royal */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">💎</span> Step 2: Do You Have 4 to a Royal Flush?
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
            <p className="font-medium text-amber-400 mb-2">This is HUGE!</p>
            <p className="text-sm">Four cards that could become a Royal Flush (10, J, Q, K, A of the same suit)</p>
            <p className="text-sm mt-2">Example: K♠ Q♠ J♠ 10♠ + any other card</p>
          </div>
          <p>
            <span className="text-white font-medium">Break a Flush or Straight for this!</span> The potential Royal is worth so much
            (800x with max bet = 4,000 credits!) that it's worth giving up a guaranteed smaller win.
          </p>
          <div className="bg-slate-900/50 rounded-xl p-4">
            <p className="text-sm"><span className="text-emerald-400">✓</span> Keep: 10♠ J♠ Q♠ K♠</p>
            <p className="text-sm"><span className="text-rose-400">✗</span> Throw away: The 5th card (even if it makes a flush or straight!)</p>
          </div>
        </div>
      </section>

      {/* Step 3: Flush, Straight, Three of a Kind */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">✨</span> Step 3: Flush, Straight, or Three of a Kind?
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>If you don't have 4 to a Royal, check for these:</p>

          <div className="space-y-3">
            <div className="bg-slate-900/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">5</span>
                <span className="text-white font-medium">Flush</span>
                <span className="text-emerald-400 text-sm ml-auto">6x</span>
              </div>
              <p className="text-sm text-slate-400">All 5 cards the same suit → <span className="text-white">KEEP ALL 5</span></p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">6</span>
                <span className="text-white font-medium">Straight</span>
                <span className="text-emerald-400 text-sm ml-auto">4x</span>
              </div>
              <p className="text-sm text-slate-400">5 cards in a row (any suits) → <span className="text-white">KEEP ALL 5</span></p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">7</span>
                <span className="text-white font-medium">Three of a Kind</span>
                <span className="text-emerald-400 text-sm ml-auto">3x</span>
              </div>
              <p className="text-sm text-slate-400">Three cards of the same rank → <span className="text-white">KEEP THE THREE, throw away the other 2</span></p>
              <p className="text-sm text-amber-400 mt-2">Why not keep all 5? Drawing 2 new cards gives you chances at Full House (9x) or Four of a Kind (25x)!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Step 4: 4 to a Straight Flush */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🌟</span> Step 4: Do You Have 4 to a Straight Flush?
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <div className="bg-slate-900/50 rounded-xl p-4">
            <p className="font-medium text-white mb-2">Four cards in a row, all the same suit</p>
            <p className="text-sm text-slate-400">Example: 5♥ 6♥ 7♥ 8♥ + garbage</p>
          </div>
          <p>
            This is very valuable! The potential 50x payout makes it worth more than:
          </p>
          <ul className="list-disc list-inside ml-2 space-y-1 text-sm">
            <li>A high pair (Jacks or Better)</li>
            <li>Two Pair</li>
          </ul>
          <p className="text-amber-400 text-sm">
            <span className="font-medium">Note:</span> This includes "inside" straight flush draws (like 5♥ 6♥ 8♥ 9♥ needing a 7♥)
          </p>
        </div>
      </section>

      {/* Step 5: Two Pair */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">👯</span> Step 5: Do You Have Two Pair?
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <div className="bg-slate-900/50 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">8</span>
              <span className="text-white font-medium">Two Pair</span>
              <span className="text-emerald-400 text-sm ml-auto">2x</span>
            </div>
            <p className="text-sm text-slate-400">Two different pairs → <span className="text-white">KEEP ALL 4 PAIRED CARDS</span></p>
            <p className="text-sm text-slate-400 mt-1">Example: 7♠ 7♥ Q♦ Q♣ 3♠ → Keep both pairs, throw away the 3</p>
          </div>
          <p className="text-amber-400 text-sm">
            Drawing 1 card gives you a chance at a Full House (9x)!
          </p>
        </div>
      </section>

      {/* Step 6: High Pair */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">👑</span> Step 6: Do You Have a High Pair?
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">9</span>
              <span className="text-white font-medium">High Pair (Jacks or Better)</span>
              <span className="text-emerald-400 text-sm ml-auto">1x</span>
            </div>
            <p className="text-sm">A pair of <span className="text-white font-medium">Jacks, Queens, Kings, or Aces</span></p>
          </div>
          <p>
            This is already a winning hand! Keep the pair, throw away the other 3 cards.
          </p>
          <div className="bg-slate-900/50 rounded-xl p-4">
            <p className="text-sm"><span className="text-emerald-400">✓</span> Keep: Q♠ Q♥</p>
            <p className="text-sm"><span className="text-rose-400">✗</span> Throw away: The other 3 cards</p>
          </div>
          <p className="text-slate-400 text-sm">
            Drawing 3 cards could improve you to Two Pair (2x), Three of a Kind (3x), Full House (9x), or Four of a Kind (25x)!
          </p>
        </div>
      </section>

      {/* Step 7: Drawing Hands */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🔍</span> Step 7: Drawing Hands (Almost Complete)
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>If you don't have a made hand or high pair, look for these draws <span className="text-white font-medium">in this order</span>:</p>

          <div className="space-y-3">
            <div className="bg-slate-900/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-6 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold">10</span>
                <span className="text-white font-medium">3 to a Royal Flush</span>
              </div>
              <p className="text-sm text-slate-400">Three cards that could become a Royal (like Q♠ J♠ 10♠)</p>
              <p className="text-sm text-amber-400 mt-1">Better than 4 to a Flush!</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-6 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold">11</span>
                <span className="text-white font-medium">4 to a Flush</span>
              </div>
              <p className="text-sm text-slate-400">Four cards of the same suit (like 2♦ 7♦ 9♦ K♦ + garbage)</p>
              <p className="text-sm text-slate-400 mt-1">9 cards in the deck can complete your flush!</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-6 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold">12</span>
                <span className="text-white font-medium">Low Pair (2 through 10)</span>
              </div>
              <p className="text-sm text-slate-400">A pair of 2, 3, 4, 5, 6, 7, 8, 9, or 10</p>
              <p className="text-sm text-amber-400 mt-1">Not a winner yet, but can improve to Two Pair, Trips, Full House, or Quads!</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-6 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold">13</span>
                <span className="text-white font-medium">4 to an Open-Ended Straight</span>
              </div>
              <p className="text-sm text-slate-400">Four in a row like 5-6-7-8 (can complete with 4 OR 9)</p>
              <p className="text-sm text-slate-400 mt-1">8 cards can complete it!</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-6 rounded bg-slate-700/50 text-slate-400 flex items-center justify-center text-xs font-bold">14</span>
                <span className="text-white font-medium">3 to a Straight Flush</span>
              </div>
              <p className="text-sm text-slate-400">Three cards in sequence, same suit (like 6♥ 7♥ 8♥)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Step 8: High Cards */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🃏</span> Step 8: High Cards (J, Q, K, A)
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>
            If you don't have any of the above, look for <span className="text-white font-medium">high cards</span>.
            These can become a winning pair!
          </p>

          <div className="space-y-3">
            <div className="bg-slate-900/50 rounded-xl p-4">
              <p className="font-medium text-white mb-1">2 Suited High Cards</p>
              <p className="text-sm text-slate-400">Like K♥ Q♥ — keep both (same suit = possible Royal draw later)</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <p className="font-medium text-white mb-1">4 to an Inside Straight (with 3+ high cards)</p>
              <p className="text-sm text-slate-400">Like J-Q-K-A needing a 10 (only 4 outs, but high card value helps)</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <p className="font-medium text-white mb-1">2 Unsuited High Cards</p>
              <p className="text-sm text-slate-400">Like K♥ J♠ — keep both</p>
              <p className="text-sm text-amber-400 mt-1">If you have 3+ unsuited high cards, keep only the 2 LOWEST (e.g., A-K-Q → keep K-Q)</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <p className="font-medium text-white mb-1">Suited 10 + High Card</p>
              <p className="text-sm text-slate-400">Like 10♠ J♠ or 10♠ Q♠ or 10♠ K♠</p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4">
              <p className="font-medium text-white mb-1">1 High Card</p>
              <p className="text-sm text-slate-400">Just one J, Q, K, or A — keep it, throw away everything else</p>
            </div>
          </div>

          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4">
            <p className="font-medium text-rose-400 mb-2">Important: With 3 unsuited high cards, keep only 2!</p>
            <p className="text-sm">Example: A♠ K♥ Q♦ → Keep K♥ Q♦ (the two lowest), throw away the Ace!</p>
            <p className="text-sm mt-1">Why? Drawing 3 cards gives you better chances than drawing 2.</p>
          </div>
        </div>
      </section>

      {/* Step 9: Nothing */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🗑️</span> Step 9: Nothing Good? Throw It All Away!
        </h3>
        <div className="space-y-4 text-slate-300 leading-relaxed">
          <p>
            Sometimes you get a hand with nothing useful:
          </p>
          <ul className="list-disc list-inside ml-2 space-y-1 text-sm">
            <li>No pairs</li>
            <li>No draws (flush, straight)</li>
            <li>No high cards (J, Q, K, A)</li>
          </ul>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
            <p className="text-amber-400 font-medium">
              Throw away all 5 cards and draw 5 new ones!
            </p>
          </div>
          <p>
            It might feel wrong to throw away everything, but it's mathematically the best play.
            5 new cards give you the best chance to make something.
          </p>
          <p className="text-slate-400 text-sm">
            Example: 2♠ 4♦ 6♥ 8♣ 9♠ — No pairs, no flush draw, no straight draw, no high cards. Trash it all!
          </p>
        </div>
      </section>

      {/* Summary Flowchart */}
      <section className="bg-gradient-to-br from-emerald-900/30 to-slate-900/50 backdrop-blur rounded-2xl p-6 border border-emerald-700/30">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🎯</span> Quick Decision Flowchart
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">1.</span>
            <span className="text-slate-300">Royal Flush, Straight Flush, Four of a Kind, Full House?</span>
            <span className="text-emerald-400 ml-auto">→ Keep all 5</span>
          </div>
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">2.</span>
            <span className="text-slate-300">4 to a Royal Flush?</span>
            <span className="text-emerald-400 ml-auto">→ Keep 4, break anything</span>
          </div>
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">3.</span>
            <span className="text-slate-300">Flush or Straight?</span>
            <span className="text-emerald-400 ml-auto">→ Keep all 5</span>
          </div>
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">4.</span>
            <span className="text-slate-300">Three of a Kind?</span>
            <span className="text-emerald-400 ml-auto">→ Keep 3, draw 2</span>
          </div>
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">5.</span>
            <span className="text-slate-300">4 to a Straight Flush?</span>
            <span className="text-emerald-400 ml-auto">→ Keep 4, draw 1</span>
          </div>
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">6.</span>
            <span className="text-slate-300">Two Pair?</span>
            <span className="text-emerald-400 ml-auto">→ Keep 4, draw 1</span>
          </div>
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">7.</span>
            <span className="text-slate-300">High Pair (J, Q, K, A)?</span>
            <span className="text-emerald-400 ml-auto">→ Keep 2, draw 3</span>
          </div>
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">8.</span>
            <span className="text-slate-300">3 to Royal, 4 to Flush, Low Pair, 4 to Straight?</span>
            <span className="text-emerald-400 ml-auto">→ Keep those cards</span>
          </div>
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">9.</span>
            <span className="text-slate-300">High cards only?</span>
            <span className="text-emerald-400 ml-auto">→ Keep 1-2 high cards</span>
          </div>
          <div className="flex items-center gap-2 py-2 px-3 bg-slate-800/50 rounded-lg">
            <span className="text-emerald-400 font-bold">10.</span>
            <span className="text-slate-300">Nothing?</span>
            <span className="text-amber-400 ml-auto">→ Throw all 5, draw 5</span>
          </div>
        </div>
        <p className="text-slate-500 text-sm mt-4 text-center">
          For the complete priority list with all 22 hand types, see the <span className="text-emerald-400">Priority</span> tab.
        </p>
      </section>
    </div>
  );
}

function PriorityTab() {
  const [showComplete, setShowComplete] = useState(false);

  const currentList = showComplete ? COMPLETE_STRATEGY_HIERARCHY : STRATEGY_HIERARCHY;

  return (
    <div className="space-y-6">
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <span className="text-2xl">📋</span> Strategy Priority Order
          </h3>

          {/* Toggle between simplified and complete */}
          <div className="flex gap-1 bg-slate-900/50 p-1 rounded-xl">
            <button
              onClick={() => setShowComplete(false)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                !showComplete ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
              }`}
            >
              Simplified (22)
            </button>
            <button
              onClick={() => setShowComplete(true)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                showComplete ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
              }`}
            >
              Complete (36)
            </button>
          </div>
        </div>

        <p className="text-slate-400 text-sm mb-4">
          {showComplete ? (
            <>
              The <span className="text-white font-medium">complete strategy chart</span> covers every possible hand situation.
              This is what professional players memorize for perfect play.
            </>
          ) : (
            <>
              The <span className="text-white font-medium">simplified version</span> covers the most common situations.
              Good for learning the basics before moving to the complete chart.
            </>
          )}
        </p>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500/50"></div>
            <span className="text-slate-400">EV ≥ 4.0 (Profitable)</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded bg-amber-500/30 border border-amber-500/50"></div>
            <span className="text-slate-400">EV 1.0 - 4.0 (Near break-even)</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded bg-slate-600/30 border border-slate-500/50"></div>
            <span className="text-slate-400">EV &lt; 1.0 (Expected loss)</span>
          </div>
        </div>

        <div className="space-y-2">
          {currentList.map((item) => {
            // Color coding based on EV thresholds
            const bgClass = item.ev >= 4 ? 'bg-emerald-500/10 border border-emerald-500/20' :
                           item.ev >= 1 ? 'bg-amber-500/10 border border-amber-500/20' :
                           'bg-slate-800/30 border border-slate-700/20';

            const rankClass = item.ev >= 4 ? 'bg-emerald-500/20 text-emerald-400' :
                             item.ev >= 1 ? 'bg-amber-500/20 text-amber-400' :
                             'bg-slate-700 text-slate-400';

            const evClass = item.ev >= 4 ? 'text-emerald-400' :
                           item.ev >= 1 ? 'text-amber-400' :
                           'text-slate-400';

            const example = 'example' in item ? (item as { example: string }).example : null;
            const footnote = 'footnote' in item ? (item as { footnote: string }).footnote : null;

            return (
              <div
                key={item.rank}
                className={`flex flex-col sm:flex-row sm:justify-between sm:items-center py-3 px-4 rounded-xl gap-2 ${bgClass}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${rankClass}`}>
                    {item.rank}
                  </span>
                  <div className="min-w-0">
                    <span className="text-white font-medium">{item.name}</span>
                    {footnote && (
                      <sup className="text-amber-400 font-bold ml-1">{footnote}</sup>
                    )}
                    <span className="text-slate-500 text-sm ml-2 hidden md:inline">{item.action}</span>
                    {showComplete && example && (
                      <div className="text-slate-600 text-xs mt-0.5 font-mono">{example}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 ml-11 sm:ml-0">
                  <span className="text-slate-500 text-sm md:hidden">{item.action}</span>
                  <div className="text-right shrink-0">
                    <span className={`font-mono font-semibold ${evClass}`}>
                      {item.ev.toFixed(4)}
                    </span>
                    <span className="text-slate-600 text-xs ml-1">EV</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 bg-slate-900/50 rounded-xl p-4">
          <h4 className="font-medium text-white mb-2">How to Use This List</h4>
          <ol className="list-decimal list-inside space-y-1 text-sm text-slate-400">
            <li>Look at your 5 cards and identify ALL possible holds</li>
            <li>Find each option on this list</li>
            <li>Choose the option with the <span className="text-white">lowest rank number</span> (highest priority)</li>
            <li>That's your optimal play!</li>
          </ol>
        </div>
      </section>

      {/* EV Breakdown */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">📊</span> Understanding EV
        </h3>
        <div className="space-y-4 text-slate-300">
          <p>
            <span className="text-white font-medium">EV (Expected Value)</span> tells you how much you'll get back
            on average for each credit you bet.
          </p>
          <div className="grid md:grid-cols-3 gap-3">
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
              <div className="text-emerald-400 font-mono text-2xl font-bold">EV {'>'} 1.0</div>
              <div className="text-slate-400 text-sm mt-1">Profitable hold - you expect to win!</div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
              <div className="text-amber-400 font-mono text-2xl font-bold">EV = 1.0</div>
              <div className="text-slate-400 text-sm mt-1">Break even - get your bet back</div>
            </div>
            <div className="bg-slate-700/30 border border-slate-600/20 rounded-xl p-4">
              <div className="text-slate-400 font-mono text-2xl font-bold">EV {'<'} 1.0</div>
              <div className="text-slate-400 text-sm mt-1">Expected loss - but may be best option</div>
            </div>
          </div>
          <p className="text-slate-500 text-sm">
            Even holds with EV below 1.0 can be the optimal choice if no better options exist.
            Always pick the highest EV available!
          </p>
        </div>
      </section>

      {/* Complete chart info with Key and Footnotes */}
      {showComplete && (
        <>
          {/* Three to a Straight Flush Key */}
          <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-2xl">🔑</span> Three to a Straight Flush Key
            </h3>
            <p className="text-slate-400 text-sm mb-4">
              The strategy uses three types for "3 to a Straight Flush" based on gaps and high cards:
            </p>
            <div className="space-y-4">
              {Object.values(STRAIGHT_FLUSH_TYPE_KEY).map((type) => (
                <div key={type.name} className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/30">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded text-sm font-bold">
                      {type.name}
                    </span>
                  </div>
                  <p className="text-slate-300 text-sm mb-2">{type.description}</p>
                  <div className="text-slate-500 text-xs">
                    <span className="text-slate-400">Examples: </span>
                    {type.examples.join(' • ')}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-slate-500 text-sm bg-slate-900/30 rounded-lg p-3">
              <span className="text-white font-medium">Key terms:</span>
              <ul className="mt-2 space-y-1 list-disc list-inside">
                <li><span className="text-slate-300">Gap</span> = missing card in the sequence (e.g., 5-7 has 1 gap)</li>
                <li><span className="text-slate-300">High card</span> = Jack, Queen, King, or Ace</li>
              </ul>
            </div>
          </section>

          {/* Rare Exceptions (Footnotes) */}
          <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-2xl">⚠️</span> Rare Exceptions
            </h3>
            <p className="text-slate-400 text-sm mb-4">
              These rare situations override the normal priority order. They occur infrequently but
              are needed for true optimal play (99.54% return).
            </p>
            <div className="space-y-3">
              {STRATEGY_FOOTNOTES.map((note) => (
                <div key={note.id} className="bg-slate-900/50 rounded-xl p-4 border border-amber-500/20">
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center text-sm font-bold shrink-0">
                      {note.id}
                    </span>
                    <div>
                      <div className="text-slate-300 text-sm font-medium mb-1">
                        Applies to: <span className="text-white">{note.applies}</span>
                      </div>
                      <p className="text-slate-400 text-sm">{note.exception}</p>
                      <div className="text-slate-600 text-xs mt-1">{note.impact}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-slate-500 text-sm bg-slate-900/30 rounded-lg p-3">
              <span className="text-white font-medium">Penalty cards:</span> Cards that reduce the value of a draw
              by blocking potential winning combinations. A <span className="text-slate-300">flush penalty</span> is
              a card of the same suit as your draw. A <span className="text-slate-300">straight penalty</span> is
              a card that could have completed a straight.
            </div>
          </section>

          {/* Source */}
          <section className="bg-slate-800/30 rounded-2xl p-4 border border-slate-700/30">
            <h4 className="font-medium text-slate-300 mb-2 text-sm">Source</h4>
            <p className="text-sm text-slate-500">
              This complete strategy chart is based on the{' '}
              <a
                href="https://wizardofodds.com/games/video-poker/strategy/jacks-or-better/9-6/optimal/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 underline"
              >
                Wizard of Odds 9/6 Jacks or Better Optimal Strategy
              </a>.
              Following this chart perfectly yields a 99.54% return.
            </p>
          </section>
        </>
      )}
    </div>
  );
}

function CalculatorTab() {
  const RANKS = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];
  const SUITS: { label: string; suit: Suit; symbol: string; color: string }[] = [
    { label: 'Spades', suit: 'spades', symbol: '♠', color: 'text-slate-300' },
    { label: 'Hearts', suit: 'hearts', symbol: '♥', color: 'text-rose-500' },
    { label: 'Diamonds', suit: 'diamonds', symbol: '♦', color: 'text-rose-500' },
    { label: 'Clubs', suit: 'clubs', symbol: '♣', color: 'text-slate-300' },
  ];

  const [selectedCards, setSelectedCards] = useState<CardType[]>([]);
  const [analysisResult, setAnalysisResult] = useState<{
    optimalHolds: boolean[];
    optimalEV: number;
    explanation: string;
    priorityCategory: { rank: number; completeRank: number; name: string };
  } | null>(null);

  const rankToNumber = (rank: string): CardType['rank'] => {
    if (rank === 'A') return 14;
    if (rank === 'K') return 13;
    if (rank === 'Q') return 12;
    if (rank === 'J') return 11;
    return parseInt(rank) as CardType['rank'];
  };

  const addCard = (rank: string, suit: Suit) => {
    if (selectedCards.length >= 5) return;

    const newCard: CardType = {
      rank: rankToNumber(rank),
      suit,
    };

    // Check for duplicates
    const isDuplicate = selectedCards.some(
      c => c.rank === newCard.rank && c.suit === newCard.suit
    );
    if (isDuplicate) return;

    const newCards = [...selectedCards, newCard];
    setSelectedCards(newCards);

    // Auto-analyze when we have 5 cards
    if (newCards.length === 5) {
      const deck = createDeck();
      const result = analyzeHand(newCards, deck);
      setAnalysisResult(result);
    } else {
      setAnalysisResult(null);
    }
  };

  const removeCard = (index: number) => {
    const newCards = selectedCards.filter((_, i) => i !== index);
    setSelectedCards(newCards);
    setAnalysisResult(null);
  };

  const clearAll = () => {
    setSelectedCards([]);
    setAnalysisResult(null);
  };

  const isCardSelected = (rank: string, suit: Suit): boolean => {
    const r = rankToNumber(rank);
    return selectedCards.some(c => c.rank === r && c.suit === suit);
  };

  return (
    <div className="space-y-6">
      {/* Selected Cards Display */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <span className="text-2xl">🧮</span> Hand Calculator
          </h3>
          {selectedCards.length > 0 && (
            <button
              onClick={clearAll}
              className="px-3 py-1.5 bg-slate-700 text-slate-300 rounded-lg text-sm hover:bg-slate-600 transition-colors"
            >
              Clear All
            </button>
          )}
        </div>

        <p className="text-slate-400 text-sm mb-4">
          Select 5 cards below to see the optimal play
        </p>

        {/* Card slots */}
        <div className="flex gap-3 justify-center mb-6">
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} className="relative">
              {selectedCards[i] ? (
                <div className="relative">
                  <Card card={selectedCards[i]} held={analysisResult?.optimalHolds[i]} showHeld={!!analysisResult} />
                  <button
                    onClick={() => removeCard(i)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full text-xs hover:bg-rose-400 transition-colors flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <div className="w-16 h-24 md:w-20 md:h-28 bg-slate-900/50 border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center">
                  <span className="text-slate-600 text-2xl">?</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Analysis Result */}
        {analysisResult && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
            <h4 className="font-semibold text-emerald-400 mb-2">Optimal Play</h4>
            <p className="text-white mb-2">{analysisResult.explanation}</p>
            <div className="flex flex-wrap items-center gap-4 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-sm">Expected Value:</span>
                <span className="text-emerald-400 font-mono font-semibold">{analysisResult.optimalEV.toFixed(4)}</span>
              </div>
              {analysisResult.priorityCategory && (
                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-lg">
                  <span className="text-emerald-500 text-sm">Rank</span>
                  <span className="text-emerald-400 font-mono font-bold">#{analysisResult.priorityCategory.rank}</span>
                  <span className="text-emerald-600">/</span>
                  <span className="text-emerald-500 font-mono font-bold">#{analysisResult.priorityCategory.completeRank}</span>
                  <span className="text-emerald-300 text-sm">{analysisResult.priorityCategory.name}</span>
                </div>
              )}
            </div>
            <div className="text-sm text-slate-400">
              <span className="text-white">Hold: </span>
              {selectedCards.map((card, i) =>
                analysisResult.optimalHolds[i] ? (
                  <span key={i} className="inline-flex items-center mx-1">
                    <span className={SUITS.find(s => s.suit === card.suit)?.color}>
                      {card.rank === 14 ? 'A' : card.rank === 13 ? 'K' : card.rank === 12 ? 'Q' : card.rank === 11 ? 'J' : card.rank}
                      {SUITS.find(s => s.suit === card.suit)?.symbol}
                    </span>
                  </span>
                ) : null
              )}
              {analysisResult.optimalHolds.every(h => !h) && <span className="text-amber-400">None (discard all)</span>}
            </div>
          </div>
        )}

        {selectedCards.length === 5 && !analysisResult && (
          <div className="text-center text-slate-400">
            Analyzing...
          </div>
        )}
      </section>

      {/* Card Picker */}
      <section className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700/50">
        <h4 className="font-medium text-white mb-4">Select Cards</h4>

        <div className="space-y-4">
          {SUITS.map(({ label, suit, symbol, color }) => (
            <div key={suit}>
              <div className={`text-sm font-medium mb-2 ${color}`}>
                {symbol} {label}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RANKS.map(rank => {
                  const selected = isCardSelected(rank, suit);
                  const disabled = selectedCards.length >= 5 && !selected;
                  return (
                    <button
                      key={`${rank}-${suit}`}
                      onClick={() => addCard(rank, suit)}
                      disabled={disabled || selected}
                      className={`w-10 h-10 rounded-lg font-medium text-sm transition-all ${
                        selected
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-not-allowed'
                          : disabled
                          ? 'bg-slate-900/30 text-slate-700 cursor-not-allowed'
                          : `bg-slate-900/50 ${color} hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600`
                      }`}
                    >
                      {rank}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Instructions */}
      <section className="bg-slate-800/30 rounded-2xl p-4 border border-slate-700/30">
        <h4 className="font-medium text-slate-300 mb-2 text-sm">How to Use</h4>
        <ol className="list-decimal list-inside space-y-1 text-sm text-slate-500">
          <li>Click on cards to add them to your hand (up to 5)</li>
          <li>Once you have 5 cards, the optimal play will be calculated</li>
          <li>Cards marked with "HOLD" should be kept</li>
          <li>Click the × on a card to remove it and try a different hand</li>
        </ol>
      </section>
    </div>
  );
}

function ExampleCard({ example, showAnswer }: { example: StrategyExample; showAnswer: boolean }) {
  return (
    <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-5 border border-slate-700/50">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-xs text-slate-500 uppercase tracking-wide">{example.category}</span>
          <h4 className="font-medium text-white mt-1">{example.title}</h4>
        </div>
        {showAnswer && (
          <div className="flex gap-2">
            <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-lg">
              EV: {example.evCorrect.toFixed(2)}
            </span>
            {example.evMistake && (
              <span className="px-2 py-1 bg-rose-500/20 text-rose-400 text-xs rounded-lg">
                Mistake: {example.evMistake.toFixed(2)}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex gap-2 justify-center mb-4">
        {example.hand.map((card, i) => (
          <div key={i} className={`transition-opacity ${showAnswer && !example.correctHolds[i] ? 'opacity-30' : ''}`}>
            <Card card={card} held={showAnswer && example.correctHolds[i]} showHeld={showAnswer} size="sm" />
          </div>
        ))}
      </div>

      {showAnswer ? (
        <div className="space-y-3">
          <p className="text-slate-400 text-sm leading-relaxed">{example.explanation}</p>
          {example.commonMistake && (
            <p className="text-rose-400/80 text-sm">
              <span className="font-medium">Common mistake:</span> {example.commonMistake}
            </p>
          )}
        </div>
      ) : (
        <p className="text-slate-500 text-sm text-center">
          Which cards would you hold?
        </p>
      )}
    </div>
  );
}

function QuizMode({ examples }: { examples: StrategyExample[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [userHolds, setUserHolds] = useState<boolean[]>([false, false, false, false, false]);

  const currentExample = examples[currentIndex];

  const toggleHold = (index: number) => {
    if (showAnswer) return;
    setUserHolds(h => {
      const newHolds = [...h];
      newHolds[index] = !newHolds[index];
      return newHolds;
    });
  };

  const checkAnswer = () => {
    const isCorrect = JSON.stringify(userHolds) === JSON.stringify(currentExample.correctHolds);
    setScore(s => ({
      correct: s.correct + (isCorrect ? 1 : 0),
      total: s.total + 1,
    }));
    setShowAnswer(true);
  };

  const nextQuestion = () => {
    setCurrentIndex(i => (i + 1) % examples.length);
    setShowAnswer(false);
    setUserHolds([false, false, false, false, false]);
  };

  const isCorrect = JSON.stringify(userHolds) === JSON.stringify(currentExample.correctHolds);

  return (
    <div className="bg-slate-800/30 rounded-3xl p-6 border border-slate-700/30">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-white">Practice Quiz</h3>
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm">
            Question {currentIndex + 1} of {examples.length}
          </span>
          <div className="px-3 py-1 bg-slate-800 rounded-lg text-sm">
            <span className="text-emerald-400 font-medium">{score.correct}</span>
            <span className="text-slate-500">/{score.total}</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/50 rounded-2xl p-5 mb-6">
        <div className="mb-2">
          <span className="text-xs text-slate-500 uppercase tracking-wide">{currentExample.category}</span>
        </div>
        <h4 className="font-medium text-white mb-6">{currentExample.title}</h4>

        <div className="flex gap-3 justify-center mb-6">
          {currentExample.hand.map((card, i) => (
            <div
              key={i}
              className={`transition-all ${showAnswer && !currentExample.correctHolds[i] ? 'opacity-30' : ''}`}
            >
              <Card
                card={card}
                held={showAnswer ? currentExample.correctHolds[i] : userHolds[i]}
                showHeld={true}
                onClick={!showAnswer ? () => toggleHold(i) : undefined}
              />
            </div>
          ))}
        </div>

        {showAnswer && (
          <div className="space-y-4">
            <div className={`p-4 rounded-xl text-center ${isCorrect ? 'bg-emerald-500/20 border border-emerald-500/30' : 'bg-rose-500/20 border border-rose-500/30'}`}>
              <span className={`font-medium ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isCorrect ? 'Correct!' : 'Incorrect'}
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">{currentExample.explanation}</p>
          </div>
        )}
      </div>

      <div className="flex justify-center gap-4">
        {!showAnswer ? (
          <button
            onClick={checkAnswer}
            className="px-6 py-3 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-400 transition-colors"
          >
            Check Answer
          </button>
        ) : (
          <button
            onClick={nextQuestion}
            className="px-6 py-3 bg-slate-700 text-white rounded-xl font-medium hover:bg-slate-600 transition-colors"
          >
            Next Question
          </button>
        )}
      </div>

      {!showAnswer && (
        <p className="text-slate-500 text-sm text-center mt-4">
          Click cards to select which ones to HOLD, then check your answer
        </p>
      )}
    </div>
  );
}

function PracticeTab() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(true);
  const [showAnswers, setShowAnswers] = useState(false);

  const filteredExamples = selectedCategory
    ? STRATEGY_EXAMPLES.filter(e => e.category === selectedCategory)
    : STRATEGY_EXAMPLES;

  return (
    <div className="space-y-6">
      {/* Mode toggle */}
      <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl w-fit mx-auto">
        <button
          onClick={() => setShowQuiz(true)}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
            showQuiz ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
          }`}
        >
          Interactive Quiz
        </button>
        <button
          onClick={() => setShowQuiz(false)}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
            !showQuiz ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
          }`}
        >
          Browse Examples
        </button>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
            !selectedCategory ? 'bg-white text-slate-900' : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          All
        </button>
        {STRATEGY_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              selectedCategory === cat ? 'bg-white text-slate-900' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {showQuiz ? (
        <QuizMode examples={filteredExamples} />
      ) : (
        <>
          <div className="flex justify-end">
            <button
              onClick={() => setShowAnswers(!showAnswers)}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                showAnswers
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {showAnswers ? 'Hide Answers' : 'Show Answers'}
            </button>
          </div>

          <div className="grid gap-4">
            {filteredExamples.map(example => (
              <ExampleCard
                key={example.id}
                example={example}
                showAnswer={showAnswers}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function StrategyGuide() {
  const [activeTab, setActiveTab] = useState<Tab>('intro');

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'intro', label: 'Introduction', icon: '📖' },
    { id: 'hands', label: 'Hand Rankings', icon: '🃏' },
    { id: 'strategy', label: 'Strategy', icon: '🧠' },
    { id: 'priority', label: 'Priority', icon: '📋' },
    { id: 'calculator', label: 'Calculator', icon: '🧮' },
    { id: 'practice', label: 'Practice', icon: '✏️' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950 p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-white">Strategy Guide</h2>
          <p className="text-slate-400 text-sm mt-1">
            Learn to play 9/6 Jacks or Better like a pro
          </p>
        </div>

        {/* Tab navigation */}
        <div className="flex gap-1 bg-slate-800/50 p-1.5 rounded-2xl mb-8 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-fit px-3 py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden md:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'intro' && <IntroductionTab />}
        {activeTab === 'hands' && <HandRankingsTab />}
        {activeTab === 'strategy' && <StrategyTab />}
        {activeTab === 'priority' && <PriorityTab />}
        {activeTab === 'calculator' && <CalculatorTab />}
        {activeTab === 'practice' && <PracticeTab />}
      </div>
    </div>
  );
}
