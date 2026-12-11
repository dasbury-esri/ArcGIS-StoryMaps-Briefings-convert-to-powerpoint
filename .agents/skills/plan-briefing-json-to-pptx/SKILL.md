---
name: plan-briefing-json-to-pptx
description: Plan a local Node.js converter that turns a StoryMaps Briefing JSON export into a Microsoft PowerPoint .pptx.
disable-model-invocation: true
---

## Plan: Briefing JSON to PPTX

Yes, this ArcGIS StoryMaps Briefing JSON can be converted into a Microsoft PowerPoint-compatible `.pptx`. The recommended approach is a local Node.js CLI converter that parses the briefing graph, resolves local media from `resources/`, maps StoryMaps slide layouts to fixed PowerPoint templates, and writes a generated deck plus a validation report. A v1 should prioritize faithful content/order and good visual approximation over exact StoryMaps theme parity.

**Steps**
1. Discovery baseline
   - Treat `briefing_json.json` as the primary source and `resources/published_data.json` as a minified mirror/fallback.
   - Resolve the root briefing node, the `briefing-ui` node, and ordered slide IDs from the UI `children` list.
   - Build an inventory of resource IDs mapped to local files and external ArcGIS portal items.

2. Project scaffold
   - Create a small Node.js project in the workspace with `package.json`, a CLI script, source modules, tests, and an output folder.
   - Use `pptxgenjs` for `.pptx` generation.
   - Use `node-html-parser` or `htmlparser2` plus `he`/`entities` to normalize StoryMaps HTML text.
   - Optionally use `image-size` for better image fitting/cropping decisions.

3. Parser and normalizer
   - Implement helpers such as `getNode(id)`, `getResource(id)`, `resolveSlideOrder()`, `resolveContentNodeIds()`, and `resolveLocalAssetPath(resourceId)`.
   - Normalize each briefing slide into a DTO containing `slideId`, `layout`, `title`, `subtitle`, `background`, `contentBlocks`, and warnings.
   - Handle `contents` entries that may be a string node ID or an array of node IDs.
   - Skip empty placeholder text nodes.

4. Text conversion
   - Decode HTML entities such as `&apos;` and `&gt;`.
   - Convert `h2`, `paragraph`, and `bullet-list` nodes into PowerPoint text blocks.
   - Preserve basic rich text where practical: bold, italic, links, and bullet items.
   - Ignore or approximate StoryMaps CSS classes such as theme color spans in v1.

5. Layout mapping
   - Use 16:9 widescreen PowerPoint geometry.
   - Map `cover` to a title slide with storycover text and background/media treatment.
   - Map `section-single` to title/subtitle over optional background image.
   - Map `full` to one dominant visual, video placeholder, embed card, or text region.
   - Map `double` to two columns with stacked content blocks in source order.
   - Keep deterministic coordinates so output is predictable and testable.

6. Media rendering
   - Insert local images from `resources/` using `fit`/`fill` placement hints where feasible.
   - For videos, render a poster/placeholder with a hyperlink to the local `.mp4` or source URL; optionally explore native video embedding after v1 works.
   - For embeds and ArcGIS portal items, render a link card with title, description, URL, and thumbnail only if locally available or intentionally fetched.

7. CLI and outputs
   - Add a command such as `npm run convert -- --input briefing_json.json --resources resources --output output/briefing-converted.pptx`.
   - Support default warn-and-continue behavior and an optional strict mode that fails on missing assets or unsupported nodes.
   - Emit a summary report with slide count, missing media, unsupported node types, external-only embeds, and output path.

8. Tests and validation
   - Add parser tests for slide order, layout counts, content node resolution, resource mapping, and empty text skipping.
   - Add text-normalizer tests for headings, paragraphs, bullet lists, links, and HTML entities.
   - Add a generation smoke test that creates a `.pptx` and confirms it is non-empty and structurally valid enough for the library to write.
   - Manually open the generated `.pptx` in PowerPoint to check image placement, text wrapping, link behavior, and corruption warnings.

**Relevant files**
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/briefing_json.json` — primary StoryMaps Briefing graph; contains ordered slides, nodes, layouts, and resource registry.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/resources/` — local images, video, and published data mirror used by media resolution.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/resources/published_data.json` — minified mirror/fallback of the briefing model.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/package.json` — create for dependencies and convert/test scripts.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/scripts/convert-briefing-to-pptx.mjs` — create CLI entrypoint.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/src/briefing-parser.mjs` — create graph parsing and slide normalization helpers.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/src/text-normalizer.mjs` — create HTML/text conversion helpers.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/src/layout-mapper.mjs` — create StoryMaps-to-PPT geometry mapping.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/src/pptx-renderer.mjs` — create renderer that writes `.pptx` slides.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/test/` — create focused tests for parser/layout/text behavior.
- `/Users/davi6569/srv/Github-dasbury-esri/AGSM-convert-to-powerpoint/output/` — create generated deck/report destination.

**Verification**
1. Run parser tests confirming the source has 30 ordered briefing slides and all local file resources resolve under `resources/`.
2. Run text-normalizer tests for HTML entities, bold/italic, anchors, and bullet lists.
3. Run the converter command and confirm it writes `output/briefing-converted.pptx` without fatal warnings.
4. Compare source slide count to output slide count.
5. Spot-check at least one `cover`, `section-single`, `full`, and `double` slide in PowerPoint.
6. Check local image rendering, video placeholder/link behavior, embed link behavior, and whether PowerPoint opens the file without repair prompts.

**Decisions**
- Recommended output format: `.pptx`, generated locally with `pptxgenjs`.
- Included in v1: slide order, text, headings, bullets, links, local images, local video placeholders/links, embed link cards, and validation warnings.
- Excluded from v1: exact StoryMaps theme fidelity, interactive ArcGIS embeds inside PowerPoint, guaranteed autoplay/loop video behavior, and remote thumbnail fetching unless requested.
- The local media under `resources/` is sufficient for the file-based image/video references found in this briefing.

**Further Considerations**
1. Video handling can be upgraded after v1: keep link placeholders first, then test native PowerPoint video embedding only if the target PowerPoint environment supports it reliably.
2. Remote embed thumbnails can be fetched for nicer offline link-card slides, but this introduces network dependence and should be optional.
3. Exact theme matching would require reconstructing the `obsidian` StoryMaps theme tokens; approximate dark briefing styling is likely enough for a first usable deck.
