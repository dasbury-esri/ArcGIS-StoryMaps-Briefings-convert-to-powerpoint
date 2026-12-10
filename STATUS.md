---
schema_version: 2
id: [OWNER: stable-slug-set-once-never-changes]
name: [OWNER: Display name]
domain: work
confidential: false
state: [OWNER: active|paused|blocked|done|archived]
health: [OWNER: green|yellow|red]
priority: [OWNER: integer]
next_action: [OWNER: one line — the next concrete step]
updated: [OWNER: YYYY-MM-DD]
extra:
  role: [OWNER: your role on this project, optional]
  phase: [OWNER: current phase, optional]
---

# [OWNER: Project title]

[OWNER: one-paragraph description of what this project is.]

## Current state

[OWNER: prose describing where the project is RIGHT NOW. Replace this whole
section each time the real state changes — it is not a changelog. A reader
seeing only this section should understand the current situation.]

## Done

- [ ] [OWNER: completed items get ticked]

## Next

- [ ] [OWNER: upcoming items]

See `session-logs/` for what actually happened in each session.
