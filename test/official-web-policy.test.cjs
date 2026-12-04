'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {allowedNavigation,chromeUserAgent}=require('../src/official-web-policy.cjs');
test('official-web navigation accepts exact HTTPS origins and rejects lookalikes, credentials and extra ports',()=>{
  for(const url of ['https://music.apple.com/gr/new','https://idmsa.apple.com/appleauth/auth','https://auth.music.apple.com/','https://activate.apple.com/'])assert.equal(allowedNavigation(url),true);
  for(const url of ['http://music.apple.com/','https://music.apple.com.evil.example/','https://evil.example/?music.apple.com','https://user:pass@music.apple.com/','https://music.apple.com:444/','file:///private'])assert.equal(allowedNavigation(url),false);
});
test('browser compatibility UA keeps Linux platform truthful and follows the actual Chrome major',()=>{
  const ua=chromeUserAgent('152.0.7977.0');assert(ua.includes('Linux x86_64'));assert(ua.includes('Chrome/152.0.0.0'));assert(!ua.includes('Windows'));assert(!ua.includes('Electron'));
});
