/**
 * External consumer fixture (refactor wave 1: O13).
 *
 * Imports one runtime export from EVERY package.json `exports` subpath through the
 * package name, plus the core public types, exactly as a downstream consumer would.
 * `bun run typecheck` (tsconfig includes test/) typechecks it against the
 * candidate; `test/export-surface-golden.test.ts` imports it at runtime and
 * checks it covers every subpath. Downstream users need zero import edits.
 */

import { ALL_PAGE_TYPES as e00 } from 'tenxbrain';
import { ALL_FACT_KINDS as e01 } from 'tenxbrain/engine';
import { ALL_PAGE_TYPES as e02 } from 'tenxbrain/types';
import { CLIENT_FENCED_WRITE_OPS as e03 } from 'tenxbrain/operations';
import { MinionQueue as e04 } from 'tenxbrain/minions';
import { createEngine as e05 } from 'tenxbrain/engine-factory';
import { PGLiteEngine as e06 } from 'tenxbrain/pglite-engine';
import { FRONTMATTER_LINK_MAP as e07 } from 'tenxbrain/link-extraction';
import { MAX_FILE_SIZE as e08 } from 'tenxbrain/import-file';
import { transcribe as e09 } from 'tenxbrain/transcription';
import { EMBEDDING_COST_PER_1K_TOKENS as e10 } from 'tenxbrain/embedding';
import { CWD_DOTENV_FILES as e11 } from 'tenxbrain/config';
import { coerceFrontmatterString as e12 } from 'tenxbrain/markdown';
import { _resetForTest as e13 } from 'tenxbrain/backoff';
import { AUTO_LOW_COMPILED_TRUTH_TILT as e14 } from 'tenxbrain/search/hybrid';
import { expandQuery as e15 } from 'tenxbrain/search/expansion';
import { READER_MAX_SESSION_CHARS as e16 } from 'tenxbrain/eval/longmemeval/reader';
import { __thinkAdapter as e17 } from 'tenxbrain/think';
import { DEFAULT_EMBEDDING_DIMENSIONS as e18 } from 'tenxbrain/ai/gateway';
import { hasAIInvocationGuard as e19 } from 'tenxbrain/ai/invocation-guard';
import { ANTHROPIC_CACHE_READ_MULT as e20 } from 'tenxbrain/core/model-pricing';
import { STALE_TIME_BUDGET_MS as e21 } from 'tenxbrain/extract';
import { INGESTION_CONTENT_TYPES as e22 } from 'tenxbrain/ingestion';
import { IngestionTestHarness as e23 } from 'tenxbrain/ingestion/test-harness';
import { GuardrailLoadError as e24 } from 'tenxbrain/core/guardrails';
import { loadHeldOut as e25 } from 'tenxbrain/core/skillopt';
import { LiveServeLockError as e26 } from 'tenxbrain/pglite-lock';
import { assembleEvidenceForHits as e27 } from 'tenxbrain/search/evidence-delivery';
import { VERSION as e28 } from 'tenxbrain/version';
import { openEngine as e29 } from 'tenxbrain/engine-open';
import { resolveSkills as e30 } from 'tenxbrain/skill-resolver';
import type { BrainEngine } from 'tenxbrain/engine';
import type { PageInput, SearchResult } from 'tenxbrain/types';
import { PGLiteEngine } from 'tenxbrain/pglite-engine';

export const RUNTIME_IMPORTS: readonly unknown[] = [
  e00,
  e01,
  e02,
  e03,
  e04,
  e05,
  e06,
  e07,
  e08,
  e09,
  e10,
  e11,
  e12,
  e13,
  e14,
  e15,
  e16,
  e17,
  e18,
  e19,
  e20,
  e21,
  e22,
  e23,
  e24,
  e25,
  e26,
  e27,
  e28,
  e29,
  e30,
];

export function makeEngine(): BrainEngine {
  return new PGLiteEngine();
}

export async function readPage(engine: BrainEngine, slug: string): Promise<unknown> {
  return engine.getPage(slug);
}

export function describeInput(input: PageInput, hits: SearchResult[]): string {
  return `${input.title}:${hits.length}`;
}
