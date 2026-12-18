/**
 * Pre-test setup: point TENX_HOME at a per-run scratch directory so unit
 * tests never resolve the operator's real `~/.tenxbrain`.
 *
 * Why this exists: config resolution (`configPath()`/`tenxbrainPath()` and every
 * loadConfig tier-6 file-plane read) falls back to the real home when
 * TENX_HOME is unset. Any test that exercises a config-honoring code path
 * without its own `withEnv({ TENX_HOME: ... })` silently changes behavior
 * with whatever the operator's live `~/.tenxbrain/config.json` happens to say —
 * schema_pack, engine, model routing, feature toggles. Concretely observed:
 * 27 cycle/autopilot/dream tests flipped red on a dev box the moment a
 * sibling workspace's run rewrote the real config.json mid-day, while the
 * identical commit stayed green in CI (which has no ~/.tenxbrain at all). The
 * reverse leak is worse — tests have historically CLOBBERED the operator's
 * real config (`config.json.clobbered-*` remnants).
 *
 * Fix: same pattern as audit-dir-preload (#2823) and sync-failures-preload —
 * set the env once, globally, before any test file loads, to a fresh mkdtemp
 * dir unique to THIS process. Each shard is its own bun process, so shards
 * don't collide; the OS reaps tmp.
 *
 * Only sets the var if it isn't already set: the e2e wrapper
 * (scripts/run-e2e.sh) exports its own isolated TENX_HOME before bun
 * starts, and tests that manage TENX_HOME via withEnv save/restore around
 * this default like any other env var. An operator who deliberately exports
 * TENX_HOME keeps their override.
 *
 * Imported by `bunfig.toml` via
 * `preload = [..., "./test/helpers/tenxbrain-home-preload.ts"]`.
 */
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

if (!process.env.TENX_HOME) {
  const dir = mkdtempSync(join(tmpdir(), 'tenxbrain-test-home-'));
  process.env.TENX_HOME = dir;
  if (process.env.TENX_DEBUG_PRELOAD === '1') {
    console.error(`[tenxbrain-home-preload] TENX_HOME=${dir}`);
  }
}
