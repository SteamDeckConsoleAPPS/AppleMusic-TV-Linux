'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const MAXIMUM_BYTES = 1024 * 1024;
// App-owned preferences only. This is not a secure credential vault and never
// imports webOS data. Authentication/identity material stays unsupported.
function validateKey(key) {
  if (typeof key !== 'string' || !key || Buffer.byteLength(key) > 256 || /[\0\r\n]/.test(key)) throw Error('LOCAL_STORAGE_KEY_INVALID');
}
function validatePreferenceKey(key) {
  validateKey(key);
  if (/token|password|credential|anisette|provision|certificate|secret|deviceguid/i.test(key)) throw Error('CREDENTIAL_STORAGE_NOT_IMPLEMENTED');
}
function createLocalStore({ directory, persistOverride } = {}) {
  let state = new Map(); let filename;
  if (directory !== undefined) {
    if (!path.isAbsolute(directory)) throw Error('LOCAL_STORAGE_ABSOLUTE_DIRECTORY_REQUIRED');
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    const info = fs.lstatSync(directory);
    if (!info.isDirectory() || info.isSymbolicLink() || fs.realpathSync(directory) !== directory || info.uid !== process.getuid() || (info.mode & 0o077)) throw Error('LOCAL_STORAGE_DIRECTORY_NOT_PRIVATE');
    filename = path.join(directory, 'preferences.json');
    try {
      const fd = fs.openSync(filename, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW);
      try {
        const stat = fs.fstatSync(fd);
        if (!stat.isFile() || stat.uid !== process.getuid() || stat.mode & 0o077 || stat.size > MAXIMUM_BYTES) throw Error('LOCAL_STORAGE_FILE_NOT_PRIVATE');
        const parsed = JSON.parse(fs.readFileSync(fd, 'utf8'));
        if (!Array.isArray(parsed) || parsed.length > 256) throw Error('LOCAL_STORAGE_DATA_INVALID');
        state = new Map(parsed.map(entry => {
          if (!Array.isArray(entry) || entry.length !== 2) throw Error('LOCAL_STORAGE_DATA_INVALID');
          validatePreferenceKey(entry[0]); if (typeof entry[1] !== 'string') throw Error('LOCAL_STORAGE_DATA_INVALID'); return entry;
        }));
      } finally { fs.closeSync(fd); }
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  function commit(candidate) {
    const source = JSON.stringify([...candidate]);
    if (candidate.size > 256 || Buffer.byteLength(source) > MAXIMUM_BYTES) throw Error('LOCAL_STORAGE_LIMIT');
    if (persistOverride) persistOverride(source);
    else if (filename) {
      const temporary = path.join(directory, '.preferences-' + crypto.randomBytes(12).toString('hex'));
      let fd;
      try {
        fd = fs.openSync(temporary, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | fs.constants.O_NOFOLLOW, 0o600);
        fs.writeFileSync(fd, source); fs.fsyncSync(fd); fs.closeSync(fd); fd = undefined;
        fs.renameSync(temporary, filename);
      } finally {
        if (fd !== undefined) fs.closeSync(fd);
        try { fs.unlinkSync(temporary); } catch (error) { if (error.code !== 'ENOENT') throw error; }
      }
    }
    state = candidate;
  }
  return Object.freeze({
    exist(key) { validateKey(key); return state.has(key); },
    get(key) { validateKey(key); return state.has(key) ? state.get(key) : null; },
    set(key, value) { validatePreferenceKey(key); if (typeof value !== 'string') throw Error('LOCAL_STORAGE_STRING_REQUIRED'); const candidate = new Map(state); candidate.set(key, value); commit(candidate); },
    remove(key) { validateKey(key); const candidate = new Map(state); candidate.delete(key); commit(candidate); },
    clear() { commit(new Map()); },
  });
}
module.exports = { createLocalStore };
