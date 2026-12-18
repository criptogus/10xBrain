/**
 * #5371: the porcelain filter behind the doctor `bootstrap_push_health` and
 * stop-hook dirty probes drops only exact physical-root ownership metadata, so
 * the stamp tenxbrain writes is not unpushed work while real changes still count.
 */
import { describe, expect, test } from 'bun:test';
import { isPhysicalRootMetadata, withoutPhysicalRootMetadata } from '../src/core/persistence/root-metadata.ts';
import { isPhysicalRootMetadata as viaPhysicalRoot } from '../src/core/persistence/physical-root.ts';

describe('withoutPhysicalRootMetadata', () => {
  const reservation = `.tenxbrain-owner-${'a'.repeat(64)}.json`;
  const tmpStamp = `.tenxbrain-owner.json.${'0'.repeat(8)}-0000-0000-0000-${'0'.repeat(12)}.tmp`;

  test('drops the ownership stamp, reservation and stamp temp entries at any depth', () => {
    expect(withoutPhysicalRootMetadata(`?? .tenxbrain-owner.json\n?? brain/.tenxbrain-owner.json\n?? ${reservation}\n?? ${tmpStamp}\n`)).toBe('');
  });

  test('keeps real changes next to the stamp', () => {
    expect(withoutPhysicalRootMetadata(' M notes/a.md\n?? .tenxbrain-owner.json\n?? b.md\n')).toBe(' M notes/a.md\n?? b.md');
  });

  test('a rename onto or away from the stamp is still a real change', () => {
    expect(withoutPhysicalRootMetadata('R  notes/a.md -> .tenxbrain-owner.json\n')).toBe('R  notes/a.md -> .tenxbrain-owner.json');
    expect(withoutPhysicalRootMetadata('R  .tenxbrain-owner.json -> notes/a.md\n')).toBe('R  .tenxbrain-owner.json -> notes/a.md');
  });

  test('does not treat look-alike or quoted names as metadata', () => {
    expect(isPhysicalRootMetadata('.tenxbrain-owner.json.bak')).toBe(false);
    expect(isPhysicalRootMetadata('.tenxbrain-owner-xyz.json')).toBe(false);
    expect(isPhysicalRootMetadata('.tenxbrain-managed')).toBe(false);
    expect(withoutPhysicalRootMetadata('?? tenxbrain-owner.json')).toBe('?? tenxbrain-owner.json');
    expect(withoutPhysicalRootMetadata('?? ".tenxbrain-owner.json "')).toBe('?? ".tenxbrain-owner.json "');
  });

  test('an untracked directory that happens to carry the stamp name is real content', () => {
    expect(withoutPhysicalRootMetadata('?? .tenxbrain-owner.json/\n?? notes/.tenxbrain-owner.json/\n'))
      .toBe('?? .tenxbrain-owner.json/\n?? notes/.tenxbrain-owner.json/');
  });

  test('the physical-root facade re-exports the same predicate', () => {
    expect(viaPhysicalRoot).toBe(isPhysicalRootMetadata);
  });
});
