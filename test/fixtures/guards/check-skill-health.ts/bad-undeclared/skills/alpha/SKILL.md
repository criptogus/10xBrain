---
name: alpha
description: Synthetic fixture skill.
tools:
  - get_page
  - shell
triggers:
  - "fixture"
---

# alpha

Run `10xbrain pages purge-deleted --dry-run --json`, then:

```bash
10xbrain config get <key>
10xbrain search "<query>" --limit 5 | head
```

<!-- skill-drift-ok: shows a wrong invocation on purpose -->
Not `10xbrain pages purgedeleted`.

Then run `10xbrain jobs submit sync`.
