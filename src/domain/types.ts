export type DomainId = 'D1' | 'D2' | 'D3' | 'D4';
export const DOMAIN_IDS: readonly DomainId[] = ['D1', 'D2', 'D3', 'D4'];

export type QuestionType = 'single' | 'multiple' | 'ordering' | 'yesno';
export const QUESTION_TYPES: readonly QuestionType[] = ['single', 'multiple', 'ordering', 'yesno'];

export type CodeLang = 'python' | 'csharp' | 'bash' | 'sql' | 'yaml' | 'json' | 'kql';
export const CODE_LANGS: readonly CodeLang[] = ['python', 'csharp', 'bash', 'sql', 'yaml', 'json', 'kql'];

export interface QuestionOption {
  id: string;
  text: string;
}

export interface CodeSnippet {
  lang: CodeLang;
  source: string;
}

/**
 * Answer encoding per type:
 * - single:   [optionId]
 * - multiple: optionIds, any order
 * - ordering: optionIds in the correct order (all options)
 * - yesno:    optionIds of the statements whose answer is "yes"
 */
export interface Question {
  id: string;
  domain: DomainId;
  topic: string;
  type: QuestionType;
  difficulty: 1 | 2 | 3;
  stem: string;
  code?: CodeSnippet;
  options: QuestionOption[];
  answer: string[];
  explanation: string;
  references: string[];
}

/**
 * Response encoding per type:
 * - single / multiple: selected optionIds
 * - ordering: optionIds in the order the user placed them
 * - yesno: entries like "a:yes" / "b:no"
 */
export type QuestionResponse = string[];

export interface Reference {
  title: string;
  url: string;
}

export interface TopicMeta {
  id: string;
  domain: DomainId;
  title: string;
  skills: string[];
  references: Reference[];
}

export interface DomainMeta {
  id: DomainId;
  title: string;
  weightMin: number;
  weightMax: number;
  topics: Omit<TopicMeta, 'domain'>[];
}

export interface ExamMeta {
  code: string;
  title: string;
  certification: string;
  durationMinutes: number;
  passingScore: number;
  passPercent: number;
  readinessTarget: number;
  domains: DomainMeta[];
}

export type AnswerSource = 'practice' | 'exam' | 'review';

export interface AnswerLog {
  id?: number;
  questionId: string;
  domain: DomainId;
  topic: string;
  correct: boolean;
  source: AnswerSource;
  answeredAt: string;
}
