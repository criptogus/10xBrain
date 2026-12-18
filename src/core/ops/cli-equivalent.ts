/**
 * The `tenxbrain` CLI command that does what an MCP tool does (agent operator
 * contract v1, F6): named when a tool is outside the caller's surface (the
 * owner's stdio hint) and in the plugin tree's per-skill surface notes.
 * Derived from the op's `cliHints.name` (generated or CLI-only command of that
 * name); a few ops have a better command; anything else is `tenxbrain call`.
 */
import type { Operation } from './contract.ts';

const OVERRIDES: Readonly<Record<string, readonly string[]>> = {
  get_health: ['tenxbrain', 'doctor', '--json'],
  set_memory_writeback: ['tenxbrain', 'config', 'set', 'memory.agent_writeback', '<mode>'],
  sync_brain: ['tenxbrain', 'sync'],
  submit_job: ['tenxbrain', 'jobs', 'submit'],
  get_job: ['tenxbrain', 'jobs', 'get'],
  list_jobs: ['tenxbrain', 'jobs', 'list'],
  open_loops: ['tenxbrain', 'loops', 'list'],
  loops_close: ['tenxbrain', 'loops', 'done'],
  loops_mute: ['tenxbrain', 'loops', 'mute'],
  questions_pin: ['tenxbrain', 'questions', 'pin'],
  questions_list: ['tenxbrain', 'questions', 'list'],
  questions_status: ['tenxbrain', 'questions', 'status'],
  questions_refresh: ['tenxbrain', 'questions', 'refresh'],
  questions_unpin: ['tenxbrain', 'questions', 'unpin'],
  get_active_schema_pack: ['tenxbrain', 'schema', 'active'],
  list_schema_packs: ['tenxbrain', 'schema', 'list'],
  schema_stats: ['tenxbrain', 'schema', 'stats'],
  schema_lint: ['tenxbrain', 'schema', 'lint'],
  schema_graph: ['tenxbrain', 'schema', 'graph'],
  schema_explain_type: ['tenxbrain', 'schema', 'explain'],
  schema_review_orphans: ['tenxbrain', 'schema', 'review-orphans'],
};

export function cliEquivalent(op: Pick<Operation, 'name' | 'cliHints' | 'cliOnly'>): string[] {
  if (op.cliOnly) return [...op.cliOnly.argv];
  const override = OVERRIDES[op.name];
  if (override) return [...override];
  if (op.cliHints?.name) return ['tenxbrain', op.cliHints.name];
  return ['tenxbrain', 'call', op.name, '<params_json>'];
}
