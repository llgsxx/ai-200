import { useState, type ReactNode } from 'react';
import { isAnswered, isCorrect, percent } from '../domain/scoring';
import type { Question, QuestionResponse } from '../domain/types';
import { QuestionView } from './QuestionView';
import { ReportQuestionButton } from './ReportQuestionButton';
import { Button, Card, ProgressBar } from './ui';

interface Props {
  questions: Question[];
  onAnswer: (question: Question, correct: boolean) => Promise<void>;
  /** Rendered when the session ends, with the final tally. */
  renderFinished: (result: { answered: number; correct: number }) => ReactNode;
}

/** One-question-at-a-time flow with immediate feedback (used by practice and review). */
export function QuestionSession({ questions, onAnswer, renderFinished }: Props) {
  const [index, setIndex] = useState(0);
  const [response, setResponse] = useState<QuestionResponse>([]);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tally, setTally] = useState({ answered: 0, correct: 0 });

  if (index >= questions.length) return <>{renderFinished(tally)}</>;

  const question = questions[index];

  async function submit() {
    const correct = isCorrect(question, response);
    setSaving(true);
    try {
      await onAnswer(question, correct);
    } finally {
      setSaving(false);
    }
    setTally((t) => ({ answered: t.answered + 1, correct: t.correct + (correct ? 1 : 0) }));
    setRevealed(true);
  }

  function next() {
    setIndex((i) => i + 1);
    setResponse([]);
    setRevealed(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-400">
        <span>
          Questão {index + 1} de {questions.length}
        </span>
        <span>
          Acertos na sessão: {tally.correct}/{tally.answered}
          {tally.answered > 0 && ` (${percent(tally.correct, tally.answered)}%)`}
        </span>
      </div>
      <ProgressBar value={(index / questions.length) * 100} label="Progresso da sessão" />

      <Card>
        <QuestionView
          key={question.id}
          question={question}
          response={response}
          onChange={revealed ? undefined : setResponse}
          reveal={revealed}
        />
      </Card>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <ReportQuestionButton questionId={question.id} />
        <div className="flex gap-2">
          {!revealed && (
            <Button variant="secondary" onClick={next}>
              Pular
            </Button>
          )}
          {revealed ? (
            <Button onClick={next}>{index + 1 < questions.length ? 'Próxima questão' : 'Ver resultado'}</Button>
          ) : (
            <Button onClick={submit} disabled={!isAnswered(question, response) || saving}>
              Responder
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
