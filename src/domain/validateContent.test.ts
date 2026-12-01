import { describe, expect, it } from 'vitest';
import { makeQuestion } from './testUtils';
import type { ExamMeta } from './types';
import { validateContent } from './validateContent';

const exam: ExamMeta = {
  code: 'AI-200',
  title: 't',
  certification: 'c',
  durationMinutes: 120,
  passingScore: 700,
  passPercent: 70,
  readinessTarget: 80,
  domains: [
    { id: 'D1', title: 'd1', weightMin: 20, weightMax: 25, topics: [{ id: 'D1-1', title: 't', skills: [], references: [] }] },
    { id: 'D2', title: 'd2', weightMin: 25, weightMax: 30, topics: [{ id: 'D2-1', title: 't', skills: [], references: [] }] },
  ],
};

describe('validateContent', () => {
  it('accepts a valid bank and counts it', () => {
    const report = validateContent(exam, [
      makeQuestion({ id: 'x1', domain: 'D1', topic: 'D1-1' }),
      makeQuestion({ id: 'x2', domain: 'D2', topic: 'D2-1', type: 'multiple', answer: ['a', 'b'] }),
    ]);
    expect(report.errors).toEqual([]);
    expect(report.byDomain.D1).toBe(1);
    expect(report.byType.multiple).toBe(1);
  });

  it('flags duplicates, unknown answers, wrong topic domain and missing references', () => {
    const report = validateContent(exam, [
      makeQuestion({ id: 'dup', domain: 'D1', topic: 'D1-1' }),
      makeQuestion({ id: 'dup', domain: 'D1', topic: 'D1-1', answer: ['z'] }),
      makeQuestion({ id: 'x3', domain: 'D1', topic: 'D2-1', references: [] }),
    ]);
    const text = report.errors.join('\n');
    expect(text).toContain('id duplicado');
    expect(text).toContain('opções inexistentes: z');
    expect(text).toContain('pertence a D2');
    expect(text).toContain('sem referências');
  });

  it('enforces per-type answer shape', () => {
    const report = validateContent(exam, [
      makeQuestion({ id: 's', topic: 'D1-1', type: 'single', answer: ['a', 'b'] }),
      makeQuestion({ id: 'm', topic: 'D1-1', type: 'multiple', answer: ['a'] }),
      makeQuestion({ id: 'o', topic: 'D1-1', type: 'ordering', answer: ['a', 'b'] }),
    ]);
    expect(report.errors).toHaveLength(3);
  });
});
