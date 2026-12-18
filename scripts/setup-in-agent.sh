#!/usr/bin/env bash
# Non-root runtime trampoline. All ownership/init/repair policy lives in the
# package's src/core/agent-install service; this script never writes the brain.
set -euo pipefail
umask 077

tenxbrain_root=''
tenxbrain_harness=''
tenxbrain_upgrade=0
tenxbrain_extra=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --root|--harness)
      [[ $# -ge 2 && "$2" != --* ]] || { echo "Missing value for $1" >&2; exit 2; }
      if [[ "$1" == --root ]]; then tenxbrain_root=$2; else tenxbrain_harness=$2; fi
      shift 2 ;;
    --upgrade) tenxbrain_upgrade=1; tenxbrain_extra+=("$1"); shift ;;
    --skills)
      [[ $# -ge 2 && ( "$2" == follow || "$2" == memory-only ) ]] || { echo '--skills must be follow or memory-only' >&2; exit 2; }
      tenxbrain_extra+=("$1" "$2"); shift 2 ;;
    --adopt|--json) tenxbrain_extra+=("$1"); shift ;;
    -h|--help)
      echo 'setup-in-agent.sh --root ABS --harness grok-bot|muse [--adopt] [--upgrade] [--skills follow|memory-only] [--json]'
      echo 'Fresh installs follow the shared catalog; native loading is manual. Existing/adopted roots require approval. Memory is never reset.'
      exit 0 ;;
    *) echo "Unknown setup option: $1" >&2; exit 2 ;;
  esac
done

# The retained helper can recover its own root, without a user-home convention.
if [[ -z "$tenxbrain_root" && "$(basename "${BASH_SOURCE[0]}")" == tenxbrain-setup ]]; then
  tenxbrain_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)
fi
[[ "$tenxbrain_root" == /* && "$tenxbrain_root" != / && "$tenxbrain_root" != *'/../'* && "$tenxbrain_root" != *'/..' && "$tenxbrain_root" != *$'\n'* ]] || {
  echo 'Provide an absolute persistent --root without traversal.' >&2; exit 2;
}
tenxbrain_receipt="$tenxbrain_root/.tenxbrain/agent-install/receipt.json"
if [[ -z "$tenxbrain_harness" && -f "$tenxbrain_receipt" ]]; then
  tenxbrain_harness=$(sed -n 's/.*"harness": *"\([a-z-]*\)".*/\1/p' "$tenxbrain_receipt" | head -1)
fi
[[ "$tenxbrain_harness" == grok-bot || "$tenxbrain_harness" == muse ]] || { echo '--harness must be grok-bot or muse.' >&2; exit 2; }
for tenxbrain_tool in curl unzip git; do
  command -v "$tenxbrain_tool" >/dev/null || { echo "Setup needs $tenxbrain_tool available in the agent environment." >&2; exit 1; }
done

# The runtime pin follows the repository's supported CI release. Repair reads
# its prior version from the non-secret receipt; no mutable latest runtime URL.
tenxbrain_bun_version=1.4.4
tenxbrain_install_ref=stable
tenxbrain_source_ref=''
if [[ -f "$tenxbrain_receipt" && "$tenxbrain_upgrade" == 0 ]]; then
  tenxbrain_prior_bun=$(sed -n 's/.*"bun_version": *"\([0-9.]*\)".*/\1/p' "$tenxbrain_receipt" | head -1)
  [[ -z "$tenxbrain_prior_bun" ]] || tenxbrain_bun_version=$tenxbrain_prior_bun
  tenxbrain_source_ref=$(sed -n 's/.*"source_ref": *"\([a-f0-9]*\)".*/\1/p' "$tenxbrain_receipt" | head -1)
fi
[[ "$tenxbrain_bun_version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo 'Invalid recorded Bun version; preserve the receipt and repair it.' >&2; exit 1; }
if [[ -z "$tenxbrain_source_ref" ]]; then
  # Resolve the stable tag once; the installed receipt records this immutable
  # commit, so an ordinary repair never upgrades the software implicitly.
  tenxbrain_refs=$(git ls-remote https://github.com/garrytan/tenxbrain.git "refs/tags/$tenxbrain_install_ref" "refs/tags/$tenxbrain_install_ref^{}")
  tenxbrain_source_ref=$(printf '%s\n' "$tenxbrain_refs" | awk '/\^\{\}$/ {print $1; found=1} END {if (!found) exit 1}') || tenxbrain_source_ref=$(printf '%s\n' "$tenxbrain_refs" | awk 'NR==1 {print $1}')
fi
[[ "$tenxbrain_source_ref" =~ ^[a-f0-9]{40}$ ]] || { echo 'Could not resolve the TenxBrain package commit.' >&2; exit 1; }

tenxbrain_work=$(mktemp -d "${TMPDIR:-/tmp}/tenxbrain-setup.XXXXXXXX")
trap 'rm -rf -- "$tenxbrain_work"' EXIT
mkdir "$tenxbrain_work/bundle" "$tenxbrain_work/bundle/app"
case "$(uname -s):$(uname -m)" in
  Linux:x86_64) tenxbrain_asset=bun-linux-x64-baseline ;;
  Linux:aarch64|Linux:arm64) tenxbrain_asset=bun-linux-aarch64 ;;
  Darwin:arm64) tenxbrain_asset=bun-darwin-aarch64 ;;
  Darwin:x86_64) tenxbrain_asset=bun-darwin-x64-baseline ;;
  *) echo 'Unsupported runtime platform; use a supported Linux or macOS Bun runtime.' >&2; exit 1 ;;
