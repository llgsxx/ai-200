import type { TopicStatus } from '../data/db';
import { Badge } from './ui';

export const TOPIC_STATUS_LABEL: Record<TopicStatus, string> = {
  not_started: 'Não iniciado',
  studying: 'Estudando',
  mastered: 'Dominado',
};

const TONE = { not_started: 'neutral', studying: 'blue', mastered: 'green' } as const;

export function TopicStatusBadge({ status }: { status: TopicStatus }) {
  return <Badge tone={TONE[status]}>{TOPIC_STATUS_LABEL[status]}</Badge>;
}
