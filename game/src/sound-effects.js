// sound-effects.js — every sound is synthesized with WebAudio in code.
// No audio assets, no network. Sounds start after the first user gesture.

let audioCtx = null;
let masterGain = null;

export function unlockAudio() {
  if (audioCtx) {
    if (audioCtx.state === "suspended") audioCtx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audioCtx = new AC();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(audioCtx.destination);
}

function tone(freqFrom, freqTo, seconds, type, volume, delay = 0) {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
  osc.connect(gain).connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

function noiseBurst(seconds, volume, filterFreq, delay = 0) {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime + delay;
  const length = Math.max(1, Math.floor(audioCtx.sampleRate * seconds));
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  const gain = audioCtx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(masterGain);
  source.start(t0);
}

export const sfx = {
  castWhoosh() { noiseBurst(0.35, 0.25, 900); },
  splash(big = false) { noiseBurst(big ? 0.5 : 0.28, big ? 0.5 : 0.3, 650); tone(320, 120, 0.25, "sine", 0.12); },
  nibble() { tone(700, 520, 0.09, "sine", 0.10); },
  biteAlarm() { tone(980, 980, 0.12, "square", 0.10); tone(1240, 1240, 0.16, "square", 0.10, 0.1); },
  hookSet() { tone(300, 720, 0.14, "triangle", 0.22); noiseBurst(0.2, 0.3, 800); },
  reelClick() { tone(1500, 1300, 0.03, "square", 0.035); },
  surgeWarning() { tone(220, 440, 0.22, "sawtooth", 0.08); },
  lineSnap() { tone(1800, 200, 0.3, "sawtooth", 0.2); noiseBurst(0.25, 0.35, 2400); },
  escape() { tone(600, 240, 0.4, "sine", 0.16); },
  catchFanfare(rarity = 0) {
    const base = 523 + rarity * 40;
    const steps = rarity >= 5 ? [0, 4, 7, 12, 16, 19, 24]
      : rarity >= 3 ? [0, 4, 7, 12, 16, 19] : [0, 4, 7, 12];
    steps.forEach((step, i) => {
      const freq = base * Math.pow(2, step / 12);
      tone(freq, freq, 0.24, "triangle", 0.2, i * 0.1);
    });
    if (rarity >= 3) tone(base * 2, base * 3, 0.5, "sine", 0.12, steps.length * 0.1);
    noiseBurst(0.45, 0.35, 700, 0.05);
  },
  coinClink() { tone(1560, 1560, 0.09, "square", 0.07); tone(2090, 2090, 0.14, "square", 0.07, 0.07); },
  buyChime() { tone(880, 880, 0.1, "triangle", 0.16); tone(1320, 1320, 0.18, "triangle", 0.16, 0.09); },
  denied() { tone(200, 160, 0.18, "square", 0.1); },
  dayEnd() { [392, 330, 262].forEach((f, i) => { tone(f, f, 0.35, "triangle", 0.18, i * 0.22); }); },
};
