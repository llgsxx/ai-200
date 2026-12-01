import { DOMAIN_IDS, type DomainId, type Question, type QuestionResponse } from './types';

export const PASS_PERCENT = 70;
export const READINESS_TARGET = 80;

export type YesNo = 'yes' | 'no';

export function getYesNo(response: QuestionResponse, optionId: string): YesNo | undefined {
  const entry = response.find((r) => r.startsWith(`${optionId}:`));
  if (!entry) return undefined;
  const value = entry.slice(optionId.length + 1);
  return value === 'yes' || value === 'no' ? value : undefined;
}

export function setYesNo(response: QuestionResponse, optionId: string, value: YesNo): QuestionResponse {
  return [...response.filter((r) => !r.startsWith(`${optionId}:`)), `${optionId}:${value}`];
}

export function isAnswered(question: Question, response: QuestionResponse | undefined): boolean {
  if (!response || response.length === 0) return false;
  switch (question.type) {
    case 'single':
    case 'multiple':
      return true;
    case 'ordering':
      return response.length === question.options.length;
    case 'yesno':
      return question.options.every((o) => getYesNo(response, o.id) !== undefined);
  }
}

function sameSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((x) => set.has(x));
}

export function isCorrect(question: Question, response: QuestionResponse | undefined): boolean {
  if (!isAnswered(question, response)) return false;
  const r = response as QuestionResponse;
  switch (question.type) {
    case 'single':
      return r.length === 1 && r[0] === question.answer[0];
    case 'multiple':
      return sameSet(r, question.answer);
    case 'ordering':
      return r.length === question.answer.length && r.every((id, i) => id === question.answer[i]);
    case 'yesno': {
      const yes = question.options.filter((o) => getYesNo(r, o.id) === 'yes').map((o) => o.id);
      return sameSet(yes, question.answer);
    }
  }
}

export function percent(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

export interface ScoreLine {
  total: number;
  correct: number;
  percent: number;
}

export interface AttemptScore extends ScoreLine {
  passed: boolean;
  answered: number;
  byDomain: Record<DomainId, ScoreLine>;
}

export function scoreAttempt(
  questions: readonly Question[],
  responses: Record<string, QuestionResponse>,
): AttemptScore {
  const byDomain = Object.fromEntries(
    DOMAIN_IDS.map((d) => [d, { total: 0, correct: 0, percent: 0 }]),
  ) as Record<DomainId, ScoreLine>;
  let correct = 0;
  let answered = 0;

  for (const q of questions) {
    const r = responses[q.id];
    const ok = isCorrect(q, r);
    if (isAnswered(q, r)) answered += 1;
    if (ok) correct += 1;
    byDomain[q.domain].total += 1;
    if (ok) byDomain[q.domain].correct += 1;
  }
  for (const d of DOMAIN_IDS) {
    byDomain[d].percent = percent(byDomain[d].correct, byDomain[d].total);
  }

  const pct = percent(correct, questions.length);
  return { total: questions.length, correct, answered, percent: pct, passed: pct >= PASS_PERCENT, byDomain };
}
