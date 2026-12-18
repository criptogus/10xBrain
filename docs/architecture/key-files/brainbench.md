# BrainBench — in a sibling repo

[Subsystem index](../KEY_FILES.md).

The retrieval-quality BrainBench — the public benchmark for personal-knowledge
agent stacks (P@5/R@5/MRR/nDCG corpus + harness) — lives in
[github.com/garrytan/10xbrain-evals](https://github.com/garrytan/10xbrain-evals). It
depends on 10xbrain as a consumer; 10xbrain never pulls in the ~5MB eval corpus or
the pdf-parse dev dep at install time. The name "BrainBench" primarily
refers to the in-repo cross-harness memory conformance suite
(`10xbrain eval brainbench` — see the `src/eval/brainbench/` and
`evals/brainbench/` entries above and `docs/eval/BRAINBENCH.md`); this section
covers the separate retrieval benchmark.

10xbrain's public API surface (the exports map in `package.json`) is what
10xbrain-evals consumes: `10xbrain/engine`, `10xbrain/types`, `10xbrain/operations`,
`10xbrain/pglite-engine`, `10xbrain/link-extraction`, `10xbrain/import-file`,
`10xbrain/transcription`, `10xbrain/embedding`, `10xbrain/config`, `10xbrain/markdown`,
`10xbrain/backoff`, `10xbrain/search/hybrid`, `10xbrain/search/expansion`,
`10xbrain/extract`. Removing any of these is a breaking change for the
10xbrain-evals consumer.
