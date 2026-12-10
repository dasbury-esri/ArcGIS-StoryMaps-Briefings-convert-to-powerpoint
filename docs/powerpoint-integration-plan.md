# PowerPoint integration plan

## Repository split

- Development and implementation will stay in the ArcGIS StoryMaps
  repository on branch `davi6569/briefings-convert-to-powerpoint`, created from
  `develop`.
- The standalone Briefings-to-PowerPoint repository will retain the prototype,
  this plan, tests, status records, and implementation session logs.

## MVP recommendation

Add PowerPoint export to both the Briefing builder and viewer menus. The first
release should generate an async, static 16:9 presentation:

- cover, section, full, and double-column layouts
- title, subtitle, paragraph, and bullet text
- local images
- static map captures
- video thumbnails/posters with links or labels
- ArcGIS embed link cards
- slide notes identifying source slides and layouts
- missing-resource and generation reports

The browser should initiate export and preview only. A server-side service
should resolve item data and resources, normalize Briefing nodes, render the
PPTX, and store the result using the existing item export/resource pattern.

The prototype parser and renderer should be extracted behind shared
Node interfaces; the CLI should remain a thin test and debugging adapter.

## PowerPoint preview

The preview should use the fixed wide-slide size 13.333 x 7.5 inches (16:9),
not browser print pagination. It should show one slide at a time and clearly
identify draft versus published output.

MVP preview behavior should include:

- source slide order and hidden-slide handling
- approximate theme colors and PPTX-compatible typography
- static map and media thumbnails
- clear placeholders for unavailable resources

## Media behavior

### Images

Support JPEG and PNG first, preserving focal/crop placement where the Briefing
model exposes it.

### Maps

Use static map captures from the existing screenshot/export pipeline. Live maps
are out of MVP scope.

### Video

Use an MP4 resource or generated poster/thumbnail and an external link or
label. The existing media conversion API already converts unsupported uploads
to compatible formats and can inform the V2 embedded-video implementation.
Embedded playback is not required for MVP.

### ArcGIS components and embed cards

MVP should render link cards for unsupported embeds. Live ArcGIS components
require a separate V2 proof of concept for authentication, Office licensing,
item access, offline behavior, and product compatibility.

## Implementation boundaries

Relevant StoryMaps surfaces are:

- builder context menu
- viewer context menu
- existing print routes
- existing item export status/resource implementation
- existing media conversion API

Relevant prototype surfaces are:

- `src/briefing-parser.mjs`
- `src/layout-mapper.mjs`
- `src/pptx-renderer.mjs`
- `scripts/convert-briefing-to-pptx.mjs`

## Validation

Before completing MVP integration:

- unit test normalized slide and resource models
- verify PPTX dimensions, slide count, text, images, notes, and ZIP structure
- test missing and unsupported resources
- test public and private item authentication
- test builder and viewer entry points
- test pending, ready, failed, and timeout states

## Open decisions

- Whether builder export uses saved state or also requires a save/export flow
  for unsaved edits
- Server-side static map capture behavior and entitlement
- Private item resource and video token handling
- Embedded MP4 codec/version support in Microsoft PowerPoint
- Availability and licensing for interactive ArcGIS for Microsoft Office
