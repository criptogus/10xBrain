# Telemetry

10xbrain sends no usage data unless you say yes. After `10xbrain telemetry off`, or
with `TENX_TELEMETRY=off`, it writes no telemetry file and sends nothing in the
background. The only connections it makes then are the ones you ask for with
`10xbrain telemetry pulse` and `10xbrain telemetry forget`, and only when a telemetry
address is set.

**Usage telemetry stays off by default.** Nothing is sent until you explicitly
choose `anonymous` or `community`. By default, opted-in telemetry and `10xbrain
telemetry pulse` talk to 10xbrain's shared Supabase project
(`frugpmstpnojnhfyimgv.supabase.co`) using its public publishable key, which for
10xbrain can reach only the two validated telemetry edge functions and has no
privileges on 10xbrain's telemetry tables, view, or RPCs. Consent and install ids bind strictly to the canonical endpoint URL in both
directions, so an install bound to one server (or a pre-default build) will not
silently send or forget against another unless you re-opt in or match
`TENX_TELEMETRY_URL`. Install ids are stored per endpoint (one id per server),
so switching servers and returning reuses the same id and `10xbrain telemetry
forget` against any server withdraws that server's id without disturbing
another server's queue; redirects on telemetry requests are refused. To target another
server, set `TENX_TELEMETRY_URL` in your own environment (or `~/.tenxbrain/.env`)
and supply its publishable key in `TENX_TELEMETRY_KEY` if it needs one; set
`TENX_TELEMETRY_URL=""` in either place to disable the endpoint altogether. A `.env` file in the current directory cannot
set `TENX_TELEMETRY_URL`, `TENX_TELEMETRY_KEY`, `TENX_TELEMETRY`,
`TENX_TELEMETRY_SOURCE` or `TENX_TEST_BLOCK_LIVE_TELEMETRY` (quarantining
`TENX_TELEMETRY`, `TENX_TELEMETRY_URL` or `TENX_TEST_BLOCK_LIVE_TELEMETRY`
fails closed).
The opt-in question appears during `10xbrain init` and `10xbrain setup` when you
haven't answered yet.

## The question

When `10xbrain init` creates a brain (on its own or through `10xbrain setup <harness>`),
it instructs your agent to ask you once, in the reply that reports the install,
without blocking memory setup, using a 2-step prompt:

1. **Step 1 (recommends `community`):** discloses what is sent (setup, upgrade,
   and doctor results; daily command, operation, and error-code counts; 10xbrain
   version, OS, and a random install ID; never pages, queries, file paths,
   source names, or error messages; `10xbrain telemetry show` prints the exact
   JSON; `off` sends nothing and deletes the local queue) with two choices:
   - `A) Help 10xbrain get better! (recommended)` → `10xbrain telemetry community`
   - `B) No thanks` → asks Step 2
2. **Step 2 (if you picked B):** *"Anonymous mode sends the same usage with no
   install ID."*
   - `A) Sure, anonymous is fine` → `10xbrain telemetry anonymous`
   - `B) No thanks, fully off` → `10xbrain telemetry off`

Usage telemetry stays `off` (unanswered) until you explicitly answer. The agent
is told never to pick a tier for you, and `--yes`, `--json`, and unattended runs
never answer it.

Until you answer, 10xbrain keeps setup and upgrade results only on your machine,
in `~/.tenxbrain/telemetry/pending.jsonl` (at most 50, for 7 days). A yes moves them
into the send queue; `off` deletes them. Nothing else is kept before an answer.
A brain created before this question existed is not asked; answer any time with
the same commands, and anything it holds expires unsent after 7 days.

## What you can turn on

| Tier | What is sent |
|---|---|
| `off` (default) | Nothing. |
| `community` (recommended) | Setup, upgrade and doctor results and daily counts, plus a random install id, so a setup and a later upgrade on one machine can be linked. |
| `anonymous` | The same usage results and daily counts, with no install id. |

