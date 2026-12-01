import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { QuestionSession } from '../components/QuestionSession';
import { Button, Card, EmptyState, LinkButton, PageHeader } from '../components/ui';
import { getDueQuestions, recordReviewAnswer } from '../data/actions';
import { db } from '../data/db';
import { fromDateKey, toDateKey } from '../domain/dates';
import type { Question } from '../domain/types';

export function ReviewPage() {
  const [queue, setQueue] = useState<Question[] | null>(null);
  const [round, setRound] = useState(0);
  const today = toDateKey();
  const nextDue = useLiveQuery(() => db.reviewCards.where('due').above(today).first(), [today]);
  const totalCards = useLiveQuery(() => db.reviewCards.count(), []);

  useEffect(() => {
    let cancelled = false;
    getDueQuestions().then((qs) => !cancelled && setQueue(qs));
    return () => {
      cancelled = true;
    };
  }, [round]);

  return (
    <>
      <PageHeader
        title="Revisão espaçada"
        description="Questões que você errou voltam em intervalos crescentes: 1 dia, 3 dias e depois cada vez mais espaçadas. Se errar de novo, o intervalo recomeça."
      />
      {queue === null ? (
        <p className="text-slate-500">Carregando…</p>
      ) : queue.length === 0 ? (
        <EmptyState
          title="Nada para revisar hoje"
          description={
            totalCards
              ? nextDue
                ? `Próxima revisão em ${fromDateKey(nextDue.due).toLocaleDateString('pt-BR')}. ${totalCards} questões estão no ciclo de revisão.`
                : `${totalCards} questões estão no ciclo de revisão.`
              : 'Questões que você errar na prática ou nos simulados aparecem aqui.'
          }
          action={<LinkButton to="/praticar">Praticar</LinkButton>}
        />
      ) : (
        <QuestionSession
          key={round}
          questions={queue}
          onAnswer={recordReviewAnswer}
          renderFinished={({ answered, correct }) => (
            <Card className="text-center">
              <p className="text-lg font-semibold">Revisão do dia concluída</p>
              <p className="mt-1 text-slate-600 dark:text-slate-400">
                {answered === 0
                  ? 'Nenhuma questão respondida.'
                  : `Acertou ${correct} de ${answered}. As erradas voltam amanhã.`}
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <Button variant="secondary" onClick={() => setRound((r) => r + 1)}>
                  Ver se sobrou alguma
                </Button>
                <LinkButton to="/">Voltar ao painel</LinkButton>
              </div>
            </Card>
          )}
        />
      )}
    </>
  );
}
