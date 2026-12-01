export const REPO_URL = 'https://github.com/llgsxx/ai-200';

/** Opens the "questão com erro" issue form with the question id (and the user's note) pre-filled. */
export function questionIssueUrl(questionId: string, problem = ''): string {
  const params = new URLSearchParams({
    template: 'questao-com-erro.yml',
    title: `[Questão] ${questionId}`,
    'question-id': questionId,
  });
  if (problem.trim()) params.set('problema', problem.trim());
  return `${REPO_URL}/issues/new?${params.toString()}`;
}
