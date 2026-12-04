'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const fs = require('node:fs'); const os = require('node:os'); const path = require('node:path');
const {createFontMetrics} = require('../src/font-metrics.cjs');
test('font metric provider rejects unsupported paths before loading a font', t => {
  assert.throws(() => createFontMetrics({resourceRoot:'relative'}), /ABSOLUTE_REQUIRED/);
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'apple-music-font-')); t.after(() => fs.rmSync(root,{recursive:true,force:true}));
  const measure = createFontMetrics({resourceRoot:root});
  assert.throws(() => measure('text',{fontList:{fonts:[{font:{filename:'../../private'},scale:1}]},fontSize:29,features:new Set()}), /FONT_FALLBACK_NOT_IMPLEMENTED/);
});
test('font metric provider rejects substituted bytes and symlinked resources', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'apple-music-font-')); t.after(() => fs.rmSync(root,{recursive:true,force:true}));
  const filename = path.join(root,'Assets/atve-kit/Fonts/SFHello-Regular.woff2'); fs.mkdirSync(path.dirname(filename),{recursive:true});
  const format = {fontList:{fonts:[{font:{filename:'Assets/atve-kit/Fonts/SFHello-Regular.woff2'},scale:1}]},fontSize:29,features:new Set(),tracking:0};
  fs.writeFileSync(filename,'different font'); const measure = createFontMetrics({resourceRoot:root});
  assert.throws(() => measure('text',format), /FONT_IDENTITY_UNSUPPORTED/);
  fs.unlinkSync(filename); const other = path.join(root,'elsewhere'); fs.writeFileSync(other,'different font'); fs.symlinkSync(other,filename);
  assert.throws(() => measure('text',format), /FONT_PATH_UNSUPPORTED/);
});
