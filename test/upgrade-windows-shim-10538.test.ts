/**
 * #10538: on Windows, `tenxbrain upgrade` runs through Bun's ~/.bun/bin/tenxbrain.exe launcher, which Windows keeps open.
 * `bun remove -g tenxbrain` deleted the package and tenxbrain.bunx but left tenxbrain.exe, so the `bun add -g` that followed
 * failed with `failed to link tenxbrain: EEXIST`, the restore failed the same way, and tenxbrain no longer started. The
 * upgrade now moves the orphaned launcher aside (Windows allows renaming a running executable) before each add, a
 * later run deletes the launchers it moved aside, and the restore-failed hint prints one step per line on Windows,
 * with the move-aside step and the restore line.
 *
 * The subprocess tests run the real upgrade with process.platform set to win32 and a fake `bun` on PATH that behaves
 * like Bun on Windows with a held launcher: remove leaves tenxbrain.exe, and add refuses with EEXIST while it exists.
 */
import { afterAll, describe, expect, test } from 'bun:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

import { bunShimDir, moveAsideOrphanedShim, removeStaleShims } from '../src/commands/upgrade-windows-shim.ts';
import { reinstallHintLines } from '../src/commands/upgrade.ts';
import { VERSION } from '../src/version.ts';

const REPO = resolve(import.meta.dir, '..');
const TARGET = '99.0.0.0';
const dirs: string[] = [];
afterAll(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }); });
const tempDir = (tag: string) => { const d = mkdtempSync(join(tmpdir(), `tenxbrain-10538-${tag}-`)); dirs.push(d); return d; };

describe('#10538 Bun bin directory', () => {
  test('BUN_INSTALL_BIN wins, then BUN_INSTALL/bin, then ~/.bun/bin', () => {
    expect(bunShimDir({ BUN_INSTALL_BIN: '/x/bin', BUN_INSTALL: '/y', HOME: '/h' })).toBe('/x/bin');
    expect(bunShimDir({ BUN_INSTALL: '/y', HOME: '/h' })).toBe(join('/y', 'bin'));
    expect(bunShimDir({ USERPROFILE: '/u', HOME: '/h' })).toBe(join('/u', '.bun', 'bin'));
    expect(bunShimDir({ HOME: '/h' })).toBe(join('/h', '.bun', 'bin'));
  });

  test('the directory Bun reports (bunfig globalBinDir included) wins; a failed or empty answer falls back to the environment', () => {
    expect(bunShimDir({ BUN_INSTALL_BIN: '/x/bin' }, () => '/from-bunfig/bin\n')).toBe('/from-bunfig/bin');
    expect(bunShimDir({ BUN_INSTALL_BIN: '/x/bin' }, () => { throw new Error('bun not found'); })).toBe('/x/bin');
    expect(bunShimDir({ BUN_INSTALL_BIN: '/x/bin' }, () => '  ')).toBe('/x/bin');
  });
});

