# Standalone MCP Relay Surface (`10xbrain relay`)

The standalone `10xbrain relay` surface (`surface: "relay"`, `POST /relay/mcp`) lets constrained child or companion devices exchange structured workflow intents with a parent harness without ever touching the owner's `BrainEngine`, `/mcp`, or `/oauth/*` endpoints.

**Say to your agent:** *"Start the isolated 10xBrain MCP relay on my home Wi-Fi, mint a token for Leo's tablet, and verify isolation with the release-SHA canary."*

**Say to your agent:** *"Run the OpenClaw relay listener against my local GHome triage directory so parent approvals reconcile automatically."*

**Say to your agent:** *"Refresh and Ed25519-sign the YouTube watch catalog for child profile leo so the tablet needs no YouTube API key."*

## Security & Isolation Architecture

- **Zero BrainEngine or Rust coupling:** `10xbrain relay` is a `pre-connect` command backed by its own mode-`0600` `bun:sqlite` WAL database (`~/.tenxbrain/relay/relay.sqlite`, configurable via `TENX_RELAY_DB_PATH` or optional `TENX_RELAY_POSTGRES_URL`). It never imports `BrainEngine`, `src/core/operations.ts`, or `MCP_SURFACES`.
- **Disjoint 6-tool surface:** Only `POST /relay/mcp` responds on the relay listener, exposing exactly `relay_capabilities`, `relay_send`, `relay_poll`, `relay_history`, `relay_result`, and `relay_cancel` matching `docs/contracts/bobochang-relay-v1.schema.json`. Unknown methods (`resources/*`, `prompts/*`, `completion/*`) return JSON-RPC `-32601`; `whoami` and owner tools return `-32602`.
- **Transport fencing:** Rejects browser `Origin` and browser Fetch Metadata headers (`403`, while permitting stock Node 24 `fetch` standalone `Sec-Fetch-Mode: cors` with no `Origin` or other `Sec-Fetch-*` headers), validates `Host` against bound addresses, forbids `Mcp-Session-Id` (`400`), enforces `Accept: application/json, text/event-stream` (`406`), caps request bodies at `32768` bytes (header and streaming byte counter), and applies pre-auth and per-token rate limits.
- **Token-derived identity:** Distinct bearer tokens (`10xbrain_rl_...`) are minted per `(device_id, child_id)`, stored as SHA-256 hashes, verified in constant time, and derive `caller_id` and `child_id` server-side on every tool call. Cross-child reads, cancels, and replies return a uniform authorization error.
- **Unix-socket upstream control plane:** Upstream adapters connect over a mode-`0600` Unix domain socket inside a mode-`0700` directory (`~/.tenxbrain/relay/upstream.sock`) authenticated by a mode-`0600` 32-byte shared secret. The LAN HTTP listener never exposes upstream endpoints.
- **Fail-closed secret masking:** Inbound and outbound payloads pass through an iterative secret, URL-credential, environment-needle, and host-path scanner that rejects matches fail-closed without echoing previews.

## Quickstart

```bash
# 1. Mint per-device tokens for each child profile
10xbrain relay token mint --device ipad-leo --child leo --role kid_agent
10xbrain relay token mint --device ipad-maya --child maya --role kid_agent

# 2. Run the release-SHA isolation canary for the deployment config (unlocks bobochang.ask_dad.note.v1 on pass)
10xbrain relay canary

# 3. Start the isolated LAN relay listener (uses the same default home-network host and port 8719;
#    pass identical --host/--port/--allow-public-bind flags to canary, serve, and status when customizing)
10xbrain relay serve

# 4. Run the deterministic non-LLM OpenClaw / GHome triage listener + resolved.json reconciler
#    (add --policy-file <path> to enable deterministic schedule/chore/rewards/games policy responses)
10xbrain relay listen --harness openclaw --ghome-dir ~/.tenxbrain/relay/ghome

# 5. Refresh and Ed25519-sign a child watch catalog (set TENX_RELAY_YOUTUBE_API_KEY when using --require-mfk or --min-duration)
10xbrain relay catalog-refresh \
  --child leo \
  --age-band 6-8 \
  --channels UCaaaaaaaaaaaaaaaaaaaaaa \
  --daily-limit 45
```

