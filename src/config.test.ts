import { describe, expect, it } from 'vitest';
import { questionIssueUrl, REPO_URL } from './config';

describe('questionIssueUrl', () => {
  it('opens the question issue form with the id pre-filled', () => {
    const url = new URL(questionIssueUrl('d2-cosmos-001'));
    expect(`${url.origin}${url.pathname}`).toBe(`${REPO_URL}/issues/new`);
    expect(url.searchParams.get('template')).toBe('questao-com-erro.yml');
    expect(url.searchParams.get('question-id')).toBe('d2-cosmos-001');
    expect(url.searchParams.get('title')).toBe('[Questão] d2-cosmos-001');
    expect(url.searchParams.has('problema')).toBe(false);
  });

  it('encodes the user note so it cannot break the query string', () => {
    const note = 'Resposta certa é a C & não a B?\nVer doc';
    const url = new URL(questionIssueUrl('d1-acr-001', `  ${note}  `));
    expect(url.searchParams.get('problema')).toBe(note);
    expect(url.searchParams.get('question-id')).toBe('d1-acr-001');
  });
});
