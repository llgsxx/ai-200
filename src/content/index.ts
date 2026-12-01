import examJson from './exam.json';
import resourcesJson from './resources.json';
import { DOMAIN_IDS, type DomainId, type DomainMeta, type ExamMeta, type Question, type TopicMeta } from '../domain/types';

export interface ResourceItem {
  title: string;
  url: string;
  description: string;
}

export interface ResourceGroup {
  title: string;
  items: ResourceItem[];
}

const questionModules = import.meta.glob<Question[]>('./questions/*.json', { eager: true, import: 'default' });
const summaryModules = import.meta.glob<string>('./topics/*.md', { eager: true, query: '?raw', import: 'default' });

export const exam = examJson as ExamMeta;
export const resources = resourcesJson as ResourceGroup[];

export const questions: Question[] = Object.values(questionModules)
  .flat()
  .sort((a, b) => a.id.localeCompare(b.id));

export const questionById = new Map(questions.map((q) => [q.id, q]));

export const domainById = new Map<DomainId, DomainMeta>(exam.domains.map((d) => [d.id, d]));

export const topics: TopicMeta[] = exam.domains.flatMap((d) => d.topics.map((t) => ({ ...t, domain: d.id })));

export const topicById = new Map(topics.map((t) => [t.id, t]));

/** Midpoint of each domain's weight range, used to split simulated exams. */
export const domainWeights = Object.fromEntries(
  DOMAIN_IDS.map((d) => {
    const meta = domainById.get(d);
    return [d, meta ? (meta.weightMin + meta.weightMax) / 2 : 0];
  }),
) as Record<DomainId, number>;

export function getSummary(topicId: string): string | undefined {
  return summaryModules[`./topics/${topicId}.md`];
}

export function questionsForTopic(topicId: string): Question[] {
  return questions.filter((q) => q.topic === topicId);
}

export function questionsForDomain(domain: DomainId): Question[] {
  return questions.filter((q) => q.domain === domain);
}
