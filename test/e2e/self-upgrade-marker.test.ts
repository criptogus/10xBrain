/**
 * E2E: the self-upgrade marker actually fires on a real `tenxbrain` invocation.
 *
 * This is the load-bearing proof of the "rides invocation frequency" mechanism:
 * spawn a real `bun src/cli.ts <cmd>` with a warm "upgrade available" cache and
 * assert the startup hook prints `UPGRADE_AVAILABLE` on stderr — which is what an
 * agent (Claude Code / Codex / OpenClaw) keys off to run the tenxbrain-upgrade skill.
 *
 * Carrier command: `config get self_upgrade.mode` — runs the startup hook, needs
 * no DB and no network, exits fast. Every case that reaches the cache check
 * pre-writes a fresh cache, so the hook emits from cache and never spawns the
 * detached `check-update --refresh-cache` network refresh (hermetic). A case
 * without a cache leaks that refresh into the runner's HOME (scripts/run-e2e.sh
 * then cannot remove the file's home).
 *
 * The child is spawned with NODE_ENV unset (the production code gates the hook
 * off under NODE_ENV=test to keep the unit suite from spawning refreshers).
 */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { VERSION } from '../../src/version.ts';
import { writeChannelCache } from '../helpers/update-cache.ts';

let home: string;
let tenxbrainDir: string;
const repoRoot = process.cwd();

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'tenxbrain-marker-'));
  tenxbrainDir = join(home, '.tenxbrain');
  mkdirSync(tenxbrainDir, { recursive: true });
});

afterEach(() => {
  rmSync(home, { recursive: true, force: true });
});

function writeCache(line: string): void {
  writeChannelCache(tenxbrainDir, line, { channel: 'stable' }); // checked_at = now → fresh; stable is the default channel
}

function runtenxbrain(mode: string | undefined): { stdout: string; stderr: string; code: number } {
  const env: Record<string, string> = { ...process.env } as Record<string, string>;
  delete env.NODE_ENV; // un-gate the startup hook (production code skips it under test)
  delete env.TENX_SKIP_STARTUP_HOOKS;
  delete env.DATABASE_URL;
  delete env.TENX_DATABASE_URL;
  env.TENX_HOME = home;
  if (mode === undefined) delete env.TENX_SELF_UPGRADE_MODE;
  else env.TENX_SELF_UPGRADE_MODE = mode;
  const r = Bun.spawnSync(['bun', 'src/cli.ts', 'config', 'get', 'self_upgrade.mode'], {
    cwd: repoRoot,
    env,
    stdout: 'pipe',
    stderr: 'pipe',
  });
  return {
    stdout: r.stdout.toString(),
    stderr: r.stderr.toString(),
    code: r.exitCode ?? -1,
  };
}