describe('#10538 moving an orphaned launcher aside', () => {
  test('on win32 it renames tenxbrain.exe to tenxbrain.exe.stale.<pid> and touches nothing else', () => {
    const bin = tempDir('move');
    writeFileSync(join(bin, 'tenxbrain.exe'), 'old launcher');
    writeFileSync(join(bin, 'tenxbrain.bunx'), 'meta');
    writeFileSync(join(bin, 'other.exe'), 'other');
    writeFileSync(join(bin, 'tenxbrain.exe.stale-notes.txt'), 'keep');
    expect(moveAsideOrphanedShim(bin, 'win32', 4242)).toEqual({ from: join(bin, 'tenxbrain.exe'), to: join(bin, 'tenxbrain.exe.stale.4242') });
    expect(readdirSync(bin).sort()).toEqual(['tenxbrain.bunx', 'tenxbrain.exe.stale-notes.txt', 'tenxbrain.exe.stale.4242', 'other.exe']);
    expect(readFileSync(join(bin, 'tenxbrain.exe.stale.4242'), 'utf-8')).toBe('old launcher');
  });

  test('a second move in the same run (the restore) picks a free name next to a launcher that is still held', () => {
    const bin = tempDir('twice');
    writeFileSync(join(bin, 'tenxbrain.exe'), 'partial');
    writeFileSync(join(bin, 'tenxbrain.exe.stale.7'), 'held');
    const held = join(bin, 'tenxbrain.exe.stale.7');
    // Linux deletes a held file; model the Windows lock by making the held launcher a directory, which cleanup skips.
    rmSync(held);
    mkdirSync(held);
    expect(moveAsideOrphanedShim(bin, 'win32', 7)?.to).toBe(join(bin, 'tenxbrain.exe.stale.7.1'));
    expect(existsSync(join(bin, 'tenxbrain.exe'))).toBe(false);
  });

  test('off Windows, with no launcher, or for something that is not Bun\'s launcher, nothing moves', () => {
    const bin = tempDir('guard');
    expect(moveAsideOrphanedShim(bin, 'win32', 1)).toBeNull();
    writeFileSync(join(bin, 'tenxbrain.exe'), 'launcher');
    expect(moveAsideOrphanedShim(bin, 'linux', 1)).toBeNull();
    expect(moveAsideOrphanedShim(bin, 'darwin', 1)).toBeNull();
    expect(existsSync(join(bin, 'tenxbrain.exe'))).toBe(true);
    writeFileSync(join(bin, 'tenxbrain.exe'), Buffer.alloc(2 * 1024 * 1024));
    expect(moveAsideOrphanedShim(bin, 'win32', 1)).toBeNull();
    expect(existsSync(join(bin, 'tenxbrain.exe'))).toBe(true);
    rmSync(join(bin, 'tenxbrain.exe'));
    mkdirSync(join(bin, 'tenxbrain.exe'));
    expect(moveAsideOrphanedShim(bin, 'win32', 1)).toBeNull();
    rmSync(join(bin, 'tenxbrain.exe'), { recursive: true });
    const outside = tempDir('outside');
    writeFileSync(join(outside, 'tenxbrain.exe'), 'a real binary somewhere else');
    symlinkSync(join(outside, 'tenxbrain.exe'), join(bin, 'tenxbrain.exe'));
    expect(moveAsideOrphanedShim(bin, 'win32', 1)).toBeNull();
    expect(readFileSync(join(outside, 'tenxbrain.exe'), 'utf-8')).toBe('a real binary somewhere else');
    expect(existsSync(join(bin, 'tenxbrain.exe'))).toBe(true);
  });

  test('launchers moved aside earlier are deleted; similarly named files and anything outside the bin dir stay', () => {
    const bin = tempDir('clean');
    for (const name of ['tenxbrain.exe.stale', 'tenxbrain.exe.stale.12', 'tenxbrain.exe.stale.12.3']) writeFileSync(join(bin, name), 'old');
    writeFileSync(join(bin, 'tenxbrain.exe.stale-notes.txt'), 'keep');
    writeFileSync(join(bin, 'tenxbrain.exe.staleX'), 'keep');
    mkdirSync(join(bin, 'tenxbrain.exe.stale.9'));
    const outside = tempDir('clean-outside');
    writeFileSync(join(outside, 'tenxbrain.exe.stale.1'), 'keep');
    expect(removeStaleShims(bin).sort()).toEqual(['tenxbrain.exe.stale', 'tenxbrain.exe.stale.12', 'tenxbrain.exe.stale.12.3'].map(n => join(bin, n)));
    expect(readdirSync(bin).sort()).toEqual(['tenxbrain.exe.stale-notes.txt', 'tenxbrain.exe.stale.9', 'tenxbrain.exe.staleX']);
    expect(existsSync(join(outside, 'tenxbrain.exe.stale.1'))).toBe(true);
    expect(removeStaleShims(join(bin, 'missing'))).toEqual([]);
    expect(removeStaleShims(join(bin, 'tenxbrain.exe.stale-notes.txt'))).toEqual([]);
  });

  test('a stale-named file too large to be Bun\'s launcher (a backup of a real binary) is never deleted', () => {
    const bin = tempDir('backup');
    writeFileSync(join(bin, 'tenxbrain.exe.stale'), Buffer.alloc(2 * 1024 * 1024));
    expect(removeStaleShims(bin)).toEqual([]);
    expect(existsSync(join(bin, 'tenxbrain.exe.stale'))).toBe(true);
  });
});

