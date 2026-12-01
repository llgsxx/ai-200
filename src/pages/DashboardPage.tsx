import { useLiveQuery } from 'dexie-react-hooks';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, EmptyState, LinkButton, PageHeader, ProgressBar, readinessTone } from '../components/ui';
import { domainById, exam, topicById, topics } from '../content';
import { getDailyGoal, getDueQuestions } from '../data/actions';
import { db } from '../data/db';
import { toDateKey } from '../domain/dates';
import { PASS_PERCENT } from '../domain/scoring';
import { answeredOn, domainReadiness, READINESS_WINDOW, studyStreak, weakestTopics } from '../domain/stats';
import { DOMAIN_IDS } from '../domain/types';
import { attemptLabel } from './examLabels';

export function DashboardPage() {
  const today = toDateKey();
  const answers = useLiveQuery(() => db.answers.toArray(), []);
  const attempts = useLiveQuery(() => db.attempts.orderBy('startedAt').toArray(), []);
  const dueCount = useLiveQuery(async () => (await getDueQuestions()).length, []);
  const progress = useLiveQuery(() => db.topicProgress.toArray(), []);
  const dailyGoal = useLiveQuery(getDailyGoal, []);

  if (!answers || !attempts || !progress || dailyGoal === undefined) return <p className="text-slate-500">Carregando…</p>;

  const todayCount = answeredOn(answers, today);
  const streak = studyStreak(answers, today);
  const readiness = domainReadiness(answers);
  const weak = weakestTopics(answers);
  const studied = progress.filter((p) => p.status !== 'not_started').length;
  const mastered = progress.filter((p) => p.status === 'mastered').length;
  const readyDomains = DOMAIN_IDS.filter((d) => readiness[d].total > 0 && readiness[d].percent >= exam.readinessTarget).length;
  const history = attempts
    .filter((a) => a.finishedAt && a.score)
    .map((a, i) => ({
      n: i + 1,
      percent: a.score!.percent,
      label: `${attemptLabel(a)} · ${new Date(a.finishedAt!).toLocaleDateString('pt-BR')}`,
    }));

  return (
    <>
      <PageHeader
        title="Painel"
        description={`${exam.code}: ${exam.title}`}
        actions={
          <>
            {!!dueCount && <LinkButton to="/revisao">Revisar ({dueCount})</LinkButton>}
            <LinkButton to="/praticar" variant={dueCount ? 'secondary' : 'primary'}>
              Praticar
            </LinkButton>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Questões hoje" value={`${todayCount}/${dailyGoal}`} hint={todayCount >= dailyGoal ? 'Meta do dia batida' : `Faltam ${dailyGoal - todayCount}`}>
          <ProgressBar value={(todayCount / Math.max(1, dailyGoal)) * 100} tone={todayCount >= dailyGoal ? 'green' : 'blue'} label="Meta diária" />
        </Stat>
        <Stat label="Sequência" value={`${streak} ${streak === 1 ? 'dia' : 'dias'}`} hint="Dias seguidos com pelo menos uma questão" />
        <Stat label="Revisões pendentes" value={String(dueCount ?? 0)} hint="Questões erradas que voltam hoje" />
        <Stat label="Tópicos" value={`${studied}/${topics.length}`} hint={`${mastered} marcados como dominados`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card>
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">Prontidão por domínio</h2>
            <span className="text-sm text-slate-600 dark:text-slate-400">
              {readyDomains}/{DOMAIN_IDS.length} domínios na meta de {exam.readinessTarget}%
            </span>
          </div>
          <p className="mb-4 text-xs text-slate-500">
            Acerto nas últimas {READINESS_WINDOW} respostas de cada domínio (prática, revisão e simulados).
          </p>
          <ul className="space-y-4">
            {DOMAIN_IDS.map((d) => {
              const line = readiness[d];
              const meta = domainById.get(d);
              return (
                <li key={d}>
                  <div className="mb-1 flex justify-between gap-2 text-sm">
                    <span>
                      <span className="font-medium">{d}</span> · {meta?.title}{' '}
                      <span className="text-slate-500">({meta?.weightMin}–{meta?.weightMax}%)</span>
                    </span>
                    <span className="shrink-0 tabular-nums">{line.total === 0 ? 'sem dados' : `${line.percent}% · ${line.total} resp.`}</span>
                  </div>
                  <ProgressBar
                    value={line.percent}
                    target={exam.readinessTarget}
                    tone={readinessTone(line.percent, line.total, exam.readinessTarget)}
                    label={`Prontidão em ${d}`}
                  />
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Pontos fracos</h2>
          {weak.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Responda pelo menos 3 questões de um tópico para ele aparecer aqui.
            </p>
          ) : (
            <ul className="space-y-3">
              {weak.map((w) => (
                <li key={w.topic} className="text-sm">
                  <p className="font-medium">{topicById.get(w.topic)?.title ?? w.topic}</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">
                      {w.percent}% em {w.total} respostas
                    </span>
                    <span className="flex gap-3">
                      <Link to={`/trilha/${w.topic}`} className="text-azure-600 hover:underline dark:text-azure-300">
                        Estudar
                      </Link>
                      <Link to={`/praticar/${w.topic}`} className="text-azure-600 hover:underline dark:text-azure-300">
                        Praticar
                      </Link>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="mb-4 font-semibold">Evolução nos simulados</h2>
        {history.length === 0 ? (
          <EmptyState
            title="Nenhum simulado entregue ainda"
            description="Faça um simulado rápido para ter o primeiro ponto do gráfico."
            action={<LinkButton to="/simulados">Ir para simulados</LinkButton>}
          />
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 8, right: 16, bottom: 0, left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.3} />
                <XAxis dataKey="n" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 12 }} unit="%" />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Acerto']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.label ?? ''}
                  contentStyle={{ borderRadius: 8, fontSize: 13 }}
                />
                <ReferenceLine y={PASS_PERCENT} stroke="#d97706" strokeDasharray="4 4" label={{ value: `Aprovação ${PASS_PERCENT}%`, fill: '#d97706', fontSize: 12, position: 'insideBottomRight' }} />
                <Line type="monotone" dataKey="percent" stroke="#0078d4" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </>
  );
}

function Stat({ label, value, hint, children }: { label: string; value: string; hint?: string; children?: ReactNode }) {
  return (
    <Card className="space-y-2">
      <p className="text-sm text-slate-600 dark:text-slate-400">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      {children}
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}
