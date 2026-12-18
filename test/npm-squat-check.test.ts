/**
 * Unit tests for src/core/npm-squat-check.ts (#505).
 *
 * Tmp-dir fixtures only — fake package.json files and symlinks, no network,
 * no real npm install.
 */
import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  assesstenxbrainBinaries,
  classifytenxbrainBinary,
  classifyGlobaltenxbrainPackage,
} from '../src/core/npm-squat-check.ts';

let root: string;

/** Lay down a package dir with a package.json + a script bin; return bin path. */
function makePkg(dir: string, pkg: Record<string, unknown>, binRel = 'cli.js'): string {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg));
  const bin = join(dir, binRel);
  mkdirSync(join(bin, '..'), { recursive: true });
  writeFileSync(bin, '#!/usr/bin/env node\nconsole.log("hi");\n');
  return bin;
}

let foreignLink: string; // symlink → unrelated npm package named "tenxbrain"
let realBinShapeLink: string; // symlink → checkout with bin.tenxbrain = src/cli.ts
let realRepoFieldLink: string; // symlink → package with garrytan/tenxbrain repository url
let brokenLink: string;
let nativeBin: string; // fake compiled binary (ELF magic)
let orphanScript: string; // script with no package.json above it

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'npm-squat-'));
  const binDir = join(root, 'bin');
  mkdirSync(binDir, { recursive: true });

  // Unrelated registry package: name "tenxbrain" but neither real marker.
  const foreignBin = makePkg(
    join(root, 'global', 'node_modules', 'tenxbrain'),
    { name: 'tenxbrain', version: '9.9.9', bin: { tenxbrain: 'cli.js' } },
  );
  foreignLink = join(binDir, 'tenxbrain-foreign');
  symlinkSync(foreignBin, foreignLink);

  // Real project by bin shape (repo checkout / bun link / github: install).
  const realBin = makePkg(
    join(root, 'checkout'),
    { name: 'tenxbrain', version: '0.42.0.0', bin: { tenxbrain: 'src/cli.ts' } },
    join('src', 'cli.ts'),
  );
  realBinShapeLink = join(binDir, 'tenxbrain-real');
  symlinkSync(realBin, realBinShapeLink);

  // Real project by repository field.
  const repoFieldBin = makePkg(
    join(root, 'repo-field'),
    {
      name: 'tenxbrain',
      repository: { type: 'git', url: 'git+https://github.com/garrytan/tenxbrain.git' },
      bin: { tenxbrain: 'dist/cli.js' },
    },
    join('dist', 'cli.js'),
  );
  realRepoFieldLink = join(binDir, 'tenxbrain-repofield');
  symlinkSync(repoFieldBin, realRepoFieldLink);

  // Broken symlink.
  brokenLink = join(binDir, 'tenxbrain-broken');
  symlinkSync(join(root, 'does-not-exist'), brokenLink);

  // Fake compiled binary: ELF magic bytes, no package.json context needed.
  nativeBin = join(binDir, 'tenxbrain-native');
  writeFileSync(nativeBin, Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01, 0x01, 0x00]));

  // Script with no package.json anywhere above (tmpdir has none).
  orphanScript = join(binDir, 'tenxbrain-orphan');
  writeFileSync(orphanScript, '#!/bin/sh\necho hi\n');
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('classifytenxbrainBinary', () => {
  test('unrelated npm package named tenxbrain → foreign', () => {
    const c = classifytenxbrainBinary(foreignLink);
    expect(c.kind).toBe('foreign');
    expect(c.detail).toContain('unrelated npm package');
  });

  test('repo checkout bin shape (src/cli.ts) → real', () => {
    expect(classifytenxbrainBinary(realBinShapeLink).kind).toBe('real');
  });

  test('garrytan/tenxbrain repository field → real', () => {
    expect(classifytenxbrainBinary(realRepoFieldLink).kind).toBe('real');
  });

  test('broken symlink → broken', () => {
    expect(classifytenxbrainBinary(brokenLink).kind).toBe('broken');
  });

  test('compiled native binary → real', () => {
    const c = classifytenxbrainBinary(nativeBin);
    expect(c.kind).toBe('real');
    expect(c.detail).toContain('compiled');
  });

  test('script with no tenxbrain package.json above → unknown', () => {
    expect(classifytenxbrainBinary(orphanScript).kind).toBe('unknown');
  });

  test('Windows/MSYS drive path resolves the executable with an .exe suffix', () => {
    const seen: string[] = [];
    const c = classifytenxbrainBinary('/c/Users/chris/.bun/bin/tenxbrain', {
      platform: 'win32',
      realpath: (candidate) => {
        seen.push(candidate);
        if (candidate === 'C:/Users/chris/.bun/bin/tenxbrain.exe') return nativeBin;
        throw new Error('ENOENT');
      },
    });
    expect(seen).toEqual([
      'C:/Users/chris/.bun/bin/tenxbrain',
      'C:/Users/chris/.bun/bin/tenxbrain.exe',
    ]);
    expect(c.kind).toBe('real');
  });

  test('Windows native drive path also tries the .exe suffix', () => {
    const seen: string[] = [];
    const c = classifytenxbrainBinary('C:\\Users\\chris\\.bun\\bin\\tenxbrain', {
      platform: 'win32',
      realpath: (candidate) => {
        seen.push(candidate);
        if (candidate.endsWith('tenxbrain.exe')) return nativeBin;
        throw new Error('ENOENT');
      },
    });
    expect(seen).toEqual([
      'C:\\Users\\chris\\.bun\\bin\\tenxbrain',
      'C:\\Users\\chris\\.bun\\bin\\tenxbrain.exe',
    ]);
    expect(c.kind).toBe('real');
  });

  test('non-Windows classification does not synthesize executable suffixes', () => {
    const seen: string[] = [];
    const c = classifytenxbrainBinary('/opt/homebrew/bin/tenxbrain', {
      platform: 'darwin',
      realpath: (candidate) => {
        seen.push(candidate);
        throw new Error('ENOENT');
      },
    });
    expect(seen).toEqual(['/opt/homebrew/bin/tenxbrain']);
    expect(c.kind).toBe('broken');
  });
});

