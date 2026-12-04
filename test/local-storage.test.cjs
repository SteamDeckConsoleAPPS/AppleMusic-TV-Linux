'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const fs = require('node:fs'); const os = require('node:os'); const path = require('node:path');
const { createLocalStore } = require('../src/local-storage.cjs');
test('preferences persist only in an owner-private app directory and clear their own scope', t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'apple-music-storage-')); t.after(() => fs.rmSync(directory, {recursive:true,force:true}));
  const other = path.join(directory, 'unrelated.txt'); fs.writeFileSync(other, 'keep');
  const store = createLocalStore({directory}); assert.equal(store.exist('locale'), false);
  store.set('locale', JSON.stringify('el')); assert.equal(store.get('locale'), '"el"');
  assert.equal(fs.statSync(path.join(directory, 'preferences.json')).mode & 0o777, 0o600);
  const reopened = createLocalStore({directory}); assert.equal(reopened.get('locale'), '"el"');
  reopened.remove('locale'); assert.equal(reopened.get('locale'), null);
  reopened.set('layout', 'tv'); reopened.clear(); assert.equal(createLocalStore({directory}).exist('layout'), false);
  assert.equal(fs.readFileSync(other,'utf8'), 'keep');
});
test('failed persistence leaves prior in-memory preferences intact', () => {
  let fail = false; const store = createLocalStore({persistOverride(){if(fail)throw Error('DISK_FULL');}});
  store.set('locale', 'en'); fail = true;
  assert.throws(() => store.set('locale', 'el'), /DISK_FULL/); assert.equal(store.get('locale'), 'en');
  assert.throws(() => store.clear(), /DISK_FULL/); assert.equal(store.get('locale'), 'en');
});
test('symlinked files, shared directories and credential keys are rejected', t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'apple-music-storage-')); t.after(() => fs.rmSync(directory,{recursive:true,force:true}));
  const target = path.join(directory,'outside'); fs.writeFileSync(target,'[]',{mode:0o600});
  fs.symlinkSync(target,path.join(directory,'preferences.json')); assert.throws(() => createLocalStore({directory}));
  fs.unlinkSync(path.join(directory,'preferences.json')); fs.chmodSync(directory,0o755);
  assert.throws(() => createLocalStore({directory}), /NOT_PRIVATE/);
  const volatile = createLocalStore(); assert.throws(() => volatile.set('accessToken','sample'), /CREDENTIAL_STORAGE_NOT_IMPLEMENTED/);
  assert.throws(() => volatile.set('deviceGUID','sample'), /CREDENTIAL_STORAGE_NOT_IMPLEMENTED/);
  assert.throws(() => volatile.set('locale',{}), /STRING_REQUIRED/);
});
