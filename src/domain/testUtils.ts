import type { DomainId, Question, QuestionType } from './types';

let counter = 0;

export function makeQuestion(overrides: Partial<Question> & { domain?: DomainId; type?: QuestionType } = {}): Question {
  counter += 1;
  const domain = overrides.domain ?? 'D1';
  return {
    id: `q-${counter}`,
    domain,
    topic: `${domain}-1`,
    type: 'single',
    difficulty: 1,
    stem: 'Enunciado',
    options: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
      { id: 'c', text: 'C' },
    ],
    answer: ['a'],
    explanation: 'Explicação',
    references: ['https://learn.microsoft.com/azure/'],
    ...overrides,
  };
}

/** Deterministic PRNG (mulberry32) for reproducible shuffles in tests. */
export function seededRng(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
