/** Thin wrapper over @gskills/core/resolver/build binding tenxbrain runtime & adapters. */
import {
  buildSkillIndex as coreBuildSkillIndex,
  catalogStatus as coreCatalogStatus,
  removeSkillIndex as coreRemoveSkillIndex,
  sessionStatus as coreSessionStatus,
  type BuildInput,
  type BuildReceipt,
  type CatalogStatus,
} from '@gskills/core/resolver/build';
import { tenxbrainRuntimeOrThrow } from './errors.ts';
import { tenxbrainAdapters } from './host.ts';

export {
  RECEIPT_SCHEMA_VERSION,
  T_SHARE_ON,
  T_SHARE_KEEP,
  RACY_MTIME_MS,
  catalogHash,
  chooseVariant,
  routingFromArgv,
  buildArgs,
  listCatalogs,
  readReceipt,
  type BuildInput,
  type BuildReceipt,
  type CatalogStatus,
} from '@gskills/core/resolver/build';

export async function buildSkillIndex(
  input: BuildInput,
  opts: { home?: string; now?: () => number; env?: NodeJS.ProcessEnv } = {},
): Promise<BuildReceipt> {
  return coreBuildSkillIndex(input, {
    runtime: tenxbrainRuntimeOrThrow({ home: opts.home, env: opts.env }),
    adapters: tenxbrainAdapters(),
    now: opts.now,
    env: opts.env,
  });
}

export async function removeSkillIndex(
  name: string,
  opts: { home?: string } = {},
): Promise<{ catalog: string; removed: boolean }> {
  return coreRemoveSkillIndex(name, { runtime: tenxbrainRuntimeOrThrow({ home: opts.home }) });
}

export async function catalogStatus(
  name: string,
  opts: { home?: string } = {},
): Promise<CatalogStatus> {
  return coreCatalogStatus(name, {
    runtime: tenxbrainRuntimeOrThrow({ home: opts.home }),
    adapters: tenxbrainAdapters(),
  });
}

export function sessionStatus(
  sessionId: string,
  opts: { home?: string; harness?: string; shadow?: boolean } = {},
) {
  return coreSessionStatus(sessionId, {
    runtime: tenxbrainRuntimeOrThrow({ home: opts.home }),
    harness: opts.harness,
    shadow: opts.shadow,
  });
}
