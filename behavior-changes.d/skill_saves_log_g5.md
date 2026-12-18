---
kind: add
---
New: 10xbrain skills save-dir prints the folder an agent should save a new skill in (only the folder on stdout), and 10xbrain skills saves --json lists the skills 10xBrain's skill-creator and skillify saved, from a local, owner-only log of folder, name, SKILL.md hash and file list (never file contents). Neither opens a brain. 10xbrain config set skills.save_dir <absolute folder> sets the folder used when no project folder applies. Guide: docs/guides/skill-development.md#where-agent-saved-skills-go.
