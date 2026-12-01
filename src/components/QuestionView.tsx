import { topicById } from '../content';
import { getYesNo, isCorrect, setYesNo, type YesNo } from '../domain/scoring';
import type { Question, QuestionResponse } from '../domain/types';
import { CodeBlock } from './CodeBlock';
import { InlineMarkdown, Markdown } from './Markdown';
import { Badge, cx } from './ui';

const TYPE_HINT: Record<Question['type'], (q: Question) => string> = {
  single: () => 'Escolha uma opção.',
  multiple: (q) => `Escolha ${q.answer.length} opções.`,
  ordering: () => 'Mova todas as ações para a sequência, na ordem correta.',
  yesno: () => 'Para cada afirmação, selecione Sim ou Não.',
};

interface Props {
  question: Question;
  response: QuestionResponse;
  onChange?: (response: QuestionResponse) => void;
  /** Shows the correct answer, the explanation and the references. */
  reveal?: boolean;
  label?: string;
}

export function QuestionView({ question, response, onChange, reveal = false, label }: Props) {
  const locked = reveal || !onChange;
  const topic = topicById.get(question.topic);
  const correct = reveal ? isCorrect(question, response) : undefined;

  return (
    <article className="min-w-0 space-y-5 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
        {label && <span className="font-medium text-slate-800 dark:text-slate-200">{label}</span>}
        <Badge tone="blue">{question.domain}</Badge>
        {topic && <span>{topic.title}</span>}
      </div>

      <Markdown>{question.stem}</Markdown>
      {question.code && <CodeBlock source={question.code.source} lang={question.code.lang} />}

      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{TYPE_HINT[question.type](question)}</p>

      {question.type === 'single' || question.type === 'multiple' ? (
        <ChoiceOptions question={question} response={response} onChange={onChange} locked={locked} reveal={reveal} />
      ) : question.type === 'ordering' ? (
        <OrderingOptions question={question} response={response} onChange={onChange} locked={locked} reveal={reveal} />
      ) : (
        <YesNoOptions question={question} response={response} onChange={onChange} locked={locked} reveal={reveal} />
      )}

      {reveal && (
        <div
          className={cx(
            'space-y-3 rounded-xl border p-4',
            correct
              ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40'
              : 'border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/40',
          )}
        >
          <p className={cx('font-semibold', correct ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300')}>
            {correct ? 'Resposta correta' : response.length === 0 ? 'Sem resposta' : 'Resposta incorreta'}
          </p>
          <Markdown>{question.explanation}</Markdown>
          <div className="text-sm">
            <p className="font-medium">Referências</p>
            <ul className="mt-1 space-y-1">
              {question.references.map((ref) => (
                <li key={ref}>
                  <a href={ref} target="_blank" rel="noreferrer" className="break-all text-azure-600 underline dark:text-azure-300">
                    {ref}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </article>
  );
}

interface OptionsProps {
  question: Question;
  response: QuestionResponse;
  onChange?: (r: QuestionResponse) => void;
  locked: boolean;
  reveal: boolean;
}

function ChoiceOptions({ question, response, onChange, locked, reveal }: OptionsProps) {
  const multiple = question.type === 'multiple';

  function toggle(id: string) {
    if (locked || !onChange) return;
    if (!multiple) return onChange([id]);
    onChange(response.includes(id) ? response.filter((r) => r !== id) : [...response, id]);
  }

  return (
    <ul className="space-y-2" role={multiple ? 'group' : 'radiogroup'}>
      {question.options.map((opt) => {
        const selected = response.includes(opt.id);
        const isAnswer = question.answer.includes(opt.id);
        return (
          <li key={opt.id}>
            <button
              type="button"
              role={multiple ? 'checkbox' : 'radio'}
              aria-checked={selected}
              disabled={locked}
              onClick={() => toggle(opt.id)}
              className={cx(
                'flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
                !reveal && selected && 'border-azure-500 bg-azure-50 dark:bg-azure-800/30',
                !reveal && !selected && 'border-slate-200 hover:border-azure-300 dark:border-slate-700',
                reveal && isAnswer && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40',
                reveal && selected && !isAnswer && 'border-red-500 bg-red-50 dark:bg-red-950/40',
                reveal && !selected && !isAnswer && 'border-slate-200 opacity-70 dark:border-slate-700',
                locked && 'cursor-default',
              )}
            >
              <span
                className={cx(
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-xs font-semibold',
                  multiple ? 'rounded' : 'rounded-full',
                  selected ? 'border-azure-500 bg-azure-500 text-white' : 'border-slate-400',
                )}
                aria-hidden
              >
                {selected ? '✓' : ''}
              </span>
              <span className="flex-1">
                <span className="mr-2 font-semibold uppercase text-slate-500">{opt.id}.</span>
                <InlineMarkdown>{opt.text}</InlineMarkdown>
              </span>
              {reveal && isAnswer && <Badge tone="green">Correta</Badge>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function OrderingOptions({ question, response, onChange, locked, reveal }: OptionsProps) {
  const byId = new Map(question.options.map((o) => [o.id, o]));
  const available = question.options.filter((o) => !response.includes(o.id));

  const add = (id: string) => !locked && onChange?.([...response, id]);
  const remove = (id: string) => !locked && onChange?.(response.filter((r) => r !== id));
  const move = (index: number, delta: number) => {
    if (locked || !onChange) return;
    const next = [...response];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <p className="mb-2 text-sm font-semibold">Ações</p>
        <ul className="min-h-16 space-y-2 rounded-lg border border-dashed border-slate-300 p-2 dark:border-slate-700">
          {available.length === 0 && <li className="p-2 text-sm text-slate-500">Todas as ações estão na sequência.</li>}
          {available.map((opt) => (
            <li key={opt.id}>
              <button
                type="button"
                disabled={locked}
                onClick={() => add(opt.id)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-left text-sm hover:border-azure-300 dark:border-slate-700 dark:bg-slate-900"
              >
                <InlineMarkdown>{opt.text}</InlineMarkdown>
                {!locked && <span className="ml-2 text-azure-600 dark:text-azure-300">→</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Sua sequência</p>
        <ol className="min-h-16 space-y-2 rounded-lg border border-slate-300 p-2 dark:border-slate-700">
          {response.length === 0 && <li className="p-2 text-sm text-slate-500">Clique numa ação para adicioná-la aqui.</li>}
          {response.map((id, i) => {
            const opt = byId.get(id);
            if (!opt) return null;
            const right = reveal && question.answer[i] === id;
            return (
              <li
                key={id}
                className={cx(
                  'flex items-start gap-2 rounded-md border px-3 py-2 text-sm',
                  !reveal && 'border-azure-300 bg-azure-50 dark:border-azure-700 dark:bg-azure-800/30',
                  reveal && right && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40',
                  reveal && !right && 'border-red-500 bg-red-50 dark:bg-red-950/40',
                )}
              >
                <span className="font-semibold">{i + 1}.</span>
                <span className="flex-1">
                  <InlineMarkdown>{opt.text}</InlineMarkdown>
                </span>
                {!locked && (
                  <span className="flex shrink-0 gap-1">
                    <button type="button" aria-label="Mover para cima" onClick={() => move(i, -1)} className="rounded px-1.5 hover:bg-slate-200 dark:hover:bg-slate-700">
                      ↑
                    </button>
                    <button type="button" aria-label="Mover para baixo" onClick={() => move(i, 1)} className="rounded px-1.5 hover:bg-slate-200 dark:hover:bg-slate-700">
                      ↓
                    </button>
                    <button type="button" aria-label="Remover da sequência" onClick={() => remove(id)} className="rounded px-1.5 hover:bg-slate-200 dark:hover:bg-slate-700">
                      ✕
                    </button>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        {reveal && (
          <div className="mt-3 text-sm">
            <p className="font-semibold text-emerald-700 dark:text-emerald-300">Ordem correta</p>
            <ol className="mt-1 list-decimal space-y-1 pl-5">
              {question.answer.map((id) => (
                <li key={id}>
                  <InlineMarkdown>{byId.get(id)?.text ?? id}</InlineMarkdown>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

function YesNoOptions({ question, response, onChange, locked, reveal }: OptionsProps) {
  const set = (id: string, value: YesNo) => !locked && onChange?.(setYesNo(response, id, value));

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
      <table className="w-full text-sm">
        <thead className="bg-slate-100 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-2 text-left font-semibold">Afirmação</th>
            <th className="w-20 px-2 py-2 font-semibold">Sim</th>
            <th className="w-20 px-2 py-2 font-semibold">Não</th>
          </tr>
        </thead>
        <tbody>
          {question.options.map((opt) => {
            const value = getYesNo(response, opt.id);
            const expected: YesNo = question.answer.includes(opt.id) ? 'yes' : 'no';
            const right = value === expected;
            return (
              <tr
                key={opt.id}
                className={cx(
                  'border-t border-slate-200 dark:border-slate-700',
                  reveal && right && 'bg-emerald-50 dark:bg-emerald-950/40',
                  reveal && !right && 'bg-red-50 dark:bg-red-950/40',
                )}
              >
                <td className="px-4 py-3">
                  <InlineMarkdown>{opt.text}</InlineMarkdown>
                  {reveal && (
                    <span className="ml-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      (correto: {expected === 'yes' ? 'Sim' : 'Não'})
                    </span>
                  )}
                </td>
                {(['yes', 'no'] as const).map((v) => (
                  <td key={v} className="px-2 py-3 text-center">
                    <input
                      type="radio"
                      name={`${question.id}-${opt.id}`}
                      aria-label={`${v === 'yes' ? 'Sim' : 'Não'}: afirmação ${opt.id}`}
                      checked={value === v}
                      disabled={locked}
                      onChange={() => set(opt.id, v)}
                      className="h-4 w-4 accent-azure-500"
                    />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
