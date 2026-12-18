/**
 * The operator-env scrub policy, shared by test/helpers/operator-env-preload.ts
 * (which applies it before any test file loads) and
 * scripts/check-test-env-opt-ins.ts (which fails on a test that gates
 * execution on a TENX_* name this policy strips). Side-effect free.
 *
 * Naming rule for test opt-ins: `TENX_TEST_<AREA>_<WHAT>`; paid ones
 * `TENX_TEST_LIVE_<WHAT>`. The `TENX_TEST_` prefix survives the scrub, so a
 * test opt-in under it can never be silently stripped. Documented exceptions
 * kept for compatibility: the `TENX_REAL_*`, `TENX_E2E_*`, `TENX_CI_*`
 * prefixes and the two `*_LIVE*` exact rows below.
 */

/** Operator/agent workspace prefixes with no test-machinery tenants. */
export const STRIP_PREFIX = /^(CONDUCTOR_|MCP_|OPENCLAW_)/;

export const KEEP_EXACT: ReadonlySet<string> = new Set([
  'TENX_HOME', // per-run HOME isolation — tenxbrain-home-preload and run-e2e.sh both respect a pre-set value
  'TENX_DATABASE_URL', // e2e DB target; database-url-guard-preload (registered first) already vetoed un-opted runs
  'TENX_MODEL_DISCOVERY', // operator override provider-keys-preload deliberately respects
  'TENX_PGLITE_SNAPSHOT', // schema-snapshot fast path exported by every unit runner (scripts/lib/test-env.sh)
  'TENX_NO_SNAPSHOT', // cold-path opt-out must survive this preload and reach CLI children
  'TENX_PGBOUNCER_URL', // explicit pooled test target supplied by ci-local
  'TENX_PGBOUNCER_DIRECT_URL', // admin connection used to create the isolated pooler test DB
  'TENX_SUPAVISOR_URL', // explicit Supavisor transaction-mode test target (#6543 supavisor-read-pool E2E)
  'TENX_COMPILED_BIN', // heavy-lane compile-once binary (agent-harness.ts ensureCompiledtenxbrain)
  'TENX_AUDIT_DIR', // audit-dir-preload honors a wrapper pre-set (inspect audit output after a run)
  'TENX_SYNC_FAILURES_DIR', // same wrapper pre-set contract in sync-failures-preload
  'TENX_DEBUG_PRELOAD', // the preload stack's own logging hatch
  'TENX_GRADUATION_FIXTURE_CACHE', // cache directory for the 1k/10k graduation history fixtures (scripts/persistence/graduation-fixture.ts); a location, not a behavior gate
  'TENX_OLDER_RELEASE_DIR', // per-tag older-release binaries the graduation-clients suite builds once (test/helpers/graduation-e2e.ts)
  // Documented exception to the TENX_TEST_LIVE_* rule: paid live layer of
  // cycle-synthesize-triage-calibration.
  'TENX_TRIAGE_CALIBRATION_LIVE',
  // Documented exception: opt-in keyed System One wire test
  // (test/live/decide-typesafe.live.test.ts).
  'TENX_LIVE_TYPESAFE',
]);

// TENX_TEST_*: test-control opt-ins (ALLOW_DATABASE_URL, KEEP_PROVIDER_KEYS,
// shard/memory knobs) must survive their own scrub or every escape hatch is a
// dead end. TENX_CI_*: ci-local.sh port plumbing. TENX_E2E_*: db-guard's
// name-floor opt-in (its error message tells operators to set it) + e2e
// runner knobs. TENX_REAL_*: heavy-lane real-agent door-suite opt-ins read
// in-process by test/e2e/install-real-*.serial.test.ts.
export const KEEP_PREFIX = /^TENX_(TEST_|CI_|E2E_|REAL_)/;

/**
 * Test opt-ins renamed into the TENX_TEST_ namespace. Under their old names
 * the scrub deleted them before any test read them, so every opt-in below was
 * a silent no-op. Setting an old name now stops the run with the rename line
 * instead of skipping silently. Shell readers (scripts/check-bash32.sh) carry
 * the same check for the names they read.
 */
export const RENAMED: Readonly<Record<string, string>> = {
  TENX_BASH32_REQUIRE: 'TENX_TEST_BASH32_REQUIRE',
  TENX_PERF_BUDGET_MULTIPLIER: 'TENX_TEST_PERF_BUDGET_MULTIPLIER',
  TENX_SKIP_SUBPROCESS_TESTS: 'TENX_TEST_SKIP_SUBPROCESS',
  TENX_REQUIRE_LAUNCHD: 'TENX_TEST_REQUIRE_LAUNCHD',
  TENX_SKIP_LAUNCHD_E2E: 'TENX_TEST_SKIP_LAUNCHD',
  TENX_ENFORCE_E5_BUDGET: 'TENX_TEST_ENFORCE_E5_BUDGET',
  TENX_REQUIRE_COMPILE: 'TENX_TEST_REQUIRE_COMPILE',
  TENX_TEST_HOUSEHOLD_LIVE: 'TENX_TEST_LIVE_HOUSEHOLD',
};

/** Whether the scrub deletes `name` from a test process's environment. */
export function isStripped(name: string): boolean {
  if (STRIP_PREFIX.test(name)) return true;
  return name.startsWith('TENX_') && !KEEP_EXACT.has(name) && !KEEP_PREFIX.test(name);
}

/** The fail-fast message for an old opt-in name, or null when `name` was not renamed. */
export function renamedOptInMessage(name: string, value: string): string | null {
  const next = RENAMED[name];
  if (!next) return null;
  return [
    `${name} was renamed to ${next}.`,
    'Why: test opt-ins must survive the operator-env scrub (test/helpers/operator-env-preload.ts), which deletes TENX_* names outside TENX_TEST_*; under the old name this opt-in was silently ignored.',
    `Fix: unset ${name} && export ${next}=${value}`,
    'Docs: docs/TESTING.md#test-isolation-lint-and-helpers',
  ].join('\n');
}
