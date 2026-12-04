'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const { fromKeyboardEvent, KeyAction, KeyCode } = require('../src/input.cjs');
test('real keyboard directions/select/back retain down, repeat and release state', () => {
  assert.deepEqual(fromKeyboardEvent({code:'ArrowRight',type:'keydown',repeat:true}), {keyCode:KeyCode.Right,action:KeyAction.Repeat});
  assert.deepEqual(fromKeyboardEvent({code:'Enter',type:'keyup'}), {keyCode:KeyCode.Select,action:KeyAction.Up});
  assert.equal(fromKeyboardEvent({code:'KeyA',type:'keydown'}), null);
});
