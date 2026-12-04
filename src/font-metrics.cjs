'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const FONT_HASHES = Object.freeze({
  Regular:'107adad3b3d015bc933a56a9b8ebcdadadacb03fa6b0564d69d9207f4137c0f6',
  Medium:'b6a9720700b30d9d187bb686ac771f34b5f3ccdaab6fc07d80a8c4cb3c3c40df',
  Semibold:'e3c79731c0b4638323e81d6bfa49f8616b4f1e5db3c62cbc1db42ae66331f103',
  Bold:'5e31c87a0bd5ecd35a43d5cd4be30436ee783faa77790b0c907beb03a71a20bb',
  Heavy:'110671628211307db20e6c5b165777936c8b71f2665b77ef823b81af99248b78',
  Black:'d6c6812f0192b78ac2523cb335b2076e370d0f180d4f3b75fd891d5e1962ccee',
});
function createFontMetrics({resourceRoot}) {
  if (!path.isAbsolute(resourceRoot)) throw Error('FONT_ROOT_ABSOLUTE_REQUIRED');
  const root = fs.realpathSync(resourceRoot), validated = new Set(), cache = new Map();
  return (text, format) => {
    if (typeof text !== 'string' || text.length > 4096) throw Error('TEXT_LIMIT');
    const first = format.fontList?.fonts?.[0];
    const name = first?.font?.filename;
    const match = /^Assets\/atve-kit\/Fonts\/SFHello-(Regular|Medium|Semibold|Bold|Heavy|Black)\.woff2$/.exec(name || '');
    if (!match) throw Error('FONT_FALLBACK_NOT_IMPLEMENTED');
    const size = format.fontSize * first.scale;
    if (!Number.isFinite(size) || size < 1 || size > 512) throw Error('FONT_SIZE_LIMIT');
    const filename = path.join(root, name);
    if (!validated.has(filename)) {
      const stat = fs.lstatSync(filename);
      if (!stat.isFile() || stat.isSymbolicLink() || fs.realpathSync(filename) !== filename || stat.size > 1024 * 1024) throw Error('FONT_PATH_UNSUPPORTED');
      const hash = crypto.createHash('sha256').update(fs.readFileSync(filename)).digest('hex');
      if (hash !== FONT_HASHES[match[1]]) throw Error('FONT_IDENTITY_UNSUPPORTED');
      validated.add(filename);
    }
    const input = JSON.stringify({text,size,features:[...format.features]});
    const key = name + ':' + input;
    let metric = cache.get(key);
    if (!metric) {
      try {
        metric = JSON.parse(execFileSync('/usr/bin/python3',[path.join(__dirname,'../tools/measure-text.py'),filename],{
          input,encoding:'utf8',timeout:3000,maxBuffer:16384,stdio:['pipe','pipe','pipe'],
        }));
      } catch (error) {
        const code = String(error.stderr || '').trim();
        throw Error(/^(?:TEXT_|FONT_|SINGLE_LINE_|GLYPH_)[A-Z_]+$/.test(code) ? code : 'TEXT_METRIC_PROVIDER_FAILED');
      }
      if (!['width','ascent','descent'].every(key => Number.isFinite(metric[key]) && metric[key] >= 0)) throw Error('TEXT_METRIC_INVALID');
      if (cache.size >= 256) cache.delete(cache.keys().next().value);
      cache.set(key,metric);
    }
    const count = [...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)].length;
    return {...metric,width:metric.width + Math.max(0,count - 1) * format.tracking * size / 1000};
  };
}
module.exports = { createFontMetrics, FONT_HASHES };