## GHome `resolved.json` Reconciliation & Undo Window

`10xbrain relay listen` routes parent-approval intents (`youtube.channel_request`, `chore.checkin`, `reward.redeem`, `watch_digest.submit`, `crisis.alert`, and inert plain-text `ask_dad.note`) into `binary_decision` triage cards tagged `untrusted_external: true` with server-minted `queue_id: "bobochang:<op_id>"`.

Because parent triage supports a 10-minute undo window (`undoable_until`) and non-fatal sync callbacks:

- Resolutions observed inside `undoable_until` stay `awaiting_parent` until the undo window expires and a fresh read confirms the decision was not undone.
- Undone or reopened rows invalidate the prior generation cleanly and remain `awaiting_parent`.
- Delegated decisions (`decision: "delegated"`) stay `awaiting_parent`.
- Push callbacks from `triage.bobochangDecisionSyncCommand` (or `decisionSyncCommand`) can invoke `10xbrain relay sync-decision --file <json>` (optionally with `--resolved-path` and `--policy-file`), sharing the exact same state machine as the periodic reconciler. Approved chore check-ins settle atomically against the per-child SQLite star ledger with calendar-day streaks, and `bobochang.rewards.balance.v1` reads live totals from the same ledger.

## Additive Companion Intents (v1.1)

Without modifying the frozen v1.0.0 schema or 6-tool surface, `10xbrain relay` also supports four additive companion intents stored strictly in standalone `~/.tenxbrain/relay/relay.sqlite` with zero owner-brain access:

- **`bobochang.youtube.video_permission.v1`:** Accepts written or on-device transcribed video requests (zero raw audio bytes), runs a deterministic isolated policy evaluator that NEVER auto-approves `high`, `blocked`, `profanity_excessive`, `dangerous_activity`, `inappropriate_mature`, or `violence` items, immediately declines hard-blocked (`blocked` / `dangerous_activity`) items with a parent-PIN override requirement (`--pin-verified`), approves intelligible low-risk requests immediately with a 10-minute undoable audit entry and GHome audit card, and escalates medium-risk or uncertain requests to parent triage with custom `reply_message` propagation (`10xbrain relay sync-decision --bobochang-decision ... --decided-by ... --reply-message ... --video-id ... [--pin-verified]`). Because `safety_scan` is supplied by the paired companion device while intelligibility is re-scored server-side, parents can set `video_permission_ai_enabled.<child_id>: false` in the private relay policy file to disable instant AI approval and route non-hard-blocked requests to manual parent triage regardless of client flags (hard-blocked items still decline immediately and require `--pin-verified` to override). All five additive v1.1 tables live in `relay.sqlite` under `schema_version = 1` (`additive_schema_version = 2`) so rolling back to a v1.0 binary keeps the database readable.
- **`bobochang.activity.detailed_digest.v1`:** Validates, sanitizes, and stores per-child watch, interaction, emerging-interest, and blocked-moderation digests in `relay_activity_digests`, emits an inert plain-text parent digest card, and exposes window-filtered queries via `10xbrain relay digest-list --child child-a [--since <iso>] [--until <iso>] [--limit <1..100>] --json`.
- **`bobochang.homework.sync.v1`:** Accepts sanitized per-child assignment snapshots (`url_redacted: true`, no URL field or secrets) via `10xbrain relay homework-push --file homework.json [--direct]` (owner-only Unix IPC socket by default, or direct SQLite with `--direct`), serves per-child snapshots over `relay_send`, and records kid completion check-ins without downgrading `verified_done` items.
- **`bobochang.karma.sync.v1`:** Syncs per-child conscientious-citizen karma scores, 9 PM bedtime streaks, tomorrow watch bonuses, and daily meal counts with strict token-derived `child_id` enforcement and zero meal photo bytes accepted.
