import type { TenxBrainConfig } from '../../core/config.ts';
import { isMcpSurface } from '../../core/mcp-surface-names.ts';

/**
 * File-plane setter for `mcp_surface` (read by `tenxbrain serve` via `loadConfig()`).
 * Refuses when a mounted brain is selected so a mount command never changes the
 * host's `~/.tenxbrain/config.json`, and validates against the four runtime surfaces.
 */
export function setMcpSurfaceConfig(
  cfg: TenxBrainConfig,
  value: string,
  saveConfig: (cfg: TenxBrainConfig) => void,
  hostPlane: boolean,
): void {
  if (!hostPlane) {
    console.error('[config] mcp_surface is a host-level file setting (~/.tenxbrain/config.json) read by tenxbrain serve; refusing to modify the host config while a mounted brain is selected. Run without --brain, or pass --surface on serve.');
    process.exit(1);
  }
  const trimmed = value.trim();
  if (!isMcpSurface(trimmed)) {
    console.error(`[config] mcp_surface must be verbs, core, starter or full (got "${value}"); nothing was written.`);
    process.exit(1);
  }
  cfg.mcp_surface = trimmed;
  saveConfig(cfg);
  console.log(`Set mcp_surface = ${trimmed} (file plane: ~/.tenxbrain/config.json) — restart \`tenxbrain serve\` to apply`);
}

export function refuseMountedMcpSurfaceUnset(): never {
  console.error('[config] mcp_surface is a host-level file setting (~/.tenxbrain/config.json); refusing to unset it while a mounted brain is selected. Run without --brain.');
  process.exit(1);
}
