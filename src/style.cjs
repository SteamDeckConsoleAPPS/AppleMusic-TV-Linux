'use strict';
// Rendering style values, retained until a renderer applies them. No filters,
// vibrancy or native compositing capabilities are claimed by this record.
class Style {
  static ImageMode = Object.freeze({ Scale: 'scale', ScaleUniform: 'contain', ShrinkUniform: 'shrink-contain', CoverUniform: 'cover' });
  static BlendMode = Object.freeze({ Normal: 'source-over' });
  constructor(value) { this.opacity = 1; if (value instanceof Style) Object.assign(this, value); }
  setOpacity(value) { this.opacity = value; }
  setCornerRadius(value) { this.cornerRadius = value; }
  setBorderColor(value) { this.borderColor = value; }
  setBorderWidth(value) { this.borderWidth = value; }
  setShadowColor(value) { this.shadowColor = value; }
  setShadowOffset(value) { this.shadowOffset = value; }
  setShadowBlurRadius(value) { this.shadowBlurRadius = value; }
  setImageMode(value) { this.imageMode = value; }
  setImageAlignment(value) { this.imageAlignment = value; }
}
module.exports = { Style };
