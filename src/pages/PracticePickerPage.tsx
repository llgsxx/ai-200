import { Link } from 'react-router';
import { Card, LinkButton, PageHeader } from '../components/ui';
import { exam, questions, questionsForDomain, questionsForTopic } from '../content';

export function PracticePickerPage() {
  return (
    <>
      <PageHeader
        title="Praticar"
        description="Questões com correção na hora. Primeiro vêm as que você ainda não viu. Errou? A questão entra na fila de revisão."
        actions={<LinkButton to="/praticar/todos">Todas as questões ({questions.length})</LinkButton>}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {exam.domains.map((domain) => {
          const total = questionsForDomain(domain.id).length;
          return (
            <Card key={domain.id}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <h2 className="font-semibold">
                  {domain.id} · {domain.title}
                </h2>
                <LinkButton
                  to={`/praticar/${domain.id}`}
                  variant="secondary"
                  className={`shrink-0 py-1.5 ${total === 0 ? 'pointer-events-none opacity-50' : ''}`}
                >
                  Domínio ({total})
                </LinkButton>
              </div>
              <ul className="space-y-1 text-sm">
                {domain.topics.map((t) => {
                  const count = questionsForTopic(t.id).length;
                  return (
                    <li key={t.id} className="flex items-center justify-between gap-2">
                      {count > 0 ? (
                        <Link to={`/praticar/${t.id}`} className="hover:text-azure-600 dark:hover:text-azure-300">
                          {t.title}
                        </Link>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">{t.title}</span>
                      )}
                      <span className="shrink-0 text-xs text-slate-500">{count}</span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>
    </>
  );
}
