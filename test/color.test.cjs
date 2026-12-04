'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const { Color } = require('../src/color.cjs');
test('normalized color supports source-observed hex, numeric and copy forms', () => {
  const c = new Color('#ff008080'); assert.equal(c.r, 1); assert.equal(c.g, 0); assert.equal(c.a, 128 / 255);
  assert.equal(new Color(c).css(), c.css()); assert.equal(new Color(0, 0, 0).a, 1);
  c.setAlpha(0.5); assert.equal(c.a, 0.5);
  assert.throws(() => new Color('red'), /COLOR_FORMAT_UNSUPPORTED/);
  assert.throws(() => new Color(NaN, 0, 0), /COLOR_COMPONENTS_INVALID/);
});
