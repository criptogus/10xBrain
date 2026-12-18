# Second Brain Vault — 10xBrain

Vault de conhecimento pessoal em Markdown puro, compatível com Obsidian e com agentes de IA (Claude, Codex, Devin, Cursor etc.) via arquivos ou MCP.

Este diretório é um **esqueleto limpo**: contém apenas a estrutura de pastas e os templates. Nenhuma nota, memória ou dado pessoal está incluído — você popula o vault com o seu próprio conteúdo.

## Estrutura

| Pasta | Propósito |
|-------|-----------|
| `00-Inbox/` | Captura rápida; `Processed/` para o que já foi triado |
| `01-Wiki/` | Base de conhecimento durável, organizada por domínio |
| `02-MOCs/` | Maps of Content — notas de navegação que agrupam o wiki |
| `03-Notas-Densas/` | Notas densas: ideias, análises e sínteses |
| `04-Loops/` | Laços abertos: itens que precisam de acompanhamento |
| `05-Briefings/` | Briefings periódicos gerados por agentes |
| `Archive/` | Notas aposentadas, fora do fluxo ativo |
| `Areas/` | Áreas de responsabilidade contínuas |
| `Clippings/` | Recortes e trechos capturados da web |
| `Companies/` | Uma pasta por empresa/organização |
| `Consultants/` | Pessoas e firmas de consultoria |
| `Decisions/` | Registro de decisões com contexto e data |
| `Finanças/` | Finanças pessoais e investimentos |
| `Interactions/` | Registro de interações (calls, e-mails, mensagens) |
| `Journal/` | Diário |
| `Meetings/` | Notas de reunião |
| `People/` | Uma pasta por pessoa |
| `Pessoal/` | Vida pessoal: cinema, livros, investimentos |
| `Prestadores/` | Fornecedores e prestadores de serviço |
| `Projects/` | Uma pasta por projeto ativo |
| `_Active/` | Estado de trabalho em andamento dos agentes |
| `_machine/` | Dados gerados por máquinas/agentes (feeds, KG, voz) |
| `_staging/` | Área de staging antes de publicar no vault |
| `_templates/` | Templates de nota (frontmatter padronizado) |
| `attachments/` | Anexos das notas |
| `memory/` | Memória de agentes |
| `summaries/` | Resumos gerados |
| `tasks/` | Fila de tarefas |

## Convenções

- **Markdown + frontmatter YAML** em todas as notas.
- **`[[wikilinks]]`** para ligar notas — o grafo de conhecimento emerge das ligações.
- Templates em `_templates/` usam placeholders `{{...}}` para uso com Templater/QuickAdd ou preenchimento manual.
- Pastas com `.` inicial são ignoradas pelo Obsidian; pastas com `_` são áreas de sistema do vault.

## Uso com agentes

Qualquer agente pode ler/escrever neste vault como arquivos Markdown. Para memória pesquisável com citações, use o [10xbrain](../README.md) na raiz deste repositório apontando para este diretório como fonte.
