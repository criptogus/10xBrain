---
kind: default
---
A push of a brain checkout no longer stops when the commits it is about to push hold a value that looks like a secret. 10xbrain now rebuilds those unpushed commits with secret store markers (<REDACTED:rule:ss_...>), keeps each original in the encrypted secret store, keeps the old commits on this machine for 7 days under refs/10xbrain/backup/, and pushes. Commits a remote already has are never rewritten, and files the scan cannot vouch for, or changes to .tenxbrain-scan-allow or .gitattributes, stay on this machine in one held commit. Pushes held by the old refusal are retried by the next maintenance pass; the upgrade itself writes nothing. To keep the old refusal, run 10xbrain config set secrets.on_push refuse or set TENX_SECRETS_ON_PUSH=refuse.
