import { Card as CardType } from '../engine/types';
import { Card, CardPlaceholder } from './Card';

interface HandProps {
  cards: CardType[];
  heldCards: boolean[];
  onToggleHold?: (index: number) => void;
  showHeld?: boolean;
  disabled?: boolean;
}

export function Hand({ cards, heldCards, onToggleHold, showHeld = true, disabled = false }: HandProps) {
  return (
    <div className="flex gap-3 justify-center">
      {cards.length === 0 ? (
        // Show placeholders when no cards dealt
        Array.from({ length: 5 }).map((_, i) => (
          <CardPlaceholder key={i} />
        ))
      ) : (
        cards.map((card, index) => (
          <Card
            key={`${card.rank}-${card.suit}-${index}`}
            card={card}
            held={heldCards[index]}
            onClick={!disabled && onToggleHold ? () => onToggleHold(index) : undefined}
            showHeld={showHeld}
          />
        ))
      )}
    </div>
  );
}
