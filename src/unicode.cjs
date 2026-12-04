'use strict';
// JS-only compatibility values, not the ARM runtime's numeric ICU ABI.
// All comparisons stay inside this adapter. Classification uses Unicode data
// supplied by the actual JS engine rather than declaring every string Latin.
const names = ['Han', 'Hiragana', 'Katakana', 'Hangul', 'Bopomofo', 'Yi', 'Latin', 'Greek', 'Cyrillic', 'Arabic', 'Hebrew', 'Common', 'Inherited'];
const Script = Object.freeze(Object.fromEntries(names.map(name => [name, name])));
const predicates = names.map(name => [name, new RegExp('^\\p{Script=' + name + '}$', 'u')]);
function getScript(codepoint) {
  if (!Number.isInteger(codepoint) || codepoint < 0 || codepoint > 0x10ffff) throw Error('UNICODE_CODEPOINT_INVALID');
  const character = String.fromCodePoint(codepoint);
  for (const [name, regex] of predicates) if (regex.test(character)) return Script[name];
  throw Error('UNICODE_SCRIPT_NOT_IMPLEMENTED');
}
module.exports = { Script, getScript };
