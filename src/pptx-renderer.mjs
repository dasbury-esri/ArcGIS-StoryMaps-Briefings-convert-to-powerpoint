import fs from 'node:fs';
import path from 'node:path';
import pptxgen from 'pptxgenjs';
import { COLORS, SLIDE, layoutRegions } from './layout-mapper.mjs';
import { fontSizeForBlock } from './text-normalizer.mjs';

const MIME_BY_EXT = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};

function addBackground(slide, color = COLORS.bg) {
  slide.background = { color };
}

function addText(slide, text, region, options = {}) {
  if (!text) return;
  slide.addText(text, {
    ...region,
    margin: 0.08,
    breakLine: false,
    fit: 'shrink',
    color: options.color ?? COLORS.text,
    fontFace: 'Aptos',
    fontSize: options.fontSize ?? 24,
    bold: options.bold ?? false,
    valign: options.valign ?? 'mid',
    align: options.align ?? 'left',
    hyperlink: options.hyperlink,
    bullet: options.bullet,
  });
}

function addSlideNotes(slide, slideModel) {
  const lines = [
    `Source slide: ${slideModel.index + 1}`,
    `Node ID: ${slideModel.slideId}`,
    `Layout: ${slideModel.layout}`,
  ];
  if (slideModel.displayTitle) lines.push(`Briefing displayTitle: ${slideModel.displayTitle}`);
  slide.addNotes(lines.join('\n'));
}

function applyRunDefaults(runs, defaults = {}) {
  return runs.map((run) => ({
    text: run.text,
    options: {
      ...defaults,
      ...(run.options ?? {}),
      color: run.options?.color ?? defaults.color,
    },
  }));
}

function inset(region, amount) {
  return {
    x: region.x + amount,
    y: region.y + amount,
    w: region.w - amount * 2,
    h: region.h - amount * 2,
  };
}

function fitRegion(region, block, mode = 'fit') {
  if (!block?.width || !block?.height || mode === 'stretch') return region;
  const imageRatio = block.width / block.height;
  const regionRatio = region.w / region.h;

  if (mode === 'fill') {
    if (imageRatio > regionRatio) {
      const width = region.h * imageRatio;
      const focalX = block.placement?.fill?.x ?? 0.5;
      return { x: region.x - (width - region.w) * focalX, y: region.y, w: width, h: region.h };
    }
    const height = region.w / imageRatio;
    const focalY = block.placement?.fill?.y ?? 0.5;
    return { x: region.x, y: region.y - (height - region.h) * focalY, w: region.w, h: height };
  }

  if (imageRatio > regionRatio) {
    const height = region.w / imageRatio;
    return { x: region.x, y: region.y + (region.h - height) / 2, w: region.w, h: height };
  }
  const width = region.h * imageRatio;
  return { x: region.x + (region.w - width) / 2, y: region.y, w: width, h: region.h };
}

