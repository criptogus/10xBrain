/**
 * #4023 operator-context hermeticity: a bare `bun test` must not inherit the
 * operator's ambient agent/workspace context. A stray TENX_SOURCE
 * short-circuits source resolution at tier `env` before the tier under test;
 * a TENX_CYCLE_FRESHNESS_WARN_HOURS moves the very threshold
 * doctor-cycle-freshness asserts; CONDUCTOR_/MCP_/OPENCLAW_ workspace vars
 * are one `tenxbrain init`-shaped test away from the same class. run-e2e.sh
 * already scrubs these for the E2E lane; test/helpers/operator-env-preload.ts
 * is the unit-lane equivalent, and the repo's own test machinery (the
 * TENX_TEST_ / TENX_CI_ / TENX_E2E_ / TENX_REAL_ prefixes + the exact
 * keeps) must survive it.
 *
 * Each case spawns a real `bun test` child on a probe fixture with a
 * controlled environment (the database-url-guard-preload.test.ts pattern), so
 * what's asserted is the actual preload behavior, not a re-implementation of
 * it. The probe reports the surviving values as JSON; all asserting happens
 * here.
 */
import { describe, test, expect } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

const REPO_ROOT = resolve(import.meta.dir, '..');
const PROBE = 'test/fixtures/preload-guard/operator-env-probe.test.ts';

/**
 * Base child env: inherit, then strip every var these cases assert on plus
 * the guard/scrub opt-ins, so a dev shell's own exports can't contaminate
 * either direction of an assertion.
 */
function baseEnv(probed: string[]): Record<string, string> {
  const drop = new Set([
    ...probed,
    'DATABASE_URL',
    'TENX_DATABASE_URL',
    'TENX_TEST_ALLOW_DATABASE_URL',
    'TENX_TEST_KEEP_AMBIENT_ENV',
    'TENX_DEBUG_PRELOAD',
  ]);
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (v === undefined || drop.has(k)) continue;
    env[k] = v;
  }
  return env;
}

