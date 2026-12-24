import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ASPECT_COLOR_MODEL,
  defaultAspectSelection,
  normalizeAspectSelection,
  buildAspectColorStops,
  buildAspectColorReliefExpression,
} from '../src/aspectRasterColorModel.js';
import { TRANSPARENT } from '../src/genericRasterColorModel.js';

test('defaultAspectSelection includes all 8 compass sectors', () => {
  const selection = defaultAspectSelection();
  assert.equal(selection.size, 8);
  for (const sector of ASPECT_COLOR_MODEL.sectors) {
    assert.equal(selection.has(sector.id), true);
  }
});

test('normalizeAspectSelection falls back to all sectors for invalid or empty input', () => {
  assert.equal(normalizeAspectSelection(null).size, 8);
  assert.equal(normalizeAspectSelection(new Set()).size, 8);
  const custom = new Set(['N', 'S']);
  assert.equal(normalizeAspectSelection(custom), custom);
});

test('buildAspectColorStops masks unselected sectors as transparent', () => {
  const stops = buildAspectColorStops(new Set(['N']));
  assert.equal(stops.length, 16);
  assert.deepEqual(stops[0], [1, '#3264e6']);
  assert.deepEqual(stops[1], [31, '#3264e6']);
  assert.deepEqual(stops[2], [32, TRANSPARENT]);
  assert.deepEqual(stops[3], [63, TRANSPARENT]);
});

test('buildAspectColorReliefExpression starts with noData 0 transparent stop', () => {
  const expr = buildAspectColorReliefExpression(new Set(['E']));
  assert.deepEqual(expr.slice(0, 5), [
    'interpolate',
    ['linear'],
    ['elevation'],
    0,
    TRANSPARENT,
  ]);
});
