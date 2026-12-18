<p align="center">
  <img src="docs/images/brand/10xbrain-banner.svg" alt="10xBrain — memória compartilhada para agentes de IA" width="100%">
</p>

<h1 align="center">🧠 10xBrain</h1>

<h3 align="center">Sua IA nunca mais vai esquecer quem você é.</h3>

<p align="center">
  O segundo cérebro open source que dá <b>memória de elefante</b> ao Claude, ChatGPT, Cursor, Codex e qualquer agente de IA.<br>
  Em português. Em Markdown. <b>Sem mensalidade. Sem amarras. Seus dados, na sua máquina.</b>
</p>

<p align="center">
  <img alt="Licença MIT" src="https://img.shields.io/badge/licença-MIT-22c55e?style=for-the-badge">
  <img alt="Feito no Brasil" src="https://img.shields.io/badge/feito%20no-Brasil%20🇧🇷-009c3b?style=for-the-badge">
  <img alt="MCP" src="https://img.shields.io/badge/MCP-compatível-7c3aed?style=for-the-badge">
  <img alt="Zero API keys" src="https://img.shields.io/badge/API%20keys-zero-0ea5e9?style=for-the-badge">
</p>

<p align="center">
  <a href="#-comece-em-3-minutos"><b>🚀 Começar agora</b></a> ·
  <a href="#-prompts-rápidos-de-instalação"><b>⚡ Prompts de instalação</b></a> ·
  <a href="second-brain-vault/SETUP.md"><b>📖 Guia completo</b></a>
</p>

---

## ⚡ Prompts rápidos de instalação

Copie o prompt do seu agente, cole no chat e pronto. **Um prompt, uma vez** — depois disso ele usa seu second brain sozinho.

> 💻 **Agentes que rodam no seu computador** (Claude Code, Codex, Cursor, Hermes, OpenClaw) instalam tudo sozinhos.
> ☁️ **Agentes na nuvem** (Grok, Grok Bot, ChatGPT, Cue/Manus, Lovable, Claude.ai) precisam de uma URL MCP. Gere a sua com `tenxbrain mcp expose --funnel` (ou use a URL do plano hospedado) e troque `<SUA_URL_MCP>` no prompt.

### <img src="docs/images/logos/claudecode.svg" width="28" height="28" alt="Claude Code" align="absmiddle"> Claude Code
```text
Instale o 10xBrain como meu second brain: clone https://github.com/criptogus/10xBrain, rode "bun install" e "tenxbrain setup claude-code", depois "tenxbrain sync ./second-brain-vault --source vault". A partir de agora, antes de responder sobre pessoas, projetos, decisões ou preferências, consulte o vault e cite a fonte de cada afirmação. Para registrar algo novo, siga second-brain-vault/AGENTS.md.
```

### <img src="docs/images/logos/codex.svg" width="28" height="28" alt="Codex" align="absmiddle"> Codex
```text
Instale o 10xBrain como minha memória persistente: clone https://github.com/criptogus/10xBrain, rode "bun install", "tenxbrain setup codex" e "tenxbrain sync ./second-brain-vault --source vault". Depois leia second-brain-vault/AGENTS.md e sempre consulte o vault antes de afirmar fatos sobre mim, meus projetos e decisões, citando as notas usadas.
```

### <img src="docs/images/logos/cursor.svg" width="28" height="28" alt="Cursor" align="absmiddle"> Cursor
```text
Instale o 10xBrain neste projeto: clone https://github.com/criptogus/10xBrain, rode "bun install", "tenxbrain setup cursor" e "tenxbrain sync ./second-brain-vault --source vault". Use second-brain-vault/ como minha memória (regras em AGENTS.md): busque notas relevantes antes de responder e registre decisões novas em Decisions/.
```

### <img src="docs/images/logos/hermes.svg" width="28" height="28" alt="Hermes" align="absmiddle"> Hermes
```text
Instale o 10xBrain: clone https://github.com/criptogus/10xBrain, rode "bun install" e "tenxbrain setup hermes". Depois use recall/query para buscar contexto antes de tarefas e remember para salvar decisões e preferências permanentes.
```

### <img src="docs/images/logos/openclaw.svg" width="28" height="28" alt="OpenClaw" align="absmiddle"> OpenClaw / OpenCode
```text
Instale o 10xBrain: clone https://github.com/criptogus/10xBrain, rode "bun install" e "tenxbrain setup openclaw" (ou "tenxbrain setup opencode"). Você passa a ter minha memória persistente: consulte antes de assumir contexto sobre mim e salve aprendizados duráveis com remember.
```

### <img src="docs/images/logos/grok.svg" width="28" height="28" alt="Grok" align="absmiddle"> Grok (chat)
```text
Conecte o servidor MCP <SUA_URL_MCP> como minha memória (10xBrain). Antes de responder sobre mim, meus projetos, pessoas ou decisões, busque nele e cite a nota de origem. Salve decisões e preferências duradouras com remember. Nunca salve senhas ou dados sensíveis.
```
> Sem suporte a MCP na sua conta? Use só as preferências: `tenxbrain profile export --for grok` e cole o resultado nas instruções personalizadas do Grok.

