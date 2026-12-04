'use strict';
const { Color } = require('./color.cjs');
// Text configuration is retained accurately. Font loading, shaping and metrics
// require a real renderer; they are explicit boundaries in the headless probe.
class Font {
  constructor(filename) { if (typeof filename !== 'string' || !filename) throw Error('FONT_PATH_INVALID'); this.filename = filename; this.scripts = []; }
  setScriptSupportHint(scripts) { if (!Array.isArray(scripts)) throw Error('FONT_SCRIPTS_INVALID'); this.scripts = [...scripts]; }
}
class FontList {
  constructor() { this.fonts = []; }
  add(font, scale = 1) {
    if (typeof font === 'string') font = new Font(font);
    if (!(font instanceof Font) || !Number.isFinite(scale) || scale <= 0) throw Error('FONT_LIST_ENTRY_INVALID');
    this.fonts.push({ font, scale });
  }
}
class TextFormat {
  // Semantic adapter enums; not the ARM runtime's numeric ABI.
  static OpenTypeFeature = Object.freeze({ TabularFigures: 'tnum' });
  static BlendMode = Object.freeze({ Normal: 'normal', Add: 'add', Subtract: 'subtract' });
  static TextAlignmentMode = Object.freeze({ Forced: 'forced' });
  constructor(fontList, size, color) {
    if (fontList instanceof TextFormat) {
      Object.assign(this, fontList); this.features = new Set(fontList.features); return;
    }
    if (typeof fontList === 'number') { size = fontList; fontList = null; }
    if (!Number.isFinite(size) || size <= 0) throw Error('TEXT_SIZE_INVALID');
    this.fontList = fontList; this.fontSize = size; this.color = color || new Color(1,1,1,1);
    this.features = new Set(); this.tracking = 0; this.lineSpacing = 0;
  }
  setFontSize(value) { if (!Number.isFinite(value) || value <= 0) throw Error('TEXT_SIZE_INVALID'); this.fontSize = value; }
  getFontSize() { return this.fontSize; }
  setColor(value) { this.color = value; }
  getColor() { return this.color; }
  setTracking(value) { this.tracking = value; }
  setLineSpacing(value) { this.lineSpacing = value; }
  setTextAlignment(value, mode) { this.textAlignment = value; this.textAlignmentMode = mode; }
  getTextAlignment() { return this.textAlignment; }
  setPageAlignment(value) { this.pageAlignment = value; }
  setLeftMargin(value) { this.leftMargin = value; }
  setParagraphSpacingAfter(value) { this.paragraphSpacingAfter = value; }
  setParagraphSpacingBefore(value) { this.paragraphSpacingBefore = value; }
  setShadow(dx,dy,color,blurRadius) { this.shadow = { dx, dy, color, blurRadius }; }
  enableOpenTypeFeature(value) { if (value !== 'tnum') throw Error('TEXT_FEATURE_UNSUPPORTED'); this.features.add(value); }
  getHeight() { throw Error('TEXT_FONT_METRICS_NOT_IMPLEMENTED'); }
  getAscent() { throw Error('TEXT_FONT_METRICS_NOT_IMPLEMENTED'); }
  measure() { throw Error('TEXT_SHAPING_NOT_IMPLEMENTED'); }
}
function createTextBindings({measure}) {
  if (typeof measure !== 'function') throw Error('TEXT_METRIC_PROVIDER_REQUIRED');
  class MeasuredTextFormat extends TextFormat {
    getHeight(lines = 1) {
      if (!Number.isInteger(lines) || lines < 0 || lines > 4096) throw Error('TEXT_LINE_COUNT_INVALID');
      const metric = measure('Mg',this);
      return lines * (metric.ascent + metric.descent) + Math.max(0,lines - 1) * this.lineSpacing;
    }
    getAscent() { return measure('Mg',this).ascent; }
    getDescent() { return measure('Mg',this).descent; }
    measure(text) { const metric = measure(text,this); return {...metric,height:metric.ascent + metric.descent}; }
  }
  return {Font,FontList,TextFormat:MeasuredTextFormat};
}
module.exports = { Font, FontList, TextFormat, createTextBindings };