describe('#10538 reinstall hint', () => {
  test('Windows prints one step per line, moves a leftover launcher aside before the add, and ends with the restore line', () => {
    const win = reinstallHintLines('0.60.777.0', '0.60.734.0', 'win32', 'C:\\Users\\alice-example\\.bun\\bin');
    const shim = 'C:\\Users\\alice-example\\.bun\\bin\\tenxbrain.exe';
    expect(win.some(l => l.includes('&&'))).toBe(false);
    expect(win.slice(1)).toEqual([
      'git ls-remote --exit-code --tags https://github.com/garrytan/tenxbrain refs/tags/v0.60.777.0',
      'bun remove -g tenxbrain',
      `If ${shim} is still there, move it aside: Move-Item -LiteralPath '${shim}' -Destination '${shim}.stale' -Force`,
      'bun add -g --backend=copyfile github:garrytan/tenxbrain#v0.60.777.0',
      `If the add fails, move ${shim} aside the same way again, then restore 0.60.734.0 with: bun add -g --backend=copyfile github:garrytan/tenxbrain#v0.60.734.0`,
    ]);
  });

  test('the PowerShell step passes the path literally: no $ expansion, no wildcard brackets, quotes doubled', () => {
    const step = reinstallHintLines('1.0.0.0', '0.9.0.0', 'win32', "C:\\Users\\o'brien [$x]\\.bun\\bin")[3];
    expect(step).toContain("Move-Item -LiteralPath 'C:\\Users\\o''brien [$x]\\.bun\\bin\\tenxbrain.exe' -Destination 'C:\\Users\\o''brien [$x]\\.bun\\bin\\tenxbrain.exe.stale' -Force");
    expect(step).not.toContain('"');
  });

  test('POSIX keeps the guarded one-liner and the restore line, with no launcher step', () => {
    const posix = reinstallHintLines('0.60.777.0', '0.60.734.0', 'linux', '/home/a/.bun/bin');
    expect(posix).toHaveLength(2);
    expect(posix.join('\n')).not.toContain('tenxbrain.exe');
  });
});

/**
 * A pinned Bun global install upgraded on "Windows": the launcher in Bun's bin dir is held open, so the fake
 * `bun remove` leaves tenxbrain.exe, and the fake `bun add` refuses with EEXIST while it exists. failAdd 'target' makes
 * the target's add write a partial launcher and fail (the restore then meets that launcher); 'all' fails every add.
 * Like Bun 1.4, an add over a package the global package.json still lists exits 0 without swapping; 'register' makes
 * the target's add list itself there before its link fails, and 'silent-restore' fails the target's add like 'target' and makes the restore's add exit 0 unchanged; 'unlinked-restore' fails the target's add like 'target' and makes the restore install the package
 * without linking tenxbrain.exe or tenxbrain.bunx.
 */