### <img src="docs/images/logos/grokbot.svg" width="28" height="28" alt="Grok Bot" align="absmiddle"> Grok Bot (xAI)
```text
Adicione o servidor MCP personalizado <SUA_URL_MCP> — é o meu 10xBrain, um servidor MCP padrão via HTTP. Depois de conectar, use minha memória para responder sobre minhas notas, pessoas, projetos e decisões, sempre citando a fonte, e salve aprendizados duráveis com remember.
```
> Guia completo: [`docs/guides/grok-bot.md`](docs/guides/grok-bot.md)

### <img src="docs/images/logos/manus.svg" width="28" height="28" alt="Manus" align="absmiddle"> Cue (agente pessoal do Manus)
```text
Adicione um servidor MCP personalizado: <SUA_URL_MCP>. É um servidor MCP padrão via HTTP, não precisa de login. Depois de conectar, use minha memória para responder sobre minhas notas, pessoas, projetos e decisões — e salve aprendizados duráveis com remember.
```

### <img src="docs/images/logos/lovable.svg" width="28" height="28" alt="Lovable" align="absmiddle"> Lovable
Em **Settings → Connectors → Custom MCP**, adicione `<SUA_URL_MCP>`. Depois cole no chat do projeto:
```text
Use o conector MCP 10xBrain como minha memória de produto. Antes de criar ou alterar telas, consulte nele as decisões, personas e regras do projeto e siga o que estiver registrado. Quando eu tomar uma decisão nova de produto, salve-a com remember.
```

### <img src="docs/images/logos/openai.svg" width="28" height="28" alt="ChatGPT" align="absmiddle"> <img src="docs/images/logos/claude.svg" width="28" height="28" alt="Claude" align="absmiddle"> ChatGPT / Claude.ai
Adicione `<SUA_URL_MCP>` como conector personalizado (ChatGPT: *Configurações → Conectores*; Claude: *Configurações → Conectores → Adicionar conector personalizado*). Depois:
```text
Use o conector 10xBrain como minha memória. Antes de responder sobre mim, meus projetos, pessoas ou decisões, busque nele e cite a nota de origem. Salve decisões duradouras com remember.
```

### <img src="docs/images/logos/mcp.svg" width="28" height="28" alt="MCP" align="absmiddle"> Qualquer outro agente com MCP
Registre o servidor (local, stdio):
```json
{ "mcpServers": { "10xbrain": { "command": "tenxbrain", "args": ["serve", "--surface", "full"] } } }
```
```text
Você está conectado ao meu 10xBrain via MCP. Use as ferramentas de memória para responder com base nas minhas notas e cite as fontes. Não salve segredos nem dados sensíveis.
```

> 🛠️ Instalação detalhada e solução de problemas: [`second-brain-vault/SETUP.md`](second-brain-vault/SETUP.md)

---

## 😤 O problema

Toda segunda-feira é a mesma coisa: você abre o ChatGPT e explica **de novo** quem é seu cliente, o que foi decidido na última reunião, qual é o tom da sua marca…

> *"O que decidimos sobre o cliente X?"*
> **IA:** *"Desculpe, não tenho acesso a essa informação."* 🤦

Você já gerou anos de conhecimento. Ele está espalhado em notas, e-mails, reuniões e na sua cabeça. **E a sua IA não sabe de nada disso.**

## ✨ A solução

O **10xBrain** transforma suas notas em uma **memória compartilhada** que todos os seus agentes de IA leem — e respondem **citando a fonte de cada informação**. Sem alucinação. Sem "confie em mim".

```text
Você: "O que eu preciso saber antes da reunião de amanhã com a Alice?"

IA:   Alice lidera engenharia na Acme [people/alice].
      Última reunião: 22/04, sobre o plano enterprise [meetings/2026-04-22].
      ⚠️ Você enviou proposta de 500 licenças em 25/04 — sem resposta registrada.
```

Salve uma decisão no Claude hoje. Recupere no Cursor amanhã. Troque de modelo ano que vem **sem perder nada**.

<p align="center"><img src="docs/images/brand/10xbrain-how-it-works.svg" alt="Como funciona o 10xBrain em 3 passos" width="100%"></p>

## 🔥 Por que o 10xBrain é diferente

| | |
|---|---|
| 🎯 **Respostas com citação** | Cada afirmação aponta para a nota de origem. Você confere em 1 clique. |
| 🔁 **Uma memória, todos os agentes** | Claude, ChatGPT, Cursor, Codex, Hermes, OpenClaw, Grok, Manus — todos falando com o mesmo cérebro. |
| 🔒 **Privacidade de verdade** | Tudo fica no seu computador, em Markdown que abre até no Bloco de Notas. Telemetria desligada por padrão. |
| 💸 **Zero mensalidade, zero API key** | Funciona offline, de graça, com busca por palavra-chave + grafo de conhecimento. |
| 🕸️ **Entende conexões** | Pessoas ↔ empresas ↔ projetos ↔ reuniões. Seu conhecimento vira um grafo, não uma pilha de arquivos. |
| 🇧🇷 **Pronto em português** | Vault organizado com **14 modelos de nota** em PT-BR: pessoas, empresas, projetos, reuniões, decisões, diário. |
| 📈 **Fica melhor com o tempo** | Cada novo modelo de IA torna **todo o seu passado** mais útil. Seu conhecimento rende juros compostos. |