esac
tenxbrain_release="https://github.com/oven-sh/bun/releases/download/bun-v$tenxbrain_bun_version"
curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --tlsv1.2 --connect-timeout 20 --max-time 180 "$tenxbrain_release/$tenxbrain_asset.zip" -o "$tenxbrain_work/bun.zip"
curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --tlsv1.2 --connect-timeout 20 --max-time 60 "$tenxbrain_release/SHASUMS256.txt" -o "$tenxbrain_work/checksums"
tenxbrain_expected=$(awk -v file="$tenxbrain_asset.zip" '$2 == file {print $1}' "$tenxbrain_work/checksums")
[[ "$tenxbrain_expected" =~ ^[a-f0-9]{64}$ ]] || { echo 'Runtime release has no unambiguous checksum for this platform.' >&2; exit 1; }
if command -v sha256sum >/dev/null; then
  tenxbrain_actual=$(sha256sum "$tenxbrain_work/bun.zip" | awk '{print $1}')
else
  tenxbrain_actual=$(shasum -a 256 "$tenxbrain_work/bun.zip" | awk '{print $1}')
fi
[[ "$tenxbrain_actual" == "$tenxbrain_expected" ]] || { echo 'Bun archive checksum verification failed.' >&2; exit 1; }
unzip -q "$tenxbrain_work/bun.zip" -d "$tenxbrain_work/unpacked"
cp "$tenxbrain_work/unpacked/$tenxbrain_asset/bun" "$tenxbrain_work/bundle/bun"
chmod 700 "$tenxbrain_work/bundle/bun"

# Isolate package installation from a Bot's other project/database environment.
# Keep this pre-Bun policy identical to agent-install/environment.ts; the
# recipe-coverage/parity test pins the standalone trampoline's literal pattern.
for tenxbrain_env_name in $(compgen -e); do
  case "$tenxbrain_env_name" in
    TENX_*|ANTHROPIC_*|AZURE_OPENAI_*|DASHSCOPE_*|DEEPSEEK_*|GEMINI_*|GOOGLE_GENERATIVE_AI_*|GROQ_*|LITELLM_*|LLAMA_SERVER_*|LMSTUDIO_*|MINIMAX_*|MISTRAL_*|MOONSHOT_*|NAN_*|NVIDIA_*|OLLAMA_*|OPENAI_*|OPENROUTER_*|PARTICLE_*|PERPLEXITY_*|TOGETHER_*|VOYAGE_*|ZHIPUAI_*|DATABASE_URL|BUN_OPTIONS|NODE_OPTIONS|CLAUDE_CODE_OAUTH_TOKEN|*_API_KEY|*_API_TOKEN|*_CLIENT_SECRET) unset "$tenxbrain_env_name" ;;
  esac
done
export TENX_HOME="$tenxbrain_work/setup-home" TENX_SKIP_STARTUP_HOOKS=1
export BUN_INSTALL_CACHE_DIR="$tenxbrain_work/cache"
printf '{"private":true,"dependencies":{"tenxbrain":"github:garrytan/tenxbrain#%s"}}\n' "$tenxbrain_source_ref" > "$tenxbrain_work/bundle/app/package.json"
"$tenxbrain_work/bundle/bun" install --cwd "$tenxbrain_work/bundle/app" --ignore-scripts >&2
"$tenxbrain_work/bundle/bun" --no-env-file "$tenxbrain_work/bundle/app/node_modules/tenxbrain/src/core/agent-install/entry.ts" \
  --root "$tenxbrain_root" --harness "$tenxbrain_harness" --bundle "$tenxbrain_work/bundle" --source-ref "$tenxbrain_source_ref" "${tenxbrain_extra[@]}"
