import { EmptyState, LinkButton } from '../components/ui';

export function NotFoundPage() {
  return <EmptyState title="Página não encontrada" action={<LinkButton to="/">Voltar ao painel</LinkButton>} />;
}
