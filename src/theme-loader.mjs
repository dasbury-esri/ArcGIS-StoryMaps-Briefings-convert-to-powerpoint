import fs from 'node:fs';

export const DEFAULT_STORYMAP_COLOR_MAP = {
  themeColor1: '7BC6A4',
  bodyMutedColor: 'A9B1B8',
  '374545': '374545',
};

export function normalizeHexColor(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  const hex = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  return /^[0-9a-fA-F]{6}$/.test(hex) ? hex.toUpperCase() : null;
}

export function createColorMapFromTheme(theme = {}) {
  const variables = theme.variables ?? theme.data?.variables ?? {};
  const entries = Object.entries(variables)
    .map(([key, value]) => [key, normalizeHexColor(value)])
    .filter(([, value]) => value);
  return { ...DEFAULT_STORYMAP_COLOR_MAP, ...Object.fromEntries(entries) };
}

export function loadThemeColorMap(themePath) {
  if (!themePath || !fs.existsSync(themePath)) return DEFAULT_STORYMAP_COLOR_MAP;
  const theme = JSON.parse(fs.readFileSync(themePath, 'utf8'));
  return createColorMapFromTheme(theme);
}