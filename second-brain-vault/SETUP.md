# Setup — 10xBrain + Second Brain Vault

Guia para colocar o seu vault para trabalhar com o 10xBrain: índice pesquisável, respostas com citações e memória compartilhada entre agentes.

## 1. Instalar o 10xBrain

Requer [Bun](https://bun.sh) 1.4.4+.

```bash
# a partir deste repositório
bun install
10xbrain setup claude-code        # ou: setup codex / cursor / opencode
```

> O binário instala os comandos `tenxbrain` e `10xbrain` (aliases do mesmo executável). Exemplos abaixo usam `10xbrain`.

Para uso local sem agente específico:

```bash
10xbrain init --pglite --no-embedding
```

- **PGLite** (padrão): zero configuração, roda local, busca por palavra-chave + grafo de conhecimento.
- **Postgres + pgvector**: recomendado com 1000+ notas ou sincronização entre máquinas.

## 2. Instalar no agente

Escolha o seu agente e rode **um** comando no terminal (dentro da pasta do 10xBrain):

| Agente | Comando |
|--------|---------|
| Claude Code | `tenxbrain setup claude-code` |
| Codex | `tenxbrain setup codex` |
| Cursor | `tenxbrain setup cursor` |
| Hermes | `tenxbrain setup hermes` |
| OpenClaw | `tenxbrain setup openclaw` |
| OpenCode | `tenxbrain setup opencode` |
| Cue (Manus, nuvem) | `tenxbrain mcp expose --funnel` → adicionar URL no chat do Cue |
| Grok Bot (nuvem) | `tenxbrain mcp expose --funnel` — ver `docs/guides/grok-bot.md` |
| Qualquer MCP genérico | `tenxbrain serve --surface full` como servidor stdio |

O setup cria o cérebro local (PGLite, sem custo), registra o MCP no agente, instala hooks e **verifica** que ficou funcionando.

Depois de instalar, cole um prompt de ativação no agente. Modelo:

> *"Use meu second brain em `second-brain-vault/`. Antes de responder sobre pessoas, projetos, decisões ou preferências, consulte as notas do vault e cite a fonte de cada afirmação. Para registrar algo novo, siga `second-brain-vault/AGENTS.md`."*

Prompts prontos por agente estão na seção **"Instale no seu agente favorito"** do [README](../README.md).

## 3. Apontar para o vault

O vault é Markdown puro — o 10xBrain indexa qualquer diretório como *fonte*:

```bash
# indexar o vault como fonte "vault"
10xbrain sync ./second-brain-vault --source vault

# verificar o que foi indexado
10xbrain stats --by source,type
```

A partir daí, `[[wikilinks]]` e frontmatter (`type: person`, `company: "[[companies/acme]]"` etc.) viram arestas tipadas do grafo de conhecimento.

## 4. Conectar um agente

```bash
# Claude Code
10xbrain setup claude-code

# Codex
10xbrain setup codex
```

Isso registra o servidor MCP do 10xBrain no agente. A partir de então você pode pedir, por exemplo:

> "O que eu preciso saber antes da reunião com [[pessoas/alice]] amanhã?"

O agente percorre notas ligadas (pessoa → empresa → reuniões passadas) e responde **com citações** para cada afirmação, sinalizando gaps ("sem notas desde abril — confira e-mail/Slack").

## 5. Fluxo diário

| Ação | Como |
|------|------|
| Capturar nota rápida | jogar em `00-Inbox/` e sincronizar |
| Criar nota estruturada | usar template de `_templates/` |
| Registrar decisão | `Decisions/` com data e contexto |
| Registrar reunião | `Meetings/` + links para `People/` e `Companies/` |
| Pedir resumo do dia | `10xbrain query "resumo das interações desta semana"` |
| Salvar um fato dito pelo usuário | `10xbrain remember "<fato>" --entity <slug>` |

## 6. Privacidade

- O vault e o índice ficam na sua máquina por padrão (PGLite local).
- Telemetria é **opt-in**: nada é enviado sem você habilitar (`10xbrain telemetry community|anonymous|off`).
- `forget` remove um fato da memória ativa; backups e histórico podem reter versões — para expurgo completo use `delete <slug> --purge` com consentimento explícito.

## Estrutura do vault

Veja [`README.md`](README.md) para a descrição de cada pasta e [`AGENTS.md`](AGENTS.md) para as regras que agentes devem seguir ao ler/escrever neste vault.
