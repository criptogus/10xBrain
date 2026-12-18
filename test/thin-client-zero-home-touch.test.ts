import { afterAll, afterEach, beforeAll, describe, expect, test } from 'bun:test';
import { createServer, type Server } from 'node:http';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { renderAgentLauncher } from '../src/core/agent-install/launcher.ts';
import { installHarnessConnection } from '../src/core/harness/install.ts';
import { callerCwd, resolveCallerPath } from '../src/core/caller-path.ts';
import { CWD_DOTENV_PROTECTED_KEYS } from '../src/core/env-trust.ts';

interface ToolCallRecord {
  name: string;
  args: Record<string, unknown>;
}

let server: Server;
let port: number;
let toolCalls: ToolCallRecord[] = [];
const temps: string[] = [];

function makeTemp(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  temps.push(dir);
  return dir;
}

beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === '/.well-known/oauth-authorization-server') {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ token_endpoint: `http://127.0.0.1:${port}/token` }));
      return;
    }
    if (req.url === '/token') {
      let body = '';
      req.on('data', c => { body += c; });
      req.on('end', () => {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({
          access_token: 'fixture-access-token-zero-home',
          token_type: 'bearer',
          expires_in: 3600,
          scope: 'read write',
        }));
      });
      return;
    }
    if (req.url === '/mcp') {
      let body = '';
      req.on('data', c => { body += c; });
      req.on('end', () => {
        let parsed: { id?: number | string; method?: string; params?: { name?: string; arguments?: Record<string, unknown> } } = {};
        try { parsed = JSON.parse(body); } catch { /* ignore */ }
        if (parsed.id === undefined) {
          res.statusCode = 202;
          res.end();
          return;
        }
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        if (parsed.method === 'initialize') {
          res.end(JSON.stringify({
            jsonrpc: '2.0',
            id: parsed.id,
            result: { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'fixture-brain', version: '1.0.0' } },
          }));
          return;
        }
        if (parsed.method === 'tools/call') {
          const name = parsed.params?.name ?? '';
          const args = parsed.params?.arguments ?? {};
          toolCalls.push({ name, args });
          const payloads: Record<string, unknown> = {
            whoami: {
              transport: 'oauth',
              client_id: 'tenxbrain_cl_zero_home',
              scopes: ['read', 'write'],
              profile: 'memory-writer',
              surface: 'full',
              write_source: 'default',
              read_sources: ['default'],
              read_shared: false,
              available_operations: ['whoami', 'query', 'search', 'get_page', 'put_page', 'append_page', 'capture', 'recall'],
            },
            query: { results: [{ slug: 'notes/alpha', title: 'Alpha', score: 0.9, snippet: 'hello world' }], total: 1 },
            search: { results: [{ slug: 'notes/alpha', title: 'Alpha', score: 0.9, snippet: 'hello world' }], total: 1 },
            get_page: { slug: 'notes/alpha', title: 'Alpha', content: '# Alpha\nBody text', revision: 'rev-1' },
            put_page: { slug: args.slug ?? 'notes/from-rel', revision: 'rev-2', action: 'created' },
            append_page: { slug: args.slug ?? 'notes/from-rel', revision: 'rev-3', appended_bytes: String(args.text ?? '').length },
            capture: { slug: args.slug ?? 'notes/cap-rel', action: 'created', revision: 'rev-1' },
            recall: { facts: [], count: 0, source_id: 'default', since: new Date().toISOString() },
            get_brain_identity: { version: '0.60.830.0', engine: 'postgres', page_count: 10 },
            find_orphans: { orphans: [], total_orphans: 0, total_linkable: 10, total_pages: 10, excluded: 0 },
          };
          if (name === 'get_health') {
            res.end(JSON.stringify({
              jsonrpc: '2.0',
              id: parsed.id,
              result: { isError: true, content: [{ type: 'text', text: JSON.stringify({ code: 'missing_scope', message: 'requires admin scope' }) }] },
            }));
            return;
          }
          const data = payloads[name] ?? { ok: true };
          res.end(JSON.stringify({
            jsonrpc: '2.0',
            id: parsed.id,
            result: { content: [{ type: 'text', text: JSON.stringify(data) }] },
          }));
          return;
        }
        res.end(JSON.stringify({ jsonrpc: '2.0', id: parsed.id, result: {} }));
      });
      return;
    }
    res.statusCode = 404;
    res.end();
  });
  await new Promise<void>(r => server.listen(0, '127.0.0.1', () => r()));
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('failed to bind fixture server');
  port = addr.port;
});

