import { addDays, toDateKey } from './dates';
import { percent, type ScoreLine } from './scoring';
import { DOMAIN_IDS, type AnswerLog, type DomainId } from './types';

/** Readiness looks only at the most recent answers so it reflects the current level. */
export const READINESS_WINDOW = 40;

export function domainReadiness(
  answers: readonly AnswerLog[],
  window: number = READINESS_WINDOW,
): Record<DomainId, ScoreLine> {
  const sorted = [...answers].sort((a, b) => b.answeredAt.localeCompare(a.answeredAt));
  return Object.fromEntries(
    DOMAIN_IDS.map((d) => {
      const recent = sorted.filter((a) => a.domain === d).slice(0, window);
      const correct = recent.filter((a) => a.correct).length;
      return [d, { total: recent.length, correct, percent: percent(correct, recent.length) }];
    }),
  ) as Record<DomainId, ScoreLine>;
}

export function topicAccuracy(answers: readonly AnswerLog[]): Record<string, ScoreLine> {
  const acc: Record<string, ScoreLine> = {};
  for (const a of answers) {
    const line = (acc[a.topic] ??= { total: 0, correct: 0, percent: 0 });
    line.total += 1;
    if (a.correct) line.correct += 1;
  }
  for (const line of Object.values(acc)) line.percent = percent(line.correct, line.total);
  return acc;
}

export interface WeakTopic extends ScoreLine {
  topic: string;
}

export function weakestTopics(answers: readonly AnswerLog[], minAnswers = 3, limit = 3): WeakTopic[] {
  return Object.entries(topicAccuracy(answers))
    .filter(([, line]) => line.total >= minAnswers)
    .map(([topic, line]) => ({ topic, ...line }))
    .sort((a, b) => a.percent - b.percent || b.total - a.total)
    .slice(0, limit);
}

export function answeredOn(answers: readonly AnswerLog[], dayKey: string): number {
  return answers.filter((a) => toDateKey(new Date(a.answeredAt)) === dayKey).length;
}

/** Consecutive days with at least one answer, ending today (or yesterday, if today has none yet). */
export function studyStreak(answers: readonly AnswerLog[], today: string): number {
  const days = new Set(answers.map((a) => toDateKey(new Date(a.answeredAt))));
  let cursor = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
