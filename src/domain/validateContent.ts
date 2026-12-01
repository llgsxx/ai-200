import { CODE_LANGS, DOMAIN_IDS, QUESTION_TYPES, type DomainId, type ExamMeta, type Question, type QuestionType } from './types';

export interface ContentReport {
  errors: string[];
  warnings: string[];
  byDomain: Record<DomainId, number>;
  byType: Record<QuestionType, number>;
  byTopic: Record<string, number>;
}

export function validateContent(exam: ExamMeta, questions: readonly Question[]): ContentReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const byDomain = Object.fromEntries(DOMAIN_IDS.map((d) => [d, 0])) as Record<DomainId, number>;
  const byType = Object.fromEntries(QUESTION_TYPES.map((t) => [t, 0])) as Record<QuestionType, number>;
  const byTopic: Record<string, number> = {};

  const topicDomain = new Map<string, DomainId>();
  for (const d of exam.domains) {
    if (!DOMAIN_IDS.includes(d.id)) errors.push(`exam.json: domínio inválido "${d.id}"`);
    for (const t of d.topics) {
      if (topicDomain.has(t.id)) errors.push(`exam.json: tópico duplicado "${t.id}"`);
      topicDomain.set(t.id, d.id);
      byTopic[t.id] = 0;
    }
  }

  const seenIds = new Set<string>();
  for (const q of questions) {
    const at = `questão "${q.id ?? '?'}"`;
    const fail = (msg: string) => errors.push(`${at}: ${msg}`);

    if (!q.id) fail('sem id');
    else if (seenIds.has(q.id)) fail('id duplicado');
    seenIds.add(q.id);

    if (!DOMAIN_IDS.includes(q.domain)) fail(`domínio inválido "${q.domain}"`);
    const expectedDomain = topicDomain.get(q.topic);
    if (!expectedDomain) fail(`tópico "${q.topic}" não existe no exam.json`);
    else if (expectedDomain !== q.domain) fail(`tópico "${q.topic}" pertence a ${expectedDomain}, não a ${q.domain}`);

    if (!QUESTION_TYPES.includes(q.type)) fail(`tipo inválido "${q.type}"`);
    if (![1, 2, 3].includes(q.difficulty)) fail('difficulty deve ser 1, 2 ou 3');
    if (!q.stem?.trim()) fail('enunciado vazio');
    if (!q.explanation?.trim()) fail('explicação vazia');
    if (q.code && !CODE_LANGS.includes(q.code.lang)) fail(`linguagem de código inválida "${q.code.lang}"`);
    if (q.code && !q.code.source?.trim()) fail('bloco de código vazio');

    if (!Array.isArray(q.references) || q.references.length === 0) fail('sem referências');
    else
      for (const ref of q.references) {
        if (!ref.startsWith('https://')) fail(`referência sem https: ${ref}`);
        else if (!ref.startsWith('https://learn.microsoft.com/')) warnings.push(`${at}: referência fora do MS Learn: ${ref}`);
      }

    const optionIds = (q.options ?? []).map((o) => o.id);
    if (optionIds.length < 2) fail('precisa de ao menos 2 opções');
    if (new Set(optionIds).size !== optionIds.length) fail('ids de opção repetidos');
    if ((q.options ?? []).some((o) => !o.text?.trim())) fail('opção com texto vazio');

    const answer = q.answer ?? [];
    const unknown = answer.filter((a) => !optionIds.includes(a));
    if (unknown.length) fail(`resposta cita opções inexistentes: ${unknown.join(', ')}`);
    if (new Set(answer).size !== answer.length) fail('resposta com ids repetidos');

    switch (q.type) {
      case 'single':
        if (answer.length !== 1) fail('single precisa de exatamente 1 resposta');
        break;
      case 'multiple':
        if (answer.length < 2) fail('multiple precisa de 2 ou mais respostas');
        if (answer.length >= optionIds.length) fail('multiple não pode ter todas as opções corretas');
        break;
      case 'ordering':
        if (answer.length !== optionIds.length) fail('ordering precisa listar todas as opções na resposta');
        break;
      case 'yesno':
        break;
    }

    if (DOMAIN_IDS.includes(q.domain)) byDomain[q.domain] += 1;
    if (QUESTION_TYPES.includes(q.type)) byType[q.type] += 1;
    if (q.topic in byTopic) byTopic[q.topic] += 1;
  }

  for (const [topic, count] of Object.entries(byTopic)) {
    if (count === 0) warnings.push(`tópico ${topic} ainda não tem questões`);
  }

  return { errors, warnings, byDomain, byType, byTopic };
}