async function windowsUpgrade(failAdd: 'none' | 'target' | 'all' | 'link' | 'register' | 'silent-restore' | 'unlinked-restore' = 'none', opts: { bunfigBinDir?: boolean; removeExit?: number } = {}) {
  const home = tempDir('upgrade');
  const bunInstall = join(home, '.bun');
  const bin = join(home, 'path-bin');
  const shims = opts.bunfigBinDir ? join(home, 'bunfig-bin') : join(bunInstall, 'bin');
  const globalRoot = join(bunInstall, 'install', 'global');
  const pkgDir = join(globalRoot, 'node_modules', 'tenxbrain');
  mkdirSync(bin);
  mkdirSync(shims, { recursive: true });
  mkdirSync(pkgDir, { recursive: true });
  writeFileSync(join(globalRoot, 'package.json'), JSON.stringify({ dependencies: { tenxbrain: `github:garrytan/tenxbrain#v${VERSION}` } }));
  writeFileSync(join(pkgDir, 'package.json'), JSON.stringify({ name: 'tenxbrain', repository: 'github:garrytan/tenxbrain' }));
  writeFileSync(join(shims, 'tenxbrain.exe'), `launcher ${VERSION}\n`);
  writeFileSync(join(shims, 'tenxbrain.bunx'), 'meta\n');
  writeFileSync(join(shims, 'tenxbrain.exe.stale.1'), 'left by an earlier upgrade\n');
  writeFileSync(join(bin, 'git'), `#!/bin/sh\ncase "$*" in *--exit-code*) exit 0;; *) printf 'aaa\\trefs/tags/v${TARGET}\\n'; exit 0;; esac\n`, { mode: 0o755 });
  writeFileSync(join(bin, 'bun'), [
    '#!/bin/sh',
    'G="$BUN_INSTALL/install/global"; B="${FAKE_BUN_BIN:-$BUN_INSTALL/bin}"',
    'printf "bun:%s\\n" "$*" >> "$HOME/calls.log"',
    'case "$1" in',
    '  pm) echo "$B"; exit 0;;',
    `  remove) rm -rf "$G/node_modules/tenxbrain" "$B/tenxbrain.bunx"; echo '{}' > "$G/package.json"; exit ${opts.removeExit ?? 0};;`,
    '  add)',
    '    ver="${4##*#v}"',
    '    if [ -e "$B/tenxbrain.exe" ]; then echo "error: failed to link tenxbrain: EEXIST" >&2; exit 1; fi',
    '    if grep -q \'"tenxbrain"\' "$G/package.json"; then exit 0; fi',
    `    if [ "${failAdd}" = silent-restore ] && [ "$ver" != "${TARGET}" ]; then exit 0; fi`,
    `    if [ "${failAdd}" = all ] || { { [ "${failAdd}" = target ] || [ "${failAdd}" = silent-restore ] || [ "${failAdd}" = unlinked-restore ]; } && [ "$ver" = "${TARGET}" ]; }; then echo partial > "$B/tenxbrain.exe"; echo "error: install failed" >&2; exit 1; fi`,
    '    mkdir -p "$G/node_modules/tenxbrain/src"',
    '    echo \'{"name":"tenxbrain","repository":"github:garrytan/tenxbrain"}\' > "$G/node_modules/tenxbrain/package.json"',
    '    echo "if (process.argv[2] === \'--version\') console.log(\'tenxbrain $ver\');" > "$G/node_modules/tenxbrain/src/cli.ts"',
    `    if [ "${failAdd}" = unlinked-restore ] && [ "$ver" != "${TARGET}" ]; then printf '{"dependencies":{"tenxbrain":"%s"}}' "$4" > "$G/package.json"; exit 0; fi`,
    `    if [ "${failAdd}" = register ] && [ "$ver" = "${TARGET}" ]; then printf '{"dependencies":{"tenxbrain":"%s"}}' "$4" > "$G/package.json"; fi`,
    `    if { [ "${failAdd}" = link ] || [ "${failAdd}" = register ]; } && [ "$ver" = "${TARGET}" ]; then echo "error: failed to link tenxbrain" >&2; exit 1; fi`,
    '    echo "launcher $ver" > "$B/tenxbrain.exe"; echo meta > "$B/tenxbrain.bunx"',
    '    echo "{\\"dependencies\\":{\\"tenxbrain\\":\\"$4\\"}}" > "$G/package.json"',
    '    exit 0;;',
    'esac',
    'exit 0',
    '',
  ].join('\n'), { mode: 0o755 });
  const driver = join(pkgDir, 'driver.ts');
  writeFileSync(driver, [
    "Object.defineProperty(process, 'platform', { value: 'win32' });",
    `const { runUpgrade } = await import(${JSON.stringify(join(REPO, 'src/commands/upgrade.ts'))});`,
    `await runUpgrade(['--swap-only', '--no-bun-floor-check'], { targetVersion: '${TARGET}' });`,
    '',
  ].join('\n'));
  const env: Record<string, string | undefined> = { ...process.env, HOME: home, TENX_HOME: home, BUN_INSTALL: bunInstall, PATH: `${bin}:${process.env.PATH}`, TENX_RELEASE_CHANNEL: 'alpha', FAKE_BUN_BIN: opts.bunfigBinDir ? shims : undefined };
  delete env.BUN_INSTALL_BIN;
  if (!opts.bunfigBinDir) delete env.FAKE_BUN_BIN;
  delete env.USERPROFILE;
  const proc = Bun.spawn([process.execPath, '--no-env-file', 'run', driver], { cwd: home, env, stdout: 'pipe', stderr: 'pipe' });
  const [stdout, stderr] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
  await proc.exited;
  const read = (p: string) => existsSync(p) ? readFileSync(p, 'utf-8') : null;
  return {
    out: stdout + stderr,
    stderr,
    shims,
    calls: read(join(home, 'calls.log')) ?? '',
    launcher: read(join(shims, 'tenxbrain.exe')),
    shimFiles: readdirSync(shims).sort(),
    globalSpec: (JSON.parse(read(join(globalRoot, 'package.json')) ?? '{}') as { dependencies?: { tenxbrain?: string } }).dependencies?.tenxbrain,
    errors: (read(join(home, '.tenxbrain', 'upgrade-errors.jsonl')) ?? '').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)),
  };
}

