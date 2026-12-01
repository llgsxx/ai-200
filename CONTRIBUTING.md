# Como contribuir

Achou uma questão errada, um resumo impreciso ou quer propor questões novas? Ótimo, este banco melhora com a revisão de quem está estudando.

## Regra número 1: nada da prova real

**Nunca envie questões da prova real**, nem "parecidas de memória". O contrato de confidencialidade da Microsoft proíbe divulgar o conteúdo do exame. Issue ou PR com conteúdo da prova é fechado sem discussão. Todas as questões daqui são originais, escritas a partir da documentação pública do Microsoft Learn.

## Reportar um erro (sem programar)

- **No app:** clique em **Questão com problema**, descreva o erro e depois em **Avisar o autor no GitHub**. A issue abre com o ID da questão preenchido.
- **Direto no GitHub:** abra uma issue com o formulário **Questão com erro**.

Inclua o link da página do learn.microsoft.com que comprova a correção. Sem fonte, a correção demora mais, porque precisa ser verificada do zero.

## Corrigir ou criar questões (PR)

1. Faça um fork e crie uma branch.
2. Rode localmente (Node 22.12+):
   ```bash
   npm install
   npm run dev
   ```
3. Edite o conteúdo em `src/content/`:
   - questões em `questions/d1.json` a `d4.json`;
   - resumos em `topics/<ID>.md`;
   - o formato da questão está descrito no [README](README.md#formato-da-questão).
4. Valide:
   ```bash
   npm run validate:content
   npm test
   npm run check:links
   ```
5. Abra o PR e preencha o checklist.

### O que se espera de uma questão

- Cenário curto, requisito claro e **uma única resposta defensável**.
- Distratores plausíveis, mas inequivocamente errados.
- `explanation` diz por que a certa é certa e por que **cada** errada é errada.
- `references` com URLs do learn.microsoft.com (sem `/pt-br/` ou outro locale) que sustentam a resposta.
- Nada que a doc marque como preview ou em descontinuação como resposta.
- Texto em português do Brasil; nomes de serviço, API, comando e campo em inglês.
- IDs únicos no padrão do arquivo (ex.: `d3-sb-017`).

## Licença das contribuições

Ao contribuir, você concorda que o código entra sob a licença [MIT](LICENSE) e o conteúdo de `src/content/` sob [CC BY 4.0](src/content/LICENSE).
