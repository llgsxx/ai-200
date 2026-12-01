import { describe, expect, it } from 'vitest';
import { createCard, isDue, registerWrongAnswer, reviewCard } from './spacedRepetition';

const today = '2026-12-01';

describe('spaced repetition', () => {
  it('a new wrong answer becomes a card due tomorrow', () => {
    const card = registerWrongAnswer(undefined, 'q1', today);
    expect(card.due).toBe('2026-12-02');
    expect(card.lapses).toBe(1);
    expect(isDue(card, today)).toBe(false);
    expect(isDue(card, '2026-12-02')).toBe(true);
  });

  it('correct reviews grow the interval: 1, 3, then interval x ease', () => {
    let card = createCard('q1', today);
    card = reviewCard(card, true, today);
    expect(card.intervalDays).toBe(1);
    card = reviewCard(card, true, card.due);
    expect(card.intervalDays).toBe(3);
    const ease = card.ease;
    card = reviewCard(card, true, card.due);
    expect(card.intervalDays).toBe(Math.round(3 * ease));
  });

  it('a wrong review resets repetitions and lowers ease, never below 1.3', () => {
    let card = createCard('q1', today);
    for (let i = 0; i < 10; i += 1) card = reviewCard(card, false, today);
    expect(card.repetitions).toBe(0);
    expect(card.ease).toBe(1.3);
    expect(card.lapses).toBe(10);
    expect(card.due).toBe('2026-12-02');
  });

  it('ease never goes above 3', () => {
    let card = createCard('q1', today);
    for (let i = 0; i < 10; i += 1) card = reviewCard(card, true, card.due);
    expect(card.ease).toBe(3);
  });

  it('handles month and year boundaries', () => {
    const card = reviewCard(createCard('q1', '2026-12-31'), true, '2026-12-31');
    expect(card.due).toBe('2027-01-01');
  });
});