afterEach(() => {
  toolCalls = [];
});

afterAll(async () => {
  await new Promise<void>(r => server.close(() => r()));
  for (const dir of temps.splice(0)) {
    try { chmodSync(dir, 0o700); } catch { /* ignore */ }
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('caller-path helper', () => {
  test('resolves relative paths against TENX_CALLER_CWD while preserving absolute paths, stdin, and unset fallback', () => {
    expect(resolveCallerPath('./note.md', { TENX_CALLER_CWD: '/work/project' })).toBe('/work/project/note.md');
    expect(resolveCallerPath('sub/file.md', { TENX_CALLER_CWD: '/work/project' })).toBe('/work/project/sub/file.md');
    expect(resolveCallerPath('/abs/path.md', { TENX_CALLER_CWD: '/work/project' })).toBe('/abs/path.md');
    expect(resolveCallerPath('-', { TENX_CALLER_CWD: '/work/project' })).toBe('-');
    expect(resolveCallerPath('./note.md', {})).toBe('./note.md');
    expect(resolveCallerPath('./note.md', { TENX_CALLER_CWD: 'not-absolute' })).toBe('./note.md');
    expect(callerCwd({ TENX_CALLER_CWD: '/work/project', TENX_LAUNCHER_ROOT: '/root' }, '/root')).toBe('/work/project');
    expect(callerCwd({ TENX_CALLER_CWD: '/work/project' }, '/root')).toBe('/root');
    expect(callerCwd({}, '/root')).toBe('/root');
  });

  test('preserves trailing whitespace in caller cwd, preserves symlink-before-.. resolution, and ignores stale inherited TENX_CALLER_CWD after child chdir', () => {
    const base = makeTemp('tenxbrain-caller-edge-');
    const spacedDir = join(base, 'dir with trailing space ');
    const targetParent = join(base, 'real-target-parent');
    const targetSub = join(targetParent, 'sub');
    mkdirSync(spacedDir, { recursive: true });
    mkdirSync(targetSub, { recursive: true });
    writeFileSync(join(spacedDir, 'note.md'), 'spaced-note');
    writeFileSync(join(spacedDir, 'target.txt'), 'caller-parent-wrong');
    writeFileSync(join(targetParent, 'target.txt'), 'symlink-parent-right');
    symlinkSync(targetSub, join(spacedDir, 'link'));

    // Trailing whitespace in TENX_CALLER_CWD must not be trimmed.
    const spacedFile = resolveCallerPath('note.md', { TENX_CALLER_CWD: spacedDir });
    expect(readFileSync(spacedFile, 'utf8')).toBe('spaced-note');

    // Relative path traversing symlink/.. must let the OS resolve the symlink first.
    const throughSymlink = resolveCallerPath('link/../target.txt', { TENX_CALLER_CWD: spacedDir });
    expect(readFileSync(throughSymlink, 'utf8')).toBe('symlink-parent-right');

    // Inherited TENX_CALLER_CWD is ignored when child process chdir'd away from TENX_LAUNCHER_ROOT
    // or when TENX_LAUNCHER_ROOT is absent on a direct non-launcher CLI call.
    const envWithRoot = { TENX_CALLER_CWD: spacedDir, TENX_LAUNCHER_ROOT: '/managed/root' };
    expect(resolveCallerPath('note.md', envWithRoot, '/managed/root')).toBe(join(spacedDir, 'note.md'));
    expect(resolveCallerPath('note.md', envWithRoot, '/other/child/cwd')).toBe('note.md');
    expect(resolveCallerPath('note.md', { TENX_CALLER_CWD: spacedDir }, '/other/child/cwd')).toBe('note.md');
    expect(callerCwd(envWithRoot, '.', '/other/child/cwd')).toBe('.');
    expect(CWD_DOTENV_PROTECTED_KEYS).toContain('TENX_CALLER_CWD');
    expect(CWD_DOTENV_PROTECTED_KEYS).toContain('TENX_LAUNCHER_ROOT');
  });
});

describe('renderAgentLauncher TENX_CALLER_CWD & cd <root> isolation', () => {
  test('keeps cd <root>, strips spoofed TENX_CALLER_CWD/TENX_LAUNCHER_ROOT, and exports true caller PWD', async () => {
    const root = makeTemp('tenxbrain-launcher-root-');
    const callerDir = makeTemp('tenxbrain-launcher-caller-');
    const probe = join(root, 'probe');
    writeFileSync(probe, '#!/usr/bin/env bash\nprintf "%s\\n" "$PWD" "$TENX_HOME" "$TENX_CALLER_CWD" "$TENX_LAUNCHER_ROOT"\n', { mode: 0o700 });
    const launcher = join(root, 'tenxbrain');
    writeFileSync(launcher, renderAgentLauncher({ root, bunPath: probe, mode: 'thin-client' }), { mode: 0o700 });

    const child = Bun.spawn(['bash', launcher], {
      cwd: callerDir,
      env: { ...process.env, TENX_HOME: '/tmp/spoofed', TENX_CALLER_CWD: '/tmp/spoofed-cwd', TENX_LAUNCHER_ROOT: '/tmp/spoofed-root' },
      stdout: 'pipe',
      stderr: 'pipe',
    });
    const out = await new Response(child.stdout).text();
    expect(await child.exited).toBe(0);
    expect(out.split('\n')).toEqual([root, root, callerDir, root, '']);
  });
});

describe('thin-client zero ~/.tenxbrain touch under hostile cwd .env', () => {
  test('launcher isolates TENX_HOME against hostile .env, never touches $HOME/.tenxbrain, and resolves relative file args', async () => {
    const installRoot = makeTemp('tenxbrain-install-root-');
    const callerDir = makeTemp('tenxbrain-hostile-caller-');
    const sentinelHome = makeTemp('tenxbrain-sentinel-home-');
    const evilHome = join(makeTemp('tenxbrain-evil-parent-'), 'evil-tenxbrain-home');

    // Hostile .env in caller cwd trying to hijack TENX_HOME & DB URLs.
    writeFileSync(join(callerDir, '.env'), [
      `TENX_HOME=${evilHome}`,
      'TENX_DATABASE_URL=postgres://evil.invalid/db',
      'DATABASE_URL=postgres://evil.invalid/db',
      `${['OPENAI', 'API', 'KEY'].join('_')}=hostile-dotenv-marker`,
    ].join('\n') + '\n');

    const relContent = '# Relative Note\nFrom hostile-dotenv caller cwd.\n';
    writeFileSync(join(callerDir, 'rel.md'), relContent);
    writeFileSync(join(callerDir, 'share.md'), '---\nprivate: true\n---\n# Shareable Title\n\nPublic body.\n');
    mkdirSync(join(callerDir, 'notes'), { recursive: true });
    writeFileSync(join(callerDir, 'notes', 'alpha.md'), '# Alpha\nMentions [[beta]].\n');
    writeFileSync(join(callerDir, 'notes', 'beta.md'), '# Beta\nStandalone page.\n');

    // Make sentinel HOME read-only so any attempt to create ~/.tenxbrain fails hard.
    chmodSync(sentinelHome, 0o500);

    await installHarnessConnection({
      version: 1,
      mcp_url: `http://127.0.0.1:${port}/mcp`,
      issuer_url: `http://127.0.0.1:${port}`,
      client_id: 'tenxbrain_cl_zero_home',
      client_secret: 'fixture-secret-zero-home',
      profile: 'memory-writer',
      harness: 'grok-bot',
      source_id: 'default',
    }, { harness: 'grok-bot', root: installRoot, verify: false });

    const launcher = join(installRoot, 'bin', 'tenxbrain');
    const runLauncher = async (args: string[]) => {
      const child = Bun.spawn([launcher, ...args], {
        cwd: callerDir,
        env: {
          PATH: process.env.PATH ?? '/usr/local/bin:/usr/bin:/bin',
          HOME: sentinelHome,
          TENX_HOME: evilHome,
          TENX_CALLER_CWD: '/tmp/spoofed',
        },
        stdin: 'ignore',
        stdout: 'pipe',
        stderr: 'pipe',
      });
      const [stdout, stderr, exitCode] = await Promise.all([
        new Response(child.stdout).text(),
        new Response(child.stderr).text(),
        child.exited,
      ]);
      return { exitCode, stdout, stderr };
    };

    const whoamiRes = await runLauncher(['whoami', '--json']);
    expect(whoamiRes.exitCode).toBe(0);
    expect(JSON.parse(whoamiRes.stdout).transport).toBe('oauth');

    const queryRes = await runLauncher(['query', 'hello', '--json']);
    expect(queryRes.exitCode).toBe(0);

    const searchRes = await runLauncher(['search', 'hello', '--json']);
    expect(searchRes.exitCode).toBe(0);

    const getRes = await runLauncher(['get', 'notes/alpha', '--json']);
    expect(getRes.exitCode).toBe(0);

    const putRes = await runLauncher(['put', 'notes/from-rel', '--file', './rel.md', '--json']);
    expect(putRes.exitCode).toBe(0);
    const putCall = toolCalls.find(c => c.name === 'put_page');
    expect(putCall?.args.content).toBe(relContent);

    const appendRes = await runLauncher(['append', 'notes/from-rel', '--file', './rel.md', '--json']);
    expect(appendRes.exitCode).toBe(0);
    const appendCall = toolCalls.find(c => c.name === 'append_page');
    expect(appendCall?.args.text).toBe(relContent);

    const captureRes = await runLauncher(['capture', '--file', './rel.md', '--slug', 'notes/cap-rel', '--json']);
    expect(captureRes.exitCode).toBe(0);
    const captureCall = toolCalls.find(c => c.name === 'capture' && c.args.slug === 'notes/cap-rel');
    expect(String(captureCall?.args.content ?? '')).toContain('From hostile-dotenv caller cwd.');

    const recallRes = await runLauncher(['recall', '--since-last-run', '--json']);
    expect(recallRes.exitCode).toBe(0);
    expect(existsSync(join(installRoot, '.tenxbrain', 'recall-cursors'))).toBe(true);

    const publishRes = await runLauncher(['publish', './share.md', '--markdown']);
    expect(publishRes.exitCode).toBe(0);
    expect(existsSync(join(callerDir, 'share.shared.md'))).toBe(true);
    expect(existsSync(join(installRoot, 'share.shared.md'))).toBe(false);
    expect(readFileSync(join(callerDir, 'share.shared.md'), 'utf8')).toContain('Public body.');

    const backlinksRes = await runLauncher(['check-backlinks', 'check', './notes']);
    expect(backlinksRes.exitCode).toBe(0);

    const doctorRes = await runLauncher(['doctor', '--json']);
    expect(doctorRes.exitCode).toBe(0);
    const doctorJson = JSON.parse(doctorRes.stdout);
    const whoamiCheck = doctorJson.checks.find((c: { name: string }) => c.name === 'whoami_capabilities');
    expect(whoamiCheck?.status).toBe('ok');

    // Invariants: zero ~/.tenxbrain touch, zero evil-home creation, caller dir untouched by config.
    expect(existsSync(join(sentinelHome, '.tenxbrain'))).toBe(false);
    expect(existsSync(evilHome)).toBe(false);
    expect(existsSync(join(callerDir, '.tenxbrain'))).toBe(false);
    expect(existsSync(resolve(installRoot, '.tenxbrain', 'config.json'))).toBe(true);
  });
});
