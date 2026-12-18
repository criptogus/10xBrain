---
kind: fix
---
Running 10xbrain sync --repo <path> on a managed brain now validates <path> before running managed sync instead of ignoring it and failing against default's content directory with a circular Fix: 10xbrain sync --source default hint. Unregistered paths refuse sync_not_applicable (reason unregistered_repo) with a first-try Fix (10xbrain sources add for committed Git repos, or 10xbrain import for plain folders on a default content brain), paths belonging to another registered source redirect to that source, and 10xbrain --help and 10xbrain sync --help now document --source and --repo accurately.
