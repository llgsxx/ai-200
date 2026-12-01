import { useLiveQuery } from 'dexie-react-hooks';
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button, Card, EmptyState, PageHeader } from '../components/ui';
import { questionById, topicById } from '../content';
import { DEFAULT_DAILY_GOAL, getDailyGoal, setDailyGoal, unreportQuestion } from '../data/actions';
import { downloadJson, exportBackup, importBackup, parseBackup, resetAll } from '../data/backup';
import { db } from '../data/db';
import { toDateKey } from '../domain/dates';
import { formatDateTime } from './examLabels';

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Configurações" description="O progresso fica salvo só neste navegador. Faça backup de vez em quando." />
      <div className="space-y-6">
        <DailyGoalCard />
        <BackupCard />
        <ReportedCard />
        <ResetCard />
      </div>
    </>
  );
}

function DailyGoalCard() {
  const goal = useLiveQuery(getDailyGoal, []);
  const [draft, setDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const value = draft ?? String(goal ?? DEFAULT_DAILY_GOAL);
  const parsed = Number(value);
  const valid = Number.isInteger(parsed) && parsed >= 1 && parsed <= 500;

  return (
    <Card>
      <h2 className="font-semibold">Meta diária</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Quantas questões você quer responder por dia (prática, revisão e simulados contam).</p>
      <form
        className="mt-3 flex flex-wrap items-end gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid) return;
          await setDailyGoal(parsed);
          setDraft(null);
          setSaved(true);
        }}
      >
        <label className="text-sm">
          <span className="mb-1 block font-medium">Questões por dia</span>
          <input
            type="number"
            min={1}
            max={500}
            value={value}
            onChange={(e) => {
              setDraft(e.target.value);
              setSaved(false);
            }}
            aria-invalid={!valid}
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
        <Button type="submit" disabled={!valid || draft === null}>
          Salvar
        </Button>
        <span className="text-sm text-slate-600 dark:text-slate-400" aria-live="polite">
          {!valid ? 'Use um número inteiro de 1 a 500.' : saved ? 'Meta salva.' : ''}
        </span>
      </form>
    </Card>
  );
}

function BackupCard() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  async function onExport() {
    const backup = await exportBackup();
    downloadJson(backup, `ai-200-progresso-${toDateKey()}.json`);
    setMessage({ tone: 'ok', text: 'Backup baixado.' });
  }

  async function onImport(file: File) {
    setMessage(null);
    try {
      const backup = parseBackup(await file.text());
      const ok = window.confirm(
        `Importar o backup de ${formatDateTime(backup.exportedAt)}? Todo o progresso atual deste navegador será substituído.`,
      );
      if (!ok) return;
      await importBackup(backup);
      setMessage({ tone: 'ok', text: 'Progresso importado.' });
    } catch (e) {
      setMessage({ tone: 'error', text: (e as Error).message });
    } finally {
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  return (
    <Card>
      <h2 className="font-semibold">Backup do progresso</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Exporta respostas, simulados, revisões, anotações e status dos tópicos num arquivo JSON. Limpar os dados do navegador apaga tudo; o backup é a sua cópia.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={onExport}>Exportar backup</Button>
        <Button variant="secondary" onClick={() => fileInput.current?.click()}>
          Importar backup
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onImport(file);
          }}
        />
      </div>
      {message && (
        <p role={message.tone === 'error' ? 'alert' : 'status'} className={`mt-3 text-sm ${message.tone === 'error' ? 'text-red-700 dark:text-red-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
          {message.text}
        </p>
      )}
    </Card>
  );
}

function ReportedCard() {
  const reported = useLiveQuery(() => db.reportedQuestions.orderBy('questionId').toArray(), []);

  return (
    <Card>
      <h2 className="font-semibold">Questões reportadas</h2>
      <p className="mt-1 mb-3 text-sm text-slate-600 dark:text-slate-400">
        Ficam fora dos simulados, da prática e da revisão. Reative depois de conferir ou de corrigir o JSON.
      </p>
      {!reported || reported.length === 0 ? (
        <EmptyState title="Nenhuma questão reportada" />
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {reported.map((r) => {
            const q = questionById.get(r.questionId);
            return (
              <li key={r.questionId} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs text-slate-500">{r.questionId}</p>
                  <p className="font-medium">
                    {q ? (
                      <Link to={`/trilha/${q.topic}`} className="hover:underline">
                        {topicById.get(q.topic)?.title}
                      </Link>
                    ) : (
                      'Questão removida do banco'
                    )}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">{r.reason || 'Sem descrição.'}</p>
                  <p className="text-xs text-slate-500">Reportada em {formatDateTime(r.reportedAt)}</p>
                </div>
                <Button variant="secondary" onClick={() => unreportQuestion(r.questionId)}>
                  Reativar
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function ResetCard() {
  const [done, setDone] = useState(false);

  async function onReset() {
    const typed = window.prompt('Isso apaga TODO o progresso deste navegador e não pode ser desfeito. Para confirmar, digite APAGAR.');
    if (typed !== 'APAGAR') return;
    await resetAll();
    setDone(true);
  }

  return (
    <Card className="border-red-200 dark:border-red-900">
      <h2 className="font-semibold text-red-700 dark:text-red-300">Apagar todo o progresso</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Exporte um backup antes. O conteúdo de estudo (questões e resumos) não é afetado.</p>
      <div className="mt-3 flex items-center gap-3">
        <Button variant="danger" onClick={onReset}>
          Apagar progresso
        </Button>
        {done && (
          <span role="status" className="text-sm text-slate-600 dark:text-slate-400">
            Progresso apagado.
          </span>
        )}
      </div>
    </Card>
  );
}