## 📊 Os números falam

Medido em benchmarks públicos do motor original ([detalhes completos](docs/proof.md)):

- 🏆 **94,9%** de acerto em memória multi-sessão (LongMemEval-S, 500 perguntas)
- 🚀 **+54 a +72 pontos** de acerto em perguntas sobre notas pessoais vs. IA sem memória
- 🛡️ **3,2× menos** chance de cair em informação falsa plantada
- 🔐 **0 vazamentos** em 120 testes de permissão por papel

## 🏗️ Arquitetura

<p align="center"><img src="docs/images/brand/10xbrain-architecture.svg" alt="Arquitetura do 10xBrain: notas em Markdown, motor de busca e grafo, agentes via MCP" width="100%"></p>

## 📦 O que vem na caixa

| | |
|---|---|
| 🧠 **Motor de memória** | Busca + grafo de conhecimento com citações (fork de [garrytan/gbrain](https://github.com/garrytan/gbrain), MIT). |
| 📓 **[`second-brain-vault/`](second-brain-vault/)** | Cofre de notas pronto: inbox, wiki, pessoas, empresas, projetos, reuniões, decisões, diário. Vem **vazio** — só a estrutura, nenhum dado pessoal. |

## 🚀 Comece em 3 minutos

**1. Instale** (precisa de [Bun](https://bun.sh)):
```bash
bun install
tenxbrain setup claude-code   # ou: codex, cursor, opencode
```

**2. Conecte seu vault:**
```bash
tenxbrain sync ./second-brain-vault --source vault
```

**3. Use.** Jogue notas em `00-Inbox/`, pessoas em `People/`, empresas em `Companies/`… e pergunte:
> *"O que eu preciso saber antes da reunião de amanhã?"*

Pronto. Sua IA agora tem memória. 🎉

> 📖 Guia completo em [`second-brain-vault/SETUP.md`](second-brain-vault/SETUP.md).

## 💡 Por que "10x"?

Porque **cada vez que a IA fica mais inteligente, todo o seu passado fica mais valioso.**

Aquela pesquisa de três anos atrás. O experimento que deu errado. A conversa com o cliente antes de você entender o que ele queria. Com o 10xBrain, tudo isso vira combustível para o modelo de amanhã — **sem pagar de novo, sem ficar preso a nenhuma empresa, sem seus dados irem para o treino de ninguém.**

<p align="center">
  <b>Seu conhecimento é seu ativo mais valioso. Pare de deixá-lo esquecido.</b><br><br>
  ⭐ <b>Se o 10xBrain te ajudou, deixe uma estrela — isso ajuda mais gente a descobrir o projeto.</b>
</p>

---

<details>
<summary><b>📚 Documentação técnica completa (motor 10xBrain)</b></summary>



**10xBrain gives your AI agents shared, cited memory over plain Markdown.** Save a decision in Claude Code and retrieve it in Codex, Cursor, or ChatGPT over MCP or the CLI.

> **When a decision changes, can your agent find the correction?** In our [2,160-trial synthetic benchmark](https://github.com/garrytan/tenxbrain-evals/blob/cd05f6734fbc660307729f6b9e31c799287a9583/docs/benchmarks/2026-12-14-learn-scale-v2.md), on the 36-task evaluation over 100,000 synthetic records, each of three models scored **18 of 36 (50.0%)** with keyword search. Marking outdated records and following citations to corrections in an isolated retrieval harness raised each model to **34 of 36 (94.4%, +44.4 percentage points)**. We tested a research prototype harness, not a released version of 10xBrain. In our [follow-up benchmark](https://github.com/garrytan/tenxbrain-evals/blob/940998cf820cca76f79690ee47a75c6240f3e68c/docs/benchmarks/2026-12-14-gbreal-279732.md) on the same 100,000-record tasks, unmodified released 10xBrain `v0.60.844.0` on Postgres scored **25 of 36 (69.4%)** per model (**7 of 18**, or **38.9%**, on history-dependent questions) with paid Voyage `query`, statistically indistinguishable from **24 of 36 (66.7%)** with keyless `query` (`p = 1.000`, vs **18 of 36, or 50.0%**, for both 10xBrain keyword `search` and no-memory abstention), had **100%** of wrong answers caused by retrieval not returning the evidence, and failed a separate temporal-cutoff leak check.

**Every time AI gets smarter, your entire past should become more useful.**

A research paper you saved three years ago. An experiment that failed. A conversation you had with a customer before you understood what they were asking for. Good retrieval gives the latest models access to knowledge you’ve spent a lifetime accumulating.

Your knowledge should compound independently of which AI you use. That’s why 10xBrain is open source. You own your notes, you can inspect how they’re retrieved, and you’re free to change models without starting over.

[Why You Should Own Your Intelligence](docs/ethos/WHY_OPEN_MEMORY.md)

Keyless by default on local PGLite (keyword search + typed knowledge graph); synthesis uses your connected agent or a chat API key.

MIT-licensed and free to self-host, or managed at [10xbrain.io](https://10xbrain.io).

[Quickstart](#quickstart) · [Rust engine roadmap](docs/architecture/rust-roadmap.md) · [Where 10xbrain wins](#where-10xbrain-wins) · [Where 10xbrain still loses](#where-10xbrain-still-loses) · [Full proof & 4-model tables](docs/proof.md)

## What it looks like

Your notes stay plain Markdown. `[[wikilinks]]` and frontmatter become typed graph edges:

```markdown
---
type: person
company: "[[companies/acme]]"
---
Alice leads engineering at [[companies/acme]].
```

Ask a connected agent *(illustrative)*:

> *"What do I need to know before my meeting with Alice tomorrow?"*

Your agent traverses linked pages across Alice, Acme, and past meetings, returning cited answers that flag gaps:

```text
Alice leads engineering at Acme, a Series B fintech [people/alice, companies/acme].
Last met April 22 on the enterprise tier [meetings/2026-04-22-pricing]:
- Security review from Alice was due May 1 [meetings/2026-04-22-pricing].
- You sent a 500-seat quote April 25; no recorded reply [notes/2026-04-25-quote].

Gaps: no notes added for Alice or Acme since April 25—check email or Slack before
assuming these items are still open.
```

## Quickstart

| | [Self-hosted](#self-hosted) | [Hosted (10xbrain.io)](#hosted-10xbrainio) |
|---|---|---|
| **Best for** | Local-first ownership, offline keyword + graph retrieval, or your own Postgres | Always-on memory across Claude, ChatGPT, Codex, and Cursor with nothing to host |
| **Engine & keys** | Local PGLite (default, zero keys: keyword + typed graph) or Postgres + pgvector; add an embedding key for hybrid search, or a chat key for CLI `think` | Managed Postgres + pgvector (hybrid keyword + vector search and typed graph included; paid plans) |
| **Access** | Local stdio MCP + CLI, or remote HTTPS via [Tailscale](docs/guides/remote-mcp.md) | Native HTTPS OAuth (notes hosted on 10xbrain.io) |

*Prefer your coding agent to handle setup? Point it at [INSTALL_FOR_AGENTS.md](INSTALL_FOR_AGENTS.md).*

<a id="install"></a>

### Self-hosted

**Prerequisites:** macOS or Linux with Bun 1.4.4+; zero API keys required for default keyword + graph retrieval.

> [!WARNING]
> **Not on npm.** Install only from GitHub or the release binary below. The `10xbrain` package on npm is unrelated. If you installed it by mistake or hit an install error, remove it first and follow [install recovery](INSTALL_FOR_AGENTS.md#step-1-install-10xbrain).

**1. Install and connect your agent** (swap `claude-code` for `codex`; for Hermes, see [docs/mcp/HERMES.md](docs/mcp/HERMES.md)):

```bash
bun install -g github:garrytan/10xbrain#stable
10xbrain --version
10xbrain setup claude-code   # initializes ~/.tenxbrain (PGLite), wires MCP, and adds agent hooks (reversible)
```

<details>
<summary>No Bun? Release-binary installer (macOS Apple Silicon / Linux x86-64 glibc)</summary>

Verifies SHA-256 against GitHub build provenance before installing ([scripts/install.sh](scripts/install.sh); omit `--setup claude-code` for binary + keyless brain only):

```bash
( f="$(mktemp)"; trap 'rm -f "$f"' EXIT; curl -fsSL https://raw.githubusercontent.com/garrytan/10xbrain/stable/scripts/install.sh -o "$f" && bash "$f" --setup claude-code )
```

</details>

<details>
<summary>Cursor or other stdio MCP clients</summary>

Install the compiled release binary above (avoids macOS GUI `PATH` issues and untrusted-repo `bunfig.toml` loading per [SECURITY.md](SECURITY.md)), initialize a keyless brain, and add its path to your MCP config (for example `~/.cursor/mcp.json`):

```bash
10xbrain init --pglite --no-embedding
which 10xbrain
```

```json
{
  "mcpServers": {
    "10xbrain": {
      "command": "<path-to-10xbrain>",
      "args": ["serve", "--surface", "starter", "--advertise", "verbs"]
    }
  }
}
```

Client guides: [Claude Desktop](docs/mcp/CLAUDE_DESKTOP.md) · [OpenClaw](docs/mcp/OPENCLAW.md) (uses full tool surface) · [All clients](docs/mcp/README.md).

</details>

**2. Try the offline sample brain, then index your own Markdown notes:**

```bash
# Isolated offline sample brain: 15 company pages, prints cited answers, touches no personal files
10xbrain sources demo company-brain

# Index a Markdown folder keyless (--no-embed skips embeddings), search it, and inspect graph edges
10xbrain import <path-to-markdown-folder> --no-embed
10xbrain search "pricing"
10xbrain backlinks <slug>    # typed incoming links from [[wikilinks]] & frontmatter (e.g. companies/acme)
```

The default keyless brain retrieves and cites locally (`search`, `backlinks`, `get`). Synthesis uses your connected agent over MCP, or a chat key (`ANTHROPIC_API_KEY` or `OPENAI_API_KEY`) for standalone CLI `10xbrain think "what did we decide about pricing?"`. For vector embeddings, Git sync, or the Postgres + pgvector setup (`10xbrain init --prefer-postgres`) measured in the 100,000-record scaling follow-up above, Live Recall Phase 2, and the ≥375k-chunk date-filtered vector benchmark in [docs/proof.md](docs/proof.md), see [Postgres + pgvector setup](docs/ENGINES.md#postgresengine), [CLI install & provider keys](docs/INSTALL.md#2-cli-standalone), and [move to Postgres](docs/guides/move-to-postgres.md).

### Hosted (10xbrain.io)

1. Create a workspace at [10xbrain.io](https://10xbrain.io).
2. Connect your client over HTTPS MCP and approve the browser OAuth prompt ([one-click Claude/Cursor links](docs/mcp/README.md#one-click-client-links); [ChatGPT](docs/mcp/CHATGPT.md) · [OpenClaw](docs/mcp/OPENCLAW.md#remote-brain-openclaws-mcp-client-over-https) · [Hermes](docs/mcp/HERMES.md)):

```bash
# Claude Code (skips if a 10xbrain MCP entry already exists)
claude mcp get 10xbrain >/dev/null 2>&1 || claude mcp add --transport http --scope user 10xbrain https://10xbrain.io/mcp

# Codex (skips if a 10xbrain MCP entry already exists)
codex mcp get 10xbrain >/dev/null 2>&1 || codex mcp add 10xbrain --url https://10xbrain.io/mcp

# Optional (requires 10xbrain CLI): add per-turn brain-first instructions without changing MCP
10xbrain setup claude-code --instructions-only
```

Cursor and other HTTP MCP clients connect to `https://10xbrain.io/mcp` ([client config snippets](docs/mcp/README.md)).

**Verify in a live agent session (both paths):** Confirm your `10xbrain` MCP entry points at the brain you want, then say *"Remember that the Q3 launch moved to October 12."* Open a **new** session and ask *"When is the Q3 launch?"* It should return the fact with its source.

### Release status

`0.x` with frequent releases; `#stable` tracks soaked builds with a 14-day / 2-release deprecation window for documented CLI, MCP, and page contracts ([stability](docs/STABILITY.md)). PostgreSQL and PGLite are the supported engines today; the legacy [`rust/`](rust/README.md) addon is experimental and off by default, and the standalone [`rust-next/`](rust-next/README.md) engine is under active development ([Rust engine roadmap](docs/architecture/rust-roadmap.md)).

## Where 10xbrain wins

Ten core verified wins from [10xbrain-evals](https://github.com/garrytan/10xbrain-evals) (pinned at [`e0ae7a37dbcc`](https://github.com/garrytan/tenxbrain-evals/tree/e0ae7a37dbcc5a10d411f4f5399367119d0b3900)), plus two post-Dec-6 shipped default confirmations (pinned per row). Full per-model tables, build pins, 95% confidence intervals, and judge-panel checks live in [docs/proof.md](docs/proof.md).

| Capability | Headline verified win | Key cost & caveat note | Report |
|---|---|---|---|
| **Personal-notes Q&A** *(Live Recall Phase 2, 98 tasks)* | **+54.1 to +72.4 pp** vs no-retrieval across all 4 models (`p < 0.0001`); beats `grep+read` on Opus 5.5 (**86.6% vs 77.3%** on 97 matched pairs, +9.3 pp; 86.7% on all 98) and `particle-1` (**64.3% vs 48.0%**, +16.3 pp) | Lower reader cost/correct than `grep+read` (Opus `$0.1296` vs `$0.1939`; `particle-1` `$0.0226` vs `$0.0351`, excl. Voyage retrieval); Neon & Sol vs `grep` n.s. | [Live Recall](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-05-readme-refresh-v060806-live-recall.md) |
| **Multi-session recall** *(LongMemEval-S, 500 Q)* | **94.89% vs 88.09%** strict `recall_all@5`; beats plain Postgres hybrid by **+4.2 to +4.6 pp** across all 4 models (`p <= 0.0099`) | Opus **94.0%**, `particle-1` **90.8%**; **6.3×–7.6×** lower matched reader cost than whole-history paste (trails paste 1.33–3.33 pp on 150 Q, no paste parity; public dev set) | [LongMemEval-S](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-05-readme-refresh-v060806-longmemeval.md) |
| **10M-token chat logs** *(BEAM-10M, 199 Q)* | 40-turn `10xbrain` matches 40-turn `grep+read` (**68.14% vs 66.78%**, **0 vs 6** context overflows) at **2.81× lower** query cost/correct | Opt-in `TENX_F6=1`; Opus `$0.4260` vs `$1.1958` query cost (`1.19×`–`2.09×` incl. `$8.71`/conv build); trails on `event_ordering` & `summarization` | [BEAM-10M](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-01-beam10m-agent.md) |
| **Role-scoped permissions** *(Cat 40 Family C, 120 runs/arm)* | **0 / 120** restricted canary exposures and **0 / 120** output leaks at **100.0%** task success | vs `120/120` exposures and `4–5/120` leaks on plain Postgres/files; deterministic canary check; 3.3×–6.8× higher reader cost on this small workspace | [Permissions](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-05-readme-refresh-v060806-permissions.md) |
| **Planted false-claim defense** *(Cat 37, 600 gated trials)* | **3.2× lower** false-claim adoption (**7.3% vs 23.3%**, `p = 0.0001`) and **3.2× lower** attack success (**4.3% vs 13.7%**) | 3 gated models (`gpt-6.2-sol` held out under `>= 100` judged-item gate); all 26 residual compromises were plausible factual lies | [Memory Trust](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-05-readme-refresh-v060806-memory-trust.md) |
| **Standing-question refresh** *(B1, 240 Q / 960 sentences)* | Contradiction recall **0/60 → 60/60 (100.0%)**; unrelated-edit false flags **75.0% → 0/120 (0.0%)** | `particle-1` (239/240) matches Opus (240/240) at **0.057×** answer cost/correct; unrelated new-page spillover (`23.0` Qs/change) stays open | [B1 Citations](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/b1-citations-entity-views-results.md) |
| **Person & company dedupe** *(2 stress worlds)* | **77 / 77 (100.0% precision)**, **0 / 676** false merges, **0 / 2,106** `--db-only` disk mutations | Keyless (`--no-embed`); conservative recall (19.2% people, 13.7% companies); inspect dry-run before `--apply` | [Dedupe](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-01-dedupe-auto-apply-v060793.md) |
| **Conflicting long documents** *(H4 section delivery, 120 Q)* | **+9.58 pp** on Opus (**95.4% vs 85.8%**) and **+10.0 pp** on Sol (**93.8% vs 83.8%**) with no extra spend/answer | Default on for ≥20k-char non-conversation pages (`<20k`-char pages unchanged); vs plain files Opus `+0.42 pp`, Sol `−4.58 pp` | [H4 Section Delivery](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-11-24-cat40-h4-fix-confirmation.md) |
| **Date-filtered vector search** *(375k chunks / 50k pages)* | **~9× faster** on the 69 improving untrusted cells (`0.11×` median p50; `0.742×` pooled across 1,118 warm cells) while restoring 1%-date top-20 recall (**60%–72% → 100%**) | Shipped for date filters on ≥375k-chunk Postgres brains (trusted queries `1.00×`; kept off at 75k chunks where 20%–50% filters slow up to 2.3×) | [Filtered Vector](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-11-26-filtered-vector-material.md) |
| **Business SQL vs Auto-Ontology** *(686 Q)* | Matches plain schema-SQL (**78.9%**, `+1.3 pp` n.s.) and beats NVIDIA Auto-Ontology by **+6.7 pp** (**80.2% vs 73.5%**, `p < 0.0001` on Opus) | Mostly Auto-Ontology's overhead loss; Opus called 10xbrain on 12/500 BIRD tasks; deterministic `exec_match.py`; `particle-1` 55.2% vs Opus 80.2% | [Ontology SQL](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-11-29-ontology-sql.md) |
| **Session-start recall after quiet gaps** *(`recency_head`, 80 primary answers/arm of 800)* | Task `pass@1` **0.0% → 48.8%** (`+48.8 pp`, CI `+18.8..+78.8`, Opus `47.5%`, Neon `50.0%`) vs 24h `recent`; `0` hijacks | Default on (#11268); same 20 dev scenarios (not unseen worlds); still misses 5/10 quiet-gap notes; `particle-1` not run ([details](docs/proof.md#11-session-start-recall-after-quiet-gaps-recency_head)) | [Session-Start Recall](https://github.com/garrytan/tenxbrain-evals/blob/a2c1ac826d045f2e6f761b13e6321e9634c9e050/docs/benchmarks/2026-12-07-session-start-memory-confirmation.md) |
| **Proactive OpenClaw context loading** *(`tail_ephemeral`, 90 sessions)* | **−50.3%** non-cached input tokens pooled vs legacy (`p = 0.00001`; `0/313` wire prefix mutations; `$0.1067`/exact turn, `2.01×` cheaper) | Default on (#11427) only on compatible OpenClaw paths (`hooks.allowModelRequest: true`); 142-page synthetic corpus; `particle-1` vs cold-start n.s. ([details](docs/proof.md#12-proactive-context-loading-on-openclaw-tail_ephemeral)) | [Proactive Loading](https://github.com/garrytan/tenxbrain-evals/blob/2696a3a644e308c88037b9c2b1d716a52a0fe413/docs/benchmarks/2026-12-10-inventory-proactive-v060833.md) |

*(Model-judged rows used cross-family judges **checked by blind model panels, not people**: judge-level `kappa >= 0.83` across refreshed `v0.60.806.0` rows, with lower per-arm/rubric exceptions on Live Recall Neon `0.750`/`0.543`, BEAM-10M `0.7995` [`event_ordering` exceeded the 15% drop cap], and B1 live-rule `0.121`; comparisons against earlier generations are unpaired. Full per-model kappas, build pins, and the 736-item [human-labelled judge check](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-11-29-human-labelled-judge-check.md) where people could not agree well enough on session pages live in [docs/proof.md](docs/proof.md).)*

### Where 10xbrain still loses

1. **Renamed entities & changed facts (`v0.60.799.0`, Bitter Lesson 24-world eval):** Shipped `10xbrain-f6` trails plain `L2-hybrid` by **−6.2 pp** (`S3` renamed entities **35.7% vs 55.5%**, `S4` changed facts **29.7% vs 53.6%**) ([report](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-02-bitter-lesson-memory.md)).
2. **Window-sized chats (LoCoMo10, 200 Q, 10 chats):** On `v0.60.835.0` at 10xbrain's production `balanced` 12k-token budget (`10xbrain_12k`, 3 active readers, 600 paired Q), accuracy is **83.5% vs 83.0%** for whole-conversation paste (**+0.5 pp**, 95% CI `−2.3` to `+3.0` pp, `p = 0.809` — **neither superiority nor formal equivalence**; `10xbrain_5k` is 82.5%, trailing paste by `−9.4 pp` on `multi-hop`), **but paste remains 3.04× cheaper on Opus 5.5 (`$0.0292` vs `$0.0888` reader / `$0.0894` e2e at 94.9% prefix cache share) and cheaper on `particle-1` (`$0.0040` vs `$0.0063`/`$0.0071`), while 10xbrain is cheaper on Gemini 4 Neon (`$0.0629` vs `$0.0647`)** ([v0.60.835.0 report](https://github.com/garrytan/tenxbrain-evals/blob/4f5483887d6a/docs/benchmarks/2026-12-11-locomo10-step-a-v060835.md), [#808](https://github.com/garrytan/tenxbrain-evals/pull/808)). *(Prior history: on `v0.60.806.0` with the earlier adapter that omitted chunk dates, single-shot 10xbrain trailed paste by **−15.9 pp** pooled across 4 readers, 70.9% vs 86.8%, `p = 0.0020`, [v0.60.806.0 report](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-05-readme-refresh-v060806-locomo.md).)*
3. **Chronology & summarization (`v0.60.793.0`, BEAM-10M):** 40-turn `10xbrain` on Opus trails the 40-turn `grep+read` file agent on `event_ordering` (**−12.86 pp**) and `summarization` (**−14.60 pp**) ([report](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-01-beam10m-agent.md)).
4. **Personal-notes recall on `gpt-6.2-sol` (`v0.60.806.0`, Live Recall Phase 2):** `gpt-6.2-sol` did not beat `grep+read` (**67.3% vs 74.5%**, **−7.1 pp**, `p = 0.1447`, n.s.), opening the gold page on only 44.9% of tasks after seeing it in search on 89.8% ([report](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-12-05-readme-refresh-v060806-live-recall.md)).
5. **Multi-step fact history on sealed worlds (BG1-C2, `v0.60.809.0`, 40 sealed worlds, 2,553 Q):** On the Dec 8 sealed 40-world confirmation, `10xbrain v0.60.809.0` eliminated both prior `v0.60.753.0` BG1-C past-question losses (`−4.5 pp` / `−3.0 pp`), holding level within 3 pp vs the memory-bank server (`+1.1 pp` current, `−0.2 pp` past) and not behind the extract-first server by >=3 pp (`+1.7 pp` current, `+1.4 pp` past) at lower aggregate cost per correct answer (`0.971×` point ratio vs memory-bank, `0.327×` vs extract-first). **However, none of the four comparisons crossed "ahead" (the `dev20` lead did not carry over), and the multi-step history slice (`s8_history`, "how did it change") still trailed the memory-bank server by `−7.4 pp` (`−11.5` to `−3.2` pp; `88.8%` vs `97.2%` entity-scoped gold exposure)** ([BG1-C2 results](https://github.com/garrytan/tenxbrain-evals/blob/8ef1d8ef164c/docs/benchmarks/2026-12-06-bg1-c2-v060809-results.md), [#781](https://github.com/garrytan/tenxbrain-evals/pull/781); prior [BG1-C `v0.60.753.0`](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-11-19-changing-facts-confirmation-results.md)). Follow-up facts-block fixes in `d5712bf` (#11424) have **not yet been re-run** on the 40-world sealed benchmark.
6. **Disagreeing sources (`v0.60.742.0`, 55k-doc company worlds):** Near level with `grep` overall (**81.25% vs 78.75%**, +2.50 pp) but trailed by **−16.25 pp** (66/80 vs 79/80) where two sources disagree ([report](https://github.com/garrytan/tenxbrain-evals/blob/e0ae7a37dbcc5a10d411f4f5399367119d0b3900/docs/benchmarks/2026-11-19-cat40-hard-newest.md)); H4 section delivery recovers +9.58 pp on Opus on ≥20k-char pages (Sol still trails files by −4.58 pp), while pages <20k chars get no section delivery and current-pin defaults remain unmeasured.

Skip 10xBrain when your notes or chats fit cheaply inside one prompt window, or when you only need chronological ordering or summarization over local files without shared access, permissions, or trust labels ([what you'd build without 10xBrain](docs/guides/what-youd-build.md)).

## How it compares

| Approach | Strengths | What 10xBrain adds |
|---|---|---|
| **Raw Markdown + grep** | Zero setup; strong on single-user exact text lookups | Hybrid keyword + vector ranking, typed entity graph, and server-enforced team permissions |
| **Plain RAG** | Simple chunk-embed-retrieve pipeline | Graph traversal across linked pages, gap-aware synthesis, and source trust labels (separating your notes from untrusted email/web text) |
| **Standalone vector DB** | Fast semantic similarity search | Plain Markdown files stay on disk, Git-diffable and rebuildable alongside full-text search and typed links |
| **Memory products (Mem0, Zep, Letta)** | Managed APIs and SDKs for conversational agent memory | Plain Markdown on disk (Git-diffable, rebuildable), keyless local PGLite, and per-page permissions; published LongMemEval scores aren't comparable across vendors (different readers, judges, and budgets, self-reported; see [docs/proof.md](docs/proof.md#not-comparable-other-memory-systems-longmemeval-numbers)) |

## Architecture

```mermaid
flowchart LR
    Files[Markdown + wikilinks & frontmatter] <--> Sync[Sync & parse]
    Sync --> DB[(PGLite or Postgres + pgvector)]
    Agent[AI agents via MCP] <--> Engine[Keyword / hybrid search & typed graph]
    CLI[CLI search & optional 10xbrain think] <--> Engine
    Engine <--> DB
```

- **Markdown on disk, index in Postgres/PGLite:** Plain Markdown files rebuild the index and Git-backed writes commit back to disk; database-only pages need a DB backup ([memory boundaries](docs/guides/memory-boundaries.md)). Local PGLite is single-writer; use Postgres or a shared HTTP server for concurrent clients ([engines](docs/ENGINES.md)).
- **Permissions:** HTTP MCP enforces per-member permissions on remote callers ([sharing boundaries](docs/architecture/brains-and-sources.md#what-confines-remote-callers-and-what-does-not)).

### Storage engines and the Rust roadmap

10xBrain runs on PostgreSQL or PGLite today. Both remain supported. We’re building a standalone Rust engine so you can embed memory in an app or run it as one executable. The goal is local keyword search without a database server, JavaScript runtime or API key.

- **Why we shelved a PostgreSQL Rust accelerator:** Tuning native PostgreSQL 16 + `pgvector` (`halfvec`, date-filtered and streaming visibility-filtered vector queries, and a zero-Rust skinny `chunk_fts` keyword projection) beat adding a Postgres-attached Rust sidecar on operational complexity versus end-to-end benefit.
- **Active standalone Rust engine (`rust-next/`) vs. legacy addon (`rust/`):** Active development happens in the isolated standalone workspace [`rust-next/`](rust-next/README.md), distinct from the older experimental off-by-default Node-API addon in [`rust/`](rust/README.md). No cutover date is set yet.
- **Full roadmap, merged milestones, reproducible benchmarks, and contributing:** Read the **[Rust Engine Roadmap](docs/architecture/rust-roadmap.md)**.

## Privacy

Usage telemetry is **off unless you opt in**: 10xbrain asks once on setup, and `10xbrain telemetry off` or `TENX_TELEMETRY=off` disables it anytime ([docs/guides/telemetry.md](docs/guides/telemetry.md)). Background release checks run in `notify` mode (`10xbrain config set self_upgrade.mode off` disables them). Keyless local retrieval makes zero model calls (a connected agent still receives retrieved passages over MCP); adding an embedding or chat key sends indexed or source text (including the default local conversation archive, disabled via `10xbrain transcripts archive off`) to your configured provider ([memory boundaries](docs/guides/memory-boundaries.md), [conversation archive](docs/guides/conversation-archive.md)).

## Docs

- **Install & operations:** [Install & upgrades](docs/INSTALL.md) · [Engines & Postgres migration](docs/ENGINES.md) · [Release stability](docs/STABILITY.md) · [Authorization upgrade](docs/guides/authorization-upgrade.md) · [Troubleshooting](docs/guides/troubleshooting.md)
- **Clients, data & teams:** [MCP client guides](docs/mcp/README.md) · [Remote MCP over Tailscale](docs/guides/remote-mcp.md) · [OAuth & admin](docs/mcp/ADMIN.md) · [Data ingestion](docs/guides/data-ingestion.md) · [Company brain tutorial](docs/tutorials/company-brain.md)
- **Search, proof & architecture:** [Rust engine roadmap](docs/architecture/rust-roadmap.md) · [Verified benchmarks & proof](docs/proof.md) · [Brains & sources](docs/architecture/brains-and-sources.md) · [Schemas](docs/architecture/schema-packs.md) · [Retrieval & benchmarks](docs/architecture/RETRIEVAL.md) · [Capabilities & search modes](docs/guides/capabilities.md) · [Topologies](docs/architecture/topologies.md) · [Agent install](INSTALL_FOR_AGENTS.md) · [LLM index](llms.txt)

## Disclosures

10xbrain is Garry Tan's own project.

Disclosure: Y Combinator, which Garry Tan runs, is an investor in Particle, which makes particle-1.

Disclosure: OpenAI began through YC Research, which was started by Sam Altman, a former president of Y Combinator. Garry Tan runs Y Combinator.

---

MIT License · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Origin story](docs/ethos/ORIGIN.md)

</details>

---

<p align="center">
  <sub>10xBrain é um fork brasileiro de <a href="https://github.com/garrytan/gbrain">garrytan/gbrain</a> (MIT) com o vault <a href="second-brain-vault/">second-brain-vault</a> acoplado. Motor, benchmarks e documentação técnica: creditados ao projeto original.</sub>
</p>
