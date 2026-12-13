/* Danau Pagi — sounds. Every sound is synthesised with WebAudio; the game
   ships no audio files and makes no network request. */
'use strict';

var DAWN_LAKE_AUDIO = (function () {
  var ctx = null;
  var enabled = true;

  function ensureContext() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!enabled) return;
    var ac = ensureContext();
    if (!ac) return;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }

  function noiseBurst(dur, vol, lowFreq) {
    if (!enabled) return;
    var ac = ensureContext();
    if (!ac) return;
    var len = Math.floor(ac.sampleRate * dur);
    var buffer = ac.createBuffer(1, len, ac.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource();
    src.buffer = buffer;
    var filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFreq || 1200;
    var gain = ac.createGain();
    gain.gain.value = vol || 0.15;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }

  return {
    unlock: function () { ensureContext(); },
    click: function () { tone(660, 0.06, 'triangle', 0.08); },
    cast: function () { noiseBurst(0.25, 0.10, 900); tone(320, 0.18, 'sine', 0.06, 520); },
    plop: function () { tone(220, 0.12, 'sine', 0.12, 90); noiseBurst(0.12, 0.12, 700); },
    nibble: function () { tone(440, 0.07, 'sine', 0.07, 380); },
    bite: function () {
      tone(880, 0.12, 'square', 0.10);
      setTimeout(function () { tone(880, 0.12, 'square', 0.10); }, 130);
      noiseBurst(0.2, 0.16, 1600);
    },
    splash: function () { noiseBurst(0.35, 0.18, 1400); },
    snap: function () { tone(180, 0.25, 'sawtooth', 0.14, 60); noiseBurst(0.15, 0.12, 2500); },
    catchFanfare: function () {
      var notes = [523, 659, 784, 1047];
      notes.forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.22, 'triangle', 0.12); }, i * 110);
      });
    },
    coin: function () { tone(1320, 0.1, 'sine', 0.09, 1760); },
    dayEnd: function () {
      var notes = [392, 494, 587, 784];
      notes.forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.3, 'triangle', 0.1); }, i * 140);
      });
    }
  };
})();
