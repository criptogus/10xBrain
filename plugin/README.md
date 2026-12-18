<!-- 10xbrain-plugin-tree-stamp: 0.60.857.0 -->
# 10xbrain plugin skill tree (generated — do not hand-edit)

This tree is the curated skill set for the 10xbrain Codex and Claude Code
plugins. Regenerate with `bun run scripts/generate-plugin-tree.ts --out plugin`;
curation lives in `skills/plugin-lanes.json` (one recorded decision per
addition/exclusion).

## MCP surface note (read once)

The plugin's MCP server runs `10xbrain serve --surface full` — 231
operations, the same surface every stdio registration 10xbrain writes pins.
Every 10xbrain operation the bundled skills name is on it. A harness that caps
its tool count can narrow this machine's plugin surface with
`TENX_SURFACE=starter` (or `verbs`); the server honors it and new sessions
pick it up. Skills keep their first-class `10xbrain` CLI paths for anything a
narrowed list leaves out.

## Requirements

- 10xbrain CLI installed: `bun install -g github:garrytan/10xbrain#stable`
  (the npm package named `10xbrain` is unrelated — never `npm install -g 10xbrain`).
- A brain: `10xbrain init` (the bundled `setup` skill walks the full path).
