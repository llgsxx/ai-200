import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { TopicStatusBadge } from '../components/TopicStatusBadge';
import { Card, LinkButton, PageHeader } from '../components/ui';
import { exam, questionsForTopic } from '../content';
import { db } from '../data/db';
import { topicAccuracy } from '../domain/stats';

export function TopicsPage() {
  const progress = useLiveQuery(() => db.topicProgress.toArray(), []);
  const answers = useLiveQuery(() => db.answers.toArray(), []);
  const statusById = new Map((progress ?? []).map((p) => [p.topicId, p.status]));
  const accuracy = topicAccuracy(answers ?? []);

  return (
    <>
      <PageHeader
        title="Trilha de estudo"
        description="Os domínios e subtópicos do study guide oficial. Leia o resumo, faça anotações e marque o seu status."
      />
      <div className="space-y-6">
        {exam.domains.map((domain) => (
          <Card key={domain.id}>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">
                {domain.id} · {domain.title}
              </h2>
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Peso na prova: {domain.weightMin}–{domain.weightMax}%
              </span>
            </div>
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {domain.topics.map((topic) => {
                const acc = accuracy[topic.id];
                const count = questionsForTopic(topic.id).length;
                return (
                  <li key={topic.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <Link to={`/trilha/${topic.id}`} className="font-medium hover:text-azure-600 dark:hover:text-azure-300">
                        <span className="mr-2 text-slate-500">{topic.id}</span>
                        {topic.title}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {count} {count === 1 ? 'questão' : 'questões'}
                        {acc ? ` · ${acc.percent}% de acerto em ${acc.total} respostas` : ' · ainda não praticado'}
                      </p>
                    </div>
                    <TopicStatusBadge status={statusById.get(topic.id) ?? 'not_started'} />
                    <LinkButton to={`/praticar/${topic.id}`} variant="secondary" className="py-1.5">
                      Praticar
                    </LinkButton>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}
