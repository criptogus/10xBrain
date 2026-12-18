# Connect 10xBrain to Claude Desktop

This page covers connecting Claude Desktop to both a **same-machine local**
brain (direct stdio, or bridged to a shared local `10xbrain serve --http` server
on PGLite) and a **remote** brain over HTTPS.

For remote setup, first select [native OAuth/PKCE or a private machine
handoff](../guides/hosted-harness-access.md) according to the connection settings
available in your installed Claude product. To open the owner dashboard or
manage its clients, use [MCP administration](ADMIN.md); the harness's OAuth
scope does not grant that authority.

**Important:** Claude Desktop does NOT connect directly to remote HTTP MCP
servers via `claude_desktop_config.json`. That file only launches local stdio
processes (either a direct local `10xbrain serve` or a local thin-client stdio
bridge relaying to `http://localhost:3131/mcp`). Remote HTTPS servers must be
added through the GUI.

## Same-machine local setup (macOS / PGLite)

Claude Desktop reads its local config from:
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`

> **macOS GUI `PATH` trap:** Claude Desktop is a GUI app and does not load
> `~/.zprofile` or `~/.zshrc`. Because a Bun-installed `10xbrain` begins with
> `#!/usr/bin/env bun`, a bare `"command": "10xbrain"` fails with
> `env: bun: No such file or directory`. Always pass the absolute binary path
> **and** an explicit `env.PATH` that includes `~/.bun/bin`.

### Option A: Direct local stdio (single client at a time)

Use this when Claude Desktop is the only app opening your local PGLite brain:

```json
{
  "mcpServers": {
    "10xbrain": {
      "command": "/Users/<you>/.bun/bin/tenxbrain",
      "args": ["serve", "--surface", "starter", "--advertise", "verbs"],
      "env": {
        "PATH": "/Users/<you>/.bun/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
      }
    }
  }
}
```

Quit (`Cmd+Q`) and reopen Claude Desktop after saving.

### Option B: Shared local HTTP server on PGLite (zero lock conflicts)

PGLite allows one writer at a time. Running `10xbrain serve --http` (for
`/admin` or Claude Code) alongside Option A fails with `pglite_busy`
(`live_serve`). Run one local `10xbrain serve --http` process as the sole PGLite
holder and connect Claude Desktop through a local thin-client stdio bridge:

1. **Before starting `10xbrain serve --http`** (while PGLite is unlocked),
   register an OAuth client:
   ```bash
   # Single-user personal brain
   10xbrain auth register-client claude-desktop --scopes "read write"

   # Multi-user brain: bind the client to your member id
   # (without --member <id> or explicit --reads-unscoped --yes, registration is refused)
   10xbrain auth register-client claude-desktop --scopes "read write" --member <id>
   ```
2. **Optional — widen source or private access** if your pages live in a named
   source other than `default` or use `visibility: private`. Newly registered
   clients default to `default` and `private-pages: none`. `--sources` names
   the write source first, so keep `default` first (or use `--read-sources` for
   read-only expansion) unless you intend to redirect default-routed writes:
   ```bash
   # Read a named public source while keeping default as the write source
   10xbrain auth rescope --client <client_id> --read-sources default,<your-source>
   ```
   Add these explicit opt-ins only if this client needs them:
   - **Writes to `<your-source>` as well as reads:** use
     `--sources <your-source>,default` (`--sources` makes only the first listed
     source writable; omit `--read-sources`).
   - **Private pages in granted sources:** add
     `--private-pages granted-sources`.
   - **Private facts in granted sources:** add
     `--private-facts granted-sources` (pass both flags only if the client needs
     both).
   - **All shared sources (now and future):** add `--read-shared on`.
3. **Create a private thin-client config (`0600`)** at
   `~/.tenxbrain/thin-client/.tenxbrain/config.json`:
   ```json
   {
     "remote_mcp": {
       "issuer_url": "http://localhost:3131",
       "mcp_url": "http://localhost:3131/mcp",
       "oauth_client_id": "<client_id>",
       "oauth_client_secret": "<client_secret>"
     }
   }
   ```
   Lock file permissions before continuing:
   ```bash
   chmod 600 ~/.tenxbrain/thin-client/.tenxbrain/config.json
   ```
   To keep the secret out of `config.json`, omit `oauth_client_secret` there
   and set `TENX_REMOTE_CLIENT_SECRET` in the `env` block in step 5 instead.
4. **Start the shared HTTP server** on localhost (binds `127.0.0.1` by default):
   ```bash
   10xbrain serve --http --port 3131
   ```
5. **Point `claude_desktop_config.json` at the thin-client `TENX_HOME`**,
   then quit (`Cmd+Q`) and reopen Claude Desktop:
   ```json
   {
     "mcpServers": {
       "10xbrain": {
         "command": "/Users/<you>/.bun/bin/tenxbrain",
         "args": ["serve", "--surface", "starter", "--advertise", "verbs"],
         "env": {
           "PATH": "/Users/<you>/.bun/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin",
           "TENX_HOME": "/Users/<you>/.tenxbrain/thin-client"
         }
       }
     }
   }
   ```

Claude Desktop now relays MCP calls over HTTP to `http://localhost:3131/mcp`
without holding the PGLite file lock, so `/admin` and Claude Desktop work side
by side. If you also run Claude Code against the same PGLite brain, move it off
direct local stdio onto the same HTTP server — either by setting the same
thin-client `TENX_HOME` on its `10xbrain` MCP entry in `~/.claude.json`, or by
passing a bearer token pre-minted while PGLite is unlocked to
`10xbrain bootstrap harness` (see [CLAUDE_CODE.md](CLAUDE_CODE.md) and
[bootstrap.md](../guides/bootstrap.md)).

