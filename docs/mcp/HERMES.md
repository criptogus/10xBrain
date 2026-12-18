# Connect 10xBrain to Hermes

> This page is the MCP-registration reference for Hermes (the NousResearch
> `hermes-agent`). For the full brain install — CLI, engine, skills, dream
> cycle — follow [INSTALL_FOR_AGENTS.md](../../INSTALL_FOR_AGENTS.md) first;
> this page wires the finished brain into Hermes over stdio MCP.

Hermes spawns `10xbrain serve` as a local stdio subprocess. No server, no tunnel,
no token needed. Works with both PGLite and Supabase engines. No machine that
stays online? Hosted 10xBrain at [10xbrain.io](https://10xbrain.io/?ref=hermes-md) is always on.

## Register (recommended)

```bash
10xbrain setup hermes        # a release binary: ~/.local/bin/tenxbrain setup hermes
```

Setup registers 10xbrain through Hermes's own CLI: it runs `hermes mcp add`
(answering its prompts), reads the entry back from `$HERMES_HOME/config.yaml` and
checks it with `hermes mcp test 10xbrain`. Hermes's file tools refuse an agent's edit
of `config.yaml` ("Agent cannot modify security-sensitive configuration"), so
an agent should run setup rather than edit the file. Setup finds `hermes` on PATH
or where Hermes's installer puts it (`~/.local/bin/hermes`,
`$HERMES_HOME/hermes-agent/venv/bin/hermes`); with neither it prints the
`hermes mcp add` command to run where Hermes is installed (the
[by-hand command](#register-by-hand) works too). An `mcp_servers.tenxbrain` entry
setup did not write (a hosted URL, say) is left alone, `--dry-run` previews and `--remove` runs `hermes mcp remove 10xbrain`.
A rerun updates 10xbrain's own entry and keeps its member binding
(`--stdio-member`), its connect timeout and, when `TENX_HOME` is unset, the
brain it already points at. On Hermes 1.x builds whose `hermes mcp add` rejects
`--connect-timeout`, setup retries without the flag and applies `connect_timeout`
with `hermes config set mcp_servers.<name>.connect_timeout <timeout>` (leaving
Hermes's default when the server name contains `.`). An entry of 10xbrain's that carries other settings, or
environment variables beyond `TENX_HOME`, is left alone too (setup says which;
no stored value goes on a command line). If an update of an enabled entry fails,
setup puts the previous entry back with `hermes config set`; any failed
registration exits 1.
Hermes rewrites `config.yaml` as plain YAML, dropping comments, so setup sets its
marked hook block aside around the call and puts it back. Then start a new session.

### Register by hand

```bash
printf 'Y\n' | hermes mcp add 10xbrain --env TENX_HOME=$HOME --connect-timeout 60 --command $(which 10xbrain) --args serve --surface starter --advertise verbs
```

With a release binary, put `~/.local/bin/tenxbrain` in place of `$(which 10xbrain)`.
On Hermes 1.x builds that reject `--connect-timeout`, omit `--connect-timeout 60`
and run `hermes config set mcp_servers.tenxbrain.connect_timeout 60` afterward.
The tool list shows the seven memory verbs (`recall`, `remember`, `entity`, …)
plus `request_tools`; every other operation stays callable, and `request_tools`
lists it and returns its schema. Drop `--advertise verbs` to list every
operation.

`hermes mcp add` performs a real MCP handshake and tool discovery at add time,
then prompts `Enable all N tools? [Y/n/select]:`. Three gotchas, all observed:

- **`--args` must be the LAST option.** Everything after it — including a
  misplaced `--env` — is swallowed into the server argv. To pass several
  environment variables, list them all after ONE `--env` flag
  (`--env A=1 B=2`); repeating the flag replaces the earlier values and the
  server is saved disabled when its handshake then fails. Put `--env` and
  `--connect-timeout` before `--command`, exactly as above.
- **Pipe the `Y` in non-interactive contexts.** EOF on the enable-tools prompt
  prints `Cancelled.` and saves nothing. The piped `Y` saves the server with
  all tools enabled.
- **The exit code is 0 even on connection failure or cancel.** Never assert on
  `mcp add`'s exit status — verify with `hermes mcp list` and
  `hermes mcp test 10xbrain` (below).

## Brain-first instructions

Registering the MCP server only makes the tools available. Agents seldom call a
brain nobody told them about, so `10xbrain setup hermes` also adds the brain-first
rule (`--instructions-only` does only this part, leaving MCP alone).

It writes one short marked block into `$HERMES_HOME/SOUL.md` (default `~/.hermes/SOUL.md`), after your identity
text, which stays first and unchanged: before answering any turn,
search the brain first, read the best hit, fill gaps with other tools, apply your own
access rules, then finish the task. Text outside the markers is never touched, a
re-run upgrades the block in place, `--dry-run` previews it,
`--no-instructions` opts out (and is remembered) and `--remove` takes it out.
`10xbrain doctor` warns when the block is missing or out of date. Setup never
creates `SOUL.md`: Hermes uses a non-empty one instead of its default identity,
so start Hermes once (it seeds the file) or write your identity there first.

The same rule also rides every turn. Setup appends a marked `pre_llm_call` shell
hook to `$HERMES_HOME/config.yaml` and records its approval in Hermes's
`shell-hooks-allowlist.json` for that exact command:

```yaml
hooks:
  pre_llm_call:
    - command: "/bin/echo '{\"context\":\"10xBrain: before answering this turn, check 10xBrain first ...\"}'"
      timeout: 10
```

The command is self-contained: it echoes the rule as Hermes's `{"context": ...}`
wire shape, starts no 10xbrain process and needs no path on the Hermes host but
`/bin/echo`. Hermes appends that context to each user message, so the rule
reaches the model next to the turn instead of only in the system prompt. Text
outside the markers is never touched, and a re-run after an upgrade rewrites the
command and moves its approval. When config.yaml already has a `hooks:` section,
setup prints the entry to add yourself instead; approve it when Hermes asks (or
set `HERMES_ACCEPT_HOOKS=1`). `hermes hooks doctor` checks it: setup runs it
when `hermes` is on PATH and exits non-zero with `turn_hook_not_loaded` when the
hook is not healthy ([repair](../guides/repair.md#turn-hook-not-loaded)).
`--no-instructions` and `--remove` take the hook and its approval out.

Hermes lists 10xbrain's tools only inside `tool_search`'s description, so with an
MCP connection the rule also names them (`mcp__10xbrain__recall`, `mcp__10xbrain__entity`
and the rest) and says to find them with `tool_search`.

Harness opt-in (request `_meta.include_meta: true` or `_meta.hot_memory: "on"`)
attaches `_meta.brain_hot_memory`, which can include other sessions' facts; see
[the channel's contract](../protocol/MCP_META_CHANNELS.md#brain_hot_memory).

## Direct config (equally supported)

The add command writes an `mcp_servers` block into `$HERMES_HOME/config.yaml`
(default `~/.hermes/config.yaml`). You can write it yourself instead:

```yaml
mcp_servers:
  10xbrain:
    command: 10xbrain
    args:
      - serve
      - --surface
      - full
      - --advertise
      - verbs
    env:
      TENX_HOME: /home/alice-example
    connect_timeout: 60.0
    enabled: true
```

To remove 10xbrain, delete this block (or set `enabled: false` to disable
without losing the config).

## Always-loaded core memory

Hermes does not read MCP server instructions, so core memory
([guide](../guides/core-memory.md)) reaches it through a project context file:

```bash
10xbrain compile-context --target hermes --include-core
```

This writes `.hermes.md` at the git root and adds it to the repository's local
exclude file (`.git/info/exclude`), so it is never committed. Rerun it after
core changes; `10xbrain doctor` names a stale copy.

## Verify

```bash
hermes mcp list           # table row: 10xbrain ... ✓ enabled
hermes mcp test 10xbrain    # exits 0 and prints the discovered tool list
```

Then one real round-trip:

```bash
hermes -z "ask my 10xbrain brain: what did I import most recently?"
```

`hermes -z` prints the final answer on stdout (benign notices may appear on
stderr). Inside Hermes, 10xbrain's tools appear namespaced as
`mcp__10xbrain__<tool>` (e.g. `mcp__10xbrain__search`; Hermes releases before July 2026
used `mcp_10xbrain_<tool>`).

## Headless auth + model pin

For cron jobs, CI, or any non-TTY run, Hermes needs a provider key and a
default model configured without the interactive picker:

- Put the key in `$HERMES_HOME/.env`:

  ```bash
  ANTHROPIC_API_KEY=sk-ant-...
  # or OPENROUTER_API_KEY / OPENAI_API_KEY
  ```

- Pin the model non-interactively (`hermes model` is interactive-only — never
  use it in scripts or CI):

  ```bash
  hermes config set model.default anthropic/claude-haiku-4.5
  hermes config get model.default   # reads it back
  ```

## Pair with cron

Hermes cron is fully non-interactive, which makes it a natural scheduler for
brain maintenance:

```bash
hermes cron create --name 10xbrain-sync '0 */4 * * *' 'Run 10xbrain sync; report only a non-zero exit, with its error code and fix'
hermes cron tick    # run due jobs once and exit — deterministic testing
hermes cron list
```

For health, page on `10xbrain doctor --alert`, never on `health_score` or a
summary of the full doctor report. The score counts advisory warnings (skill
routing, coaching) the same as an outage; the alert verdict pages only on the
page class ([doctor --alert](../guides/troubleshooting.md#doctor-alert)):

```bash
hermes cron create --name 10xbrain-alert '17 * * * *' 'Run `10xbrain doctor --alert --json 2>>~/.tenxbrain/alert-stderr.log` and read its exit code. 0: say nothing. 17: report each alert.items entry with its fix. 18: report only when alert.consecutive_unknown is 2 or more, with each alert.unknown fix. Any other exit: report the exit code and the last lines of ~/.tenxbrain/alert-stderr.log. Never report health_score.'
```

The same rule as a plain crontab line (through the
[wrapper](../guides/cron-schedule.md#calling-10xbrain-unattended)):

```bash
17 * * * * 10xbrain-run doctor --alert --json > /tmp/10xbrain-alert.json 2>> /tmp/10xbrain-alert.err; rc=$?; case $rc in 0) ;; 17) your-notify "10xbrain needs action: $(jq -c '[.alert.items[].check]' /tmp/10xbrain-alert.json)" ;; 18) [ "$(jq -r '.alert.consecutive_unknown // 0' /tmp/10xbrain-alert.json)" -ge 2 ] && your-notify "10xbrain health unknown twice in a row" ;; *) your-notify "10xbrain doctor --alert failed (exit $rc), see /tmp/10xbrain-alert.err" ;; esac
```

See [docs/guides/cron-schedule.md](../guides/cron-schedule.md) for the full
brain maintenance protocol (sync, embed, dream cycle).

## Troubleshooting

- **`hermes doctor`** — global health check (installation, config, providers).
  It's not a per-server assertion; use `hermes mcp test 10xbrain` for that.
- **`agent failed: No inference provider configured`** (exit 1) — Hermes has
  no model key. Set one in `$HERMES_HOME/.env` and pin `model.default` as
  above.
- **Relocating Hermes** — both the installer and the runtime honor
  `HERMES_HOME`. All state (`config.yaml`, `.env`, `SOUL.md`, cron, logs)
  lives under it; the default is `~/.hermes`. Export it consistently or the
  10xbrain registration lands in a config file the runtime never reads.

---

Documented against **Hermes Agent v0.20.0 (2026.8.3)**. Dev-facing observed-behavior
notes (exact flag semantics, exit-code caveats, CI pin values) live in
[HERMES-CLI-PIN.md](HERMES-CLI-PIN.md).
