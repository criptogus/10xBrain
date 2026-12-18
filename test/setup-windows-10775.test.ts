/**
 * #10775: `tenxbrain setup claude-code` on native Windows.
 *
 * Protects: setup accepts a Windows launcher (C:\\..., UNC, or Git Bash /c/... healed to C:\\... so Bun can spawn it),
 * the stdio MCP entry it writes on Windows starts the #!/bin/sh launcher through Git Bash by its /c/... path, setup's
 * own hook commands name the launcher the way Git Bash's guard wants it, and doctor's launcher lane still sees that
 * entry as starting through the launcher. Every POSIX result is unchanged.
 * Pure and platform-parameterized, so it runs on POSIX CI.
 */
import { describe, expect, test } from 'bun:test';
import { absolutetenxbrainBin } from '../src/core/tenxbrain-bin.ts';
import { gitBashPath, launcherStdioCommand } from '../src/core/setup/hook-launcher.ts';
import { serveEntryLauncher } from '../src/core/setup/launcher-lanes.ts';
import { desiredHookHashes, desiredMcpEntry, type ClaudeSetupPlan } from '../src/core/setup/claude-code.ts';
import { desiredCodexMcpEntry } from '../src/core/setup/codex.ts';
import { buildClaudeHookCommand, hookEntryHash } from '../src/core/bootstrap/hooks.ts';
import { CLAUDE_HOOK_DEFAULT_TIMEOUT_SECS } from '../src/core/bootstrap/host-specs.ts';

const BASH = 'C:\\Program Files\\Git\\bin\\bash.exe';

describe('#10775 launcher path', () => {
  test('win32 accepts drive and UNC paths, heals Git Bash /c/... to C:\\..., and refuses relative or root-relative ones', () => {
    expect(absolutetenxbrainBin('C:\\Users\\alice-example\\.bun\\bin\\tenxbrain.exe', 'win32')).toBe('C:\\Users\\alice-example\\.bun\\bin\\tenxbrain.exe');
    expect(absolutetenxbrainBin('/c/Users/alice-example/.bun/bin/tenxbrain.exe', 'win32')).toBe('C:\\Users\\alice-example\\.bun\\bin\\tenxbrain.exe');
    expect(absolutetenxbrainBin('\\\\server\\share\\tenxbrain.exe', 'win32')).toBe('\\\\server\\share\\tenxbrain.exe');
    expect(absolutetenxbrainBin('tenxbrain', 'win32')).toBeNull();
    expect(absolutetenxbrainBin('\\bin\\tenxbrain.exe', 'win32')).toBeNull();
    expect(absolutetenxbrainBin(null, 'win32')).toBeNull();
  });

  test('POSIX keeps the leading-slash rule exactly', () => {
    expect(absolutetenxbrainBin('/usr/local/bin/tenxbrain', 'linux')).toBe('/usr/local/bin/tenxbrain');
    expect(absolutetenxbrainBin('/c/Users/x/tenxbrain', 'darwin')).toBe('/c/Users/x/tenxbrain');
    expect(absolutetenxbrainBin('C:\\Users\\x\\tenxbrain.exe', 'linux')).toBeNull();
    expect(absolutetenxbrainBin('bin/tenxbrain', 'linux')).toBeNull();
  });
});

