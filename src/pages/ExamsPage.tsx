import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Badge, Button, Card, EmptyState, PageHeader } from '../components/ui';
import { exam, questions } from '../content';
import { attemptQuestions, discardAttempt, startAttempt } from '../data/actions';
import { db } from '../data/db';
import { EXAM_MODES, type ExamMode } from '../domain/examBuilder';
import { isAnswered, PASS_PERCENT } from '../domain/scoring';
import type { DomainId } from '../domain/types';
import { attemptLabel, formatDateTime } from './examLabels';

const MODES: ExamMode[] = ['full', 'quick', 'domain'];

export function ExamsPage() {
  const navigate = useNavigate();
  const attempts = useLiveQuery(() => db.attempts.orderBy('startedAt').reverse().toArray(), []);
  const [domain, setDomain] = useState<DomainId>('D2');
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const inProgress = (attempts ?? []).filter((a) => !a.finishedAt);
  const finished = (attempts ?? []).filter((a) => a.finishedAt);

  async function start(mode: ExamMode) {
    setError(null);
    setStarting(true);
    try {
      const id = await startAttempt(mode, mode === 'domain' ? domain : undefined);
      navigate(`/simulados/${id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setStarting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Simulados"
        description={`Sem correção até entregar. Aprovação com ${PASS_PERCENT}% de acerto, aproximação da nota ${exam.passingScore} da prova real. O cronômetro continua correndo se você fechar a aba.`}
      />

      {questions.length < EXAM_MODES.full.questionCount && (
        <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm dark:border-amber-800 dark:bg-amber-950/30">
          O banco tem só {questions.length} questões por enquanto. Os simulados usam todas as disponíveis até o conteúdo completo entrar.
        </p>
      )}

      {inProgress.map((a) => (
        <Card key={a.id} className="mb-4 border-azure-300 dark:border-azure-700">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">Em andamento: {attemptLabel(a)}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Iniciado em {formatDateTime(a.startedAt)} ·{' '}
                {attemptQuestions(a).filter((q) => isAnswered(q, a.responses[q.id])).length} de {a.questionIds.length} respondidas
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  if (window.confirm('Descartar este simulado? As respostas dele serão apagadas.')) discardAttempt(a.id!);
                }}
              >
                Descartar
              </Button>
              <Button onClick={() => navigate(`/simulados/${a.id}`)}>Continuar</Button>
            </div>
          </div>
        </Card>
      ))}

      <div className="grid gap-4 md:grid-cols-3">
        {MODES.map((mode) => {
          const cfg = EXAM_MODES[mode];
          return (
            <Card key={mode} className="flex flex-col">
              <h2 className="font-semibold">{cfg.label}</h2>
              <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-400">{cfg.description}</p>
              {mode === 'domain' && (
                <label className="mt-3 block text-sm">
                  <span className="mb-1 block font-medium">Domínio</span>
                  <select
                    value={domain}
                    onChange={(e) => setDomain(e.target.value as DomainId)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                  >
                    {exam.domains.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.id} · {d.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <Button className="mt-4" onClick={() => start(mode)} disabled={starting}>
                Começar
              </Button>
            </Card>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <h2 className="mt-10 mb-3 text-lg font-semibold">Histórico</h2>
      {finished.length === 0 ? (
        <EmptyState title="Nenhum simulado entregue ainda" description="Os resultados aparecem aqui e no gráfico do painel." />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-left dark:bg-slate-800">
              <tr>
                <th className="px-4 py-2 font-semibold">Data</th>
                <th className="px-4 py-2 font-semibold">Tipo</th>
                <th className="px-4 py-2 font-semibold">Acerto</th>
                <th className="px-4 py-2 font-semibold">Resultado</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {finished.map((a) => (
                <tr key={a.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="px-4 py-2">{formatDateTime(a.finishedAt!)}</td>
                  <td className="px-4 py-2">{attemptLabel(a)}</td>
                  <td className="px-4 py-2">
                    {a.score?.correct}/{a.score?.total} ({a.score?.percent}%)
                  </td>
                  <td className="px-4 py-2">
                    {a.score?.passed ? <Badge tone="green">Aprovado</Badge> : <Badge tone="red">Reprovado</Badge>}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <Link to={`/simulados/${a.id}/resultado`} className="text-azure-600 hover:underline dark:text-azure-300">
                      Ver correção
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
