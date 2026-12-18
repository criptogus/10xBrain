---
kind: fix
---
forget on a read-only mirror source with no canonical owner still refuses a fact that a page file in the mirror carries, and now says why: the error names the source as a read-only mirror (detail read_only_mirror) and tells you to remove the claim in the upstream repository and update the mirror (10xbrain sync --source <id> on a brain that is not managed; a managed brain binds the source first, then runs 10xbrain sources refresh <id>), or to make the source writable with 10xbrain sources mirror-writable <id> and bind it before forgetting again. Before, it said only that the source had no designated canonical owner.