describe('#10775 stdio MCP command', () => {
  test('POSIX starts the launcher itself, with no extra arguments', () => {
    expect(launcherStdioCommand('/home/a/.tenxbrain/hook-launcher/tenxbrain-hook', 'linux', () => { throw new Error('no bash lookup on POSIX'); }))
      .toEqual({ command: '/home/a/.tenxbrain/hook-launcher/tenxbrain-hook', args: [] });
  });

  test('win32 starts Git Bash with the launcher in its /c/... form', () => {
    expect(launcherStdioCommand('C:\\Users\\alice-example\\.tenxbrain\\hook-launcher\\tenxbrain-hook', 'win32', () => BASH))
      .toEqual({ command: BASH, args: ['/c/Users/alice-example/.tenxbrain/hook-launcher/tenxbrain-hook'] });
  });

  test('win32 with no Git Bash refuses instead of writing an entry that cannot start', () => {
    expect(() => launcherStdioCommand('C:\\x\\hook-launcher\\tenxbrain-hook', 'win32', () => null)).toThrow(/Git Bash/);
  });

  test('the POSIX Claude Code entry is unchanged', () => {
    const plan = { name: 'tenxbrain', scope: 'user', launcher: '/usr/local/bin/tenxbrain', brainHome: '/home/a/.tenxbrain', sourceId: null, surface: 'starter', advertise: 'verbs', events: [] } as unknown as ClaudeSetupPlan;
    if (process.platform === 'win32') return;
    expect(desiredMcpEntry(plan)).toEqual({ type: 'stdio', command: '/home/a/.tenxbrain/hook-launcher/tenxbrain-hook', args: ['/usr/local/bin/tenxbrain', 'serve', '--surface', 'starter', '--advertise', 'verbs'], env: {} });
  });

  test('the POSIX Codex entry is unchanged', () => {
    if (process.platform === 'win32') return;
    const entry = desiredCodexMcpEntry({ launcher: '/usr/local/bin/tenxbrain', brainHome: '/home/a/.tenxbrain', surface: 'starter', advertise: 'verbs', sourceId: null } as Parameters<typeof desiredCodexMcpEntry>[0]);
    expect(entry.command).toBe('/home/a/.tenxbrain/hook-launcher/tenxbrain-hook');
    expect(entry.args).toEqual(['/usr/local/bin/tenxbrain', 'serve', '--surface', 'starter', '--advertise', 'verbs']);
  });
});

describe('#10775 Git Bash lookup', () => {
  const has = (...paths: string[]) => (p: string) => paths.includes(p);
  test('CLAUDE_CODE_GIT_BASH_PATH wins when it exists', () => {
    expect(gitBashPath({ env: { CLAUDE_CODE_GIT_BASH_PATH: 'D:\\Git\\bin\\bash.exe' }, which: () => 'C:\\Program Files\\Git\\cmd\\git.exe', exists: has('D:\\Git\\bin\\bash.exe', BASH) })).toBe('D:\\Git\\bin\\bash.exe');
  });
  test('the Git install whose git is on PATH (cmd, or mingw64\\bin)', () => {
    expect(gitBashPath({ env: {}, which: () => 'E:\\Tools\\Git\\cmd\\git.exe', exists: has('E:\\Tools\\Git\\bin\\bash.exe') })).toBe('E:\\Tools\\Git\\bin\\bash.exe');
    expect(gitBashPath({ env: {}, which: () => 'E:\\Tools\\Git\\mingw64\\bin\\git.exe', exists: has('E:\\Tools\\Git\\bin\\bash.exe') })).toBe('E:\\Tools\\Git\\bin\\bash.exe');
  });
  test('falls back to the default install, and is null when nothing exists', () => {
    expect(gitBashPath({ env: {}, which: () => null, exists: has(BASH) })).toBe(BASH);
    expect(gitBashPath({ env: { ProgramFiles: 'D:\\Apps' }, which: () => null, exists: has('D:\\Apps\\Git\\bin\\bash.exe') })).toBe('D:\\Apps\\Git\\bin\\bash.exe');
    expect(gitBashPath({ env: {}, which: () => null, exists: () => false })).toBeNull();
  });
});

