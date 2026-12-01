import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Markdown } from '../components/Markdown';
import { TOPIC_STATUS_LABEL } from '../components/TopicStatusBadge';
import { Card, cx, EmptyState, LinkButton, PageHeader } from '../components/ui';
import { domainById, getSummary, questionsForTopic, topicById } from '../content';
import { saveNote, setTopicStatus } from '../data/actions';
import { db, type TopicStatus } from '../data/db';
import { NotFoundPage } from './NotFoundPage';

const STATUSES: TopicStatus[] = ['not_started', 'studying', 'mastered'];

export function TopicDetailPage() {
  const { topicId = '' } = useParams();
  const topic = topicById.get(topicId);
  const progress = useLiveQuery(() => db.topicProgress.get(topicId), [topicId]);

  if (!topic) return <NotFoundPage />;

  const domain = domainById.get(topic.domain);
  const summary = getSummary(topic.id);
  const status = progress?.status ?? 'not_started';
  const count = questionsForTopic(topic.id).length;

  return (
    <>
      <p className="mb-2 text-sm">
        <Link to="/trilha" className="text-azure-600 hover:underline dark:text-azure-300">
          ← Trilha de estudo
        </Link>
      </p>
      <PageHeader
        title={topic.title}
        description={`${topic.id} · ${domain?.title ?? ''}`}
        actions={
          <LinkButton to={`/praticar/${topic.id}`} className={count === 0 ? 'pointer-events-none opacity-50' : ''}>
            Praticar ({count})
          </LinkButton>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <h2 className="mb-2 font-semibold">O que a prova cobra</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {topic.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Card>

          <Card>
            <h2 className="mb-3 font-semibold">Resumo</h2>
            {summary ? (
              <Markdown>{summary}</Markdown>
            ) : (
              <EmptyState
                title="Resumo ainda não escrito"
                description="O resumo deste tópico entra junto com o banco de questões do domínio. Enquanto isso, use a documentação oficial ao lado."
              />
            )}
          </Card>

          <NotesCard key={topic.id} topicId={topic.id} />
        </div>

        <aside className="space-y-6">
          <Card>
            <h2 className="mb-3 font-semibold">Seu status</h2>
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Status do tópico">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={status === s}
                  onClick={() => setTopicStatus(topic.id, s)}
                  className={cx(
                    'rounded-lg border px-3 py-2 text-left text-sm',
                    status === s
                      ? 'border-azure-500 bg-azure-50 font-medium dark:bg-azure-800/30'
                      : 'border-slate-200 hover:border-azure-300 dark:border-slate-700',
                  )}
                >
                  {TOPIC_STATUS_LABEL[s]}
                </button>
              ))}
            </div>
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">Documentação oficial</h2>
            <ul className="space-y-2 text-sm">
              {topic.references.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noreferrer" className="text-azure-600 underline dark:text-azure-300">
                    {r.title}
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </>
  );
}

function NotesCard({ topicId }: { topicId: string }) {
  const note = useLiveQuery(() => db.notes.get(topicId), [topicId]);
  const [text, setText] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const value = text ?? note?.text ?? '';

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function onChange(next: string) {
    setText(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      await saveNote(topicId, next);
      setSavedAt(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    }, 600);
  }

  return (
    <Card>
      <div className="mb-2 flex items-baseline justify-between">
        <label htmlFor="topic-notes" className="font-semibold">
          Minhas anotações
        </label>
        <span className="text-xs text-slate-500" aria-live="polite">
          {savedAt ? `Salvo às ${savedAt}` : 'Salva sozinha enquanto você digita'}
        </span>
      </div>
      <textarea
        id="topic-notes"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={8}
        placeholder="Comandos, pegadinhas, dúvidas para pesquisar…"
        className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
      />
    </Card>
  );
}