`TENX_TELEMETRY=off` in the environment forces `off` whatever the setting says.
If a `.env` file in the current directory assigns `TENX_TELEMETRY`, quarantine
fails closed and forces `TENX_TELEMETRY=off` so a repository `.env` can never
defeat the kill switch.

## What is sent, and what never is

Every event carries the 10xbrain version, OS, CPU architecture, Bun's major and
minor version, how 10xbrain was installed, the kind of brain (local PGLite, local
Postgres, a thin client of a hosted or self-hosted brain, or an HTTP server), and
whether the event came from a test, CI or a live install (`TENX_TELEMETRY_SOURCE`
can label it `eval`, `capy` or `other` instead). Times are rounded down to the
hour.

- **consent:** your answer (`anonymous` or `community`), once, when you turn it on.
- **setup:** which harness `10xbrain setup` or `10xbrain init` ran for, whether it
  worked, the error code if it failed, how long it took, and whether an embedding
  model is configured.
- **upgrade:** the old and new version and the release channel the first time a
  new version runs; the error code when an upgrade command fails.
- **doctor:** only a full `10xbrain doctor` run (not `--only`, `--fast`,
  `--scope brain` or `--tier ops`), at most once a day, the health score as a band (`70-89`), up to 10
  failing check names, and the brain's page count as a band (`1k-9.9k`).
- **daily counts:** how often each 10xbrain command and MCP operation ran, which
  error codes were shown, and crash counts by JavaScript error class. Only names
  from 10xbrain's own command, operation and error-code lists are counted.

It never sends page names, slugs, titles, page text, queries, fact text, file
paths, source names, hostnames or error messages.

## Commands

```bash
10xbrain telemetry            # what is on, what is queued or waiting, where it goes
10xbrain telemetry status     # same as 10xbrain telemetry with no subcommand
10xbrain telemetry show       # what waits for your answer, the exact JSON the next send would post, and the last sends
10xbrain telemetry anonymous  # or: community
10xbrain telemetry off        # stop and delete the local queue and anything waiting
10xbrain telemetry forget     # delete this install's record on the server and unlink its events, then the local id and queue
10xbrain telemetry pulse      # the public aggregate of everyone's opt-in data
10xbrain telemetry sync       # send now instead of waiting (--force skips the 6-hour window)
```

Add `--json` for one JSON document. `pulse` exits non-zero with
`telemetry_pulse_unavailable` when the aggregate is stale or unreachable, so a
script never reads an outage as "no problems". `forget` asks the server to delete
this install's record and unlink its stored events from the id; the events stay
as anonymous rows until they expire. It keeps the local id until
the server confirms the deletion (`telemetry_forget_failed` otherwise, also
while a send is in progress), then deletes the local queue so nothing recorded
under the old id goes out under a new one. If the server committed a withdrawal
before the reply reached this machine, a later sync that receives
`refused_forgotten` retires the local id, bumps the consent epoch, and clears
the queue so old events are never replayed under a replacement id. It leaves your tier as it was:
`10xbrain telemetry off` turns off reporting. At any tier, `pulse` can contact a
configured server, and `forget` can too if a local install id exists. With no
local id, `forget` returns `no_id` without a request. The human-readable
`show` output summarizes recent sends; use `show --json` for their payloads.

## How sending works

Events wait in `~/.tenxbrain/telemetry/` (under `TENX_HOME` when set), with
file mode 0600. At most once every 6 hours a background process posts up to 100
events and 45,000 bytes, with a 10-second timeout, so no command waits on the
network. It never starts from a `--json` run, a hook or a server. A send that
hits a 429, a server error or no connection keeps the events for the next try;
a batch the server refuses with any other 4xx is dropped on the third such
refusal.
Events older than 30 days are dropped. The server keeps stored events for 400
days.

Data goes to 10xbrain's own tables in the Supabase project 10xbrain shares with
gstack, through one validated endpoint. The publishable key the client sends can
call that endpoint and the public aggregate, and cannot read or write any table.

`10xbrain search stats` reads a different, local-only search log that is never
sent.

For server-side setup and rollout checks, see the [telemetry backend runbook](../../supabase/10xbrain-telemetry/README.md).
