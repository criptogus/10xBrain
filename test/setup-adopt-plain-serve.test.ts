/**
 * An agent's setup skill registers tenxbrain with \`claude mcp add tenxbrain -- <tenxbrain> serve\` (or the Codex equivalent).
 * \`tenxbrain setup <harness> --capture\` run afterwards used to refuse that entry as another owner's
 * (setup_owner_conflict, unowned_entry). A plain \`serve\` entry of this same install is now adopted: setup rewrites it
 * into its own launcher form, records it adopted (so --remove keeps a working entry) and leaves other servers alone.
 * An entry for another binary, with other arguments or for another TENX_HOME is still refused.
 */
import { afterAll, describe, expect, test } from 'bun:test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { claudeJson, codexDir, codexReceipt, codexToml, createSetupFixture, entries, launcher, readJson, receipt, setup, toml } from './helpers/setup-fixture.ts';

const { box, cleanup } = createSetupFixture();
afterAll(cleanup);
const DEFAULT_HOME = { TENX_HOME: undefined };

describe('tenxbrain setup adopts a plain tenxbrain serve entry of this install', () => {
  test('claude-code --capture adopts it, keeps unrelated servers, and --remove keeps a working entry', async () => {
    const b = box();
    const other = { type: 'stdio', command: '/opt/example/other-server', args: ['--port', '1'], env: {} };
    writeFileSync(claudeJson(b), JSON.stringify({ mcpServers: { tenxbrain: { type: 'stdio', command: b.bin, args: ['serve'], env: {} }, other } }));
    const r = await setup(b, ['claude-code', '--capture', '--json'], DEFAULT_HOME);
    expect(r.exitCode).toBe(0);
    expect(r.doc.code).toBeUndefined();
    const servers = readJson(claudeJson(b)).mcpServers;
    expect(servers.other).toEqual(other);
    expect(servers.tenxbrain.command).toBe(launcher(b));
    expect(servers.tenxbrain.args.slice(0, 4)).toEqual([b.bin, 'serve', '--surface', 'full']);
    expect(readJson(receipt(b)).mcp_adopted).toBe(true);
    expect(r.doc.consent.capture).toMatchObject({ value: 'accepted', source: 'flag' });
    expect(entries(b, 'Stop').length + entries(b, 'SessionEnd').length).toBeGreaterThan(0);

    const removed = await setup(b, ['claude-code', '--remove', '--json'], DEFAULT_HOME);
    expect(removed.exitCode).toBe(0);
    expect(removed.doc.preserved).toContainEqual({ kind: 'mcp', reason: 'adopted' });
    expect(readJson(claudeJson(b)).mcpServers.tenxbrain.command).toBe(launcher(b));
    expect(readJson(claudeJson(b)).mcpServers.other).toEqual(other);
  });

  test('a setup stopped before it rewrote the entry adopts it on the next run', async () => {
    const b = box();
    writeFileSync(claudeJson(b), JSON.stringify({ mcpServers: { tenxbrain: { type: 'stdio', command: b.bin, args: ['serve'], env: {} } } }));
    const stopped = await setup(b, ['claude-code', '--json'], { ...DEFAULT_HOME, TENX_SETUP_ABORT_AFTER: 'receipt' });
    expect(stopped.exitCode).not.toBe(0);
    expect(readJson(receipt(b)).mcp_adopted).toBe(true);
    const r = await setup(b, ['claude-code', '--json'], DEFAULT_HOME);
    expect(r.exitCode).toBe(0);
    expect(readJson(claudeJson(b)).mcpServers.tenxbrain.command).toBe(launcher(b));
    expect(readJson(receipt(b)).mcp_adopted).toBe(true);
  });

  const refusedEntries: Array<[string, (bin: string) => Record<string, unknown>]> = [
    ['another binary', () => ({ type: 'stdio', command: '/opt/example/tenxbrain', args: ['serve'], env: {} })],
    ['other serve arguments', (bin) => ({ type: 'stdio', command: bin, args: ['serve', '--http'], env: {} })],
    ['another TENX_HOME', (bin) => ({ type: 'stdio', command: bin, args: ['serve'], env: { TENX_HOME: '/opt/example/elsewhere' } })],
    ['extra environment', (bin) => ({ type: 'stdio', command: bin, args: ['serve'], env: { TENX_SOURCE: 'source-a' } })],
  ];
  for (const [label, make] of refusedEntries) test(`claude-code still refuses a tenxbrain entry with ${label}`, async () => {
    const b = box();
    const cfg = JSON.stringify({ mcpServers: { tenxbrain: make(b.bin) } });
    writeFileSync(claudeJson(b), cfg);
    const r = await setup(b, ['claude-code', '--capture', '--json'], DEFAULT_HOME);
    expect(r.exitCode).toBe(1);
    expect(r.doc).toMatchObject({ code: 'setup_owner_conflict', reason: 'unowned_entry' });
    expect(readFileSync(claudeJson(b), 'utf8')).toBe(cfg);
  });

  const refusedTables: Array<[string, (bin: string) => string]> = [
    ['another binary', () => 'command = "/opt/example/tenxbrain"\nargs = ["serve"]\n'],
    ['other serve arguments', (bin) => `command = ${JSON.stringify(bin)}\nargs = ["serve", "--http"]\n`],
  ];
  for (const [label, make] of refusedTables) test(`codex still refuses a tenxbrain table with ${label}`, async () => {
    const b = box();
    mkdirSync(codexDir(b), { recursive: true });
    const cfg = `[mcp_servers.tenxbrain]\n${make(b.bin)}`;
    writeFileSync(codexToml(b), cfg);
    const r = await setup(b, ['codex', '--json'], DEFAULT_HOME);
    expect(r.exitCode).toBe(1);
    expect(r.doc).toMatchObject({ code: 'setup_owner_conflict', reason: 'unowned_entry' });
    expect(readFileSync(codexToml(b), 'utf8')).toBe(cfg);
  });

  test('codex adopts a plain serve table of this install and keeps it on --remove', async () => {
    const b = box();
    mkdirSync(codexDir(b), { recursive: true });
    writeFileSync(codexToml(b), `[mcp_servers.tenxbrain]\ncommand = ${JSON.stringify(b.bin)}\nargs = ["serve"]\n\n[mcp_servers.other]\ncommand = "/opt/example/other-server"\nargs = []\n`);
    const r = await setup(b, ['codex', '--json'], DEFAULT_HOME);
    expect(r.exitCode).toBe(0);
    expect(toml(b).mcp_servers.tenxbrain.command).toBe(launcher(b));
    expect(toml(b).mcp_servers.tenxbrain.args.slice(0, 4)).toEqual([b.bin, 'serve', '--surface', 'full']);
    expect(toml(b).mcp_servers.other).toEqual({ command: '/opt/example/other-server', args: [] });
    expect(readJson(codexReceipt(b)).mcp_adopted).toBe(true);
    const removed = await setup(b, ['codex', '--remove', '--json'], DEFAULT_HOME);
    expect(removed.exitCode).toBe(0);
    expect(toml(b).mcp_servers.tenxbrain.command).toBe(launcher(b));
  });

  test('an adopted codex table rewritten with another surface stays adopted, so --remove keeps it', async () => {
    const b = box();
    mkdirSync(codexDir(b), { recursive: true });
    writeFileSync(codexToml(b), `[mcp_servers.tenxbrain]\ncommand = ${JSON.stringify(b.bin)}\nargs = ["serve"]\n`);
    expect((await setup(b, ['codex', '--json'], DEFAULT_HOME)).exitCode).toBe(0);
    expect((await setup(b, ['codex', '--surface', 'verbs', '--json'], DEFAULT_HOME)).exitCode).toBe(0);
    expect(toml(b).mcp_servers.tenxbrain.args).toContain('verbs');
    expect(readJson(codexReceipt(b)).mcp_adopted).toBe(true);
    expect((await setup(b, ['codex', '--remove', '--json'], DEFAULT_HOME)).exitCode).toBe(0);
    expect(toml(b).mcp_servers.tenxbrain.command).toBe(launcher(b));
  });
});
