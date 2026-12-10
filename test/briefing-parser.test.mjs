import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createBriefingModel, loadBriefing } from '../src/briefing-parser.mjs';

const rootDir = path.resolve(import.meta.dirname, '..');
const source = loadBriefing(path.join(rootDir, 'briefing_json.json'));
const model = createBriefingModel(source, { resourcesDir: path.join(rootDir, 'resources') });

test('resolves briefing slide order from the briefing-ui node', () => {
  const slideOrder = model.resolveSlideOrder();
  assert.equal(slideOrder.length, 30);
  assert.equal(slideOrder[0], 'n-Y8lKm1');
  assert.equal(slideOrder.at(-1), 'n-6RngqI');
});

test('normalizes expected layout counts', () => {
  const slides = model.normalizeSlides();
  const counts = slides.reduce((acc, slide) => {
    acc[slide.layout] = (acc[slide.layout] ?? 0) + 1;
    return acc;
  }, {});
  assert.deepEqual(counts, {
    cover: 1,
    full: 7,
    'section-single': 7,
    double: 15,
  });
});

test('resolves all local file resources under resources', () => {
  const localAssets = model.resourceInventory().filter((resource) => resource.assetPath);
  assert.equal(localAssets.length, 6);
  for (const resource of localAssets) {
    assert.equal(fs.existsSync(resource.assetPath), true, resource.assetPath);
  }
});

test('skips empty placeholder text nodes in slide contents', () => {
  const resourcesSlide = model.normalizeSlides().find((slide) => slide.slideId === 'n-6RngqI');
  assert.ok(resourcesSlide);
  assert.equal(resourcesSlide.contents['0'].some((block) => block?.nodeId === 'n-jRSi5w'), false);
});