describe('#10775 hook commands', () => {
  test("setup's Claude Code hooks name the launcher and binary as Git Bash paths, which the launcher's /*/tenxbrain-hook guard accepts", () => {
    const plan = { name: 'tenxbrain', scope: 'user', launcher: 'C:\\Users\\a\\.bun\\bin\\tenxbrain.exe', brainHome: 'C:\\Users\\a\\.tenxbrain', sourceId: null, surface: 'starter', advertise: 'verbs', events: ['UserPromptSubmit'] } as unknown as ClaudeSetupPlan;
    const command = buildClaudeHookCommand('/c/Users/a/.bun/bin/tenxbrain.exe', 'UserPromptSubmit', { TENX_SEAT: '' }, '/c/Users/a/.tenxbrain/hook-launcher/tenxbrain-hook');
    expect(desiredHookHashes(plan).UserPromptSubmit).toBe(hookEntryHash({ type: 'command', command, timeout: CLAUDE_HOOK_DEFAULT_TIMEOUT_SECS.UserPromptSubmit })!);
  });

  test('POSIX hook commands are unchanged', () => {
    const plan = { name: 'tenxbrain', scope: 'user', launcher: '/usr/local/bin/tenxbrain', brainHome: '/home/a/.tenxbrain', sourceId: null, surface: 'starter', advertise: 'verbs', events: ['UserPromptSubmit'] } as unknown as ClaudeSetupPlan;
    const command = buildClaudeHookCommand('/usr/local/bin/tenxbrain', 'UserPromptSubmit', { TENX_SEAT: '' }, '/home/a/.tenxbrain/hook-launcher/tenxbrain-hook');
    expect(desiredHookHashes(plan).UserPromptSubmit).toBe(hookEntryHash({ type: 'command', command, timeout: CLAUDE_HOOK_DEFAULT_TIMEOUT_SECS.UserPromptSubmit })!);
  });
});

describe('#10775 whole Windows entry', () => {
  const winPlan = { name: 'tenxbrain', scope: 'user', launcher: 'C:\\Users\\a\\.bun\\bin\\tenxbrain.exe', brainHome: 'C:\\Users\\a\\.tenxbrain', sourceId: null, surface: 'starter', advertise: 'verbs', events: [] } as unknown as ClaudeSetupPlan;
  test('the Claude Code entry runs Git Bash with the launcher first, and doctor reads the launcher back', () => {
    const entry = desiredMcpEntry(winPlan, 'win32', () => BASH);
    expect(entry).toEqual({ type: 'stdio', command: BASH, args: ['/c/Users/a/.tenxbrain/hook-launcher/tenxbrain-hook', 'C:\\Users\\a\\.bun\\bin\\tenxbrain.exe', 'serve', '--surface', 'starter', '--advertise', 'verbs'], env: {} });
    expect(serveEntryLauncher(entry, 'win32')).toEqual({ launcher: 'C:\\Users\\a\\.tenxbrain\\hook-launcher\\tenxbrain-hook' });
  });
  test('the Codex entry does the same', () => {
    const entry = desiredCodexMcpEntry(winPlan as unknown as Parameters<typeof desiredCodexMcpEntry>[0], 'win32', () => BASH);
    expect(entry.command).toBe(BASH);
    expect(entry.args).toEqual(['/c/Users/a/.tenxbrain/hook-launcher/tenxbrain-hook', 'C:\\Users\\a\\.bun\\bin\\tenxbrain.exe', 'serve', '--surface', 'starter', '--advertise', 'verbs']);
  });
});

describe("#10775 doctor's launcher lane", () => {
  test('a win32 entry that runs the launcher through Git Bash starts through the launcher', () => {
    expect(serveEntryLauncher({ type: 'stdio', command: BASH, args: ['/c/Users/a/.tenxbrain/hook-launcher/tenxbrain-hook', 'C:\\Users\\a\\.bun\\bin\\tenxbrain.exe', 'serve'] }, 'win32'))
      .toEqual({ launcher: 'C:\\Users\\a\\.tenxbrain\\hook-launcher\\tenxbrain-hook' });
  });
  test('POSIX reads only the command, as before', () => {
    expect(serveEntryLauncher({ command: '/home/a/.tenxbrain/hook-launcher/tenxbrain-hook', args: ['/usr/local/bin/tenxbrain', 'serve'] }, 'linux')).toEqual({ launcher: '/home/a/.tenxbrain/hook-launcher/tenxbrain-hook' });
    expect(serveEntryLauncher({ command: '/bin/sh', args: ['/home/a/.tenxbrain/hook-launcher/tenxbrain-hook', '/usr/local/bin/tenxbrain', 'serve'] }, 'linux')).toEqual({ launcher: null });
  });
});
