import { EXAM_MODES } from '../domain/examBuilder';
import type { ExamAttempt } from '../data/db';

export function attemptLabel(attempt: Pick<ExamAttempt, 'mode' | 'domain'>): string {
  const base = EXAM_MODES[attempt.mode].label;
  return attempt.mode === 'domain' && attempt.domain ? `${base} (${attempt.domain})` : base;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
