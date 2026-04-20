import { Card, Rank, Suit } from './types';

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ rank, suit });
    }
  }
  return deck;
}

// Fisher-Yates shuffle
export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function dealHand(deck: Card[]): { hand: Card[]; remainingDeck: Card[] } {
  return {
    hand: deck.slice(0, 5),
    remainingDeck: deck.slice(5),
  };
}

export function drawCards(
  hand: Card[],
  held: boolean[],
  deck: Card[]
): { newHand: Card[]; remainingDeck: Card[] } {
  const newHand: Card[] = [];
  let deckIndex = 0;

  for (let i = 0; i < 5; i++) {
    if (held[i]) {
      newHand.push(hand[i]);
    } else {
      newHand.push(deck[deckIndex]);
      deckIndex++;
    }
  }

  return {
    newHand,
    remainingDeck: deck.slice(deckIndex),
  };
}

// Card display helpers
export function getRankDisplay(rank: Rank): string {
  switch (rank) {
    case 14: return 'A';
    case 13: return 'K';
    case 12: return 'Q';
    case 11: return 'J';
    default: return rank.toString();
  }
}

export function getSuitSymbol(suit: Suit): string {
  switch (suit) {
    case 'hearts': return '♥';
    case 'diamonds': return '♦';
    case 'clubs': return '♣';
    case 'spades': return '♠';
  }
}

export function getSuitColor(suit: Suit): 'red' | 'black' {
  return suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
}

export function cardToString(card: Card): string {
  return `${getRankDisplay(card.rank)}${getSuitSymbol(card.suit)}`;
}

export function parseCard(str: string): Card | null {
  const match = str.match(/^([2-9]|10|[JQKA])([♥♦♣♠hdcs])$/i);
  if (!match) return null;

  let rank: Rank;
  const rankStr = match[1].toUpperCase();
  if (rankStr === 'A') rank = 14;
  else if (rankStr === 'K') rank = 13;
  else if (rankStr === 'Q') rank = 12;
  else if (rankStr === 'J') rank = 11;
  else rank = parseInt(rankStr) as Rank;

  const suitChar = match[2].toLowerCase();
  let suit: Suit;
  if (suitChar === '♥' || suitChar === 'h') suit = 'hearts';
  else if (suitChar === '♦' || suitChar === 'd') suit = 'diamonds';
  else if (suitChar === '♣' || suitChar === 'c') suit = 'clubs';
  else suit = 'spades';

  return { rank, suit };
}