## Remote setup (Tailscale / HTTPS)

**Say to your agent:** *"connect claude desktop to my brain"* — on the brain
host, the `remote-mcp` skill publishes with `10xbrain mcp expose` when needed,
then [MCP administration](ADMIN.md) supplies the URL and setup for your chosen
authentication method. You finish in the Claude Desktop GUI below.

## Shortcut: one link

If your brain has a public HTTPS address, one link opens Claude's **Add custom
connector** form with the address filled in. Check it, click **Add**, then sign
in. The connector lands in your Claude account, so Claude Desktop and claude.ai
both get it.

- Hosted 10xBrain: `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=10xBrain&connectorUrl=https%3A%2F%2F10xbrain.io%2Fmcp`
- Your own brain: `10xbrain mcp expose --funnel` prints the link for your URL
  (the `Claude` line under `Next`).

A tailnet-only brain (plain `10xbrain mcp expose`) gets no Claude link, because
claude.ai connects from Anthropic's servers. If the form opens empty (today
the filled-in values are lost after a sign-in redirect and on iPhone Safari),
use the manual steps below.

## 1. Publish the brain (host side)

Claude Desktop runs on your own device, so the tailnet-only default is enough
— nothing is exposed to the public internet:

```bash
10xbrain mcp expose   # prints https://your-machine.your-tailnet.ts.net/mcp
```

If the brain already has an HTTPS endpoint, use it instead. Register a native
OAuth client or provision a private machine handoff through the running
server's [owner API](ADMIN.md#register-and-connect-a-client), according to the
installed client's settings. The expose-managed owner credential is at
`~/.tenxbrain/serve/admin-token`; it is never a client credential.

**Say to your agent:** *"put my brain on tailscale"* — *"connect claude desktop
to my brain"*.

> **Legacy bearer settings on PGLite:** `10xbrain auth create "claude-desktop"
> --scopes read,write` opens the database, which fails with
> `live_serve` while the expose-managed service holds it. Mint the token
> **before** the service runs (ahead of `10xbrain mcp expose`, or while the service
> is stopped briefly), or provision through the running server instead —
> `10xbrain mcp grant … --admin-token-file ~/.tenxbrain/serve/admin-token` or the
> `/admin` dashboard. Postgres brains mint fine while the server runs.

The device running Claude Desktop must be on the same tailnet (Tailscale
installed and signed in). Full walkthrough and troubleshooting:
[remote MCP guide](../guides/remote-mcp.md). Using ngrok instead? Its URL is
`https://YOUR-DOMAIN.ngrok.app/mcp` ([ngrok-tunnel recipe](../../recipes/ngrok-tunnel.md)).

## 2. Add the integration

1. Open Claude Desktop
2. Go to **Settings > Integrations**
3. Click **Add Integration** (or **Add Connector**)
4. Enter the MCP server URL:
   ```
   https://your-machine.your-tailnet.ts.net/mcp
   ```
   Use your MagicDNS name as printed by `10xbrain mcp expose`, or the existing
   HTTPS endpoint (ngrok alternative: `https://YOUR-DOMAIN.ngrok.app/mcp`).
5. Choose the authentication method that the settings support. For native OAuth,
   use the owner-issued client metadata and the [native connection
   procedure](../guides/hosted-harness-access.md#native-oauth-path). For an
   existing bearer connection, enter its private scoped token. Never enter the
   server's owner bootstrap credential as the MCP credential.
6. Save

## Verify

Start a new conversation and try:

```
Search my brain for [any topic]
```

Observe the actual 10xBrain tool call and result. A saved configuration alone does
not establish that this Claude Desktop session loaded or connected the server.

## Common Mistakes

**`env: bun: No such file or directory` on macOS** — Claude Desktop is a GUI
app and does not load `~/.zprofile` or `~/.zshrc`. Use the absolute path to
`10xbrain` and include `~/.bun/bin` in `env.PATH` inside
`claude_desktop_config.json` (see [Same-machine local setup](#same-machine-local-setup-macos--pglite)).

**`pglite_busy` / `live_serve` lock conflict** — PGLite is single-writer. If
`10xbrain serve --http` or another local stdio agent holds `~/.tenxbrain/brain.pglite`,
switch Claude Desktop to the local thin-client bridge (Option B above) instead
of opening PGLite directly.

**Connected, but `recall` / `search` returns 0 results** — a newly registered
OAuth client defaults to source `default` and `private-pages: none`. While
PGLite is unlocked, widen reads with
`10xbrain auth rescope --client <client_id> --read-sources default,<your-source>`
(keeping `default` as the write source), and opt in to
`--private-pages granted-sources` / `--private-facts granted-sources` or
`--read-shared on` only when that client should read private items or all
shared sources; then restart `10xbrain serve --http`.

**Using claude_desktop_config.json for remote HTTPS servers** — Claude Desktop
only launches local stdio commands from that file. Remote HTTPS servers must be
added via Settings > Integrations in the GUI (or bridged locally as in Option B).

**Using the wrong URL** — make sure the URL ends with `/mcp` (not `/health`
or just the base domain).

**Name does not resolve on this device** — the device is not on the tailnet,
or MagicDNS is off for it. Sign in to Tailscale on the device and enable "Use
Tailscale DNS settings"; `10xbrain mcp expose --status` on the host confirms
the server side. See the [troubleshooting table](../guides/remote-mcp.md#troubleshooting).
