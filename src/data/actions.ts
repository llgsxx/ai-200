import { domainWeights, questionById, questions as allQuestions } from '../content';
import { toDateKey } from '../domain/dates';
import { buildExam, EXAM_MODES, type ExamMode } from '../domain/examBuilder';
import { isCorrect, scoreAttempt } from '../domain/scoring';
import { registerWrongAnswer, reviewCard } from '../domain/spacedRepetition';
import type { AnswerLog, AnswerSource, DomainId, Question } from '../domain/types';
import { db, type ExamAttempt, type TopicStatus } from './db';

export const DEFAULT_DAILY_GOAL = 20;

function logEntry(q: Question, correct: boolean, source: AnswerSource, at = new Date()): AnswerLog {
  return { questionId: q.id, domain: q.domain, topic: q.topic, correct, source, answeredAt: at.toISOString() };
}

export async function getSeenIds(): Promise<Set<string>> {
  return new Set((await db.answers.orderBy('questionId').uniqueKeys()) as string[]);
}

export async function getReportedIds(): Promise<Set<string>> {
  return new Set(await db.reportedQuestions.toCollection().primaryKeys());
}

/** Questions due for review today, oldest due first, skipping reported or removed questions. */
export async function getDueQuestions(today: string = toDateKey()): Promise<Question[]> {
  const [cards, reported] = await Promise.all([
    db.reviewCards.where('due').belowOrEqual(today).sortBy('due'),
    getReportedIds(),
  ]);
  return cards
    .map((c) => questionById.get(c.questionId))
    .filter((q): q is Question => Boolean(q) && !reported.has((q as Question).id));
}

/** Practice answer: log it and, when wrong, schedule the question for review. */
export async function recordPracticeAnswer(q: Question, correct: boolean): Promise<void> {
  const today = toDateKey();
  await db.transaction('rw', db.answers, db.reviewCards, async () => {
    await db.answers.add(logEntry(q, correct, 'practice'));
    if (!correct) {
      const existing = await db.reviewCards.get(q.id);
      await db.reviewCards.put(registerWrongAnswer(existing, q.id, today));
    }
  });
}

/** Review-queue answer: log it and move the card along the SM-2 schedule. */
export async function recordReviewAnswer(q: Question, correct: boolean): Promise<void> {
  const today = toDateKey();
  await db.transaction('rw', db.answers, db.reviewCards, async () => {
    await db.answers.add(logEntry(q, correct, 'review'));
    const existing = await db.reviewCards.get(q.id);
    if (existing) await db.reviewCards.put(reviewCard(existing, correct, today));
    else if (!correct) await db.reviewCards.put(registerWrongAnswer(undefined, q.id, today));
  });
}

export async function startAttempt(mode: ExamMode, domain?: DomainId): Promise<number> {
  const [seenIds, excludedIds] = await Promise.all([getSeenIds(), getReportedIds()]);
  const picked = buildExam({ mode, domain, questions: allQuestions, weights: domainWeights, seenIds, excludedIds });
  if (picked.length === 0) throw new Error('Não há questões disponíveis para este simulado.');
  const attempt: ExamAttempt = {
    mode,
    domain,
    questionIds: picked.map((q) => q.id),
    responses: {},
    flagged: [],
    currentIndex: 0,
    startedAt: new Date().toISOString(),
    durationMinutes: EXAM_MODES[mode].durationMinutes,
  };
  return (await db.attempts.add(attempt)) as number;
}

export async function saveAttemptProgress(
  id: number,
  changes: Pick<Partial<ExamAttempt>, 'responses' | 'flagged' | 'currentIndex'>,
): Promise<void> {
  await db.attempts.update(id, changes);
}

export function attemptQuestions(attempt: ExamAttempt): Question[] {
  return attempt.questionIds.map((id) => questionById.get(id)).filter((q): q is Question => Boolean(q));
}

/** Scores the attempt, logs every answer and sends wrong or blank ones to the review queue. */
export async function finishAttempt(id: number): Promise<void> {
  const today = toDateKey();
  await db.transaction('rw', db.attempts, db.answers, db.reviewCards, async () => {
    const attempt = await db.attempts.get(id);
    if (!attempt || attempt.finishedAt) return;
    const qs = attemptQuestions(attempt);
    const now = new Date();
    const score = scoreAttempt(qs, attempt.responses);
    await db.attempts.update(id, { finishedAt: now.toISOString(), score });
    for (const q of qs) {
      const correct = isCorrect(q, attempt.responses[q.id]);
      await db.answers.add(logEntry(q, correct, 'exam', now));
      if (!correct) {
        const existing = await db.reviewCards.get(q.id);
        await db.reviewCards.put(registerWrongAnswer(existing, q.id, today));
      }
    }
  });
}

export async function discardAttempt(id: number): Promise<void> {
  await db.attempts.delete(id);
}

export async function reportQuestion(questionId: string, reason: string): Promise<void> {
  await db.reportedQuestions.put({ questionId, reason: reason.trim(), reportedAt: new Date().toISOString() });
}

export async function unreportQuestion(questionId: string): Promise<void> {
  await db.reportedQuestions.delete(questionId);
}

export async function setTopicStatus(topicId: string, status: TopicStatus): Promise<void> {
  await db.topicProgress.put({ topicId, status, updatedAt: new Date().toISOString() });
}

export async function saveNote(topicId: string, text: string): Promise<void> {
  await db.notes.put({ topicId, text, updatedAt: new Date().toISOString() });
}

export async function getDailyGoal(): Promise<number> {
  const setting = await db.settings.get('dailyGoal');
  return typeof setting?.value === 'number' ? setting.value : DEFAULT_DAILY_GOAL;
}

export async function setDailyGoal(value: number): Promise<void> {
  await db.settings.put({ key: 'dailyGoal', value });
}
