/**
 * docker-postgres — the PURE parts of tenxbrain's own-container seam only.
 * Never invokes real docker: `istenxbrainDockerUrl` is string classification,
 * and the exported constants are the DRY contract between the init ladder's
 * docker rung and db-repair's conn_refused auto arm (the container name and
 * image must never fork into two drifting literals).
 */

import { describe, expect, it } from 'bun:test';

import {
  TENX_PG_CONTAINER,
  TENX_PG_HOST_PORT,
  TENX_PG_IMAGE,
  istenxbrainDockerUrl,
} from '../src/core/docker-postgres.ts';

describe('istenxbrainDockerUrl', () => {
  it('matches localhost on the dedicated port, both loopback spellings', () => {
    expect(istenxbrainDockerUrl('postgresql://u:p@localhost:5434/db')).toBe(true);
    expect(istenxbrainDockerUrl('postgresql://u:p@127.0.0.1:5434/db')).toBe(true);
    // Both schemes classify the same way.
    expect(istenxbrainDockerUrl('postgres://u:p@localhost:5434/db')).toBe(true);
  });

  it('rejects other ports — even other local Postgres servers', () => {
    expect(istenxbrainDockerUrl('postgresql://u:p@localhost:5432/db')).toBe(false);
    expect(istenxbrainDockerUrl('postgresql://u:p@127.0.0.1:5433/db')).toBe(false);
    expect(istenxbrainDockerUrl('postgresql://u:p@localhost:59999/db')).toBe(false);
  });

  it('rejects non-loopback hosts, even on the dedicated port', () => {
    expect(istenxbrainDockerUrl('postgresql://u:p@db.example.com:5434/db')).toBe(false);
    expect(istenxbrainDockerUrl('postgresql://u:p@192.168.1.10:5434/db')).toBe(false);
    expect(istenxbrainDockerUrl('postgresql://u:p@aws-0-us-east-1.pooler.supabase.com:5434/postgres')).toBe(false);
  });

  it('returns false (never throws) on garbage input', () => {
    expect(istenxbrainDockerUrl('')).toBe(false);
    expect(istenxbrainDockerUrl('not a url at all')).toBe(false);
    expect(istenxbrainDockerUrl('localhost:5434')).toBe(false);
    expect(istenxbrainDockerUrl('://:5434')).toBe(false);
  });
});

describe('constants pinned (the DRY seam between the init rung and the repair arm)', () => {
  it('container name, image, and host port are the published contract', () => {
    expect(TENX_PG_CONTAINER).toBe('tenxbrain-postgres');
    expect(TENX_PG_IMAGE).toBe('pgvector/pgvector:pg16');
    // The port backs istenxbrainDockerUrl's match — pin it so a drift is loud.
    expect(TENX_PG_HOST_PORT).toBe(5434);
  });
});
