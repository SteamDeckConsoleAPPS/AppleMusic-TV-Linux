'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const SUPPORTED = Object.freeze({
  'main.js': { maximum: 131072, sha256: 'e79364cf766d0412db03f5f89ed337ca4aaecc9b72a6cbae166062caf4e7ab9a' }
});
function verifyResource(raw, expected) {
  if (!Buffer.isBuffer(raw) || raw.length > expected.maximum) throw Error('RESOURCE_SIZE_INVALID');
  if (crypto.createHash('sha256').update(raw).digest('hex') !== expected.sha256) throw Error('RESOURCE_IDENTITY_UNSUPPORTED');
  return raw;
}
function loadResources(directory) {
  if (!path.isAbsolute(directory)) throw Error('ABSOLUTE_RESOURCE_DIRECTORY_REQUIRED');
  const file = path.join(directory, 'main.js');
  const info = fs.lstatSync(file);
  if (!info.isFile() || info.isSymbolicLink() || info.size > SUPPORTED['main.js'].maximum) throw Error('RESOURCE_SIZE_INVALID');
  const source = verifyResource(fs.readFileSync(file), SUPPORTED['main.js']).toString('utf8');
  return { source, mainSha256: SUPPORTED['main.js'].sha256, images: {} };
}
module.exports = { SUPPORTED, verifyResource, loadResources };