// The fakes are POSIX shell scripts on a ':'-separated PATH, so this simulation runs everywhere but native Windows.
describe.skipIf(process.platform === 'win32')('#10538 Windows upgrade with a held tenxbrain.exe launcher', () => {
  test('the leftover launcher is moved aside after bun remove, so the add links and the upgrade completes', async () => {
    const r = await windowsUpgrade();
    expect(r.out).not.toContain('EEXIST');
    expect(r.calls).toContain(`bun:add -g --backend=copyfile github:garrytan/tenxbrain#v${TARGET}`);
    expect(r.out).toContain(`Upgrade complete. Now running: tenxbrain ${TARGET}`);
    expect(r.launcher).toBe(`launcher ${TARGET}\n`);
    expect(r.shimFiles).toEqual(['tenxbrain.bunx', 'tenxbrain.exe', expect.stringMatching(/^tenxbrain\.exe\.stale\.\d+$/)]);
    expect(r.shimFiles).not.toContain('tenxbrain.exe.stale.1');
    expect(r.errors).toEqual([]);
  }, 60_000);

  test('a bin directory only bunfig names (Bun reports it) is where the launcher is moved aside', async () => {
    const r = await windowsUpgrade('none', { bunfigBinDir: true });
    expect(r.out).not.toContain('EEXIST');
    expect(r.out).toContain(`Upgrade complete. Now running: tenxbrain ${TARGET}`);
    expect(r.calls).toContain('bun:pm bin -g');
    expect(r.shimFiles).toEqual(['tenxbrain.bunx', 'tenxbrain.exe', expect.stringMatching(/^tenxbrain\.exe\.stale\.\d+$/)]);
  }, 60_000);

  test('when the add fails, the partial launcher is moved aside too and the previous version is restored', async () => {
    const r = await windowsUpgrade('target');
    expect(r.stderr).toContain(`Restored tenxbrain ${VERSION}.`);
    expect(r.stderr).not.toContain('Restore failed');
    expect(r.out).not.toContain('EEXIST');
    expect(r.launcher).toBe(`launcher ${VERSION}\n`);
    expect(r.errors.at(-1)).toMatchObject({ phase: 'pinned-reinstall', to_version: TARGET });
  }, 60_000);

  test('a package that extracted but never linked its launcher is not taken as installed; the previous version is restored', async () => {
    const r = await windowsUpgrade('link');
    expect(r.out).not.toContain('Upgrade complete');
    expect(r.stderr).toContain(`Restored tenxbrain ${VERSION}.`);
    expect(r.launcher).toBe(`launcher ${VERSION}\n`);
  }, 60_000);

  test('GST-4070: a target Bun registered before its link failed is removed before the restore, so the old tag is really reinstalled', async () => {
    const r = await windowsUpgrade('register');
    expect(r.calls.split('\n').filter(l => l === 'bun:remove -g tenxbrain')).toHaveLength(2);
    expect(r.stderr).toContain(`Restored tenxbrain ${VERSION}.`);
    expect(r.launcher).toBe(`launcher ${VERSION}\n`);
    expect(r.globalSpec).toBe(`github:garrytan/tenxbrain#v${VERSION}`);
  }, 60_000);

  test('GST-4070: a restore add that exits 0 without installing the old version is reported as failed, not restored', async () => {
    const r = await windowsUpgrade('silent-restore');
    expect(r.stderr).not.toContain('Restored tenxbrain');
    expect(r.stderr).toContain('Restore failed. Reinstall by hand:');
  }, 60_000);

  test('GST-4070: a restore that reinstalls the old package but links no tenxbrain.exe launcher is reported as failed, with the manual steps', async () => {
    const r = await windowsUpgrade('unlinked-restore');
    expect(r.globalSpec).toBe(`github:garrytan/tenxbrain#v${VERSION}`);
    expect(r.shimFiles).not.toContain('tenxbrain.bunx');
    expect(r.stderr).not.toContain('Restored tenxbrain');
    expect(r.stderr).toContain('Restore failed. Reinstall by hand:');
  }, 60_000);

  test('a remove that exits non-zero after deleting the package still gets the launcher moved aside before the restore', async () => {
    const r = await windowsUpgrade('none', { removeExit: 1 });
    expect(r.calls).not.toContain(`#v${TARGET}`);
    expect(r.stderr).toContain(`Restored tenxbrain ${VERSION}.`);
    expect(r.out).not.toContain('EEXIST');
    expect(r.launcher).toBe(`launcher ${VERSION}\n`);
  }, 60_000);

  test('when the restore fails too, the printed recovery is one step per line, the recorded one numbered, neither with &&', async () => {
    const r = await windowsUpgrade('all');
    const expected = reinstallHintLines(TARGET, VERSION, 'win32', r.shims);
    expect(r.stderr).toContain('Restore failed. Reinstall by hand:');
    const printed = r.stderr.slice(r.stderr.indexOf('Restore failed.')).split('\n').slice(1, 1 + expected.length).map(l => l.trim());
    expect(printed).toEqual(expected);
    expect(printed.some(l => l.includes('&&'))).toBe(false);
    expect(printed.at(-1)).toBe(`If the add fails, move ${join(r.shims, 'tenxbrain.exe').replaceAll('/', '\\')} aside the same way again, then restore ${VERSION} with: bun add -g --backend=copyfile github:garrytan/tenxbrain#v${VERSION}`);
    const hint = r.errors.at(-1)?.hint as string;
    expect(hint).toBe(`${expected[0]} ${expected.slice(1).map((line, i) => `(${i + 1}) ${line}`).join(' ')}`);
    expect(hint).toContain(`(5) If the add fails, move `);
    expect(hint.endsWith(`restore ${VERSION} with: bun add -g --backend=copyfile github:garrytan/tenxbrain#v${VERSION}`)).toBe(true);
    expect(hint).not.toContain('&&');
  }, 60_000);
});
