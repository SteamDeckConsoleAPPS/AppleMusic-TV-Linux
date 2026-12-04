'use strict';
// Owned retained drawing list. The offline probe records the original frontend's
// commands; a renderer must explicitly implement each operation before painting.
function createDrawingContext(onOperation = () => {}) {
  return class DrawingContext {
    constructor() { this.commands = []; this.drawing = false; }
    beginDraw() { this.commands = []; this.drawing = true; }
    endDraw() { this.drawing = false; }
    _append(op, args) {
      if (!this.drawing) throw Error('DRAW_REQUIRES_BEGIN');
      if (this.commands.length >= 10000) throw Error('DRAW_COMMAND_LIMIT');
      this.commands.push({ op, args }); onOperation(op);
    }
    drawImage(image, rect, style) { this._append('image', [image, rect, style]); }
    drawBox(color, rect, style) { this._append('box', [color, rect, style]); }
    drawDrawingContext(context, transform, clipOrOpacity) {
      if (!(context instanceof DrawingContext) || context === this) throw Error('DRAW_CONTEXT_INVALID');
      this._append('context', [context, transform, clipOrOpacity]);
    }
  };
}
module.exports = { createDrawingContext };
