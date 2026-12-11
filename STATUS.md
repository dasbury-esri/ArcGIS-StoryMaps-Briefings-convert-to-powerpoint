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

The CLI reference deck contains images and video. The browser export is **not
ready for use in its place**. The supplied browser deck has 33 slides, no
embedded media, and only the word "Video" where a video should be. PowerPoint
displayed the cover of a freshly opened, byte-identical copy; the previously
open window for the original path reported zero slides. Reopening addresses
that display discrepancy, not the missing content. Browser acceptance still
requires a fresh export with visible layout, formatted text and media in
PowerPoint, not just a successful download or slide count.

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
