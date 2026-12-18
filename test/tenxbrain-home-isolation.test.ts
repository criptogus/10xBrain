/**
 * Hermeticity test: every site that writes under `~/.tenxbrain` must honor
 * `TENX_HOME=<tmp>` and write under `<tmp>/.tenxbrain` instead of the developer's
 * real home.
 *
 * Why this exists: `src/core/config.ts::configDir()` already supports
 * `TENX_HOME` as a parent-dir override (returns `<override>/.tenxbrain`), but
 * historically many call sites built paths from `os.homedir()` directly,
 * bypassing the override. The hermeticity migration migrated every write-side
 * caller to `tenxbrainPath(...)`. This test is the regression gate.
 *
 * Scope: write-isolation only. Read-side host detection in
 * `src/commands/init.ts` (reading `~/.claude`, `~/.openclaw`, etc. for module
 * fingerprinting) is the documented v1 caveat and is NOT asserted here.
 */

import { describe, test, expect } from 'bun:test';
import { mkdtempSync, mkdirSync, existsSync, readdirSync, statSync, rmSync } from 'fs';
import { homedir, tmpdir } from 'os';
import { join } from 'path';

// Save original env so we don't leak between tests. #2823: TENX_AUDIT_DIR
// must be captured too — the shared test bootstrap (test/helpers/audit-dir-preload.ts)
// sets a process-global scratch dir before any test file runs, so "restore"
// here means "put back the preload's value," not "delete the var and let
// it fall through to the real ~/.tenxbrain/audit for every test file that
// runs after this one in the same shard process."
const ORIG_TENX_HOME = process.env.TENX_HOME;
const ORIG_TENX_AUDIT_DIR = process.env.TENX_AUDIT_DIR;

function fresh(): string {
  return mkdtempSync(join(tmpdir(), 'tenxbrain-home-isolation-'));
}

