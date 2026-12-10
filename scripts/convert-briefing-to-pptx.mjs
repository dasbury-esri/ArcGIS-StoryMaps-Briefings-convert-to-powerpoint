#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { Command } from 'commander';
import { createBriefingModel, loadBriefing } from '../src/briefing-parser.mjs';
import { renderPptx } from '../src/pptx-renderer.mjs';
import { loadThemeColorMap } from '../src/theme-loader.mjs';

const program = new Command();

program
  .name('convert-briefing-to-pptx')
  .description('Convert an ArcGIS StoryMaps Briefing JSON export into a PowerPoint .pptx file.')
  .option('-i, --input <path>', 'Briefing JSON file', 'briefing_json.json')
  .option('-r, --resources <dir>', 'Directory containing local StoryMaps resources', 'resources')
  .option('-t, --theme <path>', 'StoryMaps theme JSON file', 'obsidian_theme.json')
  .option('-o, --output <path>', 'Output .pptx file', 'output/briefing-converted.pptx')
  .option('--strict', 'Fail when local file resources are missing')
  .parse(process.argv);

const options = program.opts();
const inputPath = path.resolve(options.input);
const resourcesDir = path.resolve(options.resources);
const outputPath = path.resolve(options.output);
const themePath = options.theme ? path.resolve(options.theme) : null;

function fail(message) {
  console.error(`Error: ${message}`);
  process.exitCode = 1;
}

if (!fs.existsSync(inputPath)) {
  fail(`Input JSON not found: ${inputPath}`);
} else if (!fs.existsSync(resourcesDir)) {
  fail(`Resources directory not found: ${resourcesDir}`);
} else {
  const source = loadBriefing(inputPath);
  const colorMap = loadThemeColorMap(themePath);
  const model = createBriefingModel(source, { resourcesDir, colorMap });
  const slides = model.normalizeSlides();
  const inventory = model.resourceInventory();
  const missingLocalAssets = inventory.filter((resource) => resource.assetPath && !fs.existsSync(resource.assetPath));
  const externalItems = inventory.filter((resource) => resource.type === 'portal-item');

  if (options.strict && missingLocalAssets.length > 0) {
    fail(`Missing ${missingLocalAssets.length} local resource(s): ${missingLocalAssets.map((resource) => resource.assetPath).join(', ')}`);
  } else {
    const result = await renderPptx(slides, outputPath);
    const report = {
      input: inputPath,
      resources: resourcesDir,
      theme: themePath,
      output: outputPath,
      slideCount: result.slideCount,
      resourceCount: inventory.length,
      missingLocalAssets: missingLocalAssets.map((resource) => resource.assetPath),
      externalPortalItems: externalItems.map((resource) => ({
        resourceId: resource.resourceId,
        itemId: resource.itemId,
      })),
    };

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    const reportPath = outputPath.replace(/\.pptx$/i, '.report.json');
    fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);

    console.log(`Wrote ${path.relative(process.cwd(), outputPath)} (${result.slideCount} slides).`);
    console.log(`Wrote ${path.relative(process.cwd(), reportPath)}.`);
    if (missingLocalAssets.length > 0) {
      console.warn(`Warning: ${missingLocalAssets.length} local resource(s) were missing.`);
    }
    if (externalItems.length > 0) {
      console.warn(`Note: ${externalItems.length} ArcGIS portal item(s) were rendered as link cards.`);
    }
  }
}