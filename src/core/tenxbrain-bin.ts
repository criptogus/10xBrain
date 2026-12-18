/** Absolute tenxbrain binary resolution for harness registrations and hook commands. */
import { basename, isAbsolute } from 'node:path';
import { isHostAbsolutePath, msysToNativePath } from './path-confine.ts';

/** The launcher setup registers, or null when it is not absolute on this host. Git Bash's /c/... is healed to C:\\..., which Bun can spawn (#10775). */
export function absolutetenxbrainBin(path: string | null, platform: NodeJS.Platform = process.platform): string | null {
  const native = path ? msysToNativePath(path, platform) : null;
  return native && isHostAbsolutePath(native, platform) ? native : null;
}

/** Absolute tenxbrain binary path for registrations/hook commands [CX-P1.4].
 * GUI hosts inherit no PATH, so a bare name is never acceptable. */
export function resolvetenxbrainBin(): string | null {
  try {
    const which = Bun.which('tenxbrain');
    if (which && isAbsolute(which)) return which;
  } catch {
    /* fall through */
  }
  // Compiled-binary case: this process IS the tenxbrain binary.
  if (basename(process.execPath).startsWith('tenxbrain')) return process.execPath;
  return null;
}
