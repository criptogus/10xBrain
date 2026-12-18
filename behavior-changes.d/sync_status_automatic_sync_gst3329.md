---
kind: fix
---
10xbrain sync status --json now has an automatic_sync field. enabled is false when the source has config.syncEnabled=false (10xbrain sources set-sync <id> off): autopilot's per-source cycle, the freshness loop and 10xbrain sync --all skip it, and only an explicit 10xbrain sync --source <id> syncs it. Then why says so and fix previews 10xbrain sources set-sync <id> on --dry-run, which is the owner's call. The plain-text status prints an automatic sync: OFF line. State, reason and next are unchanged.
