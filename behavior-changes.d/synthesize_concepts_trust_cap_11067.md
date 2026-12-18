---
kind: fix
---
Legacy concept pages stamped with synthesized_by starting with synthesize_concepts (written before trust_tier markers were added to derived concepts) are now capped at agent_written when 10xbrain trust claim-sources lifts a source or 10xbrain trust backfill runs, so they no longer read as your own notes. Rows an earlier claim already lifted change only when you run 10xbrain trust claim-sources --relower (preview with 10xbrain trust claim-sources --relower --dry-run first, and add --source <id> for a source whose claim has ended), and 10xbrain doctor counts them.
