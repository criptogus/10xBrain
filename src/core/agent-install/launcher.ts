import { shellQuote } from '../mcp-registration.ts';
import { AGENT_ENV_SHELL_PATTERN } from './environment.ts';

/**
 * Shared by local PGLite and hosted thin-client installs. No shell profiles or cwd routing. `dependencies` is the source
 * tree whose own node_modules the CLI resolves from (#9665): a host restore that drops it gets a restore command, not a
 * module-resolution error.
 */
export function renderAgentLauncher(p: { root: string; bunPath: string; cliPath?: string; sourceId?: string; repairHint?: string; mode?: 'local' | 'thin-client'; dependencies?: string }): string {
  const missing = `! -x ${shellQuote(p.bunPath)}` + (p.cliPath ? ` || ! -f ${shellQuote(p.cliPath)}` : '');
  const invocation = shellQuote(p.bunPath) + (p.cliPath ? ` --no-env-file ${shellQuote(p.cliPath)}` : '');
  const repair = p.repairHint ?? 'Restore the runtime used by this launcher, then repeat this installation.';
  const captureCallerCwd = p.mode === 'thin-client' ? 'tenxbrain_caller_cwd="$PWD"\n' : '';
  const routing = p.mode === 'thin-client'
    ? 'export TENX_CALLER_CWD="$tenxbrain_caller_cwd"\n'
    : `export TENX_BRAIN_ID=host\nexport TENX_SOURCE=${shellQuote(p.sourceId ?? 'default')}\n`;
  const brainArg = p.mode === 'thin-client' ? '' : ' --brain host';
  const dependencies = p.dependencies ? `if [[ ! -d ${shellQuote(`${p.dependencies}/node_modules`)} ]]; then
  printf '%s\\n' ${shellQuote(`TenxBrain dependencies are missing from ${p.dependencies}/node_modules. Restore them from the lockfile: cd ${shellQuote(p.dependencies)} && ${shellQuote(p.bunPath)} install --frozen-lockfile --ignore-scripts`)} >&2
  exit 1
fi
` : '';
  return `#!/usr/bin/env bash
set -euo pipefail
# This launcher belongs to the TenxBrain installation named below.
${captureCallerCwd}for tenxbrain_env_name in $(compgen -e); do
  case "$tenxbrain_env_name" in
    ${AGENT_ENV_SHELL_PATTERN}) unset "$tenxbrain_env_name" ;;
  esac
done
export TENX_HOME=${shellQuote(p.root)}
${routing}export TENX_SKIP_STARTUP_HOOKS=1
# Empty, present keys also prevent .tenxbrain/.env from redirecting this installation.
export DATABASE_URL='' TENX_DATABASE_URL=''
cd ${shellQuote(p.root)}
${p.mode === 'thin-client' ? 'export TENX_LAUNCHER_ROOT="$(pwd -P)"\n' : ''}if [[ ${missing} ]]; then
  printf '%s\\n' ${shellQuote(`TenxBrain runtime is missing. ${repair}`)} >&2
  exit 1
fi
${dependencies}exec ${invocation}${brainArg} "$@"
`;
}
