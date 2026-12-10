import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createColorMapFromTheme, loadThemeColorMap } from '../src/theme-loader.mjs';

const rootDir = path.resolve(import.meta.dirname, '..');

test('loads StoryMaps color tokens from obsidian theme JSON', () => {
  const colorMap = loadThemeColorMap(path.join(rootDir, 'obsidian_theme.json'));
  const theme = JSON.parse(fs.readFileSync(path.join(rootDir, 'obsidian_theme.json'), 'utf8'));

  assert.equal(colorMap.themeColor1, theme.variables.themeColor1.slice(1).toUpperCase());
  assert.equal(colorMap.bodyMutedColor, theme.variables.bodyMutedColor.slice(1).toUpperCase());
});

test('keeps fallback direct hex color class mappings', () => {
  const colorMap = createColorMapFromTheme({ variables: { themeColor1: '#112233' } });
  assert.equal(colorMap.themeColor1, '112233');
  assert.equal(colorMap['374545'], '374545');
});