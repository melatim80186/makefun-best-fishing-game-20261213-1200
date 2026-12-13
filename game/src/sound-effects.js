// Tideledger — procedural WebAudio sound. No audio assets: cast whoosh,
// nibble plips, bite alarm, reel clicks, line snap, and a landed fanfare
// that grows with rarity tier. Audio unlocks on the first user gesture.
"use strict";

TL.sound = (function () {
  let ctx = null;
  let master = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.32;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(gain || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, gain, filterFreq, delay) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq || 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
  }

  return {
    unlock: function () { ensure(); },
    cast: function () { noise(0.35, 0.16, 1400); tone(520, 0.3, "sine", 0.05, 180); },
    splash: function () { noise(0.28, 0.22, 700); },
    nibble: function () { tone(880, 0.09, "sine", 0.1, 620); },
    bite: function () {
      tone(1180, 0.12, "square", 0.08);
      tone(1180, 0.12, "square", 0.08, null, 0.14);
      noise(0.2, 0.2, 900);
    },
    reelClick: function () { noise(0.04, 0.07, 2600); },
    surgeWarn: function () { tone(340, 0.22, "sawtooth", 0.07, 300); },
    snap: function () { noise(0.16, 0.3, 3200); tone(220, 0.4, "sawtooth", 0.1, 70); },
    escape: function () { tone(420, 0.35, "sine", 0.1, 160); },
    coin: function () { tone(1320, 0.1, "triangle", 0.12); tone(1760, 0.16, "triangle", 0.12, null, 0.08); },
    fanfare: function (tier) {
      const base = [523, 587, 659, 784, 880, 1046][tier] || 523;
      const notes = tier >= 3 ? [0, 4, 7, 12, 16] : [0, 4, 7];
      notes.forEach(function (semi, i) {
        tone(base * Math.pow(2, semi / 12), 0.34, "triangle", 0.16, null, i * 0.11);
      });
      if (tier >= 4) noise(0.6, 0.1, 1800, 0.2);
    },
  };
})();
