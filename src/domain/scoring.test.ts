import { describe, expect, it } from 'vitest';
import { isAnswered, isCorrect, scoreAttempt, setYesNo } from './scoring';
import { makeQuestion } from './testUtils';

describe('isCorrect', () => {
  it('single: only the exact option', () => {
    const q = makeQuestion({ type: 'single', answer: ['b'] });
    expect(isCorrect(q, ['b'])).toBe(true);
    expect(isCorrect(q, ['a'])).toBe(false);
    expect(isCorrect(q, [])).toBe(false);
  });

  it('multiple: same set in any order, no extras', () => {
    const q = makeQuestion({ type: 'multiple', answer: ['a', 'c'] });
    expect(isCorrect(q, ['c', 'a'])).toBe(true);
    expect(isCorrect(q, ['a'])).toBe(false);
    expect(isCorrect(q, ['a', 'b', 'c'])).toBe(false);
  });

  it('ordering: exact sequence, all options placed', () => {
    const q = makeQuestion({ type: 'ordering', answer: ['c', 'a', 'b'] });
    expect(isCorrect(q, ['c', 'a', 'b'])).toBe(true);
    expect(isCorrect(q, ['a', 'c', 'b'])).toBe(false);
    expect(isAnswered(q, ['c', 'a'])).toBe(false);
  });

  it('yesno: every statement answered and the "yes" set matches', () => {
    const q = makeQuestion({ type: 'yesno', answer: ['a', 'c'] });
    let r: string[] = [];
    r = setYesNo(r, 'a', 'yes');
    r = setYesNo(r, 'b', 'no');
    expect(isAnswered(q, r)).toBe(false);
    r = setYesNo(r, 'c', 'yes');
    expect(isCorrect(q, r)).toBe(true);
    r = setYesNo(r, 'b', 'yes');
    expect(isCorrect(q, r)).toBe(false);
  });

  it('yesno with no "yes" statements', () => {
    const q = makeQuestion({ type: 'yesno', answer: [] });
    const r = ['a:no', 'b:no', 'c:no'];
    expect(isCorrect(q, r)).toBe(true);
  });
});

describe('scoreAttempt', () => {
  it('passes at exactly 70% and breaks down by domain', () => {
    const qs = Array.from({ length: 10 }, (_, i) =>
      makeQuestion({ domain: i < 5 ? 'D1' : 'D2', answer: ['a'] }),
    );
    const responses = Object.fromEntries(qs.map((q, i) => [q.id, [i < 7 ? 'a' : 'b']]));
    const score = scoreAttempt(qs, responses);
    expect(score.percent).toBe(70);
    expect(score.passed).toBe(true);
    expect(score.byDomain.D1).toEqual({ total: 5, correct: 5, percent: 100 });
    expect(score.byDomain.D2).toEqual({ total: 5, correct: 2, percent: 40 });
    expect(score.byDomain.D3.total).toBe(0);
  });

  it('fails below 70% and counts unanswered as wrong', () => {
    const qs = Array.from({ length: 10 }, () => makeQuestion({ answer: ['a'] }));
    const responses = Object.fromEntries(qs.slice(0, 6).map((q) => [q.id, ['a']]));
    const score = scoreAttempt(qs, responses);
    expect(score.percent).toBe(60);
    expect(score.answered).toBe(6);
    expect(score.passed).toBe(false);
  });
});
