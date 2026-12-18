---
kind: default
---
Bare 10xbrain sync (with no --source, --all, --foreground, or other execution flags) now checks freshness, nudges background sync if behind, and exits immediately instead of blocking synchronously whenever a healthy 10xbrain autopilot daemon (or a live managed Postgres resident notifier) is already running. Pass --foreground to force a synchronous inline sync, or pass --source <id> to target one source directly. Brains without a live autopilot, or with a paused, disabled, dead, or stale-heartbeat daemon, keep the existing synchronous sync behavior unchanged.
