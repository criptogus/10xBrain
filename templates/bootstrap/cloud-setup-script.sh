#!/bin/bash
# tenxbrain — cloud environment setup script.
# Paste this into your cloud environment's setup script (it runs as root
# before the session starts; what it writes to disk is snapshot-cached and
# reused by later sessions). Printed by: tenxbrain bootstrap cloud-setup-script
set -eu

# 1. Bun runtime, at least TenxBrain's minimum (1.4.4; older Bun is refused).
#    Installed VIA npm — bun's own package fetching is proxy-incompatible in
#    cloud sandboxes; npm's is not. A preinstalled older Bun stays untouched.
bun_ok() { "$1" -e 'process.exit(Bun.semver.satisfies(Bun.version, ">=1.4.4") ? 0 : 1)'; }
TENX_BUN=$(command -v bun || true)
if [ -z "$TENX_BUN" ] || ! bun_ok "$TENX_BUN"; then
  npm install -g bun
  TENX_BUN="$(npm prefix -g)/bin/bun"
  # `tenxbrain --version` below answers on any Bun, so check the floor here.
  bun_ok "$TENX_BUN" || { echo "tenxbrain: the Bun npm installed ($TENX_BUN) did not report 1.4.4 or newer" >&2; exit 1; }
fi
export PATH="$(dirname "$TENX_BUN"):$PATH"

# 2. tenxbrain from the canonical GitHub source. NEVER `npm install -g tenxbrain`:
#    the npm registry package with that name is unrelated squatter code.
TENX_DIR=/opt/tenxbrain
# Pinned to stable — the SAME ref the canonical local install uses.
if [ ! -d "$TENX_DIR/.git" ]; then
  git clone --depth 1 --branch stable https://github.com/garrytan/tenxbrain "$TENX_DIR"
else
  # Fail loud (set -e) on a broken update — never npm-install + run stale code
  # as root against a half-updated checkout.
  git -C "$TENX_DIR" fetch --depth 1 origin stable
  git -C "$TENX_DIR" checkout -q FETCH_HEAD
fi
cd "$TENX_DIR"
# npm (not bun) for dependency fetching — same proxy constraint as above.
npm install --no-audit --no-fund

# 3. PATH-resolved launcher: the repo-committed hook commands and MCP
#    registration expect `tenxbrain` on PATH (they are fail-open where it isn't).
cat > /usr/local/bin/tenxbrain <<LAUNCHER
#!/bin/sh
exec '$TENX_BUN' /opt/tenxbrain/src/cli.ts "\$@"
LAUNCHER
chmod +x /usr/local/bin/tenxbrain

tenxbrain --version

# After the session starts, finish wiring INSIDE the session:
#   tenxbrain bootstrap status --json     # confirms execution_environment: cloud-sandbox
#   tenxbrain bootstrap attach            # adopt the brain repo this session is opened on
#   tenxbrain bootstrap hooks --harness claude-code   # committed-carrier hooks (next session picks them up)
