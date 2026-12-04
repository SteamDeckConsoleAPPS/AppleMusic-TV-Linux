'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createDrawingContext } = require('../src/drawing-context.cjs');
test('drawing list preserves source order, composition and opacity', () => {
  const operations = [];
  const DrawingContext = createDrawingContext(op => operations.push(op));
  const inner = new DrawingContext(); inner.beginDraw();
  inner.drawBox([0, 0, 0, 1], [0, 0, 20, 20]); inner.endDraw();
  const outer = new DrawingContext(); outer.beginDraw();
  const image = {}; outer.drawImage(image, [1, 2, 3, 4], { opacity: 0.8 });
  outer.drawDrawingContext(inner, [10, 15], 0.5); outer.endDraw();
  assert.deepEqual(operations, ['box', 'image', 'context']);
  assert.equal(outer.commands[0].args[0], image);
  assert.deepEqual(outer.commands[1].args, [inner, [10, 15], 0.5]);
  outer.beginDraw(); assert.deepEqual(outer.commands, []);
});
test('malformed/cyclic drawing and missing begin do not silently succeed', () => {
  const DrawingContext = createDrawingContext(); const dc = new DrawingContext();
  assert.throws(() => dc.drawBox([], []), /DRAW_REQUIRES_BEGIN/);
  dc.beginDraw();
  assert.throws(() => dc.drawDrawingContext({}, []), /DRAW_CONTEXT_INVALID/);
  assert.throws(() => dc.drawDrawingContext(dc, []), /DRAW_CONTEXT_INVALID/);
  assert.equal(dc.unimplementedNativeMethod, undefined);
});
