# Pack-Upgrade Mechanism

> How `10xbrain-base@1.x → 10xbrain-base-v2@1.0.0` (and any future pack
> succession) wires through the onboard pipeline.

## The contract

A schema pack manifest can declare a `migration_from` field:

```yaml
api_version: 10xbrain-schema-pack-v1
name: 10xbrain-base-v2
version: 1.0.0
migration_from:
  pack: 10xbrain-base
  version: "1.x"
```

When this declaration is present + a `mapping_rules:` block is
populated, the pack registers itself as the successor to
`(parent_pack, version_range)`. Any brain whose active pack matches
that tuple lights up the `pack_upgrade_available` onboard check.

## End-to-end flow

```
┌────────────────────────────────────────────────────────────────┐
│  PACK AUTHORING                                                │
│                                                                │
│  Author declares: migration_from: {pack: P, version: R}        │
│  + mapping_rules: [retype/page_to_link/page_to_alias]          │
│  Pack ships bundled OR via ~/.tenxbrain/schema-packs/<name>/      │
└──────────────────────────┬─────────────────────────────────────┘
                           ↓
┌────────────────────────────────────────────────────────────────┐
│  ONBOARD CHECK DISCOVERY                                       │
│                                                                │
│  checkPackUpgradeAvailable(engine) at src/core/onboard/        │
│  checks.ts:                                                    │
│    1. Read engine.getConfig('schema_pack') for dbConfig tier  │
│    2. loadActivePack({cfg: null, remote: false, dbConfig})    │
│    3. findPackSuccessors(active.name, active.version)         │
│         → walks BUNDLED_PACK_NAMES + ~/.tenxbrain/schema-packs/   │
│         → matches via _versionRangeMatches(version, range)    │
│         → returns ResolvedPack[] sorted by successor version  │
│    4. If successors.length > 0, emit OnboardCheckResult        │
│       with RemediationStep targeting `unify-types` handler    │
│       + protected: true (manual_only via render allowlist)     │
└──────────────────────────┬─────────────────────────────────────┘
                           ↓
┌────────────────────────────────────────────────────────────────┐
│  USER DECIDES                                                  │
│                                                                │
│  10xbrain onboard --check shows finding                          │
│  10xbrain onboard --check --explain shows per-cluster narrative  │
│  User reviews; if OK, runs:                                    │
│    10xbrain jobs submit unify-types \                            │
│      --params '{"target_pack":"10xbrain-base-v2","apply":true}'  │
│  (omit "apply":true for a dry-run; that is the default)        │
│  (Autopilot never auto-fires this; manual_only)                │
└──────────────────────────┬─────────────────────────────────────┘
                           ↓
┌────────────────────────────────────────────────────────────────┐
│  HANDLER EXECUTION (src/core/schema-pack/unify-types-handler.ts) │
│                                                                │
│  1. Preflight: load target pack; assert mapping_rules present  │
│  2. Stats snapshot (pre-state for celebration)                 │
│  3. Acquire 10xbrain-unify db-lock (60min TTL)                   │
│  4. Apply phases (4):                                          │
│     a. Explicit retype rules (chunked UPDATE 1000/batch)       │
│        - frontmatter.legacy_type ALWAYS preserved              │
│        - frontmatter.subtype stamped when subtype set          │
│     b. Catch-all retype: synthesize per-unknown-type rule       │
│        excluding declared types + explicit targets + page_to_  │
│        link/alias sources                                      │
│     c. Page-to-link: parse body+frontmatter, insert link row,  │
│        soft-delete source page (per-page atomicity)            │
│     d. Page-to-alias: insert slug_aliases row, soft-delete     │
│        source page (NO rewriteLinks)                           │
│  5. Final sync: path-prefix typing for residual UNTYPED rows   │
│  6. ACTIVE-PACK FLIP:                                          │
│     - engine.setConfig('schema_pack', target_pack)             │
│     - saveConfig({...existing, schema_pack: target_pack})      │
│  7. Verify: re-run stats; warn if ≤ declared + 5 violated      │
│  8. Celebration summary to stderr + audit JSONL                │
│  9. Release db-lock                                            │
└──────────────────────────┬─────────────────────────────────────┘
                           ↓
┌────────────────────────────────────────────────────────────────┐
│  POST-UPGRADE STATE                                            │
│                                                                │
│  • pages.type updated with canonical types                     │
│  • frontmatter.legacy_type preserved for rollback              │
│  • slug_aliases populated for old-slug → canonical lookup      │
│  • links table has new partner_of / relates_to rows            │
│  • Source pages soft-deleted (72h TTL for restore)             │
│  • Active pack flipped to target_pack                          │
│  • Next 10xbrain onboard --check shows ok                        │
└────────────────────────────────────────────────────────────────┘
```

## Version-range semantics

`migration_from.version` accepts three shapes:

| Form | Matches |
|------|---------|
| `1.0.0` (exact literal) | `1.0.0` only |
| `1.x` (major wildcard) | `1.0.0`, `1.5.2`, `1.99.99` |
| `1.0.x` (minor wildcard) | `1.0.0`, `1.0.5`, `1.0.99` |

`*` is accepted as an alias for `x`.

Implementation: `_versionRangeMatches(version, range)` in
`src/core/schema-pack/load-active.ts`. Pinned by
`test/schema-pack-find-pack-successors.test.ts`.

## findPackSuccessors discovery

Walks `BUNDLED_PACK_NAMES` (currently `10xbrain-base`,
`10xbrain-recommended`, `10xbrain-creator`, `10xbrain-investor`,
`10xbrain-engineer`, `10xbrain-everything`, `10xbrain-base-v2`). For each
candidate ≠ the active pack name, loads the manifest via
`loadActivePack({ perCall: candidate })`, checks
`migration_from.pack === activeName && _versionRangeMatches(activeVer,
migration_from.version)`. Returns matching packs sorted by version
descending.

