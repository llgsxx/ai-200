# Estudo AI-200

[![CI](https://github.com/llgsxx/ai-200/actions/workflows/ci.yml/badge.svg)](https://github.com/llgsxx/ai-200/actions/workflows/ci.yml)
[![Código: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue)](LICENSE)
[![Conteúdo: CC BY 4.0](https://img.shields.io/badge/conte%C3%BAdo-CC%20BY%204.0-lightgrey)](src/content/LICENSE)

App gratuito para estudar para a prova **AI-200: Developing AI Cloud Solutions on Azure**, da certificação *Microsoft Certified: Azure AI Cloud Developer Associate*. Reúne **180 questões comentadas**, resumos dos 17 tópicos do study guide, simulados nos pesos da prova e revisão espaçada, tudo em português.

**[▶ Usar online](https://llgsxx.github.io/ai-200/)**: sem cadastro e sem instalar nada. O progresso fica salvo no seu navegador.

![Painel com prontidão por domínio, pontos fracos e evolução nos simulados](docs/screenshots/painel.png)

## Avisos

- **Questões não oficiais.** São originais, escritas com ajuda de IA a partir do [study guide](https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-200) e da documentação do Microsoft Learn. Cada uma foi revisada contra a doc e cita as páginas que a sustentam, mas ainda pode haver erros. Achou algum? [Avise](#achou-um-erro).
- **Não é dump.** Nenhuma questão vem da prova real, e o projeto não aceita contribuições desse tipo.
- **Projeto independente**, sem vínculo com a Microsoft e sem aval dela. Microsoft, Azure e os nomes de produtos e certificações são marcas da Microsoft Corporation.
- **Conteúdo conferido em dezembro de 2026.** O study guide muda de tempos em tempos, então confira se houve atualização.
- O termômetro mais confiável continua sendo o **[practice assessment oficial](https://aka.ms/AI200-PA)**, gratuito.

## O que tem

| | |
|---|---|
| **Trilha de estudo** | Os 4 domínios e 17 tópicos do study guide, cada um com resumo (conceitos, código típico e pegadinhas da prova), links oficiais, suas anotações e status. |
| **Prática** | Questões por tópico, por domínio ou todas, com correção na hora e explicação de por que cada alternativa está certa ou errada. As que você ainda não viu vêm primeiro. |
| **Simulados** | Completo (50 questões em 120 min), rápido (20 em 45 min) e por domínio (25 em 60 min). Seguem os pesos da prova, só corrigem na entrega e aprovam com 70%. |
| **Revisão espaçada** | Toda questão errada volta depois de 1 dia, 3 dias e intervalos cada vez maiores (SM-2 simplificado). |
| **Painel** | Meta diária, sequência de dias, % de acerto por domínio contra a meta de 80%, pontos fracos e evolução nos simulados. |
| **Backup** | Exporta e importa o progresso em JSON. |

Os 4 tipos de questão da prova estão representados: escolha única, múltipla escolha, ordenação e Sim/Não. Muitas questões trazem código em Python, C#, Azure CLI, YAML, JSON ou KQL.

| Domínio | Peso na prova | Questões |
|---|---|---|
| D1 · Desenvolver soluções em contêiner (ACR, App Service, Container Apps, AKS) | 20–25% | 40 |
| D2 · Soluções de IA com serviços de dados (Cosmos DB, PostgreSQL + pgvector, Managed Redis) | 25–30% | 50 |
| D3 · Conectar e consumir serviços (Service Bus, Event Grid, Functions) | 20–25% | 45 |
| D4 · Proteger, monitorar e diagnosticar (Key Vault, App Configuration, OpenTelemetry, KQL) | 20–25% | 45 |

<details>
<summary>Mais telas</summary>

![Questão respondida, com código e explicação](docs/screenshots/questao.png)

![Resultado de simulado com acerto por domínio](docs/screenshots/simulado.png)

![Resumo de um tópico da trilha](docs/screenshots/resumo.png)

</details>

## Privacidade

Nada sai do seu navegador. O app não tem servidor, login, analytics nem cookies. Respostas, simulados e anotações ficam no IndexedDB do navegador e do perfil em que você usa o app.

Por isso, se você limpar os dados do site ou trocar de navegador, o progresso some. Em **Configurações → Exportar backup** você baixa um JSON para guardar ou levar para outro navegador.

## Rodar no seu computador

Requer Node 22.12 ou mais recente.

```bash
git clone https://github.com/llgsxx/ai-200.git
cd ai-200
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

## Sobre as métricas

- A **prontidão por domínio** usa as últimas 40 respostas de cada domínio, contando prática, revisão e simulados.
- A **aprovação de 70%** no simulado é uma aproximação. A Microsoft exige nota 700 numa escala que não é publicada, e o app não tenta imitá-la.
- O **cronômetro** do simulado continua correndo se você fechar a aba, como na prova.

## Achou um erro?

- **No app:** clique em **Questão com problema**, descreva o erro e depois em **Avisar o autor no GitHub**. A issue abre com o ID da questão preenchido. Nada é enviado sem você confirmar no GitHub.
- **Direto aqui:** [abra uma issue](https://github.com/llgsxx/ai-200/issues/new/choose) com o formulário **Questão com erro**.

Mande junto o link da doc que comprova a correção. Quer corrigir você mesmo ou propor questões novas? Veja o [guia de contribuição](CONTRIBUTING.md).

## Conteúdo

```
src/content/
  exam.json              domínios, pesos, tópicos, habilidades e links oficiais
  resources.json         página Materiais
  topics/<ID>.md         resumo de cada tópico (ex.: D2-1.md)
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

Vite 7, React 19, TypeScript, React Router 7, Tailwind CSS 4, Dexie (IndexedDB), Recharts, react-markdown, highlight.js e Vitest. Publicado no GitHub Pages por GitHub Actions.

## Licença e créditos

- **Código:** [MIT](LICENSE).
- **Conteúdo** (questões e resumos em `src/content/`): [CC BY 4.0](src/content/LICENSE). Pode usar e adaptar, inclusive em material próprio, desde que dê o crédito.
- **Fontes:** documentação do [Microsoft Learn](https://learn.microsoft.com/), citada em cada questão.
- **Indicação:** a [mentoria da DIO sobre a AI-200](https://www.youtube.com/watch?v=JL-Z7lxxF2s) é um bom complemento.

Feito por Leandro Lucas Gomes de Sousa para estudar para a prova e ajudar quem também está nessa.
