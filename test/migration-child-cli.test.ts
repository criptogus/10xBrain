/**
 * #5184: migration children run the CLI that is running the migration, not
 * whatever `tenxbrain` PATH resolves to. A PATH `tenxbrain` can be another version,
 * or a wrapper that sets its own TENX_HOME / database URL, so backfills
 * (extract links/timeline, repair-jsonb), smoke checks and the autopilot
 * install acted on another brain.
 */

import { describe, test, expect } from 'bun:test';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { tmpdir } from 'os';

import { tenxbrainChildCommand, runtenxbrainSubprocess } from '../src/commands/migrations/in-process.ts';
import { withEnv } from './helpers/with-env.ts';

const REPO = resolve(import.meta.dir, '..');

describe('#5184 tenxbrainChildCommand', () => {
  test('a compiled CLI replaces every tenxbrain command word, including after ||', () => {
    expect(tenxbrainChildCommand('tenxbrain get_stats --json 2>/dev/null || tenxbrain stats', {}, '/opt/tenxbrain-1/tenxbrain', undefined))
      .toBe("'/opt/tenxbrain-1/tenxbrain' get_stats --json 2>/dev/null || '/opt/tenxbrain-1/tenxbrain' stats");
  });

  test('a source run invokes bun with the running cli.ts', () => {
    expect(tenxbrainChildCommand('tenxbrain extract links --source db', {}, '/usr/local/bin/bun', '/repo/src/cli.ts'))
      .toBe("'/usr/local/bin/bun' '/repo/src/cli.ts' extract links --source db");
  });

  test('paths with quotes stay one shell word', () => {
    expect(tenxbrainChildCommand('tenxbrain jobs smoke', {}, "/opt/o'brien/tenxbrain", undefined))
      .toBe("'/opt/o'\\''brien/tenxbrain' jobs smoke");
  });

  test('Windows uses double quotes (execSync runs cmd.exe there)', () => {
    expect(tenxbrainChildCommand('tenxbrain jobs smoke', {}, 'C:\\Program Files\\tenxbrain\\tenxbrain.exe', undefined, 'win32'))
      .toBe('"C:\\Program Files\\tenxbrain\\tenxbrain.exe" jobs smoke');
  });

  test('only command words change: arguments and other commands are left alone', () => {
    expect(tenxbrainChildCommand('tenxbrain jobs submit tenxbrain-x', {}, '/b/tenxbrain', undefined)).toBe("'/b/tenxbrain' jobs submit tenxbrain-x");
    expect(tenxbrainChildCommand("sh -c 'echo tenxbrain'", {}, '/b/tenxbrain', undefined)).toBe("sh -c 'echo tenxbrain'");
  });

  test('when the running CLI cannot be identified, PATH resolution is kept', () => {
    expect(tenxbrainChildCommand('tenxbrain jobs smoke', {}, '/usr/local/bin/bun', '/repo/test/x.test.ts')).toBe('tenxbrain jobs smoke');
  });
});

describe('#5184 runtenxbrainSubprocess runs the resolved CLI, not a PATH decoy', () => {
  test('the child is the resolved CLI even with a different tenxbrain first on PATH', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'tenxbrain-5184-'));
    try {
      writeFileSync(join(dir, 'tenxbrain'), '#!/bin/sh\necho "DECOY $@"\n', { mode: 0o755 });
      const running = join(dir, 'running-cli');
      writeFileSync(running, '#!/bin/sh\necho "RUNNING $@"\n', { mode: 0o755 });
      await withEnv({ PATH: `${dir}:${process.env.PATH ?? ''}`, TENX_JOB_CHILD_CLI: running }, () => {
        expect(runtenxbrainSubprocess('tenxbrain extract links --source db').trim()).toBe('RUNNING extract links --source db');
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('#5184 no migration spawns a name-resolved tenxbrain', () => {
  test('every direct execSync of a tenxbrain command goes through tenxbrainChildCommand', () => {
    const dir = join(REPO, 'src', 'commands', 'migrations');
    const offenders: string[] = [];
    for (const file of readdirSync(dir).filter(f => f.endsWith('.ts'))) {
      // test-reads-source-ok[structural]: every migration spawn site, including ones only reachable mid-upgrade, must use the resolved CLI.
      const src = readFileSync(join(dir, file), 'utf-8');
      const lines = src.split('\n');
      lines.forEach((line, i) => {
        if (/^\s*(\/\/|\*)/.test(line)) return;
        if (/(?:execSync|spawnSync|execFileSync)\(\s*['"`]tenxbrain\b/.test(line)) offenders.push(`${file}:${i + 1}`);
      });
    }
    expect(offenders).toEqual([]);
  });
});
