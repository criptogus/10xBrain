/**
 * v0.37.7.0 #1226 regression test.
 *
 * The autopilot lockfile was hardcoded at `~/.tenxbrain/autopilot.lock`
 * (via `process.env.HOME`), bypassing TENX_HOME. Two brains pointed
 * at different TENX_HOME directories would still write to the same
 * global lockfile; one would silently take over the other on each
 * restart.
 *
 * Fix: route through `tenxbrainPath('autopilot.lock')` which honors
 * TENX_HOME. This file pins the contract via the canonical helper
 * directly, since the autopilot daemon's lifecycle is heavy to drive
 * in a unit test.
 */

import { describe, test, expect } from 'bun:test';
import { withEnv } from './helpers/with-env.ts';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { tenxbrainPath } from '../src/core/config.ts';

describe('autopilot lock path scoped to TENX_HOME (#1226)', () => {
  test('one TENX_HOME produces one canonical lock path', async () => {
    const home = mkdtempSync(join(tmpdir(), 'tenxbrain-autopilot-lock-'));
    await withEnv({ TENX_HOME: home }, async () => {
      const lockPath = tenxbrainPath('autopilot.lock');
      // Lockfile MUST live inside the per-brain TENX_HOME, not under
      // process.env.HOME — that was the pre-fix bug.
      expect(lockPath.startsWith(home)).toBe(true);
      expect(lockPath.endsWith('autopilot.lock')).toBe(true);
    });
  });

  test('two TENX_HOME values produce two distinct lockfiles', async () => {
    const homeA = mkdtempSync(join(tmpdir(), 'tenxbrain-autopilot-A-'));
    const homeB = mkdtempSync(join(tmpdir(), 'tenxbrain-autopilot-B-'));

    let lockA = '';
    let lockB = '';
    await withEnv({ TENX_HOME: homeA }, async () => {
      lockA = tenxbrainPath('autopilot.lock');
    });
    await withEnv({ TENX_HOME: homeB }, async () => {
      lockB = tenxbrainPath('autopilot.lock');
    });

    // The contract that prevents two brains from silently colliding:
    // distinct TENX_HOME values MUST produce distinct lockfile paths.
    expect(lockA).not.toBe(lockB);
    expect(lockA.startsWith(homeA)).toBe(true);
    expect(lockB.startsWith(homeB)).toBe(true);
  });

  test('default (no TENX_HOME override) still produces a valid path', async () => {
    // When TENX_HOME is unset, tenxbrainPath falls through to its
    // default (`~/.tenxbrain`). The path must still exist as a string
    // and end with the expected filename — we don't assert the exact
    // home dir since that varies by environment.
    await withEnv({ TENX_HOME: undefined }, async () => {
      const lockPath = tenxbrainPath('autopilot.lock');
      expect(typeof lockPath).toBe('string');
      expect(lockPath.endsWith('autopilot.lock')).toBe(true);
      expect(lockPath.length).toBeGreaterThan('autopilot.lock'.length);
    });
  });
});
