/**
 * doctor `cron_tenxbrain_home` (GBRA-108): cron commands, and scripts they run, that call tenxbrain without TENX_HOME.
 */
import { expect, test } from 'bun:test';
import { crontenxbrainHomeCheck, crontenxbrainHomeFindings } from '../src/commands/doctor/checks/cron-tenxbrain-home.ts';

const scripts: Record<string, string> = {
  '/opt/example/run-sync.sh': '#!/bin/bash\ncd /opt/example/tenxbrain\nbun run src/cli.ts sync --all\n',
  '/opt/example/wrapped.sh': '#!/bin/bash\nexport TENX_HOME=/srv/brain-a\nbun run src/cli.ts sync --all\n',
};
const read = (path: string) => scripts[path] ?? null;

test('a direct src/cli.ts call without TENX_HOME is flagged on the line and inside a script the line runs', () => {
  const crontab = [
    '# m h dom mon dow command',
    'SHELL=/bin/bash',
    '*/5 * * * * cd /opt/example/tenxbrain && bun run src/cli.ts sync --all >> /tmp/sync.log 2>&1',
    '*/5 * * * * TENX_HOME=/srv/brain-a bun run /opt/example/tenxbrain/src/cli.ts dream',
    '0 * * * * /opt/example/run-sync.sh',
    '0 * * * * /opt/example/wrapped.sh',
    '@hourly cd ~/tenxbrain && git pull',
  ].join('\n');
  expect(crontenxbrainHomeFindings(crontab, undefined, read)).toEqual([
    { where: 'crontab line 3', command: 'cd /opt/example/tenxbrain && bun run src/cli.ts sync --all >> /tmp/sync.log 2>&1', reason: 'direct_cli' },
    { where: '/opt/example/run-sync.sh:3 (run by crontab line 5)', command: 'bun run src/cli.ts sync --all', reason: 'direct_cli' },
  ]);
});

test('the tenxbrain binary without TENX_HOME is flagged only while this brain runs under a TENX_HOME; a crontab env line covers every line', () => {
  const crontab = '0 * * * * /usr/local/bin/tenxbrain sync --all\n15 * * * * tenxbrain doctor --json\n';
  expect(crontenxbrainHomeFindings(crontab, undefined, read)).toEqual([]);
  expect(crontenxbrainHomeFindings(crontab, '/srv/brain-a', read).map(f => [f.where, f.reason])).toEqual([['crontab line 1', 'default_home'], ['crontab line 2', 'default_home']]);
  expect(crontenxbrainHomeFindings(`TENX_HOME=/srv/brain-a\n${crontab}0 * * * * /opt/example/run-sync.sh\n`, '/srv/brain-a', read)).toEqual([]);
});

test('the check: no crontab, or one that never mentions tenxbrain, emits nothing; a clean one is ok; findings warn with a user fix naming the home', () => {
  expect(crontenxbrainHomeCheck(null, undefined, read)).toBeNull();
  expect(crontenxbrainHomeCheck('0 3 * * * /usr/bin/backup --nightly\n', '/srv/brain-a', read)).toBeNull();
  expect(crontenxbrainHomeCheck('0 * * * * tenxbrain sync --all\n', undefined, read)).toMatchObject({ name: 'cron_tenxbrain_home', status: 'ok' });
  const check = crontenxbrainHomeCheck('0 * * * * tenxbrain sync --all\n', '/srv/brain-a', read)!;
  expect(check).toMatchObject({ name: 'cron_tenxbrain_home', status: 'warn', details: { tenxbrain_home: '/srv/brain-a' },
    fix: { argv: ['crontab', '-e'], actor: 'user', verify: { argv: ['tenxbrain', 'doctor', '--only', 'cron_tenxbrain_home', '--json'] } } });
  expect(check.message).toContain('crontab line 1');
  expect((check.fix as { user_message: string }).user_message).toContain('TENX_HOME=/srv/brain-a');
});
