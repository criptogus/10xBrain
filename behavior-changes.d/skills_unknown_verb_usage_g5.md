---
kind: fix
---
10xbrain skills <word> with a word that is not one of its subcommands (index, resolve, library, pin, save-dir, saved, saves, list, and the skill loop's draft, check, activate, evolve, diff, undo and versions) now exits 2 with the list of subcommands, instead of ignoring the word and listing every skill. Plain 10xbrain skills, 10xbrain skills list and 10xbrain skills --json still list skills.
