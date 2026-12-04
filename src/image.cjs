'use strict';
const { Color } = require('./color.cjs');
const { DOMParser } = require('@xmldom/xmldom');
function parseSvg(source) {
  if (typeof source !== 'string' || source.length > 1024 * 1024 || /<!\s*(?:DOCTYPE|ENTITY)/i.test(source)) throw Error('SVG_DOCUMENT_UNSUPPORTED');
  const document = new DOMParser({ onError() { throw Error('SVG_XML_INVALID'); } }).parseFromString(source, 'image/svg+xml');
  const root = document.documentElement;
  if (!root || root.localName !== 'svg') throw Error('SVG_ROOT_INVALID');
  const allowed = new Set(['svg','g','path','polygon','rect']);
  const nodes = [root]; let count = 0;
  while (nodes.length) {
    const node = nodes.pop();
    if (++count > 4096 || !allowed.has(node.localName)) throw Error('SVG_ELEMENT_UNSUPPORTED');
    for (let i=0;i<node.attributes.length;i++) {
      const { name, value } = node.attributes.item(i);
      if (/^on/i.test(name) || /href/i.test(name) || /url\s*\(|javascript:/i.test(value)) throw Error('SVG_REFERENCE_UNSUPPORTED');
    }
    for (let child=node.firstChild;child;child=child.nextSibling) if (child.nodeType === 1) nodes.push(child);
  }
  return document;
}
class SvgPath {
  constructor(value) { if (typeof value !== 'string' || value.length > 1024 * 1024) throw Error('SVG_PATH_LIMIT'); this.d = value; this.attributes = {}; }
  fill(value) { this.color = value instanceof Color ? value : new Color(value); }
  attr(name, value) { if (name !== 'transform' || typeof value !== 'string') throw Error('SVG_ATTRIBUTE_UNSUPPORTED'); this.attributes[name] = value; }
}
class SvgRoot {
  constructor(view) {
    if (typeof view === 'string') {
      this.document = parseSvg(view);
      view = this.document.documentElement.getAttribute('viewBox').split(/[\s,]+/).map(Number);
    }
    if (!Array.isArray(view) || view.length !== 4 || !view.every(Number.isFinite) || view[2] <= 0 || view[3] <= 0) throw Error('SVG_VIEWBOX_INVALID');
    this.view = [...view]; this.paths = []; this.width = view[2]; this.height = view[3];
  }
  getViewBox() { return { getWidth: () => this.view[2], getHeight: () => this.view[3] }; }
  fill(value) { this.color = value instanceof Color ? value : new Color(value); }
  setSize(width, height) { if (![width,height].every(Number.isFinite) || width < 0 || height < 0) throw Error('SVG_SIZE_INVALID'); this.width = width; this.height = height; }
  append(value) { if (!(value instanceof SvgPath)) throw Error('SVG_CHILD_UNSUPPORTED'); this.paths.push(value); }
}
class Image {
  static State = Object.freeze({ Idle: 'host-image-idle', Loading: 'host-image-loading', Ready: 'host-image-ready', Error: 'host-image-error' });
  constructor(source) { this.source = source; this.state = Image.State.Idle; }
  getState() { return this.state; }
  prefetch() { throw Error('IMAGE_LOADER_NOT_IMPLEMENTED'); }
}
class SvgImage extends Image {
  constructor(source) { super(source); if (!(source instanceof SvgRoot)) throw Error('SVG_IMAGE_LOADER_NOT_IMPLEMENTED'); this.state = Image.State.Ready; }
  getWidth() { return this.source.width; }
  getHeight() { return this.source.height; }
  prefetch() { /* Parsed vectors already exist; the drawing consumer still needs a renderer. */ }
}
module.exports = { Image, SvgImage, SvgRoot, SvgPath, parseSvg };
