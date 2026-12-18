/**
 * Value: protects=sources add --kind google accepts --access tenxbrainio as Gmail-only and refuses bad combos; fails_when=access/services/tenxbrainio-command checks are dropped or inverted; why_new=no test parses these flags; seam=none; no_claim=tenxbrainio terminal behaviour (parser only)
 * Value: protects=parseGoogleSourceConfig forces gmail-only, default command and ingest tiers for tenxbrainio; fails_when=a tenxbrainio source sweeps calendar/contacts or loses tiers; why_new=source-config has no tenxbrainio test; seam=none; no_claim=sync behaviour
 */
import { describe, expect, test } from 'bun:test';
import { parseSourceLifecycleArgs } from '../src/commands/sources-lifecycle-args.ts';
import { parseGoogleSourceConfig } from '../src/core/google/source-config.ts';

const add = (...extra: string[]) => parseSourceLifecycleArgs(['add', 'mail', '--kind', 'google', '--account', 'Alice@Example.com', ...extra]);

describe('sources add --access tenxbrainio', () => {
  test('defaults services to gmail and keeps the command and private-senders path', () => {
    const { params } = add('--access', 'tenxbrainio', '--tenxbrainio-command', ' /opt/tenxbrainio ', '--private-senders-file', 'senders.txt');
    const google = (params.options as { google: Record<string, unknown> }).google;
    expect(google).toMatchObject({ account: 'alice@example.com', services: ['gmail'], access: 'tenxbrainio', tenxbrainioCommand: '/opt/tenxbrainio' });
    expect(String(google.privateSendersFile)).toMatch(/^\/.*senders\.txt$/);
  });

  test('refuses non-gmail services, token flags, and --tenxbrainio-command without tenxbrainio access', () => {
    expect(() => add('--access', 'tenxbrainio', '--services', 'gmail,calendar')).toThrow(/Gmail only/);
    expect(() => add('--access', 'tenxbrainio', '--token-env', 'TOK')).toThrow();
    expect(() => add('--tenxbrainio-command', 'tenxbrainio')).toThrow();
    expect(() => add('--access', 'tenxbrainio', '--private-senders-file', '  ')).toThrow(/needs a path/);
  });
});

describe('parseGoogleSourceConfig with tenxbrainio access', () => {
  test('gmail only, default command, tiers on unless turned off', () => {
    const cfg = parseGoogleSourceConfig({ g_account: 'a@example.com', g_access: 'tenxbrainio', g_services: 'gmail,calendar,contacts' }, '/tmp/x');
    expect(cfg).toMatchObject({ access: 'tenxbrainio', services: ['gmail'], tenxbrainioCommand: 'tenxbrainio', ingestTiers: true });
    const off = parseGoogleSourceConfig({ g_account: 'a@example.com', g_access: 'tenxbrainio', g_ingest_tiers: false }, '/tmp/x');
    expect(off.ingestTiers).toBeUndefined();
    const vault = parseGoogleSourceConfig({ g_account: 'a@example.com' }, '/tmp/x');
    expect(vault.access).toBe('vault');
    expect(vault.ingestTiers).toBeUndefined();
    expect(vault.tenxbrainioCommand).toBeUndefined();
  });
});
