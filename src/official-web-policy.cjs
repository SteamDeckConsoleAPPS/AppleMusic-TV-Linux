'use strict';
const HOSTS = new Set(['music.apple.com','auth.music.apple.com','idmsa.apple.com','appleid.apple.com','account.apple.com','authorize.music.apple.com','activate.apple.com']);
function allowedNavigation(raw) {
  try { const url = new URL(raw); return url.protocol === 'https:' && HOSTS.has(url.hostname) && !url.username && !url.password && !url.port; }
  catch { return false; }
}
function chromeUserAgent(chromeVersion) {
  const major = /^\d+/.exec(chromeVersion)?.[0]; if (!major) throw Error('CHROME_VERSION_UNAVAILABLE');
  return `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`;
}
module.exports = {allowedNavigation,chromeUserAgent};
