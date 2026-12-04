'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const { SvgRoot, SvgImage, Image } = require('../src/image.cjs');
test('only self-contained supported SVG vectors become available images', () => {
  const root = new SvgRoot('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><g><path d="M0 0 L1 1"/></g></svg>');
  const image = new SvgImage(root); assert.equal(image.getWidth(), 100); assert.equal(image.getHeight(), 50);
  assert.equal(image.getState(), Image.State.Ready);
  for (const source of [
    '<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///private">]><svg viewBox="0 0 1 1"/>',
    '<svg viewBox="0 0 1 1"><script/></svg>',
    '<svg viewBox="0 0 1 1"><path onclick="bad()"/></svg>',
    '<svg viewBox="0 0 1 1"><path fill="url(https://example.com/x)"/></svg>',
    '<svg viewBox="0 0 1 1"><image href="file:///private"/></svg>',
  ]) assert.throws(() => new SvgRoot(source), /SVG_/);
  assert.throws(() => new Image('https://example.com').prefetch(), /IMAGE_LOADER_NOT_IMPLEMENTED/);
});
