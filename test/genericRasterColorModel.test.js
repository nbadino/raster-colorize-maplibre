import test from 'node:test';
import assert from 'node:assert/strict';

import {
  TRANSPARENT,
  sortColorStops,
  buildValueStopsFromNormalizedRamp,
  buildColorReliefExpression,
  buildMaskedColorStops,
} from '../src/genericRasterColorModel.js';

test('sortColorStops sorts stops ascending without mutating input', () => {
  const input = [
    [100, '#ff0000'],
    [10, '#00ff00'],
    [50, '#0000ff'],
  ];
  const sorted = sortColorStops(input);
  assert.deepEqual(sorted, [
    [10, '#00ff00'],
    [50, '#0000ff'],
    [100, '#ff0000'],
  ]);
  assert.equal(input[0][0], 100);
});

test('sortColorStops validates stop structure', () => {
  assert.throws(() => sortColorStops([[0, '#000']]), /at least 2 entries/);
  assert.throws(() => sortColorStops([[Number.NaN, '#000'], [1, '#fff']]), /must be a number/);
  assert.throws(() => sortColorStops([[0, 123], [1, '#fff']]), /must be a string/);
});

test('buildValueStopsFromNormalizedRamp projects and clamps positions into valueRange', () => {
  const stops = buildValueStopsFromNormalizedRamp({
    valueRange: [10, 110],
    normalizedRamp: [
      [-0.5, '#000000'],
      [0.5, '#888888'],
      [1.5, '#ffffff'],
    ],
  });
  assert.deepEqual(stops, [
    [10, '#000000'],
    [60, '#888888'],
    [110, '#ffffff'],
  ]);
});

test('buildColorReliefExpression builds MapLibre interpolate expression with optional noData', () => {
  const expr = buildColorReliefExpression({
    colorStops: [
      [10, '#00ff00'],
      [20, '#ff0000'],
    ],
    noDataValue: 0,
  });
  assert.deepEqual(expr, [
    'interpolate',
    ['linear'],
    ['elevation'],
    0,
    TRANSPARENT,
    10,
    '#00ff00',
    20,
    '#ff0000',
  ]);
});

test('buildMaskedColorStops hides stops outside visibleRanges', () => {
  const masked = buildMaskedColorStops({
    colorStops: [
      [10, '#111111'],
      [50, '#222222'],
      [90, '#333333'],
    ],
    visibleRanges: [[40, 60]],
  });
  assert.deepEqual(masked, [
    [10, TRANSPARENT],
    [50, '#222222'],
    [90, TRANSPARENT],
  ]);
});
