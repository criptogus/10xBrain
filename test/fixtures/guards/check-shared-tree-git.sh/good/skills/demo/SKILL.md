# Demo skill

Commit with `scripts/brain-commit-push.sh "<msg>" people/alice-example.md`.

```bash
10xbrain git commit-push -m "people: add alice-example" -- people/alice-example.md
git add -A -- people/alice-example.md
git push --dry-run origin HEAD:main
git stash store -m "rescued" "$(cat .git/rebase-merge/autostash)"
git push --force origin main  # 10xbrain-allow-shared-tree-git: confirmed purge of a private clone
```

<!-- 10xbrain-allow-shared-tree-git: names what never to run -->
Never run `git pull --rebase` in a shared checkout.

<!-- 10xbrain-allow-shared-tree-git-begin: the forbidden list -->
- `git stash`
- `git reset --hard`
<!-- 10xbrain-allow-shared-tree-git-end -->

A git push in plain prose, outside a code span, is not an instruction.
