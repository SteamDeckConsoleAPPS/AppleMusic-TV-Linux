'use strict';
class Color {
  constructor(...value) {
    let components;
    if (value.length === 1 && value[0] instanceof Color) components = [value[0].r, value[0].g, value[0].b, value[0].a];
    else if (value.length === 1 && Array.isArray(value[0])) components = value[0];
    else if (value.length === 1 && typeof value[0] === 'string') {
      const match = /^#([a-f0-9]{6})([a-f0-9]{2})?$/i.exec(value[0]);
      if (!match) throw Error('COLOR_FORMAT_UNSUPPORTED');
      components = [0, 2, 4].map(offset => parseInt(match[1].slice(offset, offset + 2), 16) / 255);
      components.push(match[2] ? parseInt(match[2], 16) / 255 : 1);
    } else components = value;
    if (![3, 4].includes(components.length) || !components.every(Number.isFinite)) throw Error('COLOR_COMPONENTS_INVALID');
    [this.r, this.g, this.b] = components; this.a = components[3] ?? 1;
  }
  setAlpha(value) { if (!Number.isFinite(value)) throw Error('COLOR_ALPHA_INVALID'); this.a = value; }
  getRed() { return this.r; }
  getGreen() { return this.g; }
  getBlue() { return this.b; }
  getAlpha() { return this.a; }
  css() { return `rgba(${this.r * 255},${this.g * 255},${this.b * 255},${this.a})`; }
}
module.exports = { Color };
