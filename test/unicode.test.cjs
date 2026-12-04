'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { Script, getScript } = require('../src/unicode.cjs');
test('real Unicode classification distinguishes CJK, Greek, Latin and punctuation', () => {
  for (const [value, name] of [['文','Han'], ['한','Hangul'], ['あ','Hiragana'], ['カ','Katakana'], ['a','Latin'], ['Ω','Greek'], ['.','Common']]) {
    assert.equal(getScript(value.codePointAt(0)), Script[name]);
  }
  assert.throws(() => getScript(-1), /UNICODE_CODEPOINT_INVALID/);
  assert.throws(() => getScript('x'), /UNICODE_CODEPOINT_INVALID/);
});
