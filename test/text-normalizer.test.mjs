import assert from 'node:assert/strict';
import test from 'node:test';
import { textNodeToBlock, textToPlainText, textToRuns } from '../src/text-normalizer.mjs';

test('decodes entities and strips StoryMaps span markup', () => {
  assert.equal(
    textToPlainText('<span class="sm-text-color-374545">ArcGIS</span> &gt; StoryMaps &apos;Briefing&apos;'),
    "ArcGIS > StoryMaps 'Briefing'",
  );
});

test('normalizes bullet-list HTML into bullet items', () => {
  const block = textNodeToBlock({
    data: {
      type: 'bullet-list',
      text: '<li>One <a href="https://example.com">link</a></li><li>Two &gt; three</li>',
      textSize: 'small',
    },
  }, 'n-test');

  assert.equal(block.kind, 'bullets');
  assert.deepEqual(block.items, ['One link', 'Two > three']);
  assert.equal(block.textSize, 'small');
  assert.equal(block.nodeId, 'n-test');
});

test('normalizes dash-prefixed paragraph lines into bullet items', () => {
  const block = textNodeToBlock({
    data: {
      type: 'paragraph',
      text: 'Consider creating a StoryMap:\n- once analysis is complete\n- for outreach',
    },
  }, 'n-paragraph-bullets');

  assert.deepEqual(block, {
    kind: 'mixed-list',
    intro: 'Consider creating a StoryMap:',
    items: ['once analysis is complete', 'for outreach'],
    runs: [
      { text: 'Consider creating a StoryMap:\n- once analysis is complete\n- for outreach', options: {} },
    ],
    textSize: 'normal',
    nodeId: 'n-paragraph-bullets',
  });
});

test('preserves StoryMaps span color classes as PowerPoint run colors', () => {
  const runs = textToRuns('Know your <span class="sm-text-color-themeColor1"><strong>purpose</strong></span>', {
    colorMap: { themeColor1: 'EA5B41' },
  });
  assert.deepEqual(runs, [
    { text: 'Know your ', options: {} },
    { text: 'purpose', options: { color: 'EA5B41', bold: true } },
  ]);
});

test('preserves em-only text as italic text runs', () => {
  const runs = textToRuns('<em>Adapt your content and platforms to fit your audience.</em>');
  assert.deepEqual(runs, [
    { text: 'Adapt your content and platforms to fit your audience.', options: { italic: true } },
  ]);
});