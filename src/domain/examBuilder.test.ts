import { describe, expect, it } from 'vitest';
import { allocateByWeight, buildExam } from './examBuilder';
import { makeQuestion, seededRng } from './testUtils';
import { DOMAIN_IDS, type DomainId, type Question } from './types';

const weights: Record<DomainId, number> = { D1: 22.5, D2: 27.5, D3: 22.5, D4: 22.5 };

function bank(perDomain: number): Question[] {
  return DOMAIN_IDS.flatMap((d) => Array.from({ length: perDomain }, () => makeQuestion({ domain: d })));
}

function countByDomain(qs: Question[]): Record<DomainId, number> {
  const out = { D1: 0, D2: 0, D3: 0, D4: 0 };
  for (const q of qs) out[q.domain] += 1;
  return out;
}

describe('allocateByWeight', () => {
  it('splits 50 questions following the exam weights', () => {
    expect(allocateByWeight(50, weights)).toEqual({ D1: 12, D2: 14, D3: 12, D4: 12 });
  });

  it('always sums to the total', () => {
    for (const total of [1, 7, 20, 25, 50, 99]) {
      const a = allocateByWeight(total, weights);
      expect(DOMAIN_IDS.reduce((s, d) => s + a[d], 0)).toBe(total);
    }
  });
});

describe('buildExam', () => {
  it('full mode: 50 unique questions in the weight proportion', () => {
    const exam = buildExam({
      mode: 'full',
      questions: bank(30),
      weights,
      seenIds: new Set(),
      excludedIds: new Set(),
      rng: seededRng(1),
    });
    expect(exam).toHaveLength(50);
    expect(new Set(exam.map((q) => q.id)).size).toBe(50);
    expect(countByDomain(exam)).toEqual({ D1: 12, D2: 14, D3: 12, D4: 12 });
  });

  it('never includes reported questions', () => {
    const questions = bank(15);
    const excluded = new Set(questions.filter((q) => q.domain === 'D2').slice(0, 10).map((q) => q.id));
    const exam = buildExam({ mode: 'full', questions, weights, seenIds: new Set(), excludedIds: excluded, rng: seededRng(2) });
    expect(exam.some((q) => excluded.has(q.id))).toBe(false);
  });

  it('fills the gap from other domains when one domain is short', () => {
    const questions = bank(20).filter((q) => q.domain !== 'D2' || Number(q.id.slice(2)) % 4 === 0);
    const exam = buildExam({ mode: 'full', questions, weights, seenIds: new Set(), excludedIds: new Set(), rng: seededRng(3) });
    expect(exam).toHaveLength(50);
    expect(new Set(exam.map((q) => q.id)).size).toBe(50);
  });

  it('prefers questions not seen yet', () => {
    const questions = bank(30);
    const seen = new Set(questions.filter((_, i) => i % 2 === 0).map((q) => q.id));
    const exam = buildExam({ mode: 'quick', questions, weights, seenIds: seen, excludedIds: new Set(), rng: seededRng(4) });
    expect(exam).toHaveLength(20);
    expect(exam.every((q) => !seen.has(q.id))).toBe(true);
  });

  it('domain mode: only the chosen domain, at most 25', () => {
    const exam = buildExam({ mode: 'domain', domain: 'D3', questions: bank(40), weights, seenIds: new Set(), excludedIds: new Set(), rng: seededRng(5) });
    expect(exam).toHaveLength(25);
    expect(exam.every((q) => q.domain === 'D3')).toBe(true);
  });

  it('returns fewer questions when the bank is smaller than the exam', () => {
    const exam = buildExam({ mode: 'full', questions: bank(3), weights, seenIds: new Set(), excludedIds: new Set(), rng: seededRng(6) });
    expect(exam).toHaveLength(12);
  });
});