describe('assesstenxbrainBinaries', () => {
  test('no candidates → skip', () => {
    expect(assesstenxbrainBinaries([]).status).toBe('skip');
    expect(assesstenxbrainBinaries(['', '  ']).status).toBe('skip');
  });

  test('foreign shadowing real → warn with remediation', () => {
    const a = assesstenxbrainBinaries([foreignLink, realBinShapeLink]);
    expect(a.status).toBe('warn');
    expect(a.message).toContain('unrelated npm package');
    expect(a.message).toContain('bun install -g github:garrytan/tenxbrain');
  });

  test('only foreign on PATH → warn', () => {
    expect(assesstenxbrainBinaries([foreignLink]).status).toBe('warn');
  });

  test('broken entry wins on PATH → warn', () => {
    const a = assesstenxbrainBinaries([brokenLink, realBinShapeLink]);
    expect(a.status).toBe('warn');
    expect(a.message).toContain('broken');
  });

  test('real first, foreign behind → ok but noted', () => {
    const a = assesstenxbrainBinaries([realBinShapeLink, foreignLink]);
    expect(a.status).toBe('ok');
    expect(a.message).toContain('also installed');
  });

  test('clean real binary → ok', () => {
    const a = assesstenxbrainBinaries([nativeBin]);
    expect(a.status).toBe('ok');
    expect(a.binaries[0]!.kind).toBe('real');
  });

  test('unknown only → ok (fail-open, no false alarm)', () => {
    expect(assesstenxbrainBinaries([orphanScript]).status).toBe('ok');
  });

  test('duplicate PATH entries deduped', () => {
    const a = assesstenxbrainBinaries([realBinShapeLink, realBinShapeLink]);
    expect(a.binaries.length).toBe(1);
  });
});

