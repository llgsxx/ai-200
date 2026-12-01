import { describe, expect, it } from 'vitest';
import { answeredOn, domainReadiness, studyStreak, weakestTopics } from './stats';
import type { AnswerLog, DomainId } from './types';

function log(day: string, correct: boolean, domain: DomainId = 'D1', topic = 'D1-1', hour = 12): AnswerLog {
  const [y, m, d] = day.split('-').map(Number);
  return {
    questionId: 'q',
    domain,
    topic,
    correct,
    source: 'practice',
    answeredAt: new Date(y, m - 1, d, hour).toISOString(),
  };
}

describe('domainReadiness', () => {
  it('uses only the most recent answers of each domain', () => {
    const old = Array.from({ length: 10 }, () => log('2026-11-01', false));
    const recent = Array.from({ length: 4 }, () => log('2026-11-20', true));
    const r = domainReadiness([...old, ...recent], 4);
    expect(r.D1).toEqual({ total: 4, correct: 4, percent: 100 });
    expect(r.D2.total).toBe(0);
  });
});

describe('weakestTopics', () => {
  it('ignores topics with few answers and sorts by accuracy', () => {
    const answers = [
      ...[true, false, false].map((c) => log('2026-11-20', c, 'D2', 'D2-1')),
      ...[true, true, false].map((c) => log('2026-11-20', c, 'D3', 'D3-1')),
      log('2026-11-20', false, 'D4', 'D4-1'),
    ];
    const weak = weakestTopics(answers);
    expect(weak.map((w) => w.topic)).toEqual(['D2-1', 'D3-1']);
    expect(weak[0].percent).toBe(33);
  });
});

describe('streak and daily count', () => {
  it('counts consecutive days ending today', () => {
    const answers = ['2026-11-28', '2026-11-29', '2026-11-30'].map((d) => log(d, true));
    expect(studyStreak(answers, '2026-11-30')).toBe(3);
  });

  it('keeps the streak alive when today has no answer yet', () => {
    const answers = ['2026-11-28', '2026-11-29'].map((d) => log(d, true));
    expect(studyStreak(answers, '2026-11-30')).toBe(2);
  });

  it('breaks on a missing day', () => {
    const answers = ['2026-11-26', '2026-11-29', '2026-11-30'].map((d) => log(d, true));
    expect(studyStreak(answers, '2026-11-30')).toBe(2);
  });

  it('counts answers on a local day', () => {
    const answers = [log('2026-11-30', true, 'D1', 'D1-1', 1), log('2026-11-30', false, 'D1', 'D1-1', 23), log('2026-11-29', true)];
    expect(answeredOn(answers, '2026-11-30')).toBe(2);
  });
});
