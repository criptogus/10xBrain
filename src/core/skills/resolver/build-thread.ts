/**
 * Thin wrapper over @gskills/core/resolver buildSkillIndexOffThread.
 * Re-enters itself (or the Node bundle tenxbrain-skill-resolver.mjs) as the worker
 * entrypoint so tenxbrain's bundledSource adapter is registered inside the worker.
 */
import {
  buildSkillIndexOffThread as coreBuildSkillIndexOffThread,
  startBuildWorker,
  type BuildInput,
  type BuildReceipt,
} from '@gskills/core/resolver';
import { tenxbrainRuntimeOrThrow } from './errors.ts';
import { tenxbrainAdapters } from './host.ts';

export async function buildSkillIndexOffThread(
  input: BuildInput,
  opts: { home?: string } = {},
): Promise<BuildReceipt> {
  return coreBuildSkillIndexOffThread(input, {
    runtime: tenxbrainRuntimeOrThrow({ home: opts.home }),
    workerEntryUrl: new URL(import.meta.url),
  });
}

startBuildWorker(tenxbrainAdapters());
