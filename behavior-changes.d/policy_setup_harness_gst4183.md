---
kind: add
---
10xbrain policy setup --harness claude-code, codex or openclaw turns enforcement on for that harness in one command: it keeps or applies your policy, installs the harness's policy hooks, asks you for one code and publishes served.json; run it again to finish anything left. 10xbrain policy test shows what the hook answers for one call. On Codex, a call the policy asks about is blocked with an approval request; after 10xbrain policy approve <id>, the same call retried once runs. 10xbrain doctor now warns (policy_hook_missing) when enforcement is on and Claude Code or Codex here has no policy hook or has not run it for 7 days.
