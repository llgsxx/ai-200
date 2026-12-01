import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { QuestionView } from '../components/QuestionView';
import { ReportQuestionButton } from '../components/ReportQuestionButton';
import { Badge, Button, Card, cx, EmptyState, LinkButton, PageHeader, ProgressBar, readinessTone } from '../components/ui';
import { domainById, exam } from '../content';
import { attemptQuestions, startAttempt } from '../data/actions';
import { db } from '../data/db';
import { isCorrect, PASS_PERCENT } from '../domain/scoring';
import { DOMAIN_IDS } from '../domain/types';
import { attemptLabel, formatDateTime, formatDuration } from './examLabels';

type Filter = 'all' | 'wrong' | 'flagged';

export function ExamResultPage() {
  const { attemptId } = useParams();
  const id = Number(attemptId);
  const navigate = useNavigate();
  const attempt = useLiveQuery(() => db.attempts.get(id).then((a) => a ?? null), [id]);
  const [filter, setFilter] = useState<Filter>('all');

  if (attempt === undefined) return <p className="text-slate-500">Carregando…</p>;
  if (attempt === null)
    return <EmptyState title="Simulado não encontrado" action={<LinkButton to="/simulados">Voltar aos simulados</LinkButton>} />;
  if (!attempt.finishedAt || !attempt.score) return <Navigate to={`/simulados/${id}`} replace />;

  const score = attempt.score;
  const questions = attemptQuestions(attempt);
  const flagged = new Set(attempt.flagged);
  const usedSeconds = Math.min(
    (Date.parse(attempt.finishedAt) - Date.parse(attempt.startedAt)) / 1000,
    attempt.durationMinutes * 60,
  );
  const visible = questions
    .map((q, i) => ({ q, i }))
    .filter(({ q }) =>
      filter === 'wrong' ? !isCorrect(q, attempt.responses[q.id]) : filter === 'flagged' ? flagged.has(q.id) : true,
    );
  const wrongCount = questions.filter((q) => !isCorrect(q, attempt.responses[q.id])).length;

  async function retake() {
    const newId = await startAttempt(attempt!.mode, attempt!.domain);
    navigate(`/simulados/${newId}`);
  }

  return (
    <>
      <p className="mb-2 text-sm">
        <Link to="/simulados" className="text-azure-600 hover:underline dark:text-azure-300">
          ← Simulados
        </Link>
      </p>
      <PageHeader
        title={`Resultado: ${attemptLabel(attempt)}`}
        description={`Entregue em ${formatDateTime(attempt.finishedAt)} · tempo usado ${formatDuration(usedSeconds)}`}
        actions={<Button onClick={retake}>Fazer outro igual</Button>}
      />

      <div className="grid gap-4 md:grid-cols-[16rem_1fr]">
        <Card className="text-center">
          <p className="text-5xl font-semibold tabular-nums">{score.percent}%</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {score.correct} de {score.total} corretas · {score.total - score.answered} em branco
          </p>
          <div className="mt-3">
            {score.passed ? <Badge tone="green">Aprovado (≥ {PASS_PERCENT}%)</Badge> : <Badge tone="red">Reprovado (&lt; {PASS_PERCENT}%)</Badge>}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Por domínio</h2>
          <ul className="space-y-3">
            {DOMAIN_IDS.filter((d) => score.byDomain[d].total > 0).map((d) => {
              const line = score.byDomain[d];
              return (
                <li key={d}>
                  <div className="mb-1 flex justify-between gap-2 text-sm">
                    <span>
                      {d} · {domainById.get(d)?.title}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {line.correct}/{line.total} ({line.percent}%)
                    </span>
                  </div>
                  <ProgressBar
                    value={line.percent}
                    target={exam.readinessTarget}
                    tone={readinessTone(line.percent, line.total, exam.readinessTarget)}
                    label={`Acerto em ${d}`}
                  />
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-slate-500">A linha marca a meta de {exam.readinessTarget}% por domínio.</p>
        </Card>
      </div>

      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Correção</h2>
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-sm dark:bg-slate-800" role="tablist">
          {(
            [
              ['all', `Todas (${questions.length})`],
              ['wrong', `Erradas (${wrongCount})`],
              ['flagged', `Marcadas (${flagged.size})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              onClick={() => setFilter(key)}
              className={cx(
                'rounded-md px-3 py-1.5',
                filter === key ? 'bg-white font-medium shadow-sm dark:bg-slate-900' : 'text-slate-600 dark:text-slate-300',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="Nenhuma questão neste filtro" />
      ) : (
        <div className="space-y-4">
          {visible.map(({ q, i }) => (
            <Card key={q.id}>
              <QuestionView question={q} response={attempt.responses[q.id] ?? []} reveal label={`Questão ${i + 1}${flagged.has(q.id) ? ' ★' : ''}`} />
              <div className="mt-4">
                <ReportQuestionButton questionId={q.id} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
