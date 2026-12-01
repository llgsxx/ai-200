import { DOMAIN_IDS, type DomainId, type Question } from './types';

export type ExamMode = 'full' | 'quick' | 'domain';

export interface ExamModeConfig {
  label: string;
  description: string;
  questionCount: number;
  durationMinutes: number;
}

export const EXAM_MODES: Record<ExamMode, ExamModeConfig> = {
  full: {
    label: 'Simulado completo',
    description: '50 questões em 120 minutos, na proporção de pesos da prova.',
    questionCount: 50,
    durationMinutes: 120,
  },
  quick: {
    label: 'Simulado rápido',
    description: '20 questões em 45 minutos, na proporção de pesos da prova.',
    questionCount: 20,
    durationMinutes: 45,
  },
  domain: {
    label: 'Simulado por domínio',
    description: '25 questões de um único domínio em 60 minutos.',
    questionCount: 25,
    durationMinutes: 60,
  },
};

export type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Unseen questions first (shuffled), then seen ones (shuffled). */
export function orderPreferUnseen(
  questions: readonly Question[],
  seenIds: ReadonlySet<string>,
  rng: Rng = Math.random,
): Question[] {
  const unseen = questions.filter((q) => !seenIds.has(q.id));
  const seen = questions.filter((q) => seenIds.has(q.id));
  return [...shuffle(unseen, rng), ...shuffle(seen, rng)];
}

/** Splits `total` across domains proportionally to `weights` (largest remainder method). */
export function allocateByWeight(total: number, weights: Record<DomainId, number>): Record<DomainId, number> {
  const sum = DOMAIN_IDS.reduce((acc, d) => acc + weights[d], 0);
  const raw = DOMAIN_IDS.map((d) => ({ d, exact: (total * weights[d]) / sum }));
  const result = Object.fromEntries(raw.map(({ d, exact }) => [d, Math.floor(exact)])) as Record<DomainId, number>;
  let remaining = total - DOMAIN_IDS.reduce((acc, d) => acc + result[d], 0);
  const byRemainder = [...raw].sort(
    (a, b) => b.exact - Math.floor(b.exact) - (a.exact - Math.floor(a.exact)),
  );
  for (const { d } of byRemainder) {
    if (remaining <= 0) break;
    result[d] += 1;
    remaining -= 1;
  }
  return result;
}

export interface BuildExamInput {
  mode: ExamMode;
  domain?: DomainId;
  questions: readonly Question[];
  weights: Record<DomainId, number>;
  seenIds: ReadonlySet<string>;
  excludedIds: ReadonlySet<string>;
  rng?: Rng;
}

export function buildExam(input: BuildExamInput): Question[] {
  const { mode, domain, weights, seenIds, excludedIds, rng = Math.random } = input;
  const count = EXAM_MODES[mode].questionCount;
  const pool = input.questions.filter((q) => !excludedIds.has(q.id));

  if (mode === 'domain') {
    if (!domain) throw new Error('domain mode requires a domain');
    return orderPreferUnseen(
      pool.filter((q) => q.domain === domain),
      seenIds,
      rng,
    ).slice(0, count);
  }

  const allocation = allocateByWeight(count, weights);
  const picked: Question[] = [];
  for (const d of DOMAIN_IDS) {
    const ordered = orderPreferUnseen(
      pool.filter((q) => q.domain === d),
      seenIds,
      rng,
    );
    picked.push(...ordered.slice(0, allocation[d]));
  }

  // A domain without enough questions leaves a gap; fill it from the rest of the pool.
  if (picked.length < count) {
    const pickedIds = new Set(picked.map((q) => q.id));
    const rest = orderPreferUnseen(
      pool.filter((q) => !pickedIds.has(q.id)),
      seenIds,
      rng,
    );
    picked.push(...rest.slice(0, count - picked.length));
  }

  return shuffle(picked, rng);
}
