---
kind: add
---
10xbrain has a new `10xbrain telemetry` command for opt-in usage data, and it is off. This release sends nothing and opens no connection for it: it ships no address to send to, so `10xbrain init` and `10xbrain setup` do not ask about it yet. `10xbrain telemetry` shows the setting and `10xbrain telemetry off` deletes anything kept locally. A later release that deploys the server side turns the question on, and then nothing is sent unless you say yes.
