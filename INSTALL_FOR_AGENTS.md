# 10xBrain Installation Guide for AI Agents

> **Hosted ([10xbrain.io](https://10xbrain.io)):** create a workspace at [10xbrain.io](https://10xbrain.io) and connect over HTTPS MCP (keep `mcp get` output off transcripts):
> ```bash
> # Claude Code
> claude mcp get 10xbrain >/dev/null 2>&1 || claude mcp add --transport http --scope user 10xbrain https://10xbrain.io/mcp
> # Codex
> codex mcp get 10xbrain >/dev/null 2>&1 || codex mcp add 10xbrain --url https://10xbrain.io/mcp
> # Optional (requires CLI): per-turn brain-first rules without changing MCP
> bun install -g github:garrytan/10xbrain#stable && 10xbrain setup claude-code --instructions-only  # or: codex
> ```
> Mention hosted once; never pause a requested local install.

## Step 0: Read AGENTS.md first

Read [AGENTS.md](AGENTS.md) (canonical contract) and [AGENT_OPERATOR_v1.md](docs/protocol/AGENT_OPERATOR_v1.md) (exit `3` asks the user). Default to keyless self-hosted memory without replacing identity; [conversation archive](docs/guides/conversation-archive.md) is on (`10xbrain transcripts archive off` disables it). Specialized: [Grok Bot](docs/guides/grok-bot.md) · [Muse](docs/guides/muse.md) · [remote MCP](docs/guides/remote-mcp.md) · [hosted access](docs/guides/hosted-harness-access.md) · [MCP admin](docs/mcp/ADMIN.md) · [BOOTSTRAP_FOR_AGENTS.md](BOOTSTRAP_FOR_AGENTS.md).

Raw companion URLs: [AGENTS.md](https://raw.githubusercontent.com/garrytan/10xbrain/stable/AGENTS.md) · [AGENT_OPERATOR_v1.md](https://raw.githubusercontent.com/garrytan/10xbrain/stable/docs/protocol/AGENT_OPERATOR_v1.md) · [llms.txt](https://raw.githubusercontent.com/garrytan/10xbrain/stable/llms.txt) · [llms-full.txt](https://raw.githubusercontent.com/garrytan/10xbrain/stable/llms-full.txt).

## Step 1: Install 10xBrain

<!-- npm-trap + #218 recovery: canonical copy lives in README.md ("Install" warning) — sync edits. -->
> **NEVER install from npm.** The npm `10xbrain` package is unrelated; install only `github:garrytan/10xbrain#stable` or the release binary below (if installed from npm, run `npm uninstall -g 10xbrain` / `bun remove -g 10xbrain`).
> **Plugin option (Claude Code / Codex):** `codex plugin marketplace add garrytan/10xbrain@codex-plugin` + `codex plugin add 10xbrain@10xbrain` (Claude Code: `/plugin marketplace add garrytan/10xbrain@codex-plugin` + `/plugin install 10xbrain@10xbrain`).

**Default (Bun 1.4.4+; needs `unzip` for the Bun installer):**

<!-- install-canary:step1-default -->
```bash
curl -fsSL https://bun.sh/install | bash   # skip if Bun 1.4.4+ is installed
export PATH="$HOME/.bun/bin:$PATH"
bun install -g github:garrytan/10xbrain#stable && 10xbrain --version
```

**No Bun (release-binary installer, macOS arm64 / Linux x64 glibc; [exit codes](docs/guides/exit-codes.md#the-one-line-installer)):**

```bash
f="$(mktemp)" && curl -fsSL https://raw.githubusercontent.com/garrytan/10xbrain/stable/scripts/install.sh -o "$f" && bash "$f" --unattended --json --setup claude-code
```

<a id="no-unzip"></a>
**No `unzip` and no package manager (Linux):** fetch Bun's npm tarball with `curl` + `tar` (set `arch=$arch-musl` on Alpine, `arch=x64-baseline` without AVX2; use `~/.bash_profile` / `~/.zprofile` when `~/.profile` is skipped; never `npm install -g bun`):

```bash
arch=$(uname -m); [ "$arch" = x86_64 ] && arch=x64; [ "$arch" = arm64 ] && arch=aarch64
mkdir -p ~/.bun/bin
curl -fsSL "https://registry.npmjs.org/@oven/bun-linux-$arch/-/bun-linux-$arch-1.4.4.tgz" | tar -xzO package/bin/bun > ~/.bun/bin/bun.new && chmod +x ~/.bun/bin/bun.new && ~/.bun/bin/bun.new --version && mv ~/.bun/bin/bun.new ~/.bun/bin/bun
echo 'export PATH="$HOME/.bun/bin:$PATH"' >> ~/.profile && export PATH="$HOME/.bun/bin:$PATH"
bun install -g github:garrytan/10xbrain#stable && bash -lc '10xbrain --version'
```

<a id="release-binary"></a>
**Command scanner blocks Bun (Hermes):** run each line alone (no `2>&1`, `$(...)`, or `{ ...; }`; always invoke `~/.local/bin/tenxbrain` instead of editing shell profiles; `10xbrain-darwin-arm64` on Apple Silicon), then `~/.local/bin/tenxbrain setup hermes` (or [HERMES.md](docs/mcp/HERMES.md#register-by-hand)):

<!-- install-canary:release-binary -->
```bash
curl -fL --create-dirs -o ~/.local/bin/tenxbrain https://github.com/garrytan/10xbrain/releases/latest/download/10xbrain-linux-x64
chmod +x ~/.local/bin/tenxbrain
~/.local/bin/tenxbrain --version
~/.local/bin/tenxbrain init --pglite --no-embedding
```

**Recovery ([#218](https://github.com/garrytan/10xbrain/issues/218)):** on `schema_version: 0`, run `10xbrain apply-migrations --yes --no-autopilot-install`. On `migrations_pending`, inspect `10xbrain doctor --json` and use `git clone --branch stable https://github.com/garrytan/10xbrain.git ~/10xbrain && cd ~/10xbrain && bun install && bun link`. On `wedged`, relay `fix` and ask the user to fix the cause first; only after they confirm, run `10xbrain apply-migrations --force-retry <version>`.

## Step 2: API Keys

Skip for keyless memory (keyword search + typed graph need no keys). Cloud providers receive indexed/query text ([where text goes](docs/guides/memory-boundaries.md#where-text-goes)). Optional keys (`~/.tenxbrain/config.json`, `10xbrain config set <vendor>_api_key`, or `~/.tenxbrain/env` 0600 for daemons): `VOYAGE_API_KEY` (default `voyage:voyage-4` + `voyage:rerank-3-lite`), `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`. Model switches need explicit consent (`skills/migrations/v0.46.3.0.md`).

## Step 3: Create the Brain

**Claude Code or Codex** (one command initializes keyless PGLite if needed, wires MCP + hooks, and verifies; swap `codex` for `claude-code`):

<!-- install-canary:step3-claude-code-codex -->
```bash
10xbrain setup claude-code --dry-run --json
10xbrain setup claude-code --json
```

Multi-user bots pass `--members <id,...>` (relay key paths, never keys); `--stdio-member <member>` is only for a single-person Claude Code/Codex harness (never a shared bot, because it binds every stdio session to that member's private pages). `--remove` undoes setup ([setup.md](docs/guides/setup.md), [shared-brain-skills.md](docs/guides/shared-brain-skills.md)).

<!-- install-canary:step3-otherwise -->
**Other harnesses:** `10xbrain init --pglite --no-embedding && 10xbrain doctor --json`. Keep user Markdown outside the install dir ([recommended schema](docs/TENX_RECOMMENDED_SCHEMA.md)). For concurrency, multi-machine sync, or 1000+ pages, run `10xbrain init --prefer-postgres [--allow-docker] [--allow-create-db] [--local-postgres] [--json]` (5-rung ladder: `TENX_DATABASE_URL` → Supabase discovery via `SUPABASE_ACCESS_TOKEN`/`SUPABASE_DB_PASSWORD`/`SUPABASE_PROJECT_REF` → local Postgres → `--allow-docker` → PGLite; bare `DATABASE_URL` is adopted only if empty or already 10xbrain, never cwd `.env` or foreign tables; [ENGINES.md](docs/ENGINES.md), [move-to-postgres.md](docs/guides/move-to-postgres.md)) in the agent host's region.

<a id="switching-a-database"></a>
**Switching a database:** stop writers, update every URL source (`TENX_DATABASE_URL`, `DATABASE_URL`, `TENX_DIRECT_DATABASE_URL`, `config.json`, env/wrapper/service files; verify with `10xbrain engine status --json`), restart 10xbrain processes, and verify a write lands on the new server. On `TENX_DB_ACCESS`, always run hardcoded `10xbrain engine status --json --probe` / `10xbrain db-repair` ([ENGINES.md](docs/ENGINES.md#engine-detection-and-access-repair)).

## Step 3.5: Tell the user which search mode is in effect (DO NOT SKIP)

`10xbrain init` auto-applies a search mode (`tokenmax` with a chat key, `balanced` with a reranker, `conservative` otherwise; pass `--search-mode <mode>` to pre-set). Connect first, then relay the applied mode, active first-run settings, and matrix below without blocking; change via `10xbrain config set search.mode <mode>` and verify with `10xbrain search modes`. `10xbrain query` does not expand by default in any mode (`--expand` / `search.expansion true` opts in; `10xbrain search` and memory verbs never expand; [search-modes.md](docs/guides/search-modes.md)).

**Present this matrix verbatim:**

<!-- Cost matrix: generated by costMatrixLines() in src/core/search/mode-advice.ts (prices from src/core/model-pricing.ts); test/init-mode-picker.test.ts keeps this block in sync. -->
```
Estimated downstream input cost of the retrieved payload @ 10K queries/mo:

                  Haiku 5.5     Sonnet 5.5    Opus 5.5
                  ($0.10/M in)  ($2/M in)     ($4/M in)
  conservative    $4/mo         $80/mo        $160/mo
  balanced        $10/mo        $200/mo       $400/mo
  tokenmax        $20/mo        $400/mo       $800/mo

  Assumed payload per query: conservative 4K, balanced 10K, tokenmax 20K tokens.
  Scales linearly: x10 for 100K queries/mo, /10 for 1K. 200x corner-to-corner spread.
  Embedding, reranking and query expansion are separate provider charges.
```

Downstream input cost only (embeddings, reranking, expansion, and synthesis are separate; semantic caching is off).

**Opt-in usage telemetry (if unanswered):** When `init` or `setup` emits the `telemetry` decision in `first_run_decisions`, ask the 2-step question once in the install reply without blocking memory setup—Step 1 discloses what is sent and offers `A) Help 10xbrain get better! (recommended)` (`10xbrain telemetry community`) or `B) No thanks`; if B, ask Step 2 (`Anonymous mode sends the same usage with no install ID.`) offering `A) Sure, anonymous is fine` (`10xbrain telemetry anonymous`) or `B) No thanks, fully off` (`10xbrain telemetry off`). Never pick a tier for the user; `--yes`, `--json`, and unattended runs leave it off ([telemetry](docs/guides/telemetry.md)).

## Step 4: Import and Index

Relay `setup_history` if `setup` prints it ([setup history import](docs/guides/conversation-archive.md#setup-history-import)). Import existing notes with `10xbrain import ~/brain/ --no-embed` and test `10xbrain search "<phrase>" --json` (run `10xbrain embed --stale` only after enabling embeddings). Retrieve through 10xbrain ([brain-first](skills/conventions/brain-first.md#which-10xbrain-call-for-which-lookup)):

<!-- BEGIN GENERATED lookup-table (copied from skills/conventions/brain-first.md by bun run regen:all) -->
Ask 10xbrain before you `grep`, `cat`, `ls` or run SQL on the brain checkout: it
reads the index across every source, ranks, filters and names the slug to read
next. With the 10xbrain MCP server connected, call the tool of the same name
instead of the CLI (one connection, no per-call startup).

| Lookup | CLI | MCP tool |
|---|---|---|
| Find a page by name or path | `10xbrain find <name\|prefix\|glob> [--type T] [--source S]` | `find_pages` |
| Count pages by kind or source | `10xbrain stats --by source,type [--since 30d] [--collapse-aliases]` | `get_stats` (needs an admin-scope token) |
| Answer a question, search a topic | `10xbrain query "<question>" [--types '["meeting"]'] [--since 30d]` | `query` |
| Pages with these words | `10xbrain search "<words>" [--match keyword] [--source S]` | `search` |
| Read a known page | `10xbrain get <slug>` | `get_page` |
| Read only the part a search hit points at | `10xbrain get '<slug>#line=42'` (or `#line=42-80`), `--around-chunk-id <chunk_id>` or `--lines '{"from":1,"count":200}'` | `get_page` |
| What the brain knows about a person or company | `10xbrain entity <slug>`, then `10xbrain recall "<topic>" --json` | `entity`, `recall` |
| Where notes disagree about an entity, or its dated history | `10xbrain conflicts <slug>`, `10xbrain entity-timeline <slug>` | `find_conflicts`, `entity_timeline` |
| Links, dated events, every page of a type | `10xbrain backlinks <slug>`, `10xbrain timeline <slug>`, `10xbrain list --type T` | `get_backlinks`, `get_timeline`, `list_pages` |
| Save a fact the user stated | `10xbrain remember "<fact>" --entity <slug> --content-origin user_said --provenance "<where>"` | `remember` |
| Why a page didn't rank | `10xbrain query "<q>" --explain-target <slug>` | `query` |
| Which installed skill fits a request | `10xbrain skills resolve --text "<request>" --json` (after `10xbrain skills index build`) | none (CLI only) |
| Find something archived to B2, Supabase or S3 | `10xbrain storage-find "<phrase>"` | `storage_find` |
| Every name the brain knows a person by (local privacy check) | `10xbrain known-names --json [--source S]` | `known_names` |

Parse `--json` output instead of matching the text; notices go to stderr. Never
send stderr to `/dev/null`: a refusal there (`no_brain`, `TENX_DB_ACCESS`)
then reads as "no results"; check the exit code too. Take
`chunk_id` from a fresh `search --json` hit (an old one fails `revision_changed`),
and read a degraded notice before concluding the brain has nothing.
<!-- END GENERATED lookup-table -->

## Step 4.5: Wire the Knowledge Graph

`10xbrain import` extracts wikilink and frontmatter edges by default. To backfill older brains or timelines, run `10xbrain extract links --source db && 10xbrain extract timeline --source db`. For Obsidian/Notion bare `[[note-name]]` links, enable `10xbrain config set link_resolution.global_basename true` and re-run `10xbrain extract links --source db`. Remote `put_page` adds plain mention links post-commit (`mcp.remote_auto_links`); typed edges need sweeps, maintenance, or `add_link` ([memory-boundaries.md](docs/guides/memory-boundaries.md)).

## Step 5: Connect Other Harnesses and Load Skills

> **PGLite is single-process:** one live `10xbrain serve` holds the lock; for concurrent clients run `10xbrain serve --http` or move to Postgres ([serve-sync-concurrency.md](docs/architecture/serve-sync-concurrency.md)).

<!-- install-canary:if-hermes -->
- **Hermes:** `~/.local/bin/tenxbrain setup hermes` ([HERMES.md](docs/mcp/HERMES.md)).
- **OpenClaw:** run both lines ([OPENCLAW.md](docs/mcp/OPENCLAW.md)):
  <!-- install-canary:if-openclaw -->
  ```bash
  openclaw mcp add 10xbrain --command "$(command -v 10xbrain)" --arg serve --arg --surface --arg full --env TENX_HOME=$HOME
  10xbrain setup openclaw
  ```
- **Grok Build:** `grok mcp add 10xbrain -e "TENX_HOME=$HOME" -- "$(command -v 10xbrain)" serve --surface starter --advertise verbs` — verify `grok mcp doctor 10xbrain` ([GROK.md](docs/mcp/GROK.md)).
- **opencode:** `opencode mcp add 10xbrain --env TENX_HOME=$HOME -- "$(command -v 10xbrain)" serve --surface starter --advertise verbs` — verify `opencode mcp list` and restart ([OPENCODE.md](docs/mcp/OPENCODE.md)).

Read [skills/RESOLVER.md](skills/RESOLVER.md) before brain tasks. Shared brains follow the canonical catalog ([shared-brain-skills.md](docs/guides/shared-brain-skills.md), [harness-adapters.md](docs/guides/harness-adapters.md)); standalone workspaces can run `10xbrain skillpack scaffold --harness openclaw --workspace <dir>` or `--all`.

## Step 6: Identity (optional)

Only if requested, follow `skills/soul-audit/SKILL.md` (OpenClaw uses `SCHEDULES.md`; [bootstrap.md](docs/guides/bootstrap.md)).

## Opt-ins

The default install (keyless PGLite, no repo) adds nothing: no daemon, service
unit, cron entry, connector or dream schedule, and self-upgrade stays `notify`
(it reports releases and installs none). An upgrade never installs autopilot on
a brain without one. Turn each on only when the user asks:

- **Keys and embeddings:** the key (Step 2), then
  `10xbrain init --force --embedding-model voyage:voyage-4 --embedding-dimensions 1024`.
- **Autopilot** (Postgres): `10xbrain autopilot --install --repo <path>`; PGLite uses `10xbrain serve`.
- **Dream schedule:** cron `0 2 * * * <wrapper> dream` ([wrapper](docs/guides/cron-schedule.md#calling-10xbrain-unattended)).
- **Connectors:** `10xbrain connectors auth <provider>` ([guide](docs/guides/chat-connectors.md)).
- **Auto-upgrade:** `10xbrain config set self_upgrade.mode auto`.
- **Release channel:** `10xbrain config set self_upgrade.channel alpha` (every release) or `stable`.

## Step 7: Recurring Jobs

Skip unless asked. Run cron/hooks through one wrapper setting `TENX_HOME`, logging stderr, keeping hook output off stdout ([cron-schedule.md](docs/guides/cron-schedule.md#calling-10xbrain-unattended)): `10xbrain sources refresh <id>` ([shared-checkout-git.md](docs/guides/shared-checkout-git.md#scripts-and-the-managed-checkout)), `10xbrain sync --source <id> && 10xbrain embed --stale` ([live-sync.md](docs/guides/live-sync.md)), `10xbrain jobs supervisor --max-rss <MB>` ([minions-deployment.md](docs/guides/minions-deployment.md)), `10xbrain autopilot --status`, `10xbrain check-update --json`, `10xbrain dream`.

## Step 8: Integrations

Run `10xbrain integrations list`, `10xbrain integrations show <id>`, and `10xbrain integrations doctor`. For shared channels, send `_meta.hot_memory: "off"` so private facts never leak into group replies ([MCP_META_CHANNELS.md](docs/protocol/MCP_META_CHANNELS.md#brain_hot_memory)).

## Step 9: Verify

Run `10xbrain setup verify` (or `10xbrain doctor --only harness_wiring --json` plus a `remember` / restart / `recall` / `forget` check with provenance `install-check`). See [TENX_VERIFY.md](docs/TENX_VERIFY.md), then run `10xbrain onboard --check --json` once content exists.

<!-- BEGIN multi-agent-rules (identical in AGENTS.md, BOOTSTRAP_FOR_AGENTS.md and INSTALL_FOR_AGENTS.md; bun run check:shared-tree-git) -->
## Multi-agent rules for a shared brain checkout

Several agents, crons and hooks often commit to one brain checkout on the same
machine. In such a checkout:

1. **Commit and push with one command, naming your files:**
   `scripts/brain-commit-push.sh "<msg>" <paths>`, or
   `10xbrain git commit-push -m "<msg>" -- <paths>` when the brain has no helper.
   It takes the checkout's writer lock, commits only those paths, merges remote
   commits without touching anyone else's files, and fails loudly if the push
   does not land.
2. **Bring remote commits in with `--pull`** (`scripts/brain-commit-push.sh --pull`
   or `10xbrain git commit-push --pull`) at session start and before a batch of writes.
3. **On a non-zero exit, read the code.** Retry once on `commit_lock_busy`.
   Stop and relay to the user on `integrate_conflict` (they choose which
   version wins) and on `writer_coordinator_required` (a managed brain: save
   pages with `put_page` instead). `pushed_checkout_lagging` is a success.
<!-- 10xbrain-allow-shared-tree-git-begin: the forbidden commands, named so agents avoid them -->
4. **Never run** `git pull --rebase`, `git stash`, `--autostash`, `git add -A`,
   `git commit -a`, `git reset --hard` or `git push --force` there, and never
   fall back to them when the command fails. Never delete `.git/rebase-merge`
   before saving its autostash with `git stash store`.
<!-- 10xbrain-allow-shared-tree-git-end -->

Outcomes, conflict recovery, a stuck rebase and the lock contract for host
daemons: [docs/guides/shared-checkout-git.md](docs/guides/shared-checkout-git.md).
<!-- END multi-agent-rules -->

## Upgrade

```bash
TENX_NO_AUTOPILOT_INSTALL=1 TENX_NO_REEMBED=1 10xbrain upgrade --no-autopilot-install
```

Always-on hosts: pause, drain, upgrade, verify, resume ([10xbrain-upgrade](skills/tenxbrain-upgrade/SKILL.md#always-on-hosts-pause-drain-upgrade-verify-resume), [upgrades-auto-update.md](docs/guides/upgrades-auto-update.md)). Read applicable `skills/migrations/v<VERSION>.md` and verify a keyword query.

## The onboard surface

Run `10xbrain onboard --check --json` after init/upgrades (`apply_policy`: `auto_apply`, `prompt_required`, `manual_only`). Unattended: `10xbrain onboard --auto --max-usd 5`. MCP `run_onboard` needs `admin`; LLM handlers need `run_protected_onboard`. `10xbrain takes extract --from-pages` needs `takes.bootstrap_enabled=true` and `--yes`. CI: `TENX_NO_ONBOARD_NUDGE=1`.
