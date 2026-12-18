---
kind: add
---
10xbrain bundled-skill --json, with no skill name, now includes skills_root: the absolute path of the skills folder of the 10xbrain that is running (found from the running 10xbrain, not the current directory), or null for a single-file binary whose skills live only inside it. Tools that read 10xbrain's skills or skills/conventions can use it instead of walking up from the 10xbrain binary. Nothing else changes.
