import { addDays } from './dates';

/** Simplified SM-2 card. `due` is a local YYYY-MM-DD date key. */
export interface ReviewCard {
  questionId: string;
  ease: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  due: string;
}

export const INITIAL_EASE = 2.5;
export const MIN_EASE = 1.3;
export const MAX_EASE = 3;

export function createCard(questionId: string, today: string): ReviewCard {
  return { questionId, ease: INITIAL_EASE, intervalDays: 0, repetitions: 0, lapses: 0, due: today };
}

export function reviewCard(card: ReviewCard, correct: boolean, today: string): ReviewCard {
  if (!correct) {
    return {
      ...card,
      repetitions: 0,
      lapses: card.lapses + 1,
      intervalDays: 1,
      ease: Math.max(MIN_EASE, round2(card.ease - 0.2)),
      due: addDays(today, 1),
    };
  }
  const repetitions = card.repetitions + 1;
  const intervalDays =
    repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.max(1, Math.round(card.intervalDays * card.ease));
  return {
    ...card,
    repetitions,
    intervalDays,
    ease: Math.min(MAX_EASE, round2(card.ease + 0.1)),
    due: addDays(today, intervalDays),
  };
}

/** A wrong answer outside the review queue: creates the card or registers a lapse. */
export function registerWrongAnswer(existing: ReviewCard | undefined, questionId: string, today: string): ReviewCard {
  return reviewCard(existing ?? createCard(questionId, today), false, today);
}

export function isDue(card: ReviewCard, today: string): boolean {
  return card.due <= today;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