function localImageToDataUri(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  const ext = path.extname(filePath).slice(1).toLowerCase();
  const mime = MIME_BY_EXT[ext];
  if (!mime) return null;
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

function addImage(slide, block, region) {
  if (!block?.assetPath || !fs.existsSync(block.assetPath)) return false;
  const placementType = block.placement?.type ?? 'fit';
  const imageRegion = fitRegion(region, block, placementType);
  slide.addImage({ path: block.assetPath, ...imageRegion });
  return true;
}

function addMediaPlaceholder(slide, block, region) {
  const cover = localImageToDataUri(block.thumbnailPath);
  if (block.assetPath && fs.existsSync(block.assetPath)) {
    slide.addMedia({
      type: 'video',
      path: block.assetPath,
      cover: cover ?? undefined,
      ...region,
    });
    return;
  }

  if (block.thumbnailPath && fs.existsSync(block.thumbnailPath)) slide.addImage({ path: block.thumbnailPath, ...region });
  else slide.addShape('rect', { ...region, fill: { color: COLORS.panel }, line: { color: COLORS.accent } });

  addText(slide, 'Video', { x: region.x + 0.25, y: region.y + 0.25, w: region.w - 0.5, h: 0.4 }, { fontSize: 18, bold: true });
  const label = block.assetPath ? `Open local video: ${path.basename(block.assetPath)}` : 'Video resource unavailable';
  addText(slide, label, { x: region.x + 0.25, y: region.y + region.h - 0.72, w: region.w - 0.5, h: 0.42 }, {
    fontSize: 13,
    color: COLORS.muted,
    hyperlink: block.assetPath ? { url: block.assetPath } : undefined,
  });
}

function addEmbedCard(slide, block, region) {
  slide.addShape('roundRect', { ...region, rectRadius: 0.08, fill: { color: COLORS.panelAlt }, line: { color: COLORS.accent, transparency: 20 } });
  if (block.thumbnailUrl) {
    const imageRegion = { x: region.x, y: region.y, w: region.w, h: region.h * 0.58 };
    slide.addImage({ path: block.thumbnailUrl, ...imageRegion, hyperlink: block.url ? { url: block.url } : undefined });
  }
  const cardY = block.thumbnailUrl ? region.y + region.h * 0.52 : region.y;
  const cardH = block.thumbnailUrl ? region.h * 0.48 : region.h;
  const card = { x: region.x, y: cardY, w: region.w, h: cardH };
  if (block.thumbnailUrl) {
    slide.addShape('rect', { ...card, fill: { color: COLORS.panelAlt, transparency: 6 }, line: { color: COLORS.panelAlt, transparency: 100 } });
  }
  addText(slide, block.itemSubtype ? `ArcGIS ${block.itemSubtype}` : 'ArcGIS link', {
    x: card.x + 0.35,
    y: card.y + 0.25,
    w: card.w - 0.7,
    h: 0.3,
  }, { color: COLORS.ink, fontSize: 12, bold: true });
  addText(slide, block.title, {
    x: card.x + 0.35,
    y: card.y + 0.7,
    w: card.w - 0.7,
    h: 0.56,
  }, { color: COLORS.ink, fontSize: block.thumbnailUrl ? 19 : 26, bold: true, valign: 'top' });
  addText(slide, block.description, {
    x: card.x + 0.35,
    y: card.y + 1.36,
    w: card.w - 0.7,
    h: Math.max(0.45, card.h - 2.04),
  }, { color: COLORS.ink, fontSize: 13, valign: 'top' });
  addText(slide, block.url, {
    x: card.x + 0.35,
    y: card.y + card.h - 0.52,
    w: card.w - 0.7,
    h: 0.4,
  }, { color: '0B5CAD', fontSize: 12, hyperlink: block.url ? { url: block.url } : undefined });
}

function addTextBlock(slide, block, region, options = {}) {
  if (block.kind === 'bullets' || block.kind === 'mixed-list') {
    const introRuns = block.kind === 'mixed-list' && block.intro
      ? [{ text: `${block.intro}\n`, options: { bold: false, breakLine: true } }]
      : [];
    const lines = block.items.flatMap((item, index) => {
      const itemRuns = block.itemRuns?.[index]?.length ? block.itemRuns[index] : [{ text: item, options: {} }];
      return applyRunDefaults(itemRuns, {
        bullet: { type: 'ul', indent: 18 },
        hanging: 4,
        breakLine: index < block.items.length - 1,
      });
    });
    slide.addText([...introRuns, ...lines], {
      ...region,
      margin: 0.08,
      color: options.color ?? COLORS.text,
      fontFace: 'Aptos',
      fontSize: fontSizeForBlock(block, 18),
      fit: 'shrink',
      breakLine: false,
      valign: 'top',
    });
    return;
  }
  if (block.runs?.length) {
    slide.addText(applyRunDefaults(block.runs, {
      color: options.color ?? COLORS.text,
      bold: block.kind === 'h2' || options.bold,
    }), {
      ...region,
      margin: 0.08,
      fontFace: 'Aptos',
      fontSize: fontSizeForBlock(block, options.fontSize ?? 20),
      fit: 'shrink',
      breakLine: false,
      valign: options.valign ?? 'top',
    });
    return;
  }
  addText(slide, block.text, region, {
    fontSize: fontSizeForBlock(block, options.fontSize ?? 20),
    bold: block.kind === 'h2' || options.bold,
    color: options.color,
    valign: options.valign ?? 'top',
  });
}

function addBlock(slide, block, region, options = {}) {
  if (!block) return;
  if (block.kind === 'image') addImage(slide, block, region);
  else if (block.kind === 'video') addMediaPlaceholder(slide, block, region);
  else if (block.kind === 'embed') addEmbedCard(slide, block, region);
  else addTextBlock(slide, block, region, options);
}

function addStack(slide, blocks, region) {
  const visibleBlocks = blocks.filter(Boolean);
  let y = region.y;
  const gap = 0.08;
  const weights = visibleBlocks.map((block) => {
    if (block.kind === 'h2') return 1.1;
    if (block.kind === 'bullets' || block.kind === 'mixed-list') return Math.max(1.05, (block.items?.length ?? 1) * 0.58);
    return block.textSize === 'small' ? 0.58 : 0.82;
  });
  const usableHeight = region.h - gap * Math.max(0, visibleBlocks.length - 1);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0) || 1;
  for (let index = 0; index < visibleBlocks.length; index += 1) {
    const block = visibleBlocks[index];
    const height = usableHeight * (weights[index] / totalWeight);
    addBlock(slide, block, { x: region.x, y, w: region.w, h: Math.min(height, region.y + region.h - y) });
    y += height + gap;
    if (y >= region.y + region.h) break;
  }
}

