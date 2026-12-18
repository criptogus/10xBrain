---
kind: breaking
exception: security
---
TENX_HOOKS=0 now turns off only 10xbrain's memory hooks; the agent policy hook keeps gating tool calls while enforcement is on (turn it off with 10xbrain policy enforce advisory). A served.json policy copy more than a day old now makes the hook ask about a mapped call in every mode, not only when the copy said enforced, because a copy nobody refreshed may hide enforcement turned on elsewhere. Start 10xbrain serve or run 10xbrain policy show to refresh it.
