/**
 * Ambient-writeback consent nudge (WP8): the ONE-TIME relayed ASK that fires
 * on PERSONAL brains only — company/team/shared brains stay silent, and
 * nothing is EVER auto-enabled (the only writes here are the fire-once
 * sentinel; enabling is the human's explicit `tenxbrain config set`, relayed by
 * the agent).
 *
 * Discipline copied from the two proven one-shot surfaces:
 *   - `runPostUpgrade`'s search-mode banner (upgrade.ts): DOUBLE gate
 *     (sentinel + the setting still unset), whole block try/catch
 *     ("cosmetic, never block"). The fire-once sentinel is a legacy
 *     stamp only: the ask now repeats (init / post-upgrade) until the
 *     user ANSWERS by setting memory.auto_writeback (agent contract F7).
 *   - `runModePicker`'s non-TTY arm (init-mode-picker.ts): `[AGENT]` lines
 *     carry the ask — agents MUST relay them to the operator (AGENTS.md
 *     contract). Unlike runInitNudge this does NOT short-circuit on non-TTY:
 *     the agent-relay block IS the non-TTY path.
 *
 * Suppression (silence, not classification): consumer of a mounted team
 * brain (`resolveBrainId() !== HOST_BRAIN_ID`), thin clients, the
 * TENX_NO_ONBOARD_NUDGE=1 bypass, and any classifier/config read failure
 * (fail-quiet). Audience comes from classifyBrainAudience — declaration
 * beats heuristics; only `personal` gets the ask.
 */

import type { BrainEngine } from '../engine.ts';
import { directiveBlock } from '../agent-markers.ts';
import { isHumanStdout } from '../interaction.ts';
import { loadConfig, isThinClient } from '../config.ts';
import { resolveBrainId } from '../brain-resolver.ts';
import { HOST_BRAIN_ID } from '../brain-registry.ts';
import { classifyBrainAudience } from '../facts/writeback-audience.ts';
import { isOnboardNudgeMuted } from './mcp-onboarding.ts';
import {
  AUTO_WRITEBACK_KEY,
  AUTO_WRITEBACK_NOTICE_KEY,
  DEFAULT_TRANSIENT_TTL,
} from '../facts/writeback-config.ts';

/**
 * Whether the writeback ask applies to this brain right now: a personal host
 * brain whose operator has not answered yet, with no bypass. The gate behind
 * both this nudge and init's first-run `writeback` decision. Never throws
 * (any failure → false).
 */
export async function writebackAskApplies(engine: BrainEngine): Promise<boolean> {
  try {
    if (isOnboardNudgeMuted()) return false;
    const cfg = loadConfig();
    if (cfg && isThinClient(cfg)) return false;
    try {
      if (resolveBrainId(undefined) !== HOST_BRAIN_ID) return false;
    } catch {
      return false; // mount resolution failed — fail-quiet
    }

    // Double gate: shown once ever, and never when the operator already
    // decided (a set value — any value, including 'off' — is a decision).
    const [shown, mode] = await Promise.all([
      engine.getConfig(AUTO_WRITEBACK_NOTICE_KEY),
      engine.getConfig(AUTO_WRITEBACK_KEY),
    ]);
    if (shown === 'true' || mode) return false;

    const audience = await classifyBrainAudience(engine, cfg);
    return audience.audience === 'personal';
  } catch {
    return false;
  }
}

export async function runWritebackNudge(
  engine: BrainEngine,
  opts: { context?: 'init' | 'post-upgrade' } = {},
): Promise<void> {
  try {
    if (!(await writebackAskApplies(engine))) return;

    const line = console.log;
    line('');
    line('═══════════════════════════════════════════════════════════════');
    line('[tenxbrain] Ambient memory writeback is available for this brain (off by default).');
    line('[tenxbrain] What it does, mechanically, once enabled:');
    line('[tenxbrain]   - agents connected to this brain are instructed to save durable facts');
    line('[tenxbrain]     you state directly (preferences, decisions, commitments) via the');
    line(`[tenxbrain]     remember tool, with provenance; transient facts (health, travel,`);
    line(`[tenxbrain]     mood, near-term schedule) expire after ${DEFAULT_TRANSIENT_TTL} by default.`);
    line('[tenxbrain]   - on Claude Code, a Stop-hook backstop banks missed turns locally for');
    line('[tenxbrain]     extraction; greetings, questions, tool output and pastes are skipped.');
    line('[tenxbrain]     (Backstop-extracted facts carry no expiry yet — only agent-saved');
    line('[tenxbrain]     transient facts do.)');
    line('[tenxbrain]   - saved facts are readable by agents authorized on THIS brain — not the');
    line('[tenxbrain]     public internet. Nothing new leaves your machine beyond your');
    line('[tenxbrain]     configured model provider calls.');
    line('[tenxbrain] Off switch (anytime): tenxbrain config set memory.auto_writeback off');
    line('[tenxbrain]   (it also stops the compaction harvest and SessionEnd transcript extraction),');
    line('[tenxbrain]   then tenxbrain bootstrap harness --yes to remove installed instruction blocks.');
    line('═══════════════════════════════════════════════════════════════');
    // Agent contract v1 (F7): the ask is a decision for the user; the
    // sentinel is stamped on their ANSWER (any memory.auto_writeback value,
    // `off` included), never on print — a non-TTY print nobody relayed must
    // not burn the only ask.
    line(directiveBlock({
      ask: 'Enable ambient memory writeback for this personal brain? Recommended mode: salient.',
      why: 'Agents would save durable facts the user states directly, with provenance; nothing is enabled until the user agrees.',
      consent: 'persistent_install',
      actor: 'user',
      if_yes: 'tenxbrain config set memory.auto_writeback salient, then tenxbrain bootstrap harness --yes',
      if_no: 'tenxbrain config set memory.auto_writeback off (records the answer; this ask then stops)',
      verify: 'tenxbrain config get memory.auto_writeback',
    }, { showUser: 'Should I save important facts from our conversations automatically (ambient writeback, "salient" mode)? You can turn it off any time.', human: isHumanStdout() }));
  } catch {
    /* Nudge is cosmetic — init/upgrade MUST succeed even if it crashes. */
  }
}