describe('TENX_HOME write-side isolation', () => {
  test('configDir() returns <TENX_HOME>/.tenxbrain when override is set', async () => {
    const tmp = fresh();
    process.env.TENX_HOME = tmp;
    try {
      const { configDir, tenxbrainPath } = await import('../src/core/config.ts');
      expect(configDir()).toBe(join(tmp, '.tenxbrain'));
      expect(tenxbrainPath('foo', 'bar.json')).toBe(join(tmp, '.tenxbrain', 'foo', 'bar.json'));
    } finally {
      process.env.TENX_HOME = ORIG_TENX_HOME;
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  test('configDir() falls back to homedir when TENX_HOME unset', async () => {
    delete process.env.TENX_HOME;
    try {
      const { configDir } = await import('../src/core/config.ts');
      // Contract: when TENX_HOME is unset, configDir() === os.homedir()/.tenxbrain.
      // Asserting against os.homedir() (rather than a "not /tmp/" sentinel) keeps
      // this test correct under safety wrappers that redirect HOME=/tmp/... — the
      // behavior we care about is that the fallback path equals homedir().
      expect(configDir()).toBe(join(homedir(), '.tenxbrain'));
    } finally {
      if (ORIG_TENX_HOME !== undefined) process.env.TENX_HOME = ORIG_TENX_HOME;
    }
  });

  test('rejects relative TENX_HOME', async () => {
    process.env.TENX_HOME = 'relative/path';
    try {
      const { configDir } = await import('../src/core/config.ts');
      expect(() => configDir()).toThrow(/absolute path/);
    } finally {
      process.env.TENX_HOME = ORIG_TENX_HOME;
    }
  });

  test("rejects TENX_HOME containing '..' segments", async () => {
    process.env.TENX_HOME = '/tmp/foo/../bar';
    try {
      const { configDir } = await import('../src/core/config.ts');
      expect(() => configDir()).toThrow(/'\.\.' segments/);
    } finally {
      process.env.TENX_HOME = ORIG_TENX_HOME;
    }
  });

  test('saveConfig/loadConfig honor TENX_HOME', async () => {
    const tmp = fresh();
    process.env.TENX_HOME = tmp;
    try {
      const { saveConfig, loadConfig } = await import('../src/core/config.ts');
      const cfg = { engine: 'pglite' as const, database_path: join(tmp, '.tenxbrain', 'brain.pglite') };
      saveConfig(cfg);
      // Config file should exist under the override, NOT under real ~/.tenxbrain.
      expect(existsSync(join(tmp, '.tenxbrain', 'config.json'))).toBe(true);

      // Round-trip: loadConfig() finds it back via the override.
      const loaded = loadConfig();
      expect(loaded?.engine).toBe('pglite');
      expect(loaded?.database_path).toBe(cfg.database_path);
    } finally {
      process.env.TENX_HOME = ORIG_TENX_HOME;
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  test('integrity, sync-failures, integrations heartbeat resolve under TENX_HOME', async () => {
    const tmp = fresh();
    process.env.TENX_HOME = tmp;
    try {
      const { tenxbrainPath } = await import('../src/core/config.ts');
      // Spot-check a representative set of paths used across the migrated sites.
      const paths = [
        tenxbrainPath('integrity-review.md'),                       // src/commands/integrity.ts
        tenxbrainPath('sync-failures.jsonl'),                       // src/core/sync.ts
        tenxbrainPath('integrations', 'recipe-x'),                  // src/commands/integrations.ts
        tenxbrainPath('migrate-manifest.json'),                     // src/commands/migrate-engine.ts
        tenxbrainPath('import-checkpoint.json'),                    // src/commands/import.ts
        tenxbrainPath('migrations', 'v0_13_1-rollback.jsonl'),      // src/commands/migrations/v0_13_1.ts
        tenxbrainPath('migrations', 'pending-host-work.jsonl'),     // src/commands/migrations/v0_14_0.ts
        tenxbrainPath('audit'),                                     // shell-audit / backpressure-audit
        tenxbrainPath('cycle.lock'),                                // src/core/cycle.ts
        tenxbrainPath('validator-lint.jsonl'),                      // src/core/output/post-write.ts
        tenxbrainPath('brain.pglite'),                              // init pglite default
      ];
      for (const p of paths) {
        expect(p.startsWith(join(tmp, '.tenxbrain'))).toBe(true);
      }
    } finally {
      process.env.TENX_HOME = ORIG_TENX_HOME;
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  test('TENX_AUDIT_DIR override still wins over TENX_HOME', async () => {
    const tmp = fresh();
    const auditTmp = fresh();
    process.env.TENX_HOME = tmp;
    process.env.TENX_AUDIT_DIR = auditTmp;
    try {
      const { resolveAuditDir } = await import('../src/core/minions/handlers/shell-audit.ts');
      // Per the docstring: TENX_AUDIT_DIR is the explicit override and wins.
      expect(resolveAuditDir()).toBe(auditTmp);
    } finally {
      process.env.TENX_HOME = ORIG_TENX_HOME;
      if (ORIG_TENX_AUDIT_DIR === undefined) {
        delete process.env.TENX_AUDIT_DIR;
      } else {
        process.env.TENX_AUDIT_DIR = ORIG_TENX_AUDIT_DIR;
      }
      rmSync(tmp, { recursive: true, force: true });
      rmSync(auditTmp, { recursive: true, force: true });
    }
  });
});

// GBRA-133: the writers that used to build paths from homedir() run in a child
// process whose HOME is a scratch dir (so homedir() really is that dir, with no
// libuv homedir cache from this process) and whose TENX_HOME is another one.
// Every file must land under <TENX_HOME>/.tenxbrain and nothing under $HOME/.tenxbrain.
describe('GBRA-133: HOME=<tmp> with TENX_HOME set writes nothing under $HOME/.tenxbrain', () => {
  test('routed writers and default paths follow TENX_HOME', () => {
    const home = fresh();
    const parent = fresh();
    const gb = join(parent, '.tenxbrain');
    const src = join(import.meta.dir, '..', 'src');
    const script = `
      const out = {};
      const { recordUpgradeError } = await import('${src}/commands/upgrade.ts');
      recordUpgradeError({ phase: 'probe', fromVersion: '0.0.1', toVersion: '0.0.2', error: 'e', hint: 'h' });
      const mounts = await import('${src}/commands/mounts.ts');
      mounts.__testing.writeMountsFile({ version: 1, mounts: [] });
      out.mounts = mounts.__testing.getMountsPath();
      const registry = await import('${src}/core/brain-registry.ts');
      out.registryMounts = registry.__testing.getMountsPath();
      const { writeMountsCache } = await import('${src}/core/mounts-cache.ts');
      out.cache = writeMountsCache(process.env.SKILLS_DIR, []).resolverPath;
      const { appendPushLog } = await import('${src}/core/brain-repo-durability.ts');
      appendPushLog('ok', 'main', 'abcdef0123');
      const { localHostId, existingLocalHostId } = await import('${src}/core/persistence/identity.ts');
      out.host = localHostId() === existingLocalHostId();
      out.pid = (await import('${src}/core/minions/supervisor.ts')).DEFAULT_PID_FILE;
      out.captures = (await import('${src}/core/skillopt/held-out.ts')).capturesDir();
      out.patterns = (await import('${src}/core/transcripts/render.ts')).defaultUserPatternsPath();
      const eval_ = await import('${src}/commands/notability-eval.ts');
      out.mining = eval_.defaultMiningOutPath();
      out.review = eval_.defaultReviewOutPath();
      console.log(JSON.stringify(out));
    `;
    try {
      const skills = join(parent, 'skills');
      mkdirSync(skills, { recursive: true });
      const env: Record<string, string> = { ...process.env as Record<string, string>, HOME: home, TENX_HOME: parent, SKILLS_DIR: skills };
      for (const k of ['TENX_MOUNTS_PATH', 'TENX_SUPERVISOR_PID_FILE', 'TENX_AUDIT_DIR', 'USERPROFILE']) delete env[k];
      const proc = Bun.spawnSync([process.execPath, '-e', script], { env, cwd: parent });
      expect(proc.stderr.toString()).not.toContain('error:');
      expect(proc.exitCode).toBe(0);
      const out = JSON.parse(proc.stdout.toString().trim().split('\n').pop()!);
      expect(out.host).toBe(true);
      for (const key of ['mounts', 'registryMounts', 'cache', 'pid', 'captures', 'patterns', 'mining', 'review']) {
        expect(out[key].startsWith(gb + '/')).toBe(true);
      }
      for (const file of ['upgrade-errors.jsonl', 'mounts.json', 'mounts-cache/RESOLVER.md', 'brain-push.log', 'persistence/host.json']) {
        expect(existsSync(join(gb, file))).toBe(true);
      }
      expect(existsSync(join(home, '.tenxbrain'))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
      rmSync(parent, { recursive: true, force: true });
    }
  });
});

