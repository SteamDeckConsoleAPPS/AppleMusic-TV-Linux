'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const { Font, FontList, TextFormat } = require('../src/text-format.cjs');
test('font fallback order, scale and text configuration survive format copies', () => {
  const fonts = new FontList(); const font = new Font('Assets/example.woff2'); font.setScriptSupportHint(['Latin']);
  fonts.add(font, 1); fonts.add('Assets/fallback.woff2', 0.9);
  const format = new TextFormat(fonts, 29); format.setTracking(20); format.enableOpenTypeFeature(TextFormat.OpenTypeFeature.TabularFigures);
  const copy = new TextFormat(format); copy.setFontSize(31); copy.features.clear();
  assert.equal(format.getFontSize(), 29); assert.equal(copy.getFontSize(), 31); assert.equal(copy.tracking, 20);
  assert.equal(format.features.size, 1); assert.equal(fonts.fonts[1].scale, 0.9);
  assert.throws(() => copy.measure('Hello'), /TEXT_SHAPING_NOT_IMPLEMENTED/);
  assert.throws(() => copy.getHeight(), /TEXT_FONT_METRICS_NOT_IMPLEMENTED/);
});
