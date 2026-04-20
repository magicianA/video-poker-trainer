import { Card as CardType } from '../engine/types';
import { getRankDisplay, getSuitSymbol, getSuitColor } from '../engine/deck';

interface CardProps {
  card: CardType;
  held?: boolean;
  onClick?: () => void;
  showHeld?: boolean;
  faceDown?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-14 h-20 text-sm',
  md: 'w-20 h-28 text-base',
  lg: 'w-24 h-34 text-lg',
};

export function Card({ card, held = false, onClick, showHeld = false, faceDown = false, size = 'md' }: CardProps) {
  const rankDisplay = getRankDisplay(card.rank);
  const suitSymbol = getSuitSymbol(card.suit);
  const color = getSuitColor(card.suit);

  if (faceDown) {
    return (
      <div
        className={`${sizeClasses[size]} bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl border border-slate-600 shadow-lg flex items-center justify-center`}
      >
        <div className="w-8 h-8 rounded-full bg-slate-600/50 flex items-center justify-center">
          <span className="text-slate-400">?</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      {showHeld && held && (
        <div className="px-2 py-0.5 bg-emerald-500 text-white text-xs font-medium rounded-full">
          HELD
        </div>
      )}
      {showHeld && !held && (
        <div className="px-2 py-0.5 bg-transparent text-transparent text-xs font-medium rounded-full">
          HELD
        </div>
      )}
      <div
        onClick={onClick}
        className={`
          ${sizeClasses[size]} bg-white rounded-xl shadow-lg flex flex-col justify-between p-2
          transition-all duration-200 select-none border-2
          ${onClick ? 'cursor-pointer hover:scale-105 hover:shadow-xl active:scale-95' : ''}
          ${held ? 'border-emerald-400 shadow-emerald-400/20 -translate-y-1' : 'border-slate-200'}
          ${color === 'red' ? 'text-rose-500' : 'text-slate-800'}
        `}
      >
        <div className="flex justify-between items-start">
          <span className="font-bold leading-none">{rankDisplay}</span>
          <span className="leading-none">{suitSymbol}</span>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <span className={`${size === 'sm' ? 'text-2xl' : size === 'md' ? 'text-3xl' : 'text-4xl'}`}>
            {suitSymbol}
          </span>
        </div>
        <div className="flex justify-between items-end rotate-180">
          <span className="font-bold leading-none">{rankDisplay}</span>
          <span className="leading-none">{suitSymbol}</span>
        </div>
      </div>
    </div>
  );
}

export function CardPlaceholder({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="px-2 py-0.5 bg-transparent text-transparent text-xs font-medium rounded-full">
        HELD
      </div>
      <div className={`${sizeClasses[size]} bg-slate-800/50 rounded-xl border-2 border-dashed border-slate-700 flex items-center justify-center`}>
        <span className="text-slate-600 text-2xl">?</span>
      </div>
    </div>
  );
}
