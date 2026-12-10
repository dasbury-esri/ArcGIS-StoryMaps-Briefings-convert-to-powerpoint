import fs from 'node:fs';
import path from 'node:path';
import { textNodeToBlock, textToPlainText } from './text-normalizer.mjs';

export function loadBriefing(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function createBriefingModel(source, { resourcesDir = 'resources', colorMap } = {}) {
  const nodes = source.nodes ?? {};
  const resources = source.resources ?? {};

  const getNode = (nodeId) => nodes[nodeId];
  const getResource = (resourceId) => resources[resourceId];

  function resolveLocalAssetPath(resourceId) {
    const resource = getResource(resourceId);
    const fileName = resource?.data?.resourceId;
    return fileName ? path.join(resourcesDir, fileName) : null;
  }

  function resolveSlideOrder() {
    const root = getNode(source.root);
    const uiId = root?.children?.find((childId) => getNode(childId)?.type === 'briefing-ui')
      ?? Object.entries(nodes).find(([, node]) => node.type === 'briefing-ui')?.[0];
    const ui = getNode(uiId);
    if (!ui?.children?.length) throw new Error('Could not resolve briefing-ui slide order.');
    return ui.children.filter((nodeId) => getNode(nodeId)?.type === 'briefing-slide');
  }

  function resolveContentNodeIds(value) {
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  }

  function normalizeTextReference(nodeId, role = 'text') {
    const node = getNode(nodeId);
    if (node?.type !== 'text') return null;
    const block = textNodeToBlock(node, nodeId, { colorMap });
    return block ? { ...block, role } : null;
  }

  function normalizeImage(node, nodeId) {
    const resourceId = node.data?.image;
    const resource = getResource(resourceId);
    return {
      kind: 'image',
      nodeId,
      resourceId,
      assetPath: resolveLocalAssetPath(resourceId),
      width: resource?.data?.width ?? null,
      height: resource?.data?.height ?? null,
      alt: node.data?.alt ?? '',
      placement: node.config?.placement ?? null,
    };
  }

  function normalizeVideo(node, nodeId) {
    const videoResourceId = node.data?.video;
    const thumbnailResourceId = node.data?.thumbnail;
    return {
      kind: 'video',
      nodeId,
      resourceId: videoResourceId,
      assetPath: resolveLocalAssetPath(videoResourceId),
      thumbnailResourceId,
      thumbnailPath: resolveLocalAssetPath(thumbnailResourceId),
      placement: node.config?.placement ?? null,
      autoplay: Boolean(node.data?.autoplay),
      loop: Boolean(node.data?.loop),
    };
  }

  function normalizeEmbed(node, nodeId) {
    const embedResource = getResource(node.data?.embedResourceId);
    return {
      kind: 'embed',
      nodeId,
      title: node.data?.title ?? node.data?.caption ?? 'Embedded content',
      description: node.data?.description ?? '',
      url: node.data?.url ?? node.data?.embedSrc ?? '',
      providerUrl: node.data?.providerUrl ?? '',
      thumbnailUrl: node.data?.thumbnailUrl ?? '',
      itemId: embedResource?.data?.itemId ?? '',
      itemSubtype: embedResource?.data?.itemSubtype ?? '',
    };
  }

  function normalizeStoryCover(node, nodeId) {
    const childImageId = node.children?.find((childId) => getNode(childId)?.type === 'image');
    return {
      kind: 'storycover',
      nodeId,
      title: textToPlainText(node.data?.title ?? ''),
      summary: textToPlainText(node.data?.summary ?? ''),
      byline: textToPlainText(node.data?.byline ?? ''),
      image: childImageId ? normalizeImage(getNode(childImageId), childImageId) : null,
    };
  }

  function normalizeContentNode(nodeId) {
    const node = getNode(nodeId);
    if (!node) return { kind: 'missing', nodeId };
    if (node.type === 'text') return textNodeToBlock(node, nodeId, { colorMap });
    if (node.type === 'image') return normalizeImage(node, nodeId);
    if (node.type === 'video') return normalizeVideo(node, nodeId);
    if (node.type === 'embed') return normalizeEmbed(node, nodeId);
    if (node.type === 'storycover') return normalizeStoryCover(node, nodeId);
    return { kind: 'unsupported', nodeId, nodeType: node.type };
  }

  function normalizeSlide(slideId, index) {
    const slide = getNode(slideId);
    const data = slide.data ?? {};
    const title = normalizeTextReference(data.title, 'title');
    const subtitle = normalizeTextReference(data.subtitle, 'subtitle');
    const contents = Object.fromEntries(
      Object.entries(data.contents ?? {}).map(([slot, value]) => [
        slot,
        resolveContentNodeIds(value).map(normalizeContentNode).filter(Boolean),
      ]),
    );
    const cover = slide.children?.map(normalizeContentNode).find((block) => block?.kind === 'storycover') ?? null;

    return {
      index,
      slideId,
      layout: data.layout ?? 'unknown',
      displayTitle: data.displayTitle ?? title?.text ?? cover?.title ?? `Slide ${index + 1}`,
      title,
      subtitle,
      cover,
      contents,
    };
  }

  function normalizeSlides() {
    return resolveSlideOrder().map((slideId, index) => normalizeSlide(slideId, index));
  }

  function resourceInventory() {
    return Object.entries(resources).map(([resourceId, resource]) => ({
      resourceId,
      type: resource.type,
      fileName: resource.data?.resourceId ?? null,
      itemId: resource.data?.itemId ?? null,
      assetPath: resource.data?.resourceId ? resolveLocalAssetPath(resourceId) : null,
    }));
  }

  return {
    nodes,
    resources,
    getNode,
    getResource,
    resolveLocalAssetPath,
    resolveSlideOrder,
    resolveContentNodeIds,
    normalizeSlides,
    resourceInventory,
  };
}