describe('global installs (npm root -g, Bun global dir)', () => {
  let npmForeign: string; // <npm root -g>/tenxbrain, an unrelated package
  let bunGlobalRoot: string;
  let bunForeign: string; // <bun global>/node_modules/tenxbrain, an unrelated package
  let realGlobal: string; // this project installed globally

  beforeAll(() => {
    npmForeign = join(root, 'npm-prefix', 'lib', 'node_modules', 'tenxbrain');
    makePkg(npmForeign, { name: 'tenxbrain', version: '1.0.0', bin: { tenxbrain: 'cli.js' } });
    bunGlobalRoot = join(root, 'bun-home', 'install', 'global');
    bunForeign = join(bunGlobalRoot, 'node_modules', 'tenxbrain');
    makePkg(bunForeign, { name: 'tenxbrain', version: '1.0.0', bin: { tenxbrain: 'cli.js' } });
    realGlobal = join(root, 'real-prefix', 'node_modules', 'tenxbrain');
    makePkg(realGlobal, { name: 'tenxbrain', version: '0.60.0.0', bin: { tenxbrain: 'src/cli.ts' } }, join('src', 'cli.ts'));
  });

  test('classifies a global package directory, null when nothing named tenxbrain is there', () => {
    expect(classifyGlobaltenxbrainPackage(npmForeign)).toMatchObject({ kind: 'foreign', global: true });
    expect(classifyGlobaltenxbrainPackage(realGlobal)).toMatchObject({ kind: 'real', global: true });
    expect(classifyGlobaltenxbrainPackage(join(root, 'nowhere', 'tenxbrain'))).toBeNull();
  });

  test('unrelated global package and no tenxbrain on PATH → warn with remove, reinstall and #218 recovery', () => {
    const a = assesstenxbrainBinaries([], { globalPackages: [npmForeign], npmRoot: join(root, 'npm-prefix', 'lib', 'node_modules') });
    expect(a.status).toBe('warn');
    expect(a.message).toContain('installed globally');
    expect(a.message).toContain('no real tenxbrain is on PATH');
    expect(a.message).toContain('bun install -g github:garrytan/tenxbrain#stable');
    expect(a.message).toContain('#218');
    expect(a.message).toContain('tenxbrain apply-migrations --yes --no-autopilot-install');
    expect(a.fix).toMatchObject({
      argv: ['npm', 'uninstall', '-g', 'tenxbrain'],
      ask_user: true,
      verify: { argv: ['tenxbrain', 'doctor', '--only', 'npm_squat', '--json'] },
    });
    expect(a.fix!.then!.argv).toEqual(['bun', 'install', '-g', 'github:garrytan/tenxbrain#stable']);
    expect(a.fix!.then!.then!.argv).toEqual(['tenxbrain', 'apply-migrations', '--yes', '--no-autopilot-install']);
  });

  test('an unrelated package in Bun\'s global dir is removed with Bun', () => {
    const a = assesstenxbrainBinaries([], { globalPackages: [bunForeign], bunGlobalRoot });
    expect(a.status).toBe('warn');
    expect(a.fix!.argv).toEqual(['bun', 'remove', '-g', 'tenxbrain']);
  });

  test('foreign shadowing real on PATH → fix removes it without reinstalling', () => {
    const a = assesstenxbrainBinaries([foreignLink, realBinShapeLink], { npmRoot: join(root, 'global', 'node_modules') });
    expect(a.fix!.argv).toEqual(['npm', 'uninstall', '-g', 'tenxbrain']);
    expect(a.fix!.then).toBeUndefined();
  });

  test('only foreign on PATH → fix removes it and reinstalls', () => {
    const a = assesstenxbrainBinaries([foreignLink], { npmRoot: join(root, 'global', 'node_modules') });
    expect(a.fix!.argv).toEqual(['npm', 'uninstall', '-g', 'tenxbrain']);
    expect(a.fix!.then!.argv).toEqual(['bun', 'install', '-g', 'github:garrytan/tenxbrain#stable']);
  });

  test('a global package PATH already reaches is listed once', () => {
    const a = assesstenxbrainBinaries([foreignLink], { globalPackages: [join(root, 'global', 'node_modules', 'tenxbrain')] });
    expect(a.binaries.length).toBe(1);
    expect(a.message).toContain('on PATH resolves to an unrelated npm package');
  });

  test('real on PATH with an unrelated global package behind it → ok, noted', () => {
    const a = assesstenxbrainBinaries([realBinShapeLink], { globalPackages: [npmForeign] });
    expect(a.status).toBe('ok');
    expect(a.message).toContain('also installed');
    expect(a.fix).toBeUndefined();
  });

  test('a foreign package outside npm and Bun global roots gets no runnable remove command', () => {
    const a = assesstenxbrainBinaries([foreignLink], { npmRoot: join(root, 'npm-prefix', 'lib', 'node_modules'), bunGlobalRoot });
    expect(a.status).toBe('warn');
    expect(a.fix!.argv).toBeUndefined();
    expect(a.fix!.actor).toBe('user');
    expect(a.fix!.then).toBeUndefined();
    expect(a.fix!.user_message).toContain('package manager that installed it');
  });

  test('an unidentified tenxbrain on PATH before an unrelated global package → remove only, no reinstall', () => {
    const wrapperDir = join(root, 'wrapper-bin');
    mkdirSync(wrapperDir, { recursive: true });
    writeFileSync(join(wrapperDir, 'tenxbrain'), '#!/bin/sh\nexec bun "$HOME/tenxbrain/src/cli.ts" "$@"\n');
    const a = assesstenxbrainBinaries([join(wrapperDir, 'tenxbrain')], { globalPackages: [npmForeign], npmRoot: join(root, 'npm-prefix', 'lib', 'node_modules') });
    expect(a.status).toBe('warn');
    expect(a.message).not.toContain('no real tenxbrain is on PATH');
    expect(a.fix!.argv).toEqual(['npm', 'uninstall', '-g', 'tenxbrain']);
    expect(a.fix!.then).toBeUndefined();
  });

  test('doctor running from this project counts as a real tenxbrain → remove only, no reinstall', () => {
    const a = assesstenxbrainBinaries([], { globalPackages: [npmForeign], npmRoot: join(root, 'npm-prefix', 'lib', 'node_modules'), selfDir: join(realGlobal, 'src') });
    expect(a.status).toBe('warn');
    expect(a.message).not.toContain('no real tenxbrain is on PATH');
    expect(a.fix!.then).toBeUndefined();
  });

  test('a real global package or an empty global dir adds nothing', () => {
    expect(assesstenxbrainBinaries([], { globalPackages: [realGlobal, join(root, 'nowhere', 'tenxbrain')] }).status).toBe('skip');
  });
});
