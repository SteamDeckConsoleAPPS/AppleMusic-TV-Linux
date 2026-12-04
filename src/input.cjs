'use strict';
// Host semantic input identifiers. These are deliberately not advertised as the
// recovered native ARM integer key codes; only this adapter emits them.
const keyNames = ['Back','Down','Exit','Info','Left','Play','PlayPause','PlaystationL1','PlaystationL2','PlaystationOptions','PlaystationR1','PlaystationR2','Right','Select','SkipForward','SkipReverse','Up','XboxMenu'];
const KeyCode = Object.freeze(Object.fromEntries(keyNames.map(key => [key, 'host-key:' + key])));
const KeyAction = Object.freeze({ Down: 'host-key-down', Up: 'host-key-up', Repeat: 'host-key-repeat' });
function fromKeyboardEvent(event) {
  const mapping = { ArrowLeft:'Left', ArrowRight:'Right', ArrowUp:'Up', ArrowDown:'Down', Enter:'Select', Escape:'Back', MediaPlayPause:'PlayPause', MediaTrackNext:'SkipForward', MediaTrackPrevious:'SkipReverse' };
  if (!Object.hasOwn(mapping, event.code) || !['keydown','keyup'].includes(event.type)) return null;
  return { keyCode: KeyCode[mapping[event.code]], action: event.type === 'keyup' ? KeyAction.Up : event.repeat ? KeyAction.Repeat : KeyAction.Down };
}
module.exports = { KeyCode, KeyAction, fromKeyboardEvent };
