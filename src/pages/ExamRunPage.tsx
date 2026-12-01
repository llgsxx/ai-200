import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { QuestionView } from '../components/QuestionView';
import { Button, Card, cx, EmptyState, LinkButton } from '../components/ui';
import { attemptQuestions, finishAttempt, saveAttemptProgress } from '../data/actions';
import { db, type ExamAttempt } from '../data/db';
import { isAnswered } from '../domain/scoring';
import type { QuestionResponse } from '../domain/types';
import { attemptLabel, formatDuration } from './examLabels';

export function ExamRunPage() {
  const { attemptId } = useParams();
  const id = Number(attemptId);
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState<ExamAttempt | null | undefined>(undefined);
  const [now, setNow] = useState(() => Date.now());
  const finishing = useRef(false);

  useEffect(() => {
    db.attempts.get(id).then((a) => setAttempt(a ?? null));
  }, [id]);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const submit = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    await finishAttempt(id);
    navigate(`/simulados/${id}/resultado`, { replace: true });
  }, [id, navigate]);

  const deadline = attempt ? Date.parse(attempt.startedAt) + attempt.durationMinutes * 60_000 : 0;
  const remaining = Math.max(0, (deadline - now) / 1000);

  useEffect(() => {
    if (attempt && !attempt.finishedAt && remaining <= 0) void submit();
  }, [attempt, remaining, submit]);

  if (attempt === undefined) return <p className="text-slate-500">Carregando…</p>;
  if (attempt === null)
    return <EmptyState title="Simulado não encontrado" action={<LinkButton to="/simulados">Voltar aos simulados</LinkButton>} />;
  if (attempt.finishedAt) return <Navigate to={`/simulados/${id}/resultado`} replace />;

  const questions = attemptQuestions(attempt);
  const index = Math.min(attempt.currentIndex, questions.length - 1);
  const question = questions[index];
  const answeredCount = questions.filter((q) => isAnswered(q, attempt.responses[q.id])).length;
  const flagged = new Set(attempt.flagged);

  function update(changes: Partial<Pick<ExamAttempt, 'responses' | 'flagged' | 'currentIndex'>>) {
    setAttempt((a) => (a ? { ...a, ...changes } : a));
    void saveAttemptProgress(id, changes);
  }

  const setResponse = (r: QuestionResponse) => update({ responses: { ...attempt.responses, [question.id]: r } });
  const goTo = (i: number) => update({ currentIndex: Math.max(0, Math.min(questions.length - 1, i)) });
  const toggleFlag = () =>
    update({
      flagged: flagged.has(question.id) ? attempt.flagged.filter((f) => f !== question.id) : [...attempt.flagged, question.id],
    });

  function confirmSubmit() {
    const blank = questions.length - answeredCount;
    const msg =
      blank > 0
        ? `Entregar o simulado? ${blank} ${blank === 1 ? 'questão está' : 'questões estão'} sem resposta e ${blank === 1 ? 'conta' : 'contam'} como erro.`
        : 'Entregar o simulado?';
    if (window.confirm(msg)) void submit();
  }

  const lowTime = remaining < 5 * 60;

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8 dark:border-slate-800 dark:bg-slate-950/95">
        <div>
          <p className="font-semibold">{attemptLabel(attempt)}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Questão {index + 1} de {questions.length} · {answeredCount} respondidas
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={cx('font-mono text-lg tabular-nums', lowTime && 'font-semibold text-red-600 dark:text-red-400')}
            aria-label="Tempo restante"
            role="timer"
          >
            {formatDuration(remaining)}
          </span>
          <Button onClick={confirmSubmit}>Entregar</Button>
        </div>
      </div>

      <Card>
        <QuestionView key={question.id} question={question} response={attempt.responses[question.id] ?? []} onChange={setResponse} label={`Questão ${index + 1}`} />
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant={flagged.has(question.id) ? 'primary' : 'secondary'} onClick={toggleFlag} aria-pressed={flagged.has(question.id)}>
          {flagged.has(question.id) ? '★ Marcada para revisar' : '☆ Marcar para revisar'}
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => goTo(index - 1)} disabled={index === 0}>
            Anterior
          </Button>
          {index + 1 < questions.length ? (
            <Button onClick={() => goTo(index + 1)}>Próxima</Button>
          ) : (
            <Button onClick={confirmSubmit}>Entregar</Button>
          )}
        </div>
      </div>

      <Card>
        <p className="mb-3 text-sm font-semibold">Navegação</p>
        <div className="flex flex-wrap gap-2">
          {questions.map((q, i) => {
            const answered = isAnswered(q, attempt.responses[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Questão ${i + 1}${answered ? ', respondida' : ''}${flagged.has(q.id) ? ', marcada' : ''}`}
                aria-current={i === index}
                className={cx(
                  'relative h-9 w-9 rounded-md border text-sm font-medium',
                  answered
                    ? 'border-azure-500 bg-azure-500 text-white'
                    : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900',
                  i === index && 'ring-2 ring-azure-300 ring-offset-2 dark:ring-offset-slate-950',
                )}
              >
                {i + 1}
                {flagged.has(q.id) && <span className="absolute -top-1.5 -right-1.5 text-xs text-amber-500">★</span>}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-slate-500">Azul: respondida · ★: marcada para revisar</p>
      </Card>
    </div>
  );
}
