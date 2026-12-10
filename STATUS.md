---
schema_version: 2
id: ArcGIS-StoryMaps-Briefings-convert-to-powerpoint
name: Briefings to Powerpoint converter
domain: work
confidential: false
state: active
health: green
priority: 1
next_action: "Implement integration plan"
updated: 2026-12-10
extra:
  role: owner, collaboration
  phase: PowerPoint integration implementation
---

# Briefings to Powerpoint converter

This workspace contains a small converter for turning `briefing_json.json` from an ArcGIS StoryMaps Briefing into a Microsoft PowerPoint-compatible `.pptx` file.

## Current state

The standalone converter has a working CLI and one verified PPTX output, plus
unit coverage for parsing and normalization. Integration planning is complete
and implementation is beginning on the ArcGIS StoryMaps
`davi6569/briefings-convert-to-powerpoint` branch created from `develop`.

## Done

- [ ] [OWNER: completed items get ticked]

## Next

- [ ] [OWNER: upcoming items]

See `session-logs/` for what actually happened in each session.
