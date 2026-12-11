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

The latest browser download has 31 slides, nine embedded pictures, formatted
lists, and a still image on the video slide. All 13 web links have destinations
in the file, including the five cards that lost their links when PowerPoint
repaired the preceding download. macOS Quick Look rendered text or graphics
on every slide. The CLI deck remains a reference for playable video; the
browser download contains no video file.

The browser export is **not yet accepted in Microsoft PowerPoint**. A native
open without repair and a fresh five-slide mixed-media download are still
needed. That second download must be checked for its chart, both 2D maps,
all five gallery images, the 3D scene, and the embed. A portal thumbnail
does not verify that a map shows its authored viewpoint.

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
