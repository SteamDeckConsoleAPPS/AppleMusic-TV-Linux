'use strict';
// Owned Canvas2D adapter. Original Apple source is a separately supplied input.
function installOriginalSplash(input) {
  const canvas = document.getElementById('screen');
  canvas.width = innerWidth; canvas.height = innerHeight;
  const context = canvas.getContext('2d');
  const NativeImage = window.Image;
  const stats = window.__probe = {
    format: 'apple-music-original-splash-proof-v1', renderer: 'owned Canvas2D Luna startup subset',
    mainSha256: input.mainSha256, rootSet: 0, svgImages: 0, drawImage: 0, frames: 0,
    stage: 'initializing', networkAllowed: false, blockedNetworkCalls: 0,
    bootstrapComplete: false, signInVerified: false, playbackVerified: false, errors: []
  };
  let root = null;
  class Color {
    constructor(...value) { this.v = value.length === 1 && value[0] instanceof Color ? [...value[0].v] : value; }
    setAlpha(alpha) { this.v[3] = alpha; }
    css() { return `rgba(${this.v[0] * 255},${this.v[1] * 255},${this.v[2] * 255},${this.v[3] ?? 1})`; }
  }
  class Style { constructor() { this.opacity = 1; } setOpacity(value) { this.opacity = value; } }
  class SvgRoot {
    constructor(value) {
      this.paths = [];
      if (typeof value === 'string') {
        const doc = new DOMParser().parseFromString(value, 'image/svg+xml');
        if (doc.querySelector('parsererror,script,foreignObject,image,use')) throw Error('UNSUPPORTED_SVG_CONTENT');
        for (const element of doc.querySelectorAll('*')) {
          if (!['svg', 'g', 'path', 'polygon', 'rect'].includes(element.localName)) throw Error('UNSUPPORTED_SVG_ELEMENT');
          for (const attr of element.attributes) if (/^on/i.test(attr.name) || /(?:href|url\s*\()/i.test(attr.value)) throw Error('UNSUPPORTED_SVG_REFERENCE');
        }
        this.document = doc;
        this.view = (doc.documentElement.getAttribute('viewBox') || '0 0 1 1').split(/[ ,]+/).map(Number);
      } else this.view = value;
    }
    getViewBox() { return { getWidth: () => this.view[2], getHeight: () => this.view[3] }; }
    fill(color) { this.color = color; }
    path(path) { const entry = { path, color: new Color(1, 1, 1, 1) }; this.paths.push(entry); return { fill(color) { entry.color = color; } }; }
    setSize(width, height) { this.width = width; this.height = height; }
  }
  class Image {
    static State = { Idle: 0, Loading: 1, Ready: 2, Error: 3 };
    constructor() { this.state = 0; }
    prefetch() { this.state = 3; }
    getState() { return this.state; }
  }
  class SvgImage extends Image {
    constructor(svg) {
      super(); this.svg = svg; stats.svgImages++;
      if (svg.document) {
        const svgElement = svg.document.documentElement;
        if (svg.color) for (const shape of svg.document.querySelectorAll('path,polygon,rect')) shape.setAttribute('fill', svg.color.css());
        this.element = new NativeImage();
        this.element.onload = () => { this.state = 2; this.onStateChanged?.({ state: 2 }); };
        this.element.onerror = () => { this.state = 3; this.onStateChanged?.({ state: 3 }); };
        this.source = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svgElement));
      } else this.state = 2;
    }
    prefetch() { if (this.state !== 0) return; this.state = 1; this.element.src = this.source; }
  }
  class AnimatedImage { constructor(frames, duration) { this.frames = frames; this.duration = duration; } }
  class DrawingContext {
    constructor() { this.commands = []; }
    beginDraw() { this.commands = []; }
    drawImage(image, rect, style) { this.commands.push({ op: 'image', image, rect, style }); stats.drawImage++; }
    drawBox(color, rect) { this.commands.push({ op: 'box', color, rect }); }
    drawDrawingContext(dc, offset) { this.commands.push({ op: 'context', dc, offset }); }
    endDraw() {}
  }
  const Application = {
    WindowEvent: { Minimized: 1, Maximized: 2, Close: 3 },
    getUptime: () => performance.now(),
    getDeviceProperties: () => ({ dataPath: input.dataPath, platformSystem: 'linux', platformArchitecture: input.arch }),
    getDisplayProperties: () => ({ width: canvas.width, height: canvas.height }),
    setRoot(dc) { root = dc; stats.rootSet++; stats.stage = 'original-splash-rooted'; },
    mount() { throw Error('JETPACK_MOUNT_NOT_IMPLEMENTED'); }
  };
  function paint(dc) {
    for (const command of dc.commands) {
      context.save();
      if (command.op === 'context') { context.translate(command.offset[0], command.offset[1]); paint(command.dc); }
      else if (command.op === 'box') {
        context.fillStyle = `rgb(${command.color.map(value => value * 255).join(',')})`;
        context.fillRect(...command.rect);
      } else {
        const [x, y, width, height] = command.rect;
        context.globalAlpha = command.style?.opacity ?? 1;
        let image = command.image;
        if (image instanceof AnimatedImage) image = image.frames[Math.floor(performance.now() / image.duration) % image.frames.length];
        if (image instanceof SvgImage) {
          if (image.element && image.state === 2) context.drawImage(image.element, x, y, width, height);
          else if (!image.document && !image.element) {
            context.translate(x, y); context.scale(width / image.svg.view[2], height / image.svg.view[3]);
            for (const entry of image.svg.paths) { context.fillStyle = entry.color.css(); context.fill(new Path2D(entry.path)); }
          }
        }
      }
      context.restore();
    }
  }
  let previous = performance.now();
  function frame(time) {
    if (root) { context.clearRect(0, 0, canvas.width, canvas.height); paint(root); }
    const frametime = time - previous; previous = time;
    try { Application.onFrame?.({ time, frametime }); } catch (error) { stats.errors.push(String(error.message)); }
    stats.frames++; requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const fsFacade = { existsSync() { return false; }, readFileSync() { throw Error('PRIVATE_FILE_NOT_PRESENT'); }, promises: {
    readFile: async () => { throw Error('PRIVATE_FILE_NOT_PRESENT'); }, unlink: async () => { throw Error('PRIVATE_FILE_NOT_PRESENT'); },
    writeFile: async () => { throw Error('PROBE_WRITES_BLOCKED'); }
  } };
  const netFacade = { request() { stats.blockedNetworkCalls++; throw Error('PROBE_NETWORK_BLOCKED'); } };
  const luna = { Application, Gfx: { DrawingContext, Image, Color, Style, SvgRoot, SvgImage, AnimatedImage } };
  const localRequire = name => {
    if (name === 'luna') return luna;
    if (name === 'fs') return fsFacade;
    if (name === 'http' || name === 'https') return netFacade;
    if (name === 'path') return { join: (...parts) => parts.join('/') };
    if (name === 'buffer') return { Buffer: { from: value => new Uint8Array(value) } };
    if (name === './bootstrap') {
      stats.stage = 'original-splash-bootstrap-native-gap';
      stats.errors.push('BOOTSTRAP_NATIVE_RUNTIME_NOT_IMPLEMENTED');
      throw Error('BOOTSTRAP_NATIVE_RUNTIME_NOT_IMPLEMENTED');
    }
    throw Error('MODULE_NOT_ALLOWED');
  };
  const targetConsole = { log() {}, warn() {}, error() { stats.errors.push('ORIGINAL_BOOTSTRAP_REPORTED_ERROR'); } };
  try {
    new Function('require', 'exports', '__dirname', 'global', 'console', 'process', input.source)(localRequire, {}, input.resourcePath, window, targetConsole, { env: {} });
    stats.mainEvaluated = true;
  } catch (error) { stats.errors.push(String(error.message)); }
}
module.exports = { installOriginalSplash };
