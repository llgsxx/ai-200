import { useLiveQuery } from 'dexie-react-hooks';
import { NavLink, Outlet } from 'react-router';
import { REPO_URL } from '../config';
import { exam } from '../content';
import { getDueQuestions } from '../data/actions';
import { cx } from './ui';

const NAV = [
  { to: '/', label: 'Painel', end: true },
  { to: '/trilha', label: 'Trilha de estudo' },
  { to: '/praticar', label: 'Praticar' },
  { to: '/simulados', label: 'Simulados' },
  { to: '/revisao', label: 'Revisão' },
  { to: '/materiais', label: 'Materiais' },
  { to: '/configuracoes', label: 'Configurações' },
];

export function Layout() {
  const dueCount = useLiveQuery(async () => (await getDueQuestions()).length, []);

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-r md:border-b-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-azure-600 dark:text-azure-300">Estudo</p>
          <p className="text-lg font-semibold">{exam.code}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{exam.title}</p>
        </div>
        <nav aria-label="Principal" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cx(
                  'flex items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium',
                  isActive
                    ? 'bg-azure-50 text-azure-700 dark:bg-azure-800/40 dark:text-azure-200'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                )
              }
            >
              {item.label}
              {item.to === '/revisao' && !!dueCount && (
                <span className="rounded-full bg-azure-500 px-2 text-xs text-white" aria-label={`${dueCount} revisões pendentes`}>
                  {dueCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="hidden space-y-1 border-t border-slate-200 px-5 py-4 text-xs text-slate-500 md:block dark:border-slate-800 dark:text-slate-400">
          <p>Projeto independente, não oficial. Sem vínculo com a Microsoft.</p>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-azure-600 underline underline-offset-2 dark:text-azure-300">
            Código no GitHub
          </a>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-5xl min-w-0 px-4 py-6 md:px-8 md:py-8">
        <Outlet />
      </main>
    </div>
  );
}