function runProbe(
  ambient: Record<string, string>,
  probed: string[],
): { exitCode: number; stderr: string; report: Record<string, string | null> } {
  const dir = mkdtempSync(join(tmpdir(), 'gb-operator-env-probe-'));
  const out = join(dir, 'report.json');
  try {
    const proc = Bun.spawnSync(['bun', 'test', '--timeout=15000', PROBE], {
      cwd: REPO_ROOT,
      env: {
        ...baseEnv(probed),
        ...ambient,
        TENX_TEST_OPERATOR_ENV_PROBE_OUT: out,
        TENX_TEST_OPERATOR_ENV_PROBE_NAMES: probed.join(','),
      },
      stdout: 'pipe',
      stderr: 'pipe',
      // A hung child would otherwise block the sync call past bun's own
      // per-test timeout (which cannot preempt a native sync call).
      timeout: 20_000,
      killSignal: 'SIGKILL',
    });
    let report: Record<string, string | null> = {};
    try {
      report = JSON.parse(readFileSync(out, 'utf8'));
    } catch {
      // Leave {} — the exitCode assertion will surface the child failure.
    }
    return { exitCode: proc.exitCode ?? -1, stderr: proc.stderr.toString(), report };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('operator-env-preload (#4023)', () => {
  test('strips ambient operator context: CONDUCTOR_/MCP_/OPENCLAW_ wholesale, TENX_ config overrides', () => {
    const probed = [
      'CONDUCTOR_WORKSPACE_NAME',
      'MCP_SCOPE',
      'OPENCLAW_WORKSPACE',
      'TENX_SOURCE',
      'TENX_CYCLE_FRESHNESS_WARN_HOURS',
      'TENX_BRAIN_ID',
    ];
    const r = runProbe(
      {
        CONDUCTOR_WORKSPACE_NAME: 'ambient-leak',
        MCP_SCOPE: 'ambient-leak',
        OPENCLAW_WORKSPACE: 'ambient-leak',
        TENX_SOURCE: 'default',
        TENX_CYCLE_FRESHNESS_WARN_HOURS: '10',
        TENX_BRAIN_ID: 'ambient-leak',
      },
      probed,
    );
    expect(r.exitCode).toBe(0);
    for (const name of probed) expect({ [name]: r.report[name] }).toEqual({ [name]: null });
  }, 30_000);

  test('keeps the test machinery the runners and CI workflows export', () => {
    const probed = [
      'TENX_MODEL_DISCOVERY',
      'TENX_PGLITE_SNAPSHOT',
      'TENX_TEST_DEFAULT_SNAPSHOT',
      'TENX_NO_SNAPSHOT',
      'TENX_PGBOUNCER_URL',
      'TENX_PGBOUNCER_DIRECT_URL',
      'TENX_CI_REQUIRE_PGBOUNCER',
      'TENX_COMPILED_BIN',
      'TENX_TEST_SENTINEL',
      'TENX_CI_PG_PORT',
      'TENX_E2E_ALLOW_DB',
      'TENX_REAL_HERMES_E2E',
    ];
    const ambient: Record<string, string> = {
      // '1' (not 'off') so a strip is distinguishable from provider-keys-
      // preload's own default of 'off' when the var is absent.
      TENX_MODEL_DISCOVERY: '1',
      TENX_PGLITE_SNAPSHOT: 'probe-snapshot.tar',
      TENX_TEST_DEFAULT_SNAPSHOT: '/probe/default-snapshot.tar',
      TENX_NO_SNAPSHOT: '0',
      TENX_PGBOUNCER_URL: 'postgresql://pooler.example/tenxbrain_test',
      TENX_PGBOUNCER_DIRECT_URL: 'postgresql://direct.example/tenxbrain_test',
      TENX_CI_REQUIRE_PGBOUNCER: '1',
      TENX_COMPILED_BIN: '/probe/bin/tenxbrain',
      TENX_TEST_SENTINEL: 'kept',
      TENX_CI_PG_PORT: '5434',
      TENX_E2E_ALLOW_DB: 'tenxbrain_probe_db',
      TENX_REAL_HERMES_E2E: '0',
    };
    const r = runProbe(ambient, probed);
    expect(r.exitCode).toBe(0);
    for (const name of probed) expect({ [name]: r.report[name] }).toEqual({ [name]: ambient[name] });
  }, 30_000);

  test('cold snapshot opt-out survives preload and clears both inherited snapshot paths', () => {
    const r = runProbe({
      TENX_NO_SNAPSHOT: '1',
      TENX_PGLITE_SNAPSHOT: '/probe/legacy.tar',
      TENX_TEST_DEFAULT_SNAPSHOT: '/probe/default.tar',
    }, ['TENX_NO_SNAPSHOT', 'TENX_PGLITE_SNAPSHOT', 'TENX_TEST_DEFAULT_SNAPSHOT']);
    expect(r.exitCode).toBe(0);
    expect(r.report).toEqual({ TENX_NO_SNAPSHOT: '1', TENX_PGLITE_SNAPSHOT: null, TENX_TEST_DEFAULT_SNAPSHOT: null });
  }, 30_000);

  test('keeps TENX_DATABASE_URL in the opted-in e2e lane', () => {
    // The e2e wrappers export TENX_DATABASE_URL as the lane's target; a
    // blanket TENX_* delete here would sever it AFTER the guard preload
    // approved the run.
    const url = 'postgresql://localhost:5434/tenxbrain_probe';
    const r = runProbe(
      { TENX_DATABASE_URL: url, TENX_TEST_ALLOW_DATABASE_URL: '1' },
      ['TENX_DATABASE_URL'],
    );
    expect(r.exitCode).toBe(0);
    expect(r.report.TENX_DATABASE_URL).toBe(url);
  }, 30_000);

  test('TENX_TEST_KEEP_AMBIENT_ENV=1 disables the scrub', () => {
    const r = runProbe(
      { TENX_SOURCE: 'default', TENX_TEST_KEEP_AMBIENT_ENV: '1' },
      ['TENX_SOURCE'],
    );
    expect(r.exitCode).toBe(0);
    expect(r.report.TENX_SOURCE).toBe('default');
  }, 30_000);

  test('a renamed test opt-in set under its old name stops the run with the rename line', () => {
    // Under the old names the scrub deleted these before any test read them,
    // so the gated tests skipped silently (D7). The preload now exits first.
    for (const [old, next] of [
      ['TENX_SKIP_SUBPROCESS_TESTS', 'TENX_TEST_SKIP_SUBPROCESS'],
      ['TENX_BASH32_REQUIRE', 'TENX_TEST_BASH32_REQUIRE'],
    ]) {
      // Also with the scrub disabled: the old-name check runs before it.
      const r = runProbe({ [old]: '1', TENX_TEST_KEEP_AMBIENT_ENV: '1' }, [old]);
      expect(r.exitCode).toBe(2);
      expect(r.stderr).toContain(`${old} was renamed to ${next}.`);
      expect(r.stderr).toContain(`Fix: unset ${old} && export ${next}=1`);
      expect(r.stderr).toContain('Docs: docs/TESTING.md#test-isolation-lint-and-helpers');
      expect(r.report).toEqual({});
    }
  }, 60_000);

  test('the new opt-in names survive the scrub', () => {
    const probed = ['TENX_TEST_SKIP_SUBPROCESS', 'TENX_TEST_BASH32_REQUIRE', 'TENX_TEST_PERF_BUDGET_MULTIPLIER'];
    const ambient = { TENX_TEST_SKIP_SUBPROCESS: '1', TENX_TEST_BASH32_REQUIRE: '1', TENX_TEST_PERF_BUDGET_MULTIPLIER: '3' };
    const r = runProbe(ambient, probed);
    expect(r.exitCode).toBe(0);
    expect(r.report).toEqual(ambient);
  }, 30_000);

  test('TENX_DEBUG_PRELOAD=1 logs removed names, never values', () => {
    const r = runProbe(
      { TENX_SOURCE: 'hunter2-not-for-logs', TENX_DEBUG_PRELOAD: '1' },
      ['TENX_SOURCE'],
    );
    expect(r.exitCode).toBe(0);
    expect(r.stderr).toContain('TENX_SOURCE');
    expect(r.stderr).not.toContain('hunter2-not-for-logs');
  }, 30_000);
});
