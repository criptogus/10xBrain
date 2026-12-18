// Bundled schema-pack registry — single source of truth for the packs that
// ship in src/core/schema-pack/base/. Keep every bundled-pack consumer
// (CLI/MCP inspection, active-pack loading, mutation guards, upgrade
// discovery) on this one list so they cannot drift.
//
// v0.39 T8 — tenxbrain-base + tenxbrain-recommended.
// v0.41 T4 — lens packs: creator, investor, engineer, everything (meta-pack).
// v0.42 type-unification — tenxbrain-base-v2, the 15-type canonical successor.

export const BUNDLED_PACK_NAMES = [
  'tenxbrain-base',
  'tenxbrain-recommended',
  'tenxbrain-creator',
  'tenxbrain-investor',
  'tenxbrain-engineer',
  'tenxbrain-everything',
  'tenxbrain-base-v2',
  'company-brain',
] as const;

export type BundledPackName = typeof BUNDLED_PACK_NAMES[number];

/** A pack name that is safe to join under the packs directory (mutate.ts and the active-pack loader share it). */
export function isValidPackName(name: string): boolean {
  return name.length > 0 && name.length <= 128 && /^[a-z0-9][a-z0-9._-]*$/.test(name);
}

export function isBundledPackName(name: string): name is BundledPackName {
  return (BUNDLED_PACK_NAMES as readonly string[]).includes(name);
}
