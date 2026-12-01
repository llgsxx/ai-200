import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { questionIssueUrl } from '../config';
import { reportQuestion, unreportQuestion } from '../data/actions';
import { db } from '../data/db';
import { Badge, Button } from './ui';

export function ReportQuestionButton({ questionId }: { questionId: string }) {
  const reported = useLiveQuery(() => db.reportedQuestions.get(questionId), [questionId]);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');

  if (reported) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge tone="amber">Questão reportada: fora dos simulados</Badge>
        <Button variant="ghost" onClick={() => unreportQuestion(questionId)}>
          Desfazer
        </Button>
        <a
          href={questionIssueUrl(questionId, reported.reason)}
          target="_blank"
          rel="noreferrer"
          className="text-azure-600 underline underline-offset-2 dark:text-azure-300"
        >
          Avisar o autor no GitHub
        </a>
      </div>
    );
  }

  if (!open) {
    return (
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Questão com problema
      </Button>
    );
  }

  return (
    <form
      className="w-full space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/30"
      onSubmit={async (e) => {
        e.preventDefault();
        await reportQuestion(questionId, reason);
        setOpen(false);
        setReason('');
      }}
    >
      <label htmlFor={`report-${questionId}`} className="block text-sm font-medium">
        O que está errado nesta questão?
      </label>
      <textarea
        id={`report-${questionId}`}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={2}
        placeholder="Ex.: a resposta certa deveria ser a C, segundo a doc…"
        className="w-full rounded-md border border-slate-300 bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <p className="text-xs text-slate-600 dark:text-slate-400">
        A questão sai dos simulados até você reativá-la em Configurações. Depois, se quiser, avise o autor no GitHub para corrigir para todo mundo.
      </p>
      <div className="flex gap-2">
        <Button type="submit" variant="primary">
          Reportar
        </Button>
        <Button variant="secondary" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
