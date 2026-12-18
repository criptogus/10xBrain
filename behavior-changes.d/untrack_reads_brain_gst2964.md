---
kind: breaking
exception: data-loss
---
In a managed checkout, 10xbrain git commit-push --untrack now reads the brain for every file, Markdown and CSV included, to learn which folder the source is rooted in (it used to read the checkout's top-level tenxbrain.yml, which refused every file of a source rooted in a folder and could admit a folder only that stray file declared, whose pages the next sync deleted), so on PGLite an untrack that worked while 10xbrain serve or a sync held the brain now refuses untrack_not_db_only and changes nothing until that process stops.
