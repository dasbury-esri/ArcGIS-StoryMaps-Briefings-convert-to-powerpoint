---
schema_version: 2
id: ArcGIS-StoryMaps-Briefings-convert-to-powerpoint
name: Briefings to Powerpoint converter
domain: work
confidential: false
state: active
health: green
priority: 1
next_action: "Run a fresh browser PPTX acceptance export and complete static map rendering"
updated: 2026-12-10
extra:
  role: owner, collaboration
  phase: PowerPoint integration implementation
---

# Briefings to Powerpoint converter

This workspace contains a small converter for turning `briefing_json.json` from an ArcGIS StoryMaps Briefing into a Microsoft PowerPoint-compatible `.pptx` file.

## Current state

The standalone converter has a working CLI and one verified PPTX output. The
ArcGIS StoryMaps implementation branch
`davi6569/briefings-to-powepoint` now has builder and viewer export entry points,
a tested PPTX package writer, and a recovered local development server. The test
Briefing loads successfully after a clean restart with script-embed compilation
disabled and the branch refreshed from `develop`.
The workspace prompt `plan-briefingJsonToPptx.prompt.md` was migrated to a
workspace skill for Agent Customizations. Static validation confirmed valid
frontmatter, matching skill name and folder, explicit-invocation behavior, and
an unchanged prompt body. Runtime skill discovery is pending in a new harness
session.

## Done

- [ ] [OWNER: completed items get ticked]

## Next

- [ ] [OWNER: upcoming items]

See `session-logs/` for what actually happened in each session.
