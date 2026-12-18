---
kind: fix
---
10xbrain setup claude-code and 10xbrain setup codex now adopt a plain MCP entry another tool registered for this same install (claude mcp add 10xbrain -- <10xbrain> serve, or the codex equivalent: this install's 10xbrain binary, serve and nothing else, no env but this install's TENX_HOME) instead of refusing it with setup_owner_conflict. Setup rewrites it to start through its launcher with the tool surface it already served (mcp_surface, else full, unless --surface is given), records it as adopted so --remove keeps a working entry, and leaves every other server alone. An entry for another binary, with other arguments, other env or another TENX_HOME is still refused.
