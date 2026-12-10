import he from 'he';
import { parse } from 'node-html-parser';
import { DEFAULT_STORYMAP_COLOR_MAP } from './theme-loader.mjs';

function normalizeColorToken(classValue = '', colorMap = DEFAULT_STORYMAP_COLOR_MAP) {
  const match = String(classValue).match(/sm-text-color-([\w-]+)/);
  if (!match) return null;
  const token = match[1];
  return colorMap[token] ?? (/^[0-9a-fA-F]{6}$/.test(token) ? token.toUpperCase() : null);
}

function normalizeWhitespace(value = '') {
  return value
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n');
}

function mergeRunOptions(base, next) {
  return Object.fromEntries(Object.entries({
    ...base,
    ...next,
    bold: base.bold || next.bold || undefined,
    italic: base.italic || next.italic || undefined,
  }).filter(([, value]) => value !== undefined));
}

function collectRuns(node, inherited = {}, colorMap = DEFAULT_STORYMAP_COLOR_MAP) {
  if (node.nodeType === 3) {
    const text = normalizeWhitespace(he.decode(node.rawText ?? node.text ?? ''));
    return text ? [{ text, options: { ...inherited } }] : [];
  }

  const classColor = normalizeColorToken(node.getAttribute?.('class'), colorMap);
  const href = node.getAttribute?.('href');
  const tagOptions = {
    color: classColor,
    bold: ['strong', 'b'].includes(node.tagName?.toLowerCase()),
    italic: ['em', 'i'].includes(node.tagName?.toLowerCase()),
    hyperlink: href ? { url: href } : undefined,
  };
  const options = mergeRunOptions(inherited, Object.fromEntries(Object.entries(tagOptions).filter(([, value]) => value)));

  return node.childNodes.flatMap((child) => collectRuns(child, options, colorMap));
}

export function textToRuns(value = '', { colorMap = DEFAULT_STORYMAP_COLOR_MAP } = {}) {
  const decoded = he.decode(String(value));
  if (!decoded.includes('<')) {
    const text = normalizeWhitespace(decoded).trim();
    return text ? [{ text, options: {} }] : [];
  }
  const root = parse(`<root>${decoded}</root>`);
  const runs = root.childNodes.flatMap((child) => collectRuns(child, {}, colorMap));
  const trimmedText = runs.map((run) => run.text).join('').trim();
  if (!trimmedText) return [];

  let leading = true;
  return runs
    .map((run, index) => {
      let text = run.text;
      if (leading) text = text.replace(/^\s+/, '');
      if (text) leading = false;
      if (index === runs.length - 1) text = text.replace(/\s+$/, '');
      return { ...run, text };
    })
    .filter((run) => run.text);
}

export function textToPlainText(value = '', options = {}) {
  return textToRuns(value, options).map((run) => run.text).join('').trim();
}

export function textNodeToBlock(node, nodeId, options = {}) {
  const data = node?.data ?? {};
  const kind = data.type ?? 'paragraph';
  const textSize = data.textSize ?? 'normal';

  if (kind === 'bullet-list') {
    const root = parse(`<root>${he.decode(data.text ?? '')}</root>`);
    const items = root.querySelectorAll('li')
      .map((item) => ({ text: textToPlainText(item.innerHTML, options), runs: textToRuns(item.innerHTML, options) }))
      .filter((item) => item.text);
    return items.length > 0 ? { kind: 'bullets', items: items.map((item) => item.text), itemRuns: items.map((item) => item.runs), textSize, nodeId } : null;
  }

  const text = textToPlainText(data.text ?? '', options);
  const runs = textToRuns(data.text ?? '', options);
  if (!text) return null;

  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
  const bulletLines = lines.filter((line) => /^[-*]\s+/.test(line));
  if (kind === 'paragraph' && bulletLines.length > 0) {
    return {
      kind: 'mixed-list',
      intro: lines.find((line) => !/^[-*]\s+/.test(line)) ?? '',
      items: bulletLines.map((line) => line.replace(/^[-*]\s+/, '')),
      runs,
      textSize,
      nodeId,
    };
  }

  return { kind, text, runs, textSize, nodeId };
}

export function fontSizeForBlock(block, fallback = 24) {
  if (block.kind === 'h2') return 34;
  if (block.kind === 'bullets' || block.kind === 'mixed-list') return block.textSize === 'small' ? 15 : 19;
  if (block.textSize === 'small') return 15;
  return fallback;
}