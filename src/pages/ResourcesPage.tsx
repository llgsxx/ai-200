import { Card, PageHeader } from '../components/ui';
import { exam, resources } from '../content';

export function ResourcesPage() {
  return (
    <>
      <PageHeader title="Materiais" description={`Links oficiais e da comunidade para a ${exam.code}.`} />

      <div
        role="note"
        className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-800 dark:bg-amber-950/30"
      >
        <p className="font-semibold">As questões deste app não são oficiais</p>
        <p className="mt-1">
          Foram escritas com IA a partir do study guide e da documentação do Microsoft Learn, e podem ter erros. Quando
          encontrar um, use o botão <strong>Questão com problema</strong>. O termômetro mais confiável é o{' '}
          <strong>practice assessment oficial</strong> da Microsoft.
        </p>
      </div>

      <div className="space-y-6">
        {resources.map((group) => (
          <Card key={group.title}>
            <h2 className="mb-3 font-semibold">{group.title}</h2>
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {group.items.map((item) => (
                <li key={item.url} className="py-3">
                  <a href={item.url} target="_blank" rel="noreferrer" className="font-medium text-azure-600 hover:underline dark:text-azure-300">
                    {item.title} ↗
                  </a>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{item.description}</p>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}
