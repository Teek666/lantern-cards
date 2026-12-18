"use strict";
/* Lantern Cards — audio.js
   Tiny WebAudio synth cues; no audio files. The context starts on the
   first tap or key press, as browsers require. */
var audioCtx = null, soundOn = true;
function beep(freq, dur, type, vol) {
  if (!soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    var o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.08, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (dur || 0.14));
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + (dur || 0.14));
  } catch (e) { /* silent */ }
}
var SFX = {
  play:   function () { beep(620, .1, 'triangle', .07); },
  hit:    function () { beep(160, .16, 'square', .06); beep(90, .2, 'sine', .1); },
  hurt:   function () { beep(220, .18, 'sawtooth', .05); },
  shield: function () { beep(880, .16, 'sine', .07); },
  heal:   function () { beep(660, .14, 'sine', .07); setTimeout(function () { beep(990, .18, 'sine', .07); }, 90); },
  win:    function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { beep(f, .22, 'triangle', .09); }, i * 120); }); },
  lose:   function () { [392, 330, 262, 196].forEach(function (f, i) { setTimeout(function () { beep(f, .26, 'triangle', .09); }, i * 150); }); }
};
