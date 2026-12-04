'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { verifyResource, loadResources } = require('../src/resources.cjs');

test('only exact selected bytes satisfy the input identity', () => {
  const bytes = Buffer.from('selected input');
  const expected = { maximum: 32, sha256: crypto.createHash('sha256').update(bytes).digest('hex') };
  assert.equal(verifyResource(bytes, expected), bytes);
  assert.throws(() => verifyResource(Buffer.from('different input'), expected), /RESOURCE_IDENTITY_UNSUPPORTED/);
  assert.throws(() => verifyResource(Buffer.alloc(33), expected), /RESOURCE_SIZE_INVALID/);
});

test('a relative resource directory is rejected before any source evaluation', () => {
  assert.throws(() => loadResources('res'), /ABSOLUTE_RESOURCE_DIRECTORY_REQUIRED/);
});
