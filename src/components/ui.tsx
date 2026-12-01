import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';

function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cx(
        'rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900',
        className,
      )}
    >
      {children}
    </section>
  );
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const variantClass: Record<Variant, string> = {
  primary: 'bg-azure-500 text-white hover:bg-azure-600 disabled:bg-slate-300 dark:disabled:bg-slate-700',
  secondary:
    'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800',
  ghost: 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

const baseButton =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60';

export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={cx(baseButton, variantClass[variant], className)} {...props} />;
}

export function LinkButton({
  to,
  variant = 'primary',
  children,
  className,
}: {
  to: string;
  variant?: Variant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link to={to} className={cx(baseButton, variantClass[variant], className)}>
      {children}
    </Link>
  );
}

type Tone = 'neutral' | 'blue' | 'green' | 'amber' | 'red';

const toneClass: Record<Tone, string> = {
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  blue: 'bg-azure-100 text-azure-800 dark:bg-azure-800/40 dark:text-azure-200',
  green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  red: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', toneClass[tone])}>
      {children}
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-slate-600 dark:text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-700">
      <p className="font-medium">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Horizontal bar; `target` draws a marker line (e.g. the 80% readiness goal). */
export function ProgressBar({
  value,
  target,
  tone = 'blue',
  label,
}: {
  value: number;
  target?: number;
  tone?: 'blue' | 'green' | 'amber' | 'red';
  label?: string;
}) {
  const fill = { blue: 'bg-azure-500', green: 'bg-emerald-500', amber: 'bg-amber-500', red: 'bg-red-500' }[tone];
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className="relative h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800"
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className={cx('h-full rounded-full transition-all', fill)} style={{ width: `${clamped}%` }} />
      {target !== undefined && (
        <div
          className="absolute -top-1 h-4.5 w-0.5 bg-slate-700 dark:bg-slate-300"
          style={{ left: `${target}%` }}
          title={`Meta: ${target}%`}
        />
      )}
    </div>
  );
}

export function readinessTone(percent: number, total: number, target: number): 'blue' | 'green' | 'amber' | 'red' {
  if (total === 0) return 'blue';
  if (percent >= target) return 'green';
  if (percent >= 60) return 'amber';
  return 'red';
}

export { cx };
