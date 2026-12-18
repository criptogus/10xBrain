---
kind: fix
---
When 10xbrain serve stops cleanly, the other 10xbrain processes on the host (autopilot, the jobs worker, sync, the MCP server) now wait up to 30 seconds for it to come back before one of them takes over its queued writes, and a restarted serve takes them back with no handover. Autopilot and the jobs worker never take them over while the autopilot pause is on. A write that only those processes would have published can wait up to 30 seconds longer when serve stops for good; 10xbrain sources writer status --json shows who holds it.
