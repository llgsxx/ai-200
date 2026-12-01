import Dexie, { type EntityTable } from 'dexie';
import type { ExamMode } from '../domain/examBuilder';
import type { AttemptScore } from '../domain/scoring';
import type { ReviewCard } from '../domain/spacedRepetition';
import type { AnswerLog, DomainId, QuestionResponse } from '../domain/types';

export interface ExamAttempt {
  id?: number;
  mode: ExamMode;
  domain?: DomainId;
  questionIds: string[];
  responses: Record<string, QuestionResponse>;
  flagged: string[];
  currentIndex: number;
  startedAt: string;
  durationMinutes: number;
  finishedAt?: string;
  score?: AttemptScore;
}

export type TopicStatus = 'not_started' | 'studying' | 'mastered';

export interface TopicProgress {
  topicId: string;
  status: TopicStatus;
  updatedAt: string;
}

export interface TopicNote {
  topicId: string;
  text: string;
  updatedAt: string;
}

export interface ReportedQuestion {
  questionId: string;
  reason: string;
  reportedAt: string;
}

export interface Setting {
  key: string;
  value: unknown;
}

export class StudyDb extends Dexie {
  answers!: EntityTable<AnswerLog, 'id'>;
  attempts!: EntityTable<ExamAttempt, 'id'>;
  reviewCards!: EntityTable<ReviewCard, 'questionId'>;
  topicProgress!: EntityTable<TopicProgress, 'topicId'>;
  notes!: EntityTable<TopicNote, 'topicId'>;
  reportedQuestions!: EntityTable<ReportedQuestion, 'questionId'>;
  settings!: EntityTable<Setting, 'key'>;

  constructor() {
    super('ai200-study');
    this.version(1).stores({
      answers: '++id, questionId, domain, topic, answeredAt',
      attempts: '++id, startedAt, finishedAt',
      reviewCards: 'questionId, due',
      topicProgress: 'topicId',
      notes: 'topicId',
      reportedQuestions: 'questionId',
      settings: 'key',
    });
  }
}

export const db = new StudyDb();

export const TABLE_NAMES = [
  'answers',
  'attempts',
  'reviewCards',
  'topicProgress',
  'notes',
  'reportedQuestions',
  'settings',
] as const;

export type TableName = (typeof TABLE_NAMES)[number];
