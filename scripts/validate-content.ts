import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ExamMeta, Question } from '../src/domain/types';
import { validateContent } from '../src/domain/validateContent';

const contentDir = fileURLToPath(new URL('../src/content/', import.meta.url));

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

const exam = readJson<ExamMeta>(join(contentDir, 'exam.json'));
const questionsDir = join(contentDir, 'questions');
const parseErrors: string[] = [];
const questions: Question[] = [];

for (const file of readdirSync(questionsDir).filter((f) => f.endsWith('.json'))) {
  try {
    const data = readJson<Question[]>(join(questionsDir, file));
    if (!Array.isArray(data)) parseErrors.push(`${file}: o arquivo precisa ser uma lista de questões`);
    else questions.push(...data);
  } catch (err) {
    parseErrors.push(`${file}: JSON inválido (${(err as Error).message})`);
  }
}

const report = validateContent(exam, questions);
const topicIds = exam.domains.flatMap((d) => d.topics.map((t) => t.id));
const summaries = new Set(readdirSync(join(contentDir, 'topics')).filter((f) => f.endsWith('.md')));
const missingSummaries = topicIds.filter((id) => !summaries.has(`${id}.md`));
const orphanSummaries = [...summaries].filter((f) => !topicIds.includes(f.replace(/\.md$/, '')));

const errors = [...parseErrors, ...report.errors, ...orphanSummaries.map((f) => `topics/${f}: não corresponde a nenhum tópico`)];

console.log(`Questões: ${questions.length}`);
console.log('Por domínio:', report.byDomain);
console.log('Por tipo:   ', report.byType);
console.log('Por tópico: ', report.byTopic);
console.log(`Resumos: ${topicIds.length - missingSummaries.length}/${topicIds.length}`);

if (report.warnings.length || missingSummaries.length) {
  console.log(`\nAvisos (${report.warnings.length + (missingSummaries.length ? 1 : 0)}):`);
  for (const w of report.warnings) console.log(`  - ${w}`);
  if (missingSummaries.length) console.log(`  - tópicos sem resumo: ${missingSummaries.join(', ')}`);
}

if (errors.length) {
  console.error(`\nErros (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('\nConteúdo válido.');