Successor detection covers bundled packs only. Future work: enumerate
user-installed packs at `~/.tenxbrain/schema-packs/*/pack.yaml` (deferred
because the filesystem-scan cost needs the cache invalidation strategy
from `registry.ts`).

## The manual_only apply policy

The shipped onboard contract has 3 apply_policy values:

| Policy | Meaning |
|--------|---------|
| `auto_apply` | Autopilot runs unattended |
| `prompt_required` | MCP `run_onboard` mode `auto-with-prompt` runs it |
| `manual_only` | No automatic run submits it; the user submits it |

`pack_upgrade_available` emits a `RemediationStep` with `protected:
true` + `job: 'unify-types'`. `isManualOnlyStep` in
`src/core/remediation/manual-only.ts` decides manual-only by job name
(`unify-types` and `extract-takes-from-pages`), even for a step without
`protected: true`. `toOnboardRecommendation` labels with it, and
`runRemediation` (behind `10xbrain onboard --auto`, `doctor --remediate`
and MCP `run_onboard`) never submits such a step: it returns it in
`manual_only_skipped` with the user's own `10xbrain jobs submit <job>
--params <json> --follow` command. Autopilot's targeted dispatch
filters it too.

Rationale: pack upgrades change the brain's taxonomy. Taxonomy is a
user judgment call — not autopilot's call. Even in `auto-with-prompt`
mode, prompting the user to confirm a pack upgrade mid-tick is the
wrong UX (the user came to fix orphans, not to be interrupted with
"hey want to migrate your taxonomy?"). Explicit submission is the
right boundary.

## Authoring a successor pack

Minimal example for an academic-research brain that adds a
`researcher` canonical:

```yaml
api_version: 10xbrain-schema-pack-v1
name: 10xbrain-academic-v1
version: 1.0.0
description: Academic research brain — adds researcher canonical
10xbrain_min_version: 0.42.0
extends: null

migration_from:
  pack: 10xbrain-base-v2
  version: "1.x"

page_types:
  # Inherit 10xbrain-base-v2's 15 types here (or declare `extends:
  # 10xbrain-base-v2` and let the merge contract in schema-packs.md merge them)
  - { name: person, primitive: entity, path_prefixes: [people/], expert_routing: true }
  - { name: company, primitive: entity, path_prefixes: [companies/], expert_routing: true }
  # ... all 13 other v2 canonicals ...
  - { name: note, primitive: concept, path_prefixes: [notes/], extractable: true }
  # Academic addition:
  - name: researcher
    primitive: entity
    path_prefixes: [researchers/]
    aliases: [academic, professor, scholar]
    extractable: false
    expert_routing: true

mapping_rules:
  # All v2 mapping rules (copy from v2 yaml)
  # ... ~40 rules ...
  # Custom: relocate v2-tagged academics to researcher
  - { kind: retype, from_type: person, to_type: researcher, path_filter: 'researchers/%' }
  # Catch-all
  - kind: retype
    from_type: "*unknown*"
    to_type: note
    subtype_field: legacy_type
    subtype: "*original_type*"
```

Drop at `~/.tenxbrain/schema-packs/10xbrain-academic-v1/pack.yaml`.
Discoverable via `10xbrain schema list`. Activatable via
`10xbrain schema use 10xbrain-academic-v1`. Once active, the
`pack_upgrade_available` check fires for any brain on
`10xbrain-base-v2@1.x` and surfaces a `unify-types` RemediationStep
targeting your pack.

## Lock + concurrency

`10xbrain-unify` is a dedicated `10xbrain_cycle_locks` row name (60min
TTL). The handler acquires it before any apply phase + releases in
`finally`. Two simultaneous `10xbrain jobs submit unify-types`
invocations: second one fails fast at lock acquisition with a clear
error. Same pattern as the `10xbrain-sync` lock.

## Audit trail

Every unify run writes to `~/.tenxbrain/audit/schema-unify-YYYY-Www.jsonl`
(ISO-week rotation, mirrors existing audit channels). Records: pack
identities (before + after), per-phase counts (would_apply + applied),
warnings, completion timestamp. Privacy: page slugs are NOT logged in
bulk (only the per-rule sample_slugs[≤10]); for forensic debugging
a `TENX_AUDIT_FULL=1` escape hatch has been proposed but is not yet wired.

## What's NOT yet supported

- Subprocess sandbox for the publish-gate
- Per-source pack-upgrade (the handler accepts `sourceId` but
  `findPackSuccessors` doesn't yet pass it through)
- Cross-brain federated mounts that disagree on canonical packs
- Automatic rollback (today: manual SQL or `10xbrain restore`)
- LLM-assisted mapping_rules codegen from production data (a proposed
  `10xbrain schema detect-mappings`)

## Reference

- Pack file: `src/core/schema-pack/base/10xbrain-base-v2.yaml`
- Manifest extension: `src/core/schema-pack/manifest-v1.ts`
- Successor walker: `src/core/schema-pack/load-active.ts:findPackSuccessors`
- Onboard check: `src/core/onboard/checks.ts:checkPackUpgradeAvailable`
- Render allowlist: `src/core/onboard/render.ts:MANUAL_ONLY_PROTECTED_JOBS`
- Handler: `src/core/schema-pack/unify-types-handler.ts`
- Migration: `src/core/schema-migrations/v105-slug-aliases.ts` (`slug_aliases`)
- Type taxonomy doc: `docs/architecture/type-taxonomy.md`
- Skill: `skills/schema-unify/SKILL.md`
