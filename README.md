# [OWNER: Project name]

[OWNER: one or two sentences — what this project is and why it exists.]

## Map

| Path | Role |
|---|---|
| `STATUS.md` | What is true **now**. Machine-validated; the only file the tracking aggregator reads. |
| `docs/decisions/` | Local ADRs — what was decided for this project and why. Immutable once active. |
| `docs/resources/` | Methodology, reference material, external links. |
| `session-logs/` | What happened, per session. Append-only, manager-readable. |
| `.github/copilot-instructions.md` | Conventions Copilot follows in this repo. |
| `.agents/skills/` | Agent skills `update-status` and `session-log` (explicit invocation only). |
| `.github/prompts/` | Copilot planning docs. |
| `scripts/` | Project scripts + the bundled STATUS.md validation hook. |

## Conventions

This repo follows the project-tracking conventions so its status feeds digests
and weekly reports consistently. See `CONVENTIONS.md` and
`.github/copilot-instructions.md`. The current state always lives in `STATUS.md`
— not here. This README describes what the project *is*, and changes rarely.

## Getting started

1. Prepare the validator environment if needed (once per machine): `sh scripts/bootstrap-validator-env.sh`.
2. Install the STATUS.md validation hook (once per clone): `scripts/install-hooks.sh`.
3. Fill the `[OWNER: ...]` fields in `STATUS.md`, retaining schema v2 and its 400-character `next_action` limit.
4. Onboard into the work registry from an approved project-tracking authoring surface, not here.

See `scripts/README.md` for validation setup. The template's unfilled STATUS is
an intentional scaffold, not a valid project record. Template maintenance
preserves these placeholders and tests filled-in copies in disposable repositories.

## ArcGIS developer documentation

`.mcp.json` configures Esri's public documentation MCP server for compatible
Copilot clients. For the accompanying skills, install Esri's
[ArcGIS SDKs and APIs plugin](https://github.com/Esri/esri-developer-agent-skills)
on each machine. The plugin also supplies this server; check for duplicate
entries. Start a new session and verify an Esri skill and MCP tool call.

The owner approved this server for every work project, including confidential
Devtopia repositories (2026-12-09): it is an official Esri product and only
searches documentation. Keep the configuration. Do not send confidential code,
credentials, or other restricted information in tool requests. Installation,
trust, and tool approvals remain per client; the repository does not grant them.
