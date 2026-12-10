# ArcGIS StoryMaps Briefing to PowerPoint

This workspace contains a small converter for turning `briefing_json.json` from an ArcGIS StoryMaps Briefing into a Microsoft PowerPoint-compatible `.pptx` file.

## Run

```sh
npm install
npm run convert -- --input briefing_json.json --resources resources --theme obsidian_theme.json --output output/briefing-converted.pptx
```

The converter also writes `output/briefing-converted.report.json` with slide count, theme path, external portal-item references, and missing local media warnings.

## Test

```sh
npm test
```

## Current fidelity

The v1 converter preserves slide order, headings, paragraphs, bullet lists, local images, video placeholders/links, and ArcGIS embed link cards. It approximates StoryMaps layout/theme styling and does not recreate interactive ArcGIS embeds inside PowerPoint.