describe('self-upgrade marker on a real invocation', () => {
  test('notify mode + fresh upgrade_available cache → emits UPGRADE_AVAILABLE on stderr', () => {
    writeCache(`UPGRADE_AVAILABLE ${VERSION} 0.99.0`);
    const { stderr } = runtenxbrain('notify');
    expect(stderr).toContain(`UPGRADE_AVAILABLE ${VERSION} 0.99.0`);
    expect(stderr).not.toContain('Run: tenxbrain self-upgrade');
  });

  test('#7147: one banner per window across calls; a newer latest prints again at once', () => {
    writeCache(`UPGRADE_AVAILABLE ${VERSION} 0.99.0`);
    const banners = (stderr: string) => stderr.split('\n').filter(line => line.startsWith('UPGRADE_AVAILABLE') || line.includes('available. Run: tenxbrain self-upgrade'));
    expect(banners(runtenxbrain('notify').stderr)).toEqual([`UPGRADE_AVAILABLE ${VERSION} 0.99.0`]);
    expect(banners(runtenxbrain('notify').stderr)).toEqual([]);
    writeCache(`UPGRADE_AVAILABLE ${VERSION} 0.99.1`);
    expect(banners(runtenxbrain('notify').stderr)).toEqual([`UPGRADE_AVAILABLE ${VERSION} 0.99.1`]);
  });

  test('off mode → no marker (update checks disabled)', () => {
    writeCache(`UPGRADE_AVAILABLE ${VERSION} 0.99.0`);
    const { stderr } = runtenxbrain('off');
    expect(stderr).not.toContain('UPGRADE_AVAILABLE');
  });

  test('up_to_date cache → no marker', () => {
    writeCache(`UP_TO_DATE ${VERSION}`);
    const { stderr } = runtenxbrain('notify');
    expect(stderr).not.toContain('UPGRADE_AVAILABLE');
  });

  test('cache latest == running version → suppressed (no marker, no human sentence)', () => {
    writeCache(`UPGRADE_AVAILABLE ${VERSION} ${VERSION}`);
    const { stderr } = runtenxbrain('notify');
    expect(stderr).not.toContain('UPGRADE_AVAILABLE');
    expect(stderr).not.toContain('Run: tenxbrain self-upgrade');
  });

  test('foreign-writer cache → marker prints the RUNNING version, not the writer\'s', () => {
    // An older tenxbrain on PATH wrote the cache: marker.current is 0.0.1, not us.
    writeCache('UPGRADE_AVAILABLE 0.0.1 0.99.0');
    const { stderr } = runtenxbrain('notify');
    expect(stderr).toContain(`UPGRADE_AVAILABLE ${VERSION} 0.99.0`);
    expect(stderr).not.toContain('UPGRADE_AVAILABLE 0.0.1');
  });

  test('active snooze for the version → no marker (notify mode honors snooze)', () => {
    writeCache(`UPGRADE_AVAILABLE ${VERSION} 0.99.0`);
    const now = Date.now();
    writeFileSync(join(tenxbrainDir, 'update-snoozed.stable.json'), JSON.stringify({ version: '0.99.0', level: 1, ts: now, until: now + 86_400_000 }) + '\n');
    const { stderr } = runtenxbrain('notify');
    expect(stderr).not.toContain('UPGRADE_AVAILABLE');
  });

  test('GBRA-224: a legacy unpartitioned cache is never read, and the one-time channel notice prints once', () => {
    writeFileSync(join(tenxbrainDir, 'last-update-check'), `UPGRADE_AVAILABLE ${VERSION} 0.99.0\n`);
    writeChannelCache(tenxbrainDir, `UP_TO_DATE ${VERSION}`, { channel: 'stable' });
    const first = runtenxbrain('notify').stderr;
    expect(first).not.toContain('UPGRADE_AVAILABLE');
    expect(first.split('\n').filter(l => l.startsWith('[tenxbrain notice release_channel]'))).toHaveLength(1);
    expect(first).toContain('tenxbrain config set self_upgrade.channel alpha');
    expect(runtenxbrain('notify').stderr).not.toContain('[tenxbrain notice release_channel]');
  });

  test('JUST_UPGRADED breadcrumb → one-time confirmation on stderr, then cleared', () => {
    writeCache(`UP_TO_DATE ${VERSION}`);
    const breadcrumb = join(tenxbrainDir, 'just-upgraded-from');
    writeFileSync(breadcrumb, '0.42.0\n');
    const { stderr } = runtenxbrain('notify');
    expect(stderr).toContain(`JUST_UPGRADED 0.42.0 ${VERSION}`);
    expect(existsSync(breadcrumb)).toBe(false); // consumed
  });

  test('--quiet suppresses the marker', () => {
    writeCache(`UPGRADE_AVAILABLE ${VERSION} 0.99.0`);
    const env: Record<string, string> = { ...process.env } as Record<string, string>;
    delete env.NODE_ENV;
    delete env.DATABASE_URL;
    delete env.TENX_DATABASE_URL;
    env.TENX_HOME = home;
    env.TENX_SELF_UPGRADE_MODE = 'notify';
    const r = Bun.spawnSync(['bun', 'src/cli.ts', '--quiet', 'config', 'get', 'self_upgrade.mode'], {
      cwd: repoRoot,
      env,
      stdout: 'pipe',
      stderr: 'pipe',
    });
    expect(r.stderr.toString()).not.toContain('UPGRADE_AVAILABLE');
  });
});
