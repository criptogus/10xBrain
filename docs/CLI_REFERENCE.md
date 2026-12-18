# CLI reference

<!-- GENERATED FILE — do not edit by hand. -->
<!-- Source: docs/contracts/public-surface.json, src/core/operation-manifest.generated.ts, src/cli/command-table.ts, src/cli/top-help.ts -->
<!-- Regenerate: bun run build:cli-reference (or bun run regen:all) -->
<!-- Freshness-guarded by bun run check:cli-reference (scripts/ci-doc-checks.sh and bun run verify). -->

Contracted CLI surface generated from [`docs/contracts/public-surface.json`](contracts/public-surface.json): **279 commands**, **803 flags**, **4 `--json` fields**, **584 config keys**, and **1010 registered error exit codes** (see [stability policy](STABILITY.md#what-stays-the-same-on-stable)).

Run `10xbrain <command> --help` for full usage, subcommands, and examples. For MCP tools, see [MCP tool reference](mcp/TOOL_REFERENCE.md) (starter surface) and [MCP tool catalog](TOOL_CATALOG.md) (full MCP catalog).

## Contents

- [Commands and flags](#commands-and-flags) ([A](#a) · [B](#b) · [C](#c) · [D](#d) · [E](#e) · [F](#f) · [G](#g) · [H](#h) · [I](#i) · [J](#j) · [K](#k) · [L](#l) · [M](#m) · [N](#n) · [O](#o) · [P](#p) · [Q](#q) · [R](#r) · [S](#s) · [T](#t) · [U](#u) · [V](#v) · [W](#w))
- [Contracted JSON fields](#contracted-json-fields)
- [Config key namespaces](#config-key-namespaces)
- [Exit codes](#exit-codes)

## Commands and flags

Flags listed below are the contracted flags tracked in `public-surface.json` (operation parameters, curated CLI help records, and the skill-resolver surface); `—` means the command carries no contracted flags in the manifest (check `10xbrain <command> --help`).

### A

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain access` | — | Run `10xbrain access --help`. |
| `10xbrain advisor` | — | Run `10xbrain advisor --help`. |
| `10xbrain agent` | — | Run `10xbrain agent --help`. |
| `10xbrain anomalies` | — | v0.29: cohort-based statistical anomalies (tag, type) |
| `10xbrain append` | — | Run `10xbrain append --help`. |
| `10xbrain apple-contacts` | — | Change Apple Contacts through 10xBrain Helper; writes off by default |
| `10xbrain apply-migrations` | `--accept-reviewed-inventory`, `--acknowledge-no-backup`, `--backup-confirmed`, `--confirm-quiesced`, `--content-root`, `--dry-run`, `--export-db-only`, `--export-source`, `--force`, `--force-all`, `--force-orchestrator`, `--force-retry`, `--force-schema`, `--host-dir`, `--json`, `--list`, `--migration`, `--mode`, `--no-autopilot-install`, `--non-interactive`, `--require-db`, `--yes` | Run pending migration orchestrators (schema, data and host-file migrations). |
| `10xbrain at-risk` | `--as-of`, `--audience`, `--include`, `--kinds`, `--limit`, `--source-id`, `--team`, `--window-days` | What needs the user this week at home and on their teams (bills, renewals, deadlines, invoices), overdue or at risk first, each with a reason and a proposed action. |
| `10xbrain attribution` | `--fact`, `--slug`, `--take`, `--timeline`, `--versions` | Admin read: who created and who last changed a page, or one of its facts, takes or timeline entries. |
| `10xbrain auth` | — | Manage legacy tokens + OAuth 2.1 clients |
| `10xbrain autopilot` | `--force`, `--inject-bootstrap`, `--inline`, `--install`, `--interval`, `--json`, `--no-inject`, `--no-worker`, `--pause`, `--phase`, `--reason`, `--repo`, `--resume`, `--retry-global`, `--status`, `--target`, `--uninstall` | Self-maintaining brain daemon: lint, backlinks, sync, extract, embed and orphans on an interval. |

### B

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain backfill` | — | v0.30.1: run a registered backfill (effective-date, ...) |
| `10xbrain backlinks` | `--all`, `--all-sources`, `--as-of`, `--cursor`, `--group`, `--limit`, `--slug`, `--source-id`, `--status`, `--type` | Links to a page, ≤500/call; group:"page" by referrer, newest first. |
| `10xbrain backup` | — | Run `10xbrain backup --help`. |
| `10xbrain batch` | — | Subcommands: status, pickup, release, allow — Opt-in Anthropic batches for atom extraction (half the per-token price) |
| `10xbrain beliefs` | — | Belief ledger coverage: enable, disable, status, reconcile, backfill |
| `10xbrain bench` | — | Run `10xbrain bench --help`. |
| `10xbrain book-mirror` | — | Run `10xbrain book-mirror --help`. |
| `10xbrain bootstrap` | — | Run `10xbrain bootstrap --help`. |
| `10xbrain brain-skillpack` | — | Skillpacks this brain ships: skills and a scaffold spec to offer the user. |
| `10xbrain brainstorm` | — | Bisociation idea generator (hybrid search + far-set + judge) |
| `10xbrain bundled-skill` | — | Run `10xbrain bundled-skill --help`. |

### C

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain cache` | — | Run `10xbrain cache --help`. |
| `10xbrain calibration` | — | Run `10xbrain calibration --help`. |
| `10xbrain call` | — | Raw tool invocation |
| `10xbrain cancel-write-request` | `--request-id` | Cancel your accepted write before it publishes; returns the receipt. |
| `10xbrain capabilities` | `--ops` | Which 10xbrain ops this installation serves and this connection can call now, listed or not, with the fix for each one that is not callable. |
| `10xbrain capture` | — | Single entrypoint for getting content into the brain (a page; a fact to recall later is `remember`) |
| `10xbrain check-backlinks` | — | Find/fix missing back-links across brain |
| `10xbrain check-resolvable` | — | Validate skill tree (reachability/MECE/DRY) |
| `10xbrain check-update` | — | Check for new versions |
| `10xbrain chronicle-backfill` | `--dated-since`, `--dry-run`, `--limit`, `--max-usd`, `--recent`, `--since`, `--yes` | Life Chronicle: queue existing meeting/conversation/calendar pages (by type or under meetings/, conversations/, cal/, calendar/) for timeline-event extraction. |
| `10xbrain claims` | — | Subcommands: check — Check a draft's numbers against your allowed-claims facts pages |
| `10xbrain claw-test` | — | Run `10xbrain claw-test --help`. |
| `10xbrain code-callees` | — | What does this symbol call? |
| `10xbrain code-callers` | — | Who calls this symbol? |
| `10xbrain code-def` | — | Find the definition of a symbol across code pages |
| `10xbrain code-refs` | — | Find all references to a symbol (JSON-first) |
| `10xbrain compile-context` | — | Compile a deterministic, scanned, budgeted context |
| `10xbrain config` | — | Brain config |
| `10xbrain conflicts` | `--limit`, `--slug`, `--source-id` | Zero-LLM conflict view of one entity: attributes where notes or facts give 2+ values, newest first with page#paragraph or fact citations. |
| `10xbrain connect` | — | Wire Claude Code to a remote 10xbrain (bearer token) |
| `10xbrain connectors` | — | Run `10xbrain connectors --help`. |
| `10xbrain context-pack` | `--at-risk`, `--budget-tokens`, `--counterparty`, `--entities`, `--entity-refs`, `--include-private`, `--include-quarantined`, `--include-rules`, `--intent`, `--min-trust`, `--prefer-source-id`, `--profile`, `--session-id`, `--since`, `--source-id` | Core memory, cards, threads, facts (max 8 entities, zero LLM). |
| `10xbrain conversation-parser` | — | Run `10xbrain conversation-parser --help`. |
| `10xbrain core` | — | Subcommands: list, show, status, add, remove — Always-loaded core memory (also diff\|ack\|init\|suggest) |
| `10xbrain correct` | — | Save the user's correction as a standing rule and fix the fact |
| `10xbrain creds` | — | Subcommands: list, set, status, remove, export, import — Generic credential vault (redacted output; encrypted bundles) |

### D

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain day` | `--date`, `--limit`, `--narrative`, `--week` | Life Chronicle: events + timeline entries on a given day (or its ISO week when week=true), ordered chronologically; each row backlinks to its depth page. |
| `10xbrain db-repair` | — | Diagnose/fix Postgres access, engine-free (--yes --apply-rewrites for config rewrites) |
| `10xbrain decide` | — | System One decision support (Jev); every slot off by default |
| `10xbrain dedupe` | — | Likely duplicate person and company pages, with evidence; read-only |
| `10xbrain delete` | `--approval-id`, `--expected-revision`, `--force`, `--purge`, `--request-id`, `--slug`, `--source-id` | Soft-delete a page and remove its markdown file from the source working tree (the source local_path, or sync.repo_path when the source has none). |
| `10xbrain delete-skill` | `--expected-revision`, `--name`, `--pack-id`, `--request-id`, `--source-id`, `--source-incarnation` | CAS-delete a canonical shared skill and revoke future managed activation. |
| `10xbrain delta` | `--beliefs`, `--budget-tokens`, `--cursor`, `--entities`, `--include-private`, `--min-trust`, `--session-id`, `--since`, `--since-slug` | Pages, facts, thread events changed since a cursor, zero LLM. |
| `10xbrain diag` | `--budget-ms`, `--json`, `--query` | One bounded diagnostic bundle: version and build skew, each source's freshness and HEAD lag, held files by code, database connections, and the stage timing of one search. |
| `10xbrain doctor` | `--alert`, `--budget-ms`, `--content-audit`, `--dry-run`, `--expect`, `--fast`, `--fix`, `--include-repairs`, `--index-audit`, `--json`, `--locks`, `--max-cost`, `--max-jobs`, `--max-usd`, `--no-embed`, `--no-migrate`, `--only`, `--priority`, `--probe`, `--probe-pglite`, `--remediate`, `--remediation-plan`, `--resume`, `--scope`, `--skills-dir`, `--source`, `--target-score`, `--tier`, `--verbose`, `--yes` | Check brain health; preview and run remediation. |
| `10xbrain dream` | — | Run the overnight maintenance cycle once (cron-friendly). |

### E

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain edge-proposals` | — | Run `10xbrain edge-proposals --help`. |
| `10xbrain edges-backfill` | — | Run `10xbrain edges-backfill --help`. |
| `10xbrain edit` | `--edits`, `--expected-revision`, `--reason`, `--refuse-lowering`, `--request-id`, `--section`, `--slug`, `--source-id`, `--within` | Partial edit: prefer this over put_page for small changes. |
| `10xbrain embed` | — | Generate/refresh embeddings |
| `10xbrain embeddings` | — | Subcommands: enable, prewarm. |
| `10xbrain engine` | — | Subcommands: status, swap. |
| `10xbrain enrich` | — | Run `10xbrain enrich --help`. |
| `10xbrain entity` | `--include-meta`, `--name`, `--names`, `--prefer-source-id`, `--source-id`, `--variants` | Entity card, zero LLM. |
| `10xbrain entity-identity-link` | `--canonical`, `--confidence`, `--entity-id`, `--slug`, `--source-id` | Link a page into a cross-source entity identity group (v1 manual-only; no auto-matching). |
| `10xbrain entity-identity-list` | `--entity-id`, `--slug` | List cross-source entity identity groups and their member pages. |
| `10xbrain entity-identity-unlink` | `--entity-id`, `--slug`, `--source-id` | Remove a page from a cross-source entity identity group (v1 manual-only). |
| `10xbrain entity-timeline` | `--after`, `--before`, `--limit`, `--slug`, `--source-id` | Zero-LLM dated history of one entity: timeline entries, mentions on other pages, and dated facts (superseded/ended marked), oldest first with citations. |
| `10xbrain errors` | — | Run `10xbrain errors --help`. |
| `10xbrain eval` | — | Run `10xbrain eval --help`. |
| `10xbrain export` | — | Coherent Markdown snapshot; fresh output, no overwrite |
| `10xbrain extract` | — | Extract links/timeline (idempotent) |
| `10xbrain extract-conversation-facts` | — | Run `10xbrain extract-conversation-facts --help`. |
| `10xbrain extract-entities` | `--source-slug`, `--text`, `--trusted-extraction` | Extract entity names (people, companies) from text and create/update their brain stub pages. |
| `10xbrain extraction-pending` | `--include`, `--limit`, `--offset`, `--possible-duplicates-cursor`, `--since-days`, `--unattributed-offset` | List what waits for review: unverified auto-extracted entity stubs (pending; promote or reject them with extraction_review), facts saved without an entity (unattributed; relink each with remember entity + replaces, never forget first), and, when include names it, recently created entity pages whose name is one edit or one acronym letter from another entity (possible_duplicates; flag only, never merged). |
| `10xbrain extraction-review` | `--action`, `--of`, `--slugs` | Decide on review rows (batch). |

### F

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain facts` | — | Subcommands: relink — Link facts saved without an entity to the entity they name |
| `10xbrain features` | — | Scan usage + recommend unused features |
| `10xbrain feedback` | — | retrieval feedback: learned page weights; rate answers with 10xbrain rate |
| `10xbrain fetch` | `--id`, `--include-quarantined`, `--min-trust` | Fetch the full text of one search result by its opaque, source-qualified `id` (OpenAI deep-research contract: the search/fetch pair). |
| `10xbrain files` | — | Subcommands: list, upload, upload-raw, signed-url, sync, verify. |
| `10xbrain find` | `--limit`, `--pattern`, `--source-id`, `--type`, `--types` | Find pages by name or path (what ls/find would answer), sorted by slug. |
| `10xbrain find-contradictions` | `--limit`, `--min-trust`, `--severity`, `--slug` | Return suspected-contradiction findings from the most recent `10xbrain eval suspected-contradictions` probe run, optionally filtered by slug and/or severity. |
| `10xbrain find-trajectory` | `--entity-slug`, `--kind`, `--limit`, `--metric`, `--since`, `--until` | Return the chronological claim trajectory for an entity (typed metric values over time, plus auto-detected regressions and narrative drift). |
| `10xbrain forget` | — | Withdraw a fact |
| `10xbrain founder` | — | Run `10xbrain founder --help`. |
| `10xbrain friction` | — | Run `10xbrain friction --help`. |
| `10xbrain frontmatter` | — | Run `10xbrain frontmatter --help`. |

### G

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain get` | `--around-chunk-id`, `--as-of`, `--body`, `--bytes`, `--content-only`, `--context`, `--context-lines`, `--cursor`, `--fuzzy`, `--grammar-diagnostics`, `--grep`, `--include-content`, `--include-deleted`, `--include-quarantined`, `--include-timeline-entries`, `--known-as-of`, `--lines`, `--max-bytes`, `--min-trust`, `--outline-from`, `--section`, `--slug`, `--source-id`, `--view` | Read a page; `section`/`grep` reads one part. |
| `10xbrain get_links` | `--all`, `--all-sources`, `--as-of`, `--cursor`, `--during`, `--limit`, `--link-type`, `--slug`, `--source-id`, `--status` | Alias for `10xbrain links`. List a page's outgoing links (typed edges to other pages). |
| `10xbrain git` | — | Subcommands: commit-push — Commit + push only those paths in a shared checkout (lock, in-memory merge, no rebase/stash); --pull, --push-only |
| `10xbrain google` | — | Subcommands: setup, connect, status, disconnect. |
| `10xbrain graph` | `--all-sources`, `--depth`, `--direction`, `--hops`, `--link-type`, `--slug`, `--source-id` | Walk the link graph from a page. |
| `10xbrain graph-query` | — | Edge-based traversal with type/direction filters |
| `10xbrain guests` | — | Subcommands: init — Set up a guest source for outside guests' notes |

### H

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain health` | — | Brain health dashboard (embed coverage, stale pages, orphans) — remote callers see counters confined to their source grant. |
| `10xbrain history` | `--diff`, `--include-body`, `--known-as-of`, `--limit`, `--slug`, `--source-id` | Page version history, newest snapshot first: metadata only (id, snapshot_at, title, type, tags, frontmatter) for the newest 20 versions by default. |
| `10xbrain hook` | — | Run `10xbrain hook --help`. |
| `10xbrain household` | — | Subcommands: due, add, mark, list — Bills, supplies, birthdays and school dates: what is at risk at home |

### I

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain identity` | — | Who 10xbrain takes the owner to be, and the signals behind it |
| `10xbrain import` | `--allow-noncanonical-root`, `--calls`, `--convert-documents`, `--fresh`, `--include-gitignored`, `--json`, `--log-noop`, `--no-embed`, `--prefix`, `--slug`, `--source`, `--source-id`, `--workers` | Import a directory (or one file) of markdown into the brain. |
| `10xbrain init` | — | Create brain (PGLite default, no server) |
| `10xbrain integrations` | — | Manage integration recipes (senses + reflexes) |
| `10xbrain integrity` | — | Run `10xbrain integrity --help`. |

### J

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain jobs` | — | Subcommands: submit, list, get, cancel, retry, prune, +4 more. |
| `10xbrain join-brain` | `--adapter`, `--follow-policy` | Enroll this authenticated principal to follow approved shared skills. |

### K

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain known-names` | `--brain-scope`, `--cursor`, `--if-digest`, `--source-id`, `--types` | Every name the brain knows a person by (title, aliases, X handles) on the pages this caller may read, with a digest for caching, so a skill or document can be checked for private names on the caller's own machine before it is shared. |

### L

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain last-seen` | `--asof`, `--entity` | Life Chronicle: when an entity was last seen — its own timeline rows OR an event's `who`. |
| `10xbrain learned` | `--limit`, `--since`, `--stats` | What the brain learned since you last looked: new facts its extractors saved, facts that disagree (which one is right?), promises people made to you, people who may be the same person (with the 10xbrain dedupe confirm and reject commands, run on the brain host), thin pages it filled in, and rows you typed into Facts fences (shown, never counted). |
| `10xbrain learned-keep` | `--ids` | Keep items from the learned note: mark what the brain learned as right. |
| `10xbrain learned-undo` | `--ids`, `--reason` | Undo items from the learned note through the operation that owns each change: a new fact is forgotten (withdrawn; history kept), a promise is dropped, a filled-in page is reverted to the version before it was filled (refused when the page was edited since, with the commands to choose a version). |
| `10xbrain leave-brain` | `--enrollment-epoch`, `--installation-id` | Stop only this principal’s enrollment. |
| `10xbrain ledger` | — | What your agents did outside the brain, with evidence and totals |
| `10xbrain link` | `--context`, `--from`, `--link-source`, `--link-type`, `--request-id`, `--to`, `--valid-from`, `--valid-until` | Create a typed link (edge) from one page to another in the same source. |
| `10xbrain link-add` | `--context`, `--from`, `--link-source`, `--link-type`, `--request-id`, `--to`, `--valid-from`, `--valid-until` | Alias for `10xbrain link`. Create a typed link (edge) from one page to another in the same source. |
| `10xbrain link-rm` | `--from`, `--link-source`, `--link-type`, `--request-id`, `--to` | Alias for `10xbrain unlink`. Remove a link between two pages (optionally only one link_type or link_source). |
| `10xbrain link-sources` | — | Link provenances (e.g. markdown, manual) with their edge counts. |
| `10xbrain links` | `--all`, `--all-sources`, `--as-of`, `--cursor`, `--during`, `--limit`, `--link-type`, `--slug`, `--source-id`, `--status` | List a page's outgoing links (typed edges to other pages). |
| `10xbrain lint` | — | Catch LLM artifacts, placeholder dates, bad frontmatter |
| `10xbrain list` | `--include-deleted`, `--limit`, `--offset`, `--slug-prefix`, `--sort`, `--source-id`, `--source-ids`, `--tag`, `--type`, `--updated-after`, `--updated-after-slug`, `--where` | List pages by type, slug_prefix, frontmatter where; what did I touch this week: sort=updated_desc. |
| `10xbrain loops` | — | Subcommands: list, show, done, drop, mute — Inspect and manage open loops (mute sender <email>) |
| `10xbrain lsd` | — | Lateral Synaptic Drift: inverted-judge brainstorm |

### M

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain maintain` | — | Run `10xbrain maintain --help`. |
| `10xbrain mcp` | — | Subcommands: grant, verify. |
| `10xbrain memory-proposals` | — | Subcommands: list, show, approve, deny — QM's proposed timeline entries and links awaiting your decision |
| `10xbrain memory-settings` | — | Memory writeback settings: the mode agents follow, the exact rule text, every mode's rule, background capture state, and whether you may change it. |
| `10xbrain migrate` | — | Move the brain between engines (PGLite -> Postgres graduates: plan, then --yes --expect) |
| `10xbrain models` | — | Run `10xbrain models --help`. |
| `10xbrain mounts` | — | Run `10xbrain mounts --help`. |

### N

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain notability-eval` | — | Run `10xbrain notability-eval --help`. |
| `10xbrain notices` | — | Mute/unmute coaching notices; manage week-1 discovery tip |

### O

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain on-this-day` | `--date`, `--limit` | Life Chronicle: events from the same calendar day in PRIOR years ("on this day"). |
| `10xbrain onboard` | `--auto`, `--budget-ms`, `--check`, `--days`, `--examples`, `--explain`, `--history`, `--history-decision`, `--history-dir`, `--hourly-usd`, `--import-history`, `--json`, `--max-usd`, `--no-google`, `--no-ingest`, `--no-usd`, `--propose`, `--target-score`, `--yes` | Onboarding plan for the brain: what to fix to reach the target score, and optionally run it; --propose brings mail, calendar and agent sessions in and ranks the jobs the brain could take over. |
| `10xbrain onboarding` | — | First-session suggestion: why it shows or not; turn it off |
| `10xbrain ontology` | `--asof`, `--entity`, `--include-quarantined`, `--min-confidence` | Life Chronicle: the current resolved per-entity ontology (dimension → value) at `asof` (default now), with provenance + confidence + validity. |
| `10xbrain ontology-add` | `--confidence`, `--dimension`, `--entity`, `--source`, `--valid-from`, `--valid-to`, `--value`, `--visibility` | Life Chronicle: record one ontology observation (entity has dimension=value), sourced + confidence-weighted + bi-temporal. |
| `10xbrain ontology-contradictions` | `--min-confidence` | Life Chronicle: dimensions with ≥2 distinct current values from ≥2 provenances (genuine disagreement, not temporal supersession). |
| `10xbrain ontology-dimensions` | — | Life Chronicle meta-ontology: which dimensions the brain tracks across entities, with entity + observation counts. |
| `10xbrain orient` | `--days`, `--entities`, `--limit` | Life Chronicle agent-orientation: the recent timeline (last N days) + the current validity-resolved ontology for the named entities, in one zero-LLM payload, so an agent orients before acting. |
| `10xbrain orphans` | — | Find pages with no inbound wikilinks |

### P

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain pages` | — | Run `10xbrain pages --help`. |
| `10xbrain people` | — | Subcommands: candidates — People your chats keep mentioning who have no page yet |
| `10xbrain pglite-repair` | — | Run `10xbrain pglite-repair --help`. |
| `10xbrain policy` | — | Subcommands: init, show, allow, ask, deny, edit, +2 more — When agents may send, spend, delete or sign up for you (advisory) |
| `10xbrain post-upgrade` | — | Run `10xbrain post-upgrade --help`. |
| `10xbrain pricing` | — | Register model prices for cost caps (host only) |
| `10xbrain profile` | — | Your own profile: facts saved with remember --facet |
| `10xbrain projections` | — | Subcommands: drain — Rebuild queued text projections now [--json] |
| `10xbrain propose` | — | Jobs your agent could take on, from what is already in the brain |
| `10xbrain protocol` | — | MEMORY_VERBS v1: schemas, conformance certification, local usage stats + TTHW |
| `10xbrain providers` | — | Run `10xbrain providers --help`. |
| `10xbrain prune-skill-revisions` | `--source-id` | Prune one bounded batch of expired shared-skill history. |
| `10xbrain publish` | — | Shareable HTML (strips private data, optional AES-256) |
| `10xbrain put` | `--allow-empty`, `--allow-shrink`, `--content`, `--content-origin`, `--drop-timeline`, `--expected-revision`, `--force`, `--ingested-via`, `--reason`, `--refuse-lowering`, `--request-id`, `--slug`, `--source-id`, `--source-kind`, `--source-uri`, `--wait-ms` | Complete content REPLACES the whole page: read get_page include_content:true; its revision is expected_revision. |
| `10xbrain put-pages` | `--pages`, `--refuse-lowering`, `--request-id`, `--source-id`, `--wait-ms` | Write up to 50 complete Markdown pages (8 MB total) in one call; use instead of put_page for more than 3 pages. |
| `10xbrain put-skill` | `--description`, `--expected-revision`, `--files`, `--name`, `--pack-id`, `--private`, `--request-id`, `--requirements`, `--source-id`, `--source-incarnation`, `--triggers` | Publish a complete file-canonical skill revision with CAS and a durable receipt. |

### Q

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain quarantine` | — | Run `10xbrain quarantine --help`. |
| `10xbrain query` | `--adaptive-return`, `--autocut`, `--cross-modal`, `--detail`, `--embedding-column`, `--expand`, `--explain`, `--explain-target`, `--fields`, `--image`, `--image-mime`, `--include-meta`, `--lang`, `--limit`, `--min-trust`, `--mode`, `--near-symbol`, `--offset`, `--query`, `--recency`, `--relational`, `--return-unit`, `--return-window`, `--salience`, `--since`, `--snippet-chars`, `--source-id`, `--source-ids`, `--symbol-kind`, `--token-budget`, `--types`, `--until`, `--walk-depth`, `--where` | Hybrid search for concept/landscape questions and people/companies/projects by topic; adds fact rows. |
| `10xbrain questions` | — | Subcommands: pin, list, status, refresh, unpin — Pinned questions: cited answers kept current (owner-private) |

### R

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain rank-entities` | `--direction`, `--include-mentions`, `--limit`, `--link-type`, `--source-id`, `--types` | Rank pages by graph connections: the most-linked people, companies or other entities. |
| `10xbrain rate` | `--answer-id`, `--pages`, `--rating` | Rate how useful an answer's retrieved evidence was, so this brain ranks better next time (zero LLM calls). |
| `10xbrain recall` | — | Find saved facts |
| `10xbrain reconcile-links` | — | Batch-recompute doc↔impl edges in one source |
| `10xbrain reindex` | — | Run `10xbrain reindex --help`. |
| `10xbrain reindex-code` | — | Explicit code-page reindex (v0.20.0; --force re-chunks unchanged pages) |
| `10xbrain reindex-frontmatter` | — | Run `10xbrain reindex-frontmatter --help`. |
| `10xbrain reindex-search-vector` | — | Recreate FTS triggers + backfill under $TENX_FTS_LANGUAGE (default 'english') |
| `10xbrain reinit-pglite` | — | Run `10xbrain reinit-pglite --help`. |
| `10xbrain relay` | — | Standalone isolated MCP relay surfaces (v1 & v2) |
| `10xbrain remember` | `--claim-metric`, `--claim-period`, `--claim-unit`, `--claim-value`, `--content-origin`, `--entity`, `--expected-revision`, `--facet`, `--fact`, `--force`, `--infer-entity`, `--items`, `--kind`, `--provenance`, `--replaces`, `--request-id`, `--share`, `--source-id`, `--ttl`, `--valid-from`, `--visibility` | Save {fact, provenance (required), `entity` (subject; recall needs it)} or items[]. |
| `10xbrain remote` | — | Run `10xbrain remote --help`. |
| `10xbrain repair` | — | Preview/apply residual repairs (timeline, visibility, safe-chunks) |
| `10xbrain repair-jsonb` | — | Run `10xbrain repair-jsonb --help`. |
| `10xbrain report` | — | Save timestamped report to brain/reports/ |
| `10xbrain repos` | — | DEPRECATED alias for 'sources' (v0.19.0) |
| `10xbrain resolvers` | — | Run `10xbrain resolvers --help`. |
| `10xbrain restore` | `--detach`, `--expected-revision`, `--force`, `--request-id`, `--slug`, `--source-id` | Restore a soft-deleted page (clear deleted_at) and re-create its markdown file on disk (the counterpart to delete_page removing it; the result write_through field reports the outcome). |
| `10xbrain retain-skill-revision` | `--hours`, `--name`, `--pack-id`, `--revision`, `--source-id`, `--source-incarnation` | Pin an exact shared-skill revision for up to 24 hours under a bounded operator quota. |
| `10xbrain retrieval-upgrade` | — | Run `10xbrain retrieval-upgrade --help`. |
| `10xbrain revert` | `--expected-revision`, `--force`, `--reason`, `--request-id`, `--slug`, `--source-id`, `--version-id` | Restore a page to an earlier version from its history (a new revision; history is kept). |
| `10xbrain routing-eval` | — | Run `10xbrain routing-eval --help`. |
| `10xbrain rules` | — | Subcommands: list, show, approve, check — Standing rules your agents load (also retire) |

### S

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain salience` | — | v0.29: pages ranked by emotional + activity salience |
| `10xbrain schema` | — | Run `10xbrain schema --help`. |
| `10xbrain search` | `--cursor`, `--fields`, `--include-meta`, `--limit`, `--match`, `--min-trust`, `--mode`, `--offset`, `--query`, `--recency`, `--return-unit`, `--return-window`, `--salience`, `--since`, `--snippet-chars`, `--source-id`, `--source-ids`, `--token-budget`, `--types`, `--until`, `--where` | Cheap hybrid search, no LLM expansion, top 20: exact tokens, names, field values. |
| `10xbrain search-by-image` | `--image-data`, `--image-mime`, `--image-path`, `--image-url`, `--limit`, `--offset`, `--query`, `--source-id` | Image-as-query retrieval. |
| `10xbrain search-exact` | `--after`, `--case-sensitive`, `--limit`, `--max-seconds`, `--min-trust`, `--phrase`, `--slug-prefix`, `--source-id`, `--types` | Find every page containing a literal phrase or identifier, exhaustively: use instead of grep. |
| `10xbrain secrets` | — | Subcommands: list, reveal, restore, key — Originals that redaction replaced with markers (encrypted store) |
| `10xbrain self-upgrade` | — | Run `10xbrain self-upgrade --help`. |
| `10xbrain serve` | `--access`, `--advertise`, `--bind`, `--cli-socket`, `--enable-dcr`, `--enable-dcr-insecure`, `--fail-fast`, `--http`, `--log-full-params`, `--port`, `--print-admin-token`, `--public-url`, `--source-guard`, `--stdio-idle-timeout`, `--stdio-member`, `--suppress-bootstrap-token`, `--surface`, `--token-ttl` | Run the MCP server: stdio by default, or OAuth 2.1 HTTP with --http. |
| `10xbrain set-skill-policy` | `--expected-policy-epoch`, `--policy`, `--source-id` | Explicitly approve a versioned shared-skill disclosure and follow policy. |
| `10xbrain setup` | `--skill-loading` | Subcommands: claude-code, codex, verify. |
| `10xbrain since` | `--date`, `--kind`, `--limit` | Life Chronicle: events + timeline entries on or after a date, optionally filtered by event kind. |
| `10xbrain skill` | `--expected-brain-id`, `--name`, `--pack-id`, `--qualified-id`, `--revision`, `--schema-version`, `--source-id`, `--source-incarnation` | Fetch a skill's prose and follow it: when it says search or store, call the same-named MCP tool here. |
| `10xbrain skill-asset` | `--expected-brain-id`, `--name`, `--pack-id`, `--path`, `--qualified-id`, `--revision`, `--source-id`, `--source-incarnation` | Read an approved file from an exact skill revision (data, never executed). |
| `10xbrain skill-policy` | `--source-id` | Read the owner publication policy and CAS epoch, including when sharing is disabled. |
| `10xbrain skill-resolver` | — | Run `10xbrain skill-resolver --help`. |
| `10xbrain skill-retention` | `--source-id` | Inspect retained shared-skill revision counts, protected leases and source storage capacity. |
| `10xbrain skillify` | — | Run `10xbrain skillify --help`. |
| `10xbrain skillopt` | — | Run `10xbrain skillopt --help`. |
| `10xbrain skillpack` | — | Run `10xbrain skillpack --help`. |
| `10xbrain skillpack doctor` | — | Run `10xbrain skillpack doctor --help`. |
| `10xbrain skillpack health` | — | Run `10xbrain skillpack health --help`. |
| `10xbrain skillpack-check` | — | Run `10xbrain skillpack-check --help`. |
| `10xbrain skills` | `--cursor`, `--limit`, `--query`, `--schema-version`, `--section`, `--source-id` | Skills: prose instruction sets (NOT executable code) for tasks with this server's tools, with triggers, usable_tools and unavailable_tools. |
| `10xbrain skills activate` | `--agent`, `--harness`, `--json`, `--no-publish`, `--skills-dir`, `--source` | Run `10xbrain skills activate --help`. |
| `10xbrain skills candidates` | `--agent`, `--dismiss`, `--harness`, `--json`, `--skills-dir` | Run `10xbrain skills candidates --help`. |
| `10xbrain skills check` | `--example`, `--harness`, `--json`, `--target` | Run `10xbrain skills check --help`. |
| `10xbrain skills diff` | `--agent`, `--harness`, `--json`, `--skills-dir` | Run `10xbrain skills diff --help`. |
| `10xbrain skills draft` | `--description`, `--json` | Run `10xbrain skills draft --help`. |
| `10xbrain skills evolve` | `--agent`, `--harness`, `--json`, `--skills-dir` | Run `10xbrain skills evolve --help`. |
| `10xbrain skills follow-dir` | `--dir`, `--enroll`, `--json`, `--leave`, `--source`, `--sync`, `--yes` | Run `10xbrain skills follow-dir --help`. |
| `10xbrain skills hooks` | `--batch`, `--json` | Run `10xbrain skills hooks --help`. |
| `10xbrain skills hooks run` | — | Run `10xbrain skills hooks run --help`. |
| `10xbrain skills index` | `--bundled`, `--catalog`, `--claude-plugins`, `--dir`, `--from-json`, `--harness`, `--json`, `--routing`, `--scope`, `--session`, `--shadow` | Run `10xbrain skills index --help`. |
| `10xbrain skills index build` | — | Run `10xbrain skills index build --help`. |
| `10xbrain skills index remove` | — | Run `10xbrain skills index remove --help`. |
| `10xbrain skills index status` | — | Run `10xbrain skills index status --help`. |
| `10xbrain skills library` | `--json`, `--out` | Run `10xbrain skills library --help`. |
| `10xbrain skills personal-source` | `--disable`, `--enable`, `--json`, `--path`, `--revoke-source`, `--source`, `--yes` | Run `10xbrain skills personal-source --help`. |
| `10xbrain skills pin` | `--brief`, `--catalog`, `--class`, `--every-turn`, `--json`, `--line` | Run `10xbrain skills pin --help`. |
| `10xbrain skills pin add` | — | Run `10xbrain skills pin add --help`. |
| `10xbrain skills pin list` | — | Run `10xbrain skills pin list --help`. |
| `10xbrain skills pin remove` | — | Run `10xbrain skills pin remove --help`. |
| `10xbrain skills resolve` | `--catalog`, `--exclude`, `--expect-catalog`, `--explain-target`, `--fail-open`, `--harness`, `--input-json`, `--json`, `--load-hint`, `--min-match`, `--names-only`, `--previous`, `--reset-session`, `--session`, `--shadow`, `--shadow-log`, `--text`, `--top-gate`, `--top-k` | Run `10xbrain skills resolve --help`. |
| `10xbrain skills retire` | `--agent`, `--harness`, `--json`, `--no-publish`, `--skills-dir` | Run `10xbrain skills retire --help`. |
| `10xbrain skills save-dir` | `--agent`, `--harness`, `--json`, `--saver`, `--skill`, `--skills-dir` | Run `10xbrain skills save-dir --help`. |
| `10xbrain skills saved` | `--json`, `--pending`, `--saver` | Run `10xbrain skills saved --help`. |
| `10xbrain skills saves` | `--after`, `--harness`, `--json`, `--limit`, `--refresh` | Run `10xbrain skills saves --help`. |
| `10xbrain skills share` | `--agent`, `--approve`, `--dry-run`, `--expect-hash`, `--harness`, `--json`, `--list`, `--pack`, `--reason`, `--reject`, `--show`, `--skills-dir`, `--source`, `--status`, `--to`, `--yes` | Run `10xbrain skills share --help`. |
| `10xbrain skills undo` | `--agent`, `--force`, `--harness`, `--json`, `--no-publish`, `--skills-dir`, `--to` | Run `10xbrain skills undo --help`. |
| `10xbrain skills versions` | `--agent`, `--harness`, `--json`, `--skills-dir` | Run `10xbrain skills versions --help`. |
| `10xbrain skills-loop` | — | Run `10xbrain skills-loop --help`. |
| `10xbrain smoke-test` | — | Run `10xbrain smoke-test --help`. |
| `10xbrain sources` | — | Subcommands: list, add, remove, archive, restore, archived, +2 more. |
| `10xbrain stats` | `--by`, `--collapse-aliases`, `--since` | Brain statistics (page count, chunk count, etc.) — remote callers see counters confined to their source grant. |
| `10xbrain status` | `--deadline-ms`, `--delete`, `--enable`, `--fast`, `--funnel`, `--json`, `--section` | One-screen operational snapshot: sync, cycle, locks, workers, queue and autopilot. |
| `10xbrain storage` | — | Subcommands: status — Storage tier status and health |
| `10xbrain storage-find` | `--limit`, `--query`, `--status`, `--store` | Find archived items on the storage shelf (files moved to B2, Supabase Storage, S3 and similar) by a plain phrase, such as "the October Gmail dataset". |
| `10xbrain storage-get` | `--id` | Read one card from the storage shelf by id: what the item is, every stored copy (store, bucket, path, restic repository and snapshot, size, hash, when verified), the original path, why it was archived, the restore form (restore.skill and restore.args, run by the agent's own restore skill; cards carry no commands or credentials), past restores, who registered it, and its revision. |
| `10xbrain storage-list` | `--limit`, `--offset`, `--on-source-machine`, `--status`, `--store` | List cards on the storage shelf, sorted by id, optionally filtered by store, status or whether a copy is still on the source machine. |
| `10xbrain storage-register` | `--card` | Register a new card on the storage shelf after an archive is verified. |
| `10xbrain storage-update` | `--expected-revision`, `--id`, `--patch`, `--restored-to`, `--restored-verified` | Change a card on the storage shelf: patch replaces the named top-level fields (validated like a new card), and restored_to records a restore (newest first; status becomes restored). |
| `10xbrain sweep` | — | Run `10xbrain sweep --help`. |
| `10xbrain sync` | — | Git-to-brain incremental sync |
| `10xbrain sync-brain-skills` | `--acknowledgment`, `--enrollment-epoch`, `--installation-id` | Get a complete authorized shared-skills view and optionally record an own issued-batch delivery acknowledgment. |
| `10xbrain synthesize` | `--question`, `--since`, `--until` | [EXPENSIVE / SLOW: LLM calls] Cited answer to a broad question across pages. |

### T

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain tag` | `--expected-revision`, `--force`, `--request-id`, `--slug`, `--tag` | Add one tag to a page (idempotent). |
| `10xbrain tags` | `--slug` | List the tags on one page. |
| `10xbrain takes` | — | Run `10xbrain takes --help`. |
| `10xbrain takes-calibration` | `--bucket-size`, `--holder` | Calibration curve: resolved correct/incorrect bets binned by stated weight; observed vs predicted per bucket. |
| `10xbrain takes-list` | `--active`, `--holder`, `--kind`, `--limit`, `--min-trust`, `--offset`, `--page-slug`, `--resolved`, `--sort-by` | List takes (typed/weighted/attributed claims) filtered by holder/kind/active/etc. |
| `10xbrain takes-scorecard` | `--domain-prefix`, `--group-by`, `--holder`, `--min-n`, `--since`, `--until` | Calibration scorecard for resolved bets: counts, accuracy, Brier (correct ∨ incorrect only), partial_rate. |
| `10xbrain takes-search` | `--limit`, `--min-trust`, `--query` | Keyword search across takes (pg_trgm similarity over claim text) |
| `10xbrain telemetry` | — | Opt-in usage telemetry: off unless you say yes; show prints what is sent |
| `10xbrain think` | — | Multi-hop cited synthesis across pages + takes + graph |
| `10xbrain timeline` | `--after`, `--before`, `--limit`, `--min-trust`, `--since`, `--slug`, `--source-id`, `--source-ids`, `--until` | Get timeline entries for a page, optionally filtered by date window. |
| `10xbrain timeline-add` | `--date`, `--detail`, `--expected-revision`, `--force`, `--request-id`, `--slug`, `--source`, `--summary` | Append a dated timeline entry (replays no-op; Timeline section needs no call). |
| `10xbrain transcripts` | — | v0.46: import agent session logs + chat exports (local-only) |
| `10xbrain trust` | — | Run `10xbrain trust --help`. |

### U

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain unlink` | `--from`, `--link-source`, `--link-type`, `--request-id`, `--to` | Remove a link between two pages (optionally only one link_type or link_source). |
| `10xbrain untag` | `--expected-revision`, `--force`, `--request-id`, `--slug`, `--tag` | Remove one tag from a page. |
| `10xbrain upgrade` | — | Self-update |
| `10xbrain usage` | — | Box-local multi-harness usage, spend, and prompt-cache ledger (~/.tenxbrain/usage.sqlite) |

### V

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain value` | — | What your brain holds and has done for you, as counts |
| `10xbrain volunteer-context` | `--days`, `--max-pages`, `--min-confidence`, `--min-trust`, `--prior-context`, `--session-id`, `--source-ids`, `--stats`, `--turn`, `--window` | Push-based context: volunteer brain pages relevant to a rolling conversation window WITHOUT being asked. |

### W

| Command | Flags | Summary |
| --- | --- | --- |
| `10xbrain waiting` | — | Who is waiting on you, what you promised, context to respond |
| `10xbrain wakeshift` | — | Run `10xbrain wakeshift --help`. |
| `10xbrain wanted` | `--count-only`, `--limit`, `--offset`, `--source-id` | Link targets that have no page yet, most-referenced first: each was written as a link but its page does not exist, so no edge exists. |
| `10xbrain watch` | — | Push-based context: pipe conversation turns in, volunteered brain pages stream out (#2095) |
| `10xbrain whoami` | — | Your identity: transport, scopes and, over OAuth, client, source_id and federated_read. |
| `10xbrain whois` | `--query`, `--source-id`, `--types` | Exact identity lookup: entity pages whose email, phone, title or declared alias equals an email address, phone number or name, ignoring case, accents and quotes; phones compare in one canonical form (+, country code, digits). |
| `10xbrain whoknows` | — | Run `10xbrain whoknows --help`. |
| `10xbrain works` | — | Manage first-party published works catalog (alias: published-works) |
| `10xbrain write-conflicts` | `--cursor`, `--limit`, `--source-id` | Pages whose writes keep ending in a source_changed conflict, grouped by slug. |
| `10xbrain write-request` | `--applied`, `--request-id` | Your write's receipt by request_id (after write_pending or a lost reply). |
| `10xbrain write-requests` | `--before`, `--limit`, `--source-id` | Your write receipts in one source, newest first (for a lost request_id). |

## Contracted JSON fields

| Command | Field |
| --- | --- |
| `10xbrain bundled-skill --json` | `.skills_root` |
| `10xbrain skills resolve --json` | `.block` |
| `10xbrain skills resolve --json` | `.no_skill` |
| `10xbrain skills resolve --json` | `.suggestions[].id` |

## Config key namespaces

All 584 contracted configuration keys grouped by namespace (read/write via `10xbrain config get <key>` and `10xbrain config set <key> <value>`; full list in [`docs/contracts/public-surface.json`](contracts/public-surface.json)).

| Namespace | Keys |
| --- | ---: |
| (top-level) | 47 |
| `access.*` | 6 |
| `agent.*` | 7 |
| `ai.*` | 2 |
| `apple.*` | 1 |
| `apple_contacts.*` | 6 |
| `autopilot.*` | 1 |
| `backup.*` | 3 |
| `brain.*` | 2 |
| `chronicle.*` | 6 |
| `consent.*` | 2 |
| `content_sanity.*` | 8 |
| `context.*` | 5 |
| `conversation_parser.*` | 1 |
| `cycle.*` | 20 |
| `dedupe.*` | 3 |
| `derive.*` | 1 |
| `doctor.*` | 4 |
| `dream.*` | 40 |
| `embed.*` | 6 |
| `emotional_weight.*` | 2 |
| `entity.*` | 4 |
| `entity_identity.*` | 1 |
| `eval.*` | 2 |
| `extraction.*` | 1 |
| `facts.*` | 21 |
| `feedback.*` | 9 |
| `fences.*` | 5 |
| `fts.*` | 1 |
| `generations.*` | 6 |
| `google.*` | 1 |
| `google_contacts.*` | 1 |
| `health.*` | 1 |
| `hooks.*` | 1 |
| `identity.*` | 1 |
| `import.*` | 2 |
| `ingestion.*` | 5 |
| `integrations.*` | 1 |
| `learning.*` | 1 |
| `ledger.*` | 1 |
| `line_grammar.*` | 3 |
| `link_resolution.*` | 2 |
| `loops.*` | 5 |
| `maintenance.*` | 2 |
| `mcp.*` | 14 |
| `memory.*` | 10 |
| `mentions.*` | 9 |
| `migrate.*` | 1 |
| `models.*` | 25 |
| `oauth.*` | 2 |
| `orphans.*` | 2 |
| `pages.*` | 3 |
| `people.*` | 3 |
| `persistence.*` | 45 |
| `planner.*` | 2 |
| `pricing.*` | 1 |
| `proposals.*` | 6 |
| `propose.*` | 8 |
| `purge.*` | 1 |
| `push.*` | 1 |
| `put_page.*` | 1 |
| `recall.*` | 3 |
| `rules.*` | 1 |
| `schema.*` | 1 |
| `search.*` | 97 |
| `secrets.*` | 2 |
| `self_upgrade.*` | 11 |
| `serve.*` | 2 |
| `shared_skills.*` | 5 |
| `skillopt.*` | 4 |
| `skillpack.*` | 1 |
| `skills.*` | 10 |
| `sources.*` | 4 |
| `spend.*` | 1 |
| `storage.*` | 1 |
| `sync.*` | 27 |
| `takes.*` | 3 |
| `think.*` | 6 |
| `transcripts.*` | 9 |
| `trust.*` | 2 |
| `value.*` | 1 |
| `versions.*` | 2 |
| `visibility.*` | 1 |
| `wanted_pages.*` | 2 |
| `write_gate.*` | 3 |
| `writer.*` | 1 |

## Exit codes

Summary of all 1010 registered error codes in [`docs/contracts/public-surface.json`](contracts/public-surface.json). See [error codes guide](guides/error-codes.md) and [error codes catalog](reference/error-codes-catalog.md) for per-code recovery guidance.

| Exit code | Count | Registered codes |
| ---: | ---: | --- |
| 0 | 3 | `maintenance_disabled`, `maintenance_owned_by_autopilot`, `maintenance_owned_by_serve` |
| 1 | 927 | `absent_from_worktree`, `access_command_failed`, `access_denied_test_user`, `access_env_missing`, `access_identity_unavailable`, +922 more |
| 2 | 38 | `creds_already_exists`, `creds_env_missing`, `creds_input_invalid`, `creds_secret_empty`, `creds_stdin_tty`, +33 more |
| 3 | 21 | `access_labelled_only_owner`, `bulk_purge_aborted`, `confirmation_required`, `downgrade_blocked_deferred_writes`, `enforced_member_refused`, +16 more |
| 4 | 1 | `push_unconfirmed` |
| 10 | 1 | `write_pending` |
| 11 | 4 | `atom_drain_incomplete`, `generation_fenced`, `generation_live_conflict`, `graduation_drain_timeout` |
| 12 | 4 | `maintenance_backpressure`, `write_capacity_backpressure`, `write_quota_exhausted`, `write_quota_insufficient` |
| 13 | 1 | `pending_verify` |
| 14 | 1 | `bootstrap_cleanup_pending` |
| 16 | 1 | `host_upgrade_required` |
| 17 | 1 | `doctor_alert_act` |
| 18 | 1 | `doctor_alert_unknown` |
| 69 | 1 | `serve_unhealthy_exit` |
| 75 | 2 | `graduation_in_progress`, `migrations_running` |
| 124 | 1 | `timeout` |
| 130 | 2 | `interrupted`, `seed_interrupted` |
