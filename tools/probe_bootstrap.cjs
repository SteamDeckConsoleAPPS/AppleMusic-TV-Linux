'use strict';
// Bounded research instrumentation, not a security sandbox for hostile code.
// Reads only the operator-supplied original JS resources. No network/accounts.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { createDrawingContext } = require('../src/drawing-context.cjs');
const { createLocalStore } = require('../src/local-storage.cjs');
const { createFontMetrics } = require('../src/font-metrics.cjs');
const { createTextBindings } = require('../src/text-format.cjs');
const directory = process.argv[2];
if (!directory || !path.isAbsolute(directory)) throw Error('ABSOLUTE_RESOURCE_DIRECTORY_REQUIRED');
const root = fs.realpathSync(directory);
const textBindings = createTextBindings({measure:createFontMetrics({resourceRoot:root})});
const expectedBootstrap = 'bdfe3b78b24d946ebff50c460ef8b5a3c68a06e61bc29dac2b0736f1a4cfef8a';
const report = { format: 'apple-music-original-bootstrap-probe-v1', accountDataUsed: false, networkAllowed: false, nativeCodeExecuted: false, loaded: [], missingNativeApis: [], errors: [], stage: 'bootstrap' };
const scheduled = [];
report.graphicsOperations = {};
report.rootSet = 0;
let compositionRoot = null;
const DrawingContext = createDrawingContext(op => { report.graphicsOperations[op] = (report.graphicsOperations[op] || 0) + 1; });
const missing = name => { report.missingNativeApis.push(name); throw Error('MISSING_LUNA_API:' + name); };
const nativeNamespace = (name, members = {}) => new Proxy(members, {
  get(object, member) {
    if (member === '__esModule') return undefined;
    if (member in object || typeof member === 'symbol') return object[member];
    return missing(name + '.' + member);
  },
  set(object, member, value) {
    if (name === 'Application' && String(member).startsWith('on')) { object[member] = value; return true; }
    return missing(name + '.' + String(member));
  }
});
const Application = nativeNamespace('Application', {
  setRoot(value) {
    if (!(value instanceof DrawingContext)) throw Error('ROOT_CONTEXT_INVALID');
    compositionRoot = value; report.rootSet++;
  },
  KeyCode: nativeNamespace('Application.KeyCode', require('../src/input.cjs').KeyCode),
  KeyAction: nativeNamespace('Application.KeyAction', require('../src/input.cjs').KeyAction),
  TraceLevel: nativeNamespace('Application.TraceLevel', Object.freeze({ Info:'info', Trace:'trace', Fatal:'fatal', Warning:'warning' })),
  getUptime: () => 0,
  getDeviceProperties: () => ({
    platformSystem: 'linux', platformArchitecture: process.arch, dataPath: '/unavailable-private-data',
    systemLocale: Intl.DateTimeFormat().resolvedOptions().locale,
    deviceCountry: '', modelName: 'Linux research host', modelFamily: 'unverified', vendorBrand: 'unverified',
    osInformation: 'Linux', firmwareVersion: 'unavailable', network: { type: 'Unknown' },
    operatingEnvironment: 'offline-research',
  }),
  getDisplayProperties: () => ({ width: 1280, height: 720 }),
  onFrame: undefined,
  onWindowEvent: undefined,
  onAxisInput: undefined, onControl: undefined, onDevicePropertiesChanged: undefined,
  onDisplayInfoChanged: undefined, onInputDeviceChanged: undefined,
  onKeyInput: undefined, onMouseInput: undefined, onMultiTouchInput: undefined,
});
const luna = nativeNamespace('luna', {
  Application,
  Unicode: nativeNamespace('Unicode', require('../src/unicode.cjs')),
  Math: nativeNamespace('Math'), Gfx: nativeNamespace('Gfx', { DrawingContext, ...require('../src/color.cjs'), ...textBindings, ...require('../src/style.cjs'), ...require('../src/image.cjs') }), Media: nativeNamespace('Media'),
  FairPlay: nativeNamespace('FairPlay'),
  // Fresh app-owned volatile preferences. No webOS state or credentials.
  SecureStorage: nativeNamespace('SecureStorage', createLocalStore()),
});
const blockedNetwork = new Proxy({}, { get: (_value, name) => () => { throw Error('PROBE_NETWORK_BLOCKED:' + String(name)); } });
const readonlyFs = {
  existsSync: () => false,
  readFileSync: () => { throw Error('PROBE_FILESYSTEM_BLOCKED'); },
  promises: new Proxy({}, { get: () => async () => { throw Error('PROBE_FILESYSTEM_BLOCKED'); } }),
};
const nativeModules = {
  luna, fs: readonlyFs, http: blockedNetwork, https: blockedNetwork, net: blockedNetwork, tls: blockedNetwork,
  path: require('node:path'), buffer: require('node:buffer'), assert: require('node:assert'), events: require('node:events'),
  url: require('node:url'), util: require('node:util'), crypto: require('node:crypto'),
  zlib: require('node:zlib'), stream: require('node:stream'), string_decoder: require('node:string_decoder'),
  os: require('node:os'),
  vm: { runInThisContext(source, options = {}) {
    if (typeof source !== 'string' || Buffer.byteLength(source) > 2 * 1024 * 1024) throw Error('EVAL_SOURCE_LIMIT');
    return new vm.Script(source, { filename: String(options.filename || 'original-frontend-eval') }).runInContext(context, { timeout: 1000 });
  } },
  module: { createRequire: () => localRequire },
  perf_hooks: { performance: { now: () => 0 } },
  punycode: require('node:punycode'),
};
const processFacade = new (require('node:events').EventEmitter)();
Object.assign(processFacade, {
  env: {}, platform: 'linux', arch: process.arch, argv: [],
  versions: { ...process.versions, luna: 'owned-linux-research-adapter' },
  cwd: () => root, nextTick: callback => { scheduled.push(callback); },
});
const context = vm.createContext({
  console: { log() {}, warn() {}, error() {} }, URL, URLSearchParams, Buffer, AbortController,
  process: processFacade,
  performance: { now: () => 0 },
  setImmediate: callback => { scheduled.push(callback); return scheduled.length; },
  setTimeout() { throw Error('PROBE_TIMER_NOT_IMPLEMENTED'); }, clearTimeout() {},
});
context.global = context;
context.atveLoader = { launchTimeInstrumentationMarkers: [], onWindowEventQueue: [], onControlQueue: [] };
const cache = new Map();
function localRequire(name) {
  if (Object.hasOwn(nativeModules, name)) return nativeModules[name];
  if (!/^\.\/[A-Za-z0-9_-]+(?:\.js)?$/.test(name)) throw Error('MODULE_NOT_ALLOWED:' + name);
  const filename = path.resolve(root, name.endsWith('.js') ? name : name + '.js');
  if (fs.realpathSync(filename) !== filename || path.dirname(filename) !== root) throw Error('RESOURCE_PATH_UNSUPPORTED');
  const info = fs.lstatSync(filename);
  if (!info.isFile() || info.isSymbolicLink() || info.size > 2 * 1024 * 1024 || cache.size > 20) throw Error('RESOURCE_LIMIT');
  if (cache.has(filename)) return cache.get(filename).exports;
  const bytes = fs.readFileSync(filename);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
  if (path.basename(filename) === 'bootstrap.js' && sha256 !== expectedBootstrap) throw Error('RESOURCE_IDENTITY_UNSUPPORTED');
  const module = { exports: {} }; cache.set(filename, module);
  context.__module = module; context.__filename = filename; context.__dirname = root; context.__localRequire = localRequire;
  report.loaded.push({ file: path.basename(filename), sha256, bytes: bytes.length });
  const source = '(function(require,module,exports,__filename,__dirname){' + bytes.toString('utf8') + '\n})(__localRequire,__module,__module.exports,__filename,__dirname)';
  new vm.Script(source, { filename }).runInContext(context, { timeout: 3000 });
  return module.exports;
}
async function run() {
  try {
    localRequire('./bootstrap');
    report.stage = 'first-frame';
    Application.onFrame?.({ time: 0, frametime: 16 });
    for (let count = 0; scheduled.length && count < 10; count++) { scheduled.shift()(); await Promise.resolve(); }
    await new Promise(resolve => setImmediate(resolve));
  } catch (error) { report.errors.push(String(error.message)); report.errorStack = String(error.stack).split('\n').slice(0,8); }
  report.stage = report.missingNativeApis.length ? 'native-api-boundary' : report.errors.length ? 'unsupported-runtime-boundary' : 'module-loaded';
  console.log(JSON.stringify(report, null, 2));
}
process.on('unhandledRejection', error => {
  report.errors.push(String(error?.message ?? error));
  report.errorStack = String(error?.stack ?? '').split('\n').slice(0,8);
});
void run();