function renderCover(pptx, slideModel) {
  const slide = pptx.addSlide();
  addSlideNotes(slide, slideModel);
  const regions = layoutRegions('cover');
  addBackground(slide);
  if (slideModel.cover?.image) addImage(slide, slideModel.cover.image, regions.media);
  slide.addShape('rect', { ...regions.panel, fill: { color: COLORS.bg, transparency: 8 }, line: { color: COLORS.bg, transparency: 100 } });
  addText(slide, slideModel.cover?.title, { x: 0.85, y: 0.85, w: 4.8, h: 0.75 }, { fontSize: 34, bold: true });
  addText(slide, slideModel.cover?.summary, { x: 0.85, y: 1.67, w: 4.8, h: 0.38 }, { fontSize: 16, color: COLORS.muted });
  addText(slide, slideModel.cover?.byline, { x: 0.85, y: 2.17, w: 4.8, h: 0.34 }, { fontSize: 14, color: COLORS.accent });
}

function renderSection(pptx, slideModel) {
  const slide = pptx.addSlide();
  addSlideNotes(slide, slideModel);
  const regions = layoutRegions('section-single');
  addBackground(slide);
  slide.addShape('line', { x: 0.95, y: 1.92, w: 2.2, h: 0, line: { color: COLORS.accent, width: 3 } });
  if (slideModel.title) addTextBlock(slide, slideModel.title, regions.title, { bold: true, valign: 'mid' });
  if (slideModel.subtitle) addTextBlock(slide, slideModel.subtitle, regions.subtitle, { color: COLORS.muted, fontSize: 22 });
}

function renderFull(pptx, slideModel) {
  const slide = pptx.addSlide();
  addSlideNotes(slide, slideModel);
  const regions = layoutRegions('full');
  addBackground(slide);
  const block = slideModel.contents['0']?.[0];
  if (block?.kind === 'image' && block.placement?.type === 'fit') {
    slide.addShape('rect', { ...inset(regions.full, 0.1), fill: { color: COLORS.panel, transparency: 15 }, line: { color: '2D363B', transparency: 40 } });
  }
  addBlock(slide, block, regions.full);
}

function renderDouble(pptx, slideModel) {
  const slide = pptx.addSlide();
  addSlideNotes(slide, slideModel);
  const regions = layoutRegions('double');
  addBackground(slide);
  if (slideModel.title) addTextBlock(slide, slideModel.title, regions.title, { bold: true });
  slide.addShape('line', { x: 6.55, y: 1.3, w: 0, h: 5.6, line: { color: '384047', width: 1 } });
  addStack(slide, slideModel.contents['0'] ?? [], regions.left);
  addStack(slide, slideModel.contents['1'] ?? [], regions.right);
}

export async function renderPptx(slides, outputPath) {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'ArcGIS StoryMaps Briefing Converter';
  pptx.subject = 'Converted ArcGIS StoryMaps Briefing';
  pptx.title = slides[0]?.cover?.title ?? 'Converted Briefing';
  pptx.company = 'Esri';
  pptx.theme = {
    headFontFace: 'Aptos Display',
    bodyFontFace: 'Aptos',
    lang: 'en-US',
  };

  for (const slide of slides) {
    if (slide.layout === 'cover') renderCover(pptx, slide);
    else if (slide.layout === 'section-single') renderSection(pptx, slide);
    else if (slide.layout === 'double') renderDouble(pptx, slide);
    else renderFull(pptx, slide);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  await pptx.writeFile({ fileName: outputPath });
  return { outputPath, slideCount: slides.length };
}