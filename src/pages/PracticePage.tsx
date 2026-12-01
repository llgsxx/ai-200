import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { QuestionSession } from '../components/QuestionSession';
import { Button, Card, EmptyState, LinkButton, PageHeader } from '../components/ui';
import { domainById, questions, topicById } from '../content';
import { getReportedIds, getSeenIds, recordPracticeAnswer } from '../data/actions';
import { orderPreferUnseen } from '../domain/examBuilder';
import { percent } from '../domain/scoring';
import { DOMAIN_IDS, type DomainId, type Question } from '../domain/types';

function resolveScope(scope: string): { title: string; filter: (q: Question) => boolean } | undefined {
  if (scope === 'todos') return { title: 'Todas as questões', filter: () => true };
  if ((DOMAIN_IDS as readonly string[]).includes(scope)) {
    const d = domainById.get(scope as DomainId);
    return { title: `${scope} · ${d?.title ?? ''}`, filter: (q) => q.domain === scope };
  }
  const topic = topicById.get(scope);
  if (topic) return { title: topic.title, filter: (q) => q.topic === scope };
  return undefined;
}

export function PracticePage() {
  const { scope = '' } = useParams();
  const resolved = resolveScope(scope);
  const [queue, setQueue] = useState<Question[] | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!resolved) return;
    let cancelled = false;
    Promise.all([getSeenIds(), getReportedIds()]).then(([seen, reported]) => {
      if (cancelled) return;
      const pool = questions.filter((q) => resolved.filter(q) && !reported.has(q.id));
      setQueue(orderPreferUnseen(pool, seen));
    });
    return () => {
      cancelled = true;
    };
    // `resolved` is derived from `scope`, so `scope` is the real dependency.
  }, [scope, round]);

  if (!resolved) {
    return (
      <EmptyState
        title="Escopo de prática não encontrado"
        action={<LinkButton to="/praticar">Escolher o que praticar</LinkButton>}
      />
    );
  }

  return (
    <>
      <p className="mb-2 text-sm">
        <Link to="/praticar" className="text-azure-600 hover:underline dark:text-azure-300">
          ← Praticar
        </Link>
      </p>
      <PageHeader title={resolved.title} description="Correção na hora. Questões erradas entram na fila de revisão." />
      {queue === null ? (
        <p className="text-slate-500">Carregando…</p>
      ) : queue.length === 0 ? (
        <EmptyState
          title="Nenhuma questão disponível"
          description="Este tópico ainda não tem questões, ou todas foram reportadas com problema."
          action={<LinkButton to="/praticar">Escolher outro tópico</LinkButton>}
        />
      ) : (
        <QuestionSession
          key={`${scope}-${round}`}
          questions={queue}
          onAnswer={recordPracticeAnswer}
          renderFinished={({ answered, correct }) => (
            <Card className="text-center">
              <p className="text-lg font-semibold">Sessão concluída</p>
              <p className="mt-1 text-slate-600 dark:text-slate-400">
                {answered === 0
                  ? 'Nenhuma questão respondida.'
                  : `Você acertou ${correct} de ${answered} (${percent(correct, answered)}%).`}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button onClick={() => setRound((r) => r + 1)}>Praticar de novo</Button>
                <LinkButton to="/revisao" variant="secondary">
                  Ir para a revisão
                </LinkButton>
                <LinkButton to="/" variant="secondary">
                  Voltar ao painel
                </LinkButton>
              </div>
            </Card>
          )}
        />
      )}
    </>
  );
}
