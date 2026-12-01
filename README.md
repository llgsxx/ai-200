# Estudo AI-200

App local para estudar para a prova **AI-200: Developing AI Cloud Solutions on Azure** (certificação *Microsoft Certified: Azure AI Cloud Developer Associate*).

Roda só no seu computador e não tem servidor nem login. O progresso fica salvo no navegador (IndexedDB).

> **As questões não são oficiais.** Foram escritas com IA a partir do [study guide](https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-200) e da documentação do Microsoft Learn, e podem ter erros. O termômetro mais confiável é o [practice assessment oficial](https://aka.ms/AI200-PA).

## Como rodar

Requer Node 22.12 ou mais recente.

```bash
npm install
npm run dev
```

Abra http://localhost:5173.

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o app em modo de desenvolvimento |
| `npm run build` | Checa os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve a versão de `dist/` |
| `npm test` | Roda os testes da lógica (pontuação, simulado, revisão, estatísticas, validação) |
| `npm run validate:content` | Valida o banco de questões e mostra a contagem por domínio, tipo e tópico |
| `npm run check:links` | Confere se os links de referência do conteúdo respondem 200 |

## O que o app tem

- **Painel**: meta diária, sequência de dias, revisões pendentes, % de acerto por domínio contra a meta de 80%, pontos fracos e gráfico dos simulados.
- **Trilha de estudo**: os 4 domínios e 17 subtópicos do study guide, com resumo, links oficiais, anotações e status (não iniciado, estudando, dominado).
- **Praticar**: questões por tópico, domínio ou todas, com correção na hora. Primeiro vêm as que você ainda não viu.
- **Simulados**: completo (50 questões em 120 min), rápido (20 em 45 min) e por domínio (25 em 60 min). Seguem os pesos da prova, não mostram correção até a entrega e aprovam com 70% de acerto.
- **Revisão espaçada**: toda questão errada volta depois de 1 dia, 3 dias e intervalos cada vez maiores (SM-2 simplificado).
- **Questão com problema**: tira a questão dos simulados, da prática e da revisão até você reativá-la em Configurações.
- **Configurações**: meta diária, backup (exportar e importar JSON), questões reportadas e apagar progresso.

### Sobre as métricas

- A **prontidão por domínio** usa as últimas 40 respostas de cada domínio, contando prática, revisão e simulados.
- A **aprovação de 70%** no simulado é uma aproximação. A Microsoft exige nota 700 numa escala que não é publicada, e o app não tenta imitá-la.
- O **cronômetro** do simulado continua correndo se você fechar a aba, como na prova.

## Backup

O progresso fica só no navegador e no perfil em que você usa o app. Limpar os dados do site apaga tudo. Em **Configurações → Exportar backup**, baixe um JSON de vez em quando.

## Conteúdo

```
src/content/
  exam.json            domínios, pesos, subtópicos, habilidades e links oficiais
  resources.json       página Materiais
  topics/<ID>.md       resumo de cada subtópico (ex.: D2-1.md)
  questions/d1..d4.json  banco de questões
```

### Formato da questão

```json
{
  "id": "d2-cosmos-001",
  "domain": "D2",
  "topic": "D2-1",
  "type": "single",
  "difficulty": 1,
  "stem": "Enunciado em Markdown",
  "code": { "lang": "python", "source": "..." },
  "options": [{ "id": "a", "text": "..." }],
  "answer": ["c"],
  "explanation": "Por que a certa é certa e por que cada errada é errada",
  "references": ["https://learn.microsoft.com/..."]
}
```

| `type` | `answer` |
|---|---|
| `single` | uma opção |
| `multiple` | duas ou mais opções; o enunciado diz quantas escolher |
| `ordering` | todas as opções, na ordem correta |
| `yesno` | as afirmações cuja resposta é **Sim** (pode ser vazia) |

`code` é opcional. Linguagens aceitas: `python`, `csharp`, `bash`, `sql`, `yaml`, `json`, `kql`.

Depois de editar o conteúdo, rode `npm run validate:content` e `npm run check:links`.

## Stack

Vite 7, React 19, TypeScript, React Router 7, Tailwind CSS 4, Dexie (IndexedDB), Recharts, react-markdown, highlight.js e Vitest.
