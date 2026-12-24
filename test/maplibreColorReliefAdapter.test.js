import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildRasterDemSource,
  buildColorReliefLayer,
  buildAspectDemSource,
  buildAspectColorReliefLayer,
  updateAspectColorRelief,
  updateAspectOpacity,
} from '../src/maplibreColorReliefAdapter.js';

test('buildRasterDemSource populates custom decodeMix factors', () => {
  const src = buildRasterDemSource({
    url: 'pmtiles://https://example.com/aspect.pmtiles',
    bounds: [6, 36, 19, 48],
  });
  assert.equal(src.type, 'raster-dem');
  assert.equal(src.encoding, 'custom');
  assert.equal(src.redFactor, 1);
  assert.equal(src.greenFactor, 0);
  assert.equal(src.blueFactor, 0);
  assert.equal(src.baseShift, 0);
});

test('buildColorReliefLayer and buildAspectColorReliefLayer produce color-relief paint config', () => {
  const layer = buildColorReliefLayer({
    id: 'custom-layer',
    source: 'custom-src',
    opacity: 0.75,
    colorExpression: ['interpolate', ['linear'], ['elevation'], 0, '#000', 1, '#fff'],
  });
  assert.equal(layer.type, 'color-relief');
  assert.equal(layer.paint['color-relief-opacity'], 0.75);
  assert.equal(layer.paint.resampling, 'nearest');

  const aspectSrc = buildAspectDemSource({ url: 'pmtiles://aspect' });
  assert.equal(aspectSrc.minzoom, 5);
  assert.equal(aspectSrc.maxzoom, 12);

  const aspectLayer = buildAspectColorReliefLayer({ aspectSelection: new Set(['N']) });
  assert.equal(aspectLayer.id, 'aspect_8class-layer');
  assert.equal(aspectLayer.source, 'aspect_8class-src');
  assert.equal(Array.isArray(aspectLayer.paint['color-relief-color']), true);
});

test('update helpers forward paint property updates to map', () => {
  const calls = [];
  const fakeMap = {
    setPaintProperty(layerId, prop, value) {
      calls.push({ layerId, prop, value });
    },
  };

  updateAspectColorRelief(fakeMap, 'aspect-layer', new Set(['S']));
  updateAspectOpacity(fakeMap, 'aspect-layer', 0.4);

  assert.equal(calls.length, 2);
  assert.equal(calls[0].layerId, 'aspect-layer');
  assert.equal(calls[0].prop, 'color-relief-color');
  assert.equal(calls[1].prop, 'color-relief-opacity');
  assert.equal(calls[1].value, 0.4);
});
