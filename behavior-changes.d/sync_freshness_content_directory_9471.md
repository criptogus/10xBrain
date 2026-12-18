---
kind: fix
---
10xbrain doctor's sync_freshness no longer fails a source whose folder sits inside 10xbrain's own content directory (for example one added beside the default source with 10xbrain sources add) and no longer tells you to run 10xbrain sync for it, a command that refuses such a source with sync_not_applicable. It counts the source as a content directory where sync does not apply and names 10xbrain import <dir> --source <id> for adding files instead.
