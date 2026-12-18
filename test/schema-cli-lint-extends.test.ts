// #4501 — `tenxbrain schema lint <name>` must lint the MERGED manifest
// (extends chain resolved), matching the no-name branch's loadActivePack
// path. Pre-fix, the named-pack branch linted the raw loadPackFromFile
// manifest, so a child pack referencing inherited parent types (e.g.
// `enrichable_types: [{type: person}]` with person declared in
// tenxbrain-base) failed lint with `enrichable_types_undeclared`.
//
// Hermetic subprocess tests, same pattern as test/schema-cli.test.ts.

import { describe, expect, test, beforeAll, afterAll } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const REPO_ROOT = join(import.meta.dir, '..');

let TENX_HOME: string;

beforeAll(() => {
  TENX_HOME = mkdtempSync(join(tmpdir(), 'tenxbrain-schema-lint-extends-'));
  // tenxbrainPath appends '.tenxbrain' to TENX_HOME.
  const packsDir = join(TENX_HOME, '.tenxbrain', 'schema-packs');

  // Child pack extending tenxbrain-base; references the INHERITED 'person'
  // page_type. Lint-clean only when the extends chain is resolved.
  mkdirSync(join(packsDir, 'lint-child'), { recursive: true });
  writeFileSync(join(packsDir, 'lint-child', 'pack.yaml'), [
    'api_version: tenxbrain-schema-pack-v1',
    'name: lint-child',
    'version: 1.0.0',
    'extends: tenxbrain-base',
    'enrichable_types:',
    '  - type: person',
    '',
  ].join('\n'), 'utf-8');

  // Child pack whose parent doesn't exist — lint must fall back to the
  // raw child manifest with a warning instead of hard-failing.
  mkdirSync(join(packsDir, 'lint-orphan'), { recursive: true });
  writeFileSync(join(packsDir, 'lint-orphan', 'pack.yaml'), [
    'api_version: tenxbrain-schema-pack-v1',
    'name: lint-orphan',
    'version: 1.0.0',
    'extends: no-such-parent-pack',
    'page_types:',
    '  - name: widget',
    '    primitive: entity',
    '',
  ].join('\n'), 'utf-8');
});

afterAll(() => {
  rmSync(TENX_HOME, { recursive: true, force: true });
});

function tenxbrain(args: string[]): { stdout: string; stderr: string; code: number } {
  const result = spawnSync('bun', ['run', 'src/cli.ts', ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf-8',
    env: {
      ...process.env,
      TENX_DATABASE_URL: '',
      DATABASE_URL: '',
      TENX_HOME,
    },
  });
  return {
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    code: result.status ?? -1,
  };
}

describe('tenxbrain schema lint <name> resolves the extends chain (#4501)', () => {
  test('child pack referencing inherited parent type lints clean', () => {
    const r = tenxbrain(['schema', 'lint', 'lint-child']);
    expect(r.stdout + r.stderr).not.toContain('enrichable_types_undeclared');
    expect(r.code).toBe(0);
    expect(r.stdout).toContain('lint clean');
  }, 30000);

  test('--json reports the child pack name against the merged manifest', () => {
    const r = tenxbrain(['schema', 'lint', 'lint-child', '--json']);
    expect(r.code).toBe(0);
    const parsed = JSON.parse(r.stdout);
    expect(parsed.pack).toBe('lint-child');
    expect(parsed.ok).toBe(true);
  }, 30000);

  test('missing parent falls back to raw child manifest with a stderr warning', () => {
    const r = tenxbrain(['schema', 'lint', 'lint-orphan']);
    // The raw child itself is lint-clean, so the command succeeds …
    expect(r.code).toBe(0);
    // … but the unresolvable chain is surfaced on stderr.
    expect(r.stderr).toContain('could not resolve extends chain');
    expect(r.stderr).toContain('lint-orphan');
  }, 30000);

  test('unknown pack name still errors', () => {
    const r = tenxbrain(['schema', 'lint', 'no-such-pack-anywhere']);
    expect(r.code).toBe(1);
    expect(r.stderr).toContain('Pack not found');
  }, 30000);
